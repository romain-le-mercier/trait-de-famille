import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const CLE = "trait-de-famille";
// Avant l'import du store : sans localStorage, `persist` ne s'installe pas.
const memoire = vi.hoisted(() => {
  const m = new Map<string, string>();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
      removeItem: (k: string) => void m.delete(k),
    },
  });
  vi.stubGlobal("localStorage", (globalThis as unknown as { window: { localStorage: Storage } }).window.localStorage);
  return m;
});

// Ni canvas ni IndexedDB sous Node : seuls le débit et la mise de côté comptent ici.
vi.mock("@/lib/produce", () => ({
  packageArtwork: async () => ({ thumb: new Blob(["vignette"]) }),
}));
vi.mock("@/lib/storage", () => ({
  deleteArtwork: async () => {},
  getArtworkHd: async () => new Blob(["original"]),
  saveArtwork: async () => {},
  saveThumb: async () => {},
}));

import { debloquerEnAttente, saveTest, unlockArtwork } from "@/lib/artworks";
import { DEFAULT_SETTINGS } from "@/lib/lineart/types";
import { dessinEnAttente, useAppStore } from "@/lib/store";

const ID = "essai-1";
const JOUR = 24 * 60 * 60 * 1000;

function preparer({ credits = 1, ancien = false, unlocked = false, present = true, jours = 0 } = {}) {
  useAppStore.setState({
    pendingUnlockId: ID,
    pendingUnlockAt: Date.now() - jours * JOUR,
    items: present
      ? [{ id: ID, photoKey: "p", fileName: "f.jpg", createdAt: 0, settings: DEFAULT_SETTINGS, unlocked, oeuvreId: ancien ? undefined : "oeuvre-1" }]
      : [],
    account: { loaded: true, authConfigured: true, signedIn: true, credits, user: null },
  });
}

const enAttente = () => useAppStore.getState().pendingUnlockId;

/** Répond au déblocage ou au débit ; `/api/me` rend toujours un compte à zéro. */
function serveur(reponse: () => Response) {
  const appels: string[] = [];
  vi.stubGlobal("fetch", async (url: string) => {
    if (url === "/api/me") return Response.json({ signedIn: true, credits: 0 });
    appels.push(url);
    return reponse();
  });
  return appels;
}

beforeEach(() => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("dessin mis de côté avant le paiement (T-051)", () => {
  it("sans crédit : gardé, puis livré quand le crédit arrive", async () => {
    serveur(() => Response.json({}, { status: 402 }));
    preparer({ credits: 0 });
    expect((await debloquerEnAttente())?.outcome).toMatchObject({ ok: false, reason: "credits" });
    expect(enAttente()).toBe(ID);

    const appels = serveur(() => new Response("png"));
    useAppStore.getState().setCredits(1);
    expect((await debloquerEnAttente())?.outcome.ok).toBe(true);
    expect(enAttente()).toBeNull();
    expect(appels).toHaveLength(1);

    // Rechargement après livraison, même avec des crédits restants.
    useAppStore.getState().setCredits(4);
    expect(await debloquerEnAttente()).toBeNull();
    expect(appels).toHaveLength(1);
  });

  it("disparu de la galerie : oublié sans appel", async () => {
    const appels = serveur(() => new Response("png"));
    preparer({ present: false });
    expect(await debloquerEnAttente()).toBeNull();
    expect(enAttente()).toBeNull();
    expect(appels).toEqual([]);
  });

  it("déjà débloqué : rendu et oublié sans appel", async () => {
    const appels = serveur(() => new Response("png"));
    preparer({ unlocked: true });
    expect((await debloquerEnAttente())?.outcome.ok).toBe(true);
    expect(enAttente()).toBeNull();
    expect(appels).toEqual([]);
  });

  it("solde affiché à zéro mais dessin déjà payé : resservi", async () => {
    serveur(() => new Response("png"));
    preparer({ credits: 0 });
    expect((await debloquerEnAttente())?.outcome.ok).toBe(true);
    expect(enAttente()).toBeNull();
  });

  it.each([404, 410])("chemin serveur, introuvable (%i) : oublié", async (status) => {
    serveur(() => Response.json({}, { status }));
    preparer();
    expect((await debloquerEnAttente())?.outcome).toMatchObject({ ok: false, reason: "missing" });
    expect(enAttente()).toBeNull();
  });

  it("débloqué depuis la galerie : n'attend plus", () => {
    preparer();
    useAppStore.getState().markUnlocked("autre");
    expect(enAttente()).toBe(ID);
    useAppStore.getState().markUnlocked(ID);
    expect(enAttente()).toBeNull();
  });

  it("ancien chemin sans crédit : gardé, aucun débit tenté", async () => {
    const appels = serveur(() => Response.json({}));
    preparer({ ancien: true, credits: 0 });
    expect(await debloquerEnAttente()).toBeNull();
    expect(enAttente()).toBe(ID);
    expect(appels).toEqual([]);
  });

  it.each([401, 402, 500])("chemin serveur, échec %i : gardé (route idempotente)", async (status) => {
    serveur(() => Response.json({}, { status }));
    preparer();
    expect((await debloquerEnAttente())?.outcome.ok).toBe(false);
    expect(enAttente()).toBe(ID);
  });

  it("ancien chemin, réponse du débit perdue : oublié, pas de second débit", async () => {
    const appels = serveur(() => {
      throw new TypeError("Failed to fetch");
    });
    preparer({ ancien: true });
    expect((await debloquerEnAttente())?.outcome.ok).toBe(false);
    expect(enAttente()).toBeNull();
    expect(await debloquerEnAttente()).toBeNull();
    expect(appels).toEqual(["/api/credits/consume"]);
  });

  it.each([401, 402])("ancien chemin, refus %i sans débit : gardé", async (status) => {
    serveur(() => Response.json({}, { status }));
    preparer({ ancien: true });
    await debloquerEnAttente();
    expect(enAttente()).toBe(ID);
  });
});

describe("ancien dessin local : un seul débit (T-054)", () => {
  it("déjà payé : succès, aucun appel, solde inchangé", async () => {
    const appels = serveur(() => Response.json({ credits: 1, debitId: "d" }));
    preparer({ ancien: true, unlocked: true, credits: 2 });
    expect(await unlockArtwork(ID)).toEqual({ ok: true, credits: 2 });
    expect(appels).toEqual([]);
    expect(useAppStore.getState().account.credits).toBe(2);
  });

  it("non payé : débité une fois, le second clic ne débite plus", async () => {
    const appels = serveur(() => Response.json({ credits: 1, debitId: "d" }));
    preparer({ ancien: true, credits: 2 });
    expect(await unlockArtwork(ID)).toEqual({ ok: true, credits: 1 });
    expect(await unlockArtwork(ID)).toEqual({ ok: true, credits: 1 });
    expect(appels).toEqual(["/api/credits/consume"]);
  });

  it("deux appels qui se chevauchent : un seul débit", async () => {
    const appels = serveur(() => Response.json({ credits: 1, debitId: "d" }));
    preparer({ ancien: true, credits: 2 });
    const issues = await Promise.all([unlockArtwork(ID), unlockArtwork(ID)]);
    expect(issues).toEqual([{ ok: true, credits: 1 }, { ok: true, credits: 1 }]);
    expect(appels).toEqual(["/api/credits/consume"]);
  });

  it("un refus n'empêche pas de réessayer", async () => {
    serveur(() => Response.json({}, { status: 402 }));
    preparer({ ancien: true });
    expect((await unlockArtwork(ID)).ok).toBe(false);
    serveur(() => Response.json({ credits: 0, debitId: "d" }));
    expect((await unlockArtwork(ID)).ok).toBe(true);
  });

  it("payés dans un autre onglet : aucun débit, ni pour l'un ni pour l'autre", async () => {
    const appels = serveur(() => Response.json({ credits: 0, debitId: "d" }));
    preparer({ ancien: true, credits: 2 });
    const [un] = useAppStore.getState().items;
    const items = [un, { ...un, id: "essai-2" }];
    useAppStore.setState({ items });
    vi.stubGlobal("localStorage", { getItem: (k: string) => memoire.get(k) ?? null });
    // L'autre onglet a aussi ajouté un dessin que celui-ci ne connaît pas.
    const disque = JSON.stringify({
      version: 4,
      state: { items: [...items, { ...un, id: "ailleurs" }].map((i) => ({ ...i, unlocked: true })) },
    });
    memoire.set(CLE, disque);
    expect(await unlockArtwork(ID)).toEqual({ ok: true, credits: 2 });
    expect(await unlockArtwork("essai-2")).toEqual({ ok: true, credits: 2 });
    expect(appels).toEqual([]);
    expect(memoire.get(CLE)).toBe(disque);
  });

  it("verrou refusé par le navigateur : une erreur, pas une attente sans fin", async () => {
    const appels = serveur(() => Response.json({ credits: 1, debitId: "d" }));
    preparer({ ancien: true, credits: 2 });
    vi.stubGlobal("navigator", { locks: { request: async () => { throw new Error("refusé"); } } });
    expect(await unlockArtwork(ID)).toMatchObject({ ok: false, reason: "error" });
    expect(appels).toEqual([]);
  });
});

describe("dessin refusé par le navigateur (T-054)", () => {
  it("localStorage plein : non gardé, sans erreur ni reste en galerie", async () => {
    preparer({ present: false });
    const plein = vi.spyOn(memoire, "set").mockImplementationOnce(() => {
      throw new DOMException("plein", "QuotaExceededError");
    });
    expect(
      await saveTest({ photoKey: "q", fileName: "f.jpg", settings: DEFAULT_SETTINGS, master: new Blob(["x"]), oeuvreId: "o" }),
    ).toBeNull();
    expect(plein).toHaveBeenCalled();
    expect(useAppStore.getState().items).toEqual([]);
  });
});

describe("âge de la mise de côté (T-052)", () => {
  it.each([false, true])("4 jours : ni promis ni débité, gardé en galerie (ancien : %s)", async (ancien) => {
    const appels = serveur(() => new Response("png"));
    preparer({ ancien, credits: 5, jours: 4 });
    expect(dessinEnAttente(useAppStore.getState())).toBe(false);
    expect(await debloquerEnAttente()).toBeNull();
    expect(appels).toEqual([]);
    expect(enAttente()).toBeNull();
    expect(useAppStore.getState().items).toMatchObject([{ id: ID, unlocked: false }]);
    expect(useAppStore.getState().account.credits).toBe(5);
  });

  it("1 jour : promis et débloqué, un seul appel", async () => {
    const appels = serveur(() => new Response("png"));
    preparer({ credits: 5, jours: 1 });
    expect(dessinEnAttente(useAppStore.getState())).toBe(true);
    expect((await debloquerEnAttente())?.outcome.ok).toBe(true);
    expect(appels).toHaveLength(1);
  });

  it.each([false, true])("un échec ne rajeunit pas l'attente (ancien : %s)", async (ancien) => {
    serveur(() => Response.json({}, { status: 402 }));
    preparer({ ancien, jours: 2 });
    const avant = useAppStore.getState().pendingUnlockAt;
    await debloquerEnAttente();
    expect(enAttente()).toBe(ID);
    expect(useAppStore.getState().pendingUnlockAt).toBe(avant);
  });

  it("état v3 sans date : galerie intacte, daté du premier chargement seulement", async () => {
    preparer();
    const { items } = useAppStore.getState();
    memoire.set(CLE, JSON.stringify({ version: 3, state: { items, draft: null, pendingUnlockId: ID } }));

    await useAppStore.persist.rehydrate();
    const etat = useAppStore.getState();
    expect(etat.items).toEqual(items);
    expect(Date.now() - etat.pendingUnlockAt!).toBeLessThan(1000);
    expect(dessinEnAttente(etat)).toBe(true);

    // Rechargé quatre jours plus tard : la date posée n'a pas bougé.
    vi.useFakeTimers({ now: Date.now() + 4 * JOUR, toFake: ["Date"] });
    await useAppStore.persist.rehydrate();
    expect(useAppStore.getState().pendingUnlockAt).toBe(etat.pendingUnlockAt);
    expect(dessinEnAttente(useAppStore.getState())).toBe(false);
    vi.useRealTimers();
  });
});
