import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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

import { debloquerEnAttente } from "@/lib/artworks";
import { DEFAULT_SETTINGS } from "@/lib/lineart/types";
import { useAppStore } from "@/lib/store";

const ID = "essai-1";

function preparer({ credits = 1, ancien = false, unlocked = false, present = true } = {}) {
  useAppStore.setState({
    pendingUnlockId: ID,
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
