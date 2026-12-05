import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  assurerVariante,
  COOKIE_AB_ENCART,
  lireVarianteCookie,
  tirerVariante,
  VARIANTE_SERVEUR,
  VARIANTES,
  type Variante,
} from "@/lib/abEncart";
import { suivre, suivreDesQuePret } from "@/lib/analytics";
import { EncartCreer, OffreCreer } from "@/components/coloriages/OffreCreer";
import { formatPrice, LIGNE_CARTE_NOEL, PACKS } from "@/lib/pricing";

const PRIX = formatPrice(PACKS[0].amount);

/** Générateur déterministe (mulberry32) : le test ne dépend pas du hasard. */
function graine(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Un faux navigateur minimal : un cookie jar, une sonde Umami. */
function fauxNavigateur(protocole = "https:") {
  let jar = "";
  const track = vi.fn();
  vi.stubGlobal("document", {
    get cookie() {
      return jar;
    },
    set cookie(valeur: string) {
      const [paire] = valeur.split(";");
      const nom = paire.split("=")[0];
      const reste = jar
        .split("; ")
        .filter((c) => c && c.split("=")[0] !== nom);
      jar = [...reste, paire].join("; ");
    },
  });
  vi.stubGlobal("window", { location: { protocol: protocole }, umami: { track } });
  return { track, jar: () => jar, poser: (v: string) => (jar = v) };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("tirage", () => {
  it("10 000 tirages : chaque facteur à 50 % ± 2 %, facteurs indépendants", () => {
    const hasard = graine(31);
    const n = 10_000;
    const cellules = Object.fromEntries(VARIANTES.map((v) => [v, 0])) as Record<Variante, number>;
    for (let i = 0; i < n; i++) cellules[tirerVariante(hasard)] += 1;

    const partB = (cellules["B-P"] + cellules["B-S"]) / n;
    const partS = (cellules["A-S"] + cellules["B-S"]) / n;
    expect(Math.abs(partB - 0.5)).toBeLessThanOrEqual(0.02);
    expect(Math.abs(partS - 0.5)).toBeLessThanOrEqual(0.02);

    // Indépendance : chaque cellule ≈ produit des marges (25 %), et la part
    // de S est la même chez A et chez B.
    for (const v of VARIANTES) {
      expect(Math.abs(cellules[v] / n - 0.25)).toBeLessThanOrEqual(0.02);
    }
    const sChezA = cellules["A-S"] / (cellules["A-P"] + cellules["A-S"]);
    const sChezB = cellules["B-S"] / (cellules["B-P"] + cellules["B-S"]);
    expect(Math.abs(sChezA - sChezB)).toBeLessThanOrEqual(0.03);

    // Khi-deux d'indépendance sur la table 2×2 (1 ddl, seuil 5 % = 3,84).
    const a = cellules["A-P"], b = cellules["A-S"], c = cellules["B-P"], d = cellules["B-S"];
    const khi2 = (n * (a * d - b * c) ** 2) / ((a + b) * (c + d) * (a + c) * (b + d));
    expect(khi2).toBeLessThan(3.84);
  });

  it("Math.random par défaut donne aussi une cellule valide", () => {
    expect(VARIANTES).toContain(tirerVariante());
  });
});

describe("cookie", () => {
  it("le cookie existant est relu : même cellule à la visite suivante", () => {
    const nav = fauxNavigateur();
    const premiere = assurerVariante(graine(7));
    expect(nav.jar()).toBe(`${COOKIE_AB_ENCART}=${premiere}`);
    // Visite suivante : un hasard qui donnerait l'autre cellule n'y change rien.
    for (const forcer of [() => 0, () => 0.99]) {
      expect(assurerVariante(forcer)).toBe(premiere);
    }
  });

  it("le cookie existant est reposé à chaque visite (Safari ITP : 7 jours glissants)", () => {
    const poses: string[] = [];
    vi.stubGlobal("document", {
      get cookie() {
        return `${COOKIE_AB_ENCART}=A-S`;
      },
      set cookie(v: string) {
        poses.push(v);
      },
    });
    vi.stubGlobal("window", { location: { protocol: "https:" } });
    expect(assurerVariante(() => 0.99)).toBe("A-S");
    expect(poses).toEqual([`${COOKIE_AB_ENCART}=A-S; Max-Age=5184000; Path=/; SameSite=Lax; Secure`]);
  });

  it("le cookie posé dure 60 jours, Path=/, SameSite=Lax, Secure en https", () => {
    const poses: string[] = [];
    vi.stubGlobal("document", {
      get cookie() {
        return "";
      },
      set cookie(v: string) {
        poses.push(v);
      },
    });
    vi.stubGlobal("window", { location: { protocol: "https:" } });
    const v = assurerVariante(() => 0.9);
    expect(v).toBe("B-S");
    expect(poses[0]).toBe(`${COOKIE_AB_ENCART}=B-S; Max-Age=5184000; Path=/; SameSite=Lax; Secure`);
  });

  it("une valeur trafiquée est ignorée", () => {
    expect(lireVarianteCookie(`${COOKIE_AB_ENCART}=Z-Q`)).toBeNull();
    expect(lireVarianteCookie(`${COOKIE_AB_ENCART}=%E0%A4%A`)).toBeNull();
    expect(lireVarianteCookie(`autre=1; ${COOKIE_AB_ENCART}=A-S; x=2`)).toBe("A-S");
    expect(lireVarianteCookie("")).toBeNull();
  });
});

describe("rendu des 4 cellules", () => {
  const rendre = (variante: Variante, theme = "dinosaures", relance = false) =>
    renderToStaticMarkup(
      createElement(EncartCreer, { variante, theme, relance, origine: "fiche-encart" }),
    ).replace(/&#x27;/g, "'");

  it("A : textes d'origine ; B : nouvelle accroche", () => {
    const a = rendre("A-P");
    expect(a).toContain("Le même dessin, avec tes enfants dedans");
    expect(a).toContain("Essayer avec ma photo");
    expect(rendre("A-P", "noel")).toContain("Pour Noël, offre un coloriage de ta famille");

    for (const v of ["B-P", "B-S"] as const) {
      const b = rendre(v);
      expect(b).toContain("Transforme ta photo de famille en dessin");
      expect(b).toContain("Envoie une photo, on la dessine au trait.");
      expect(b).toContain("Transformer ma photo");
      expect(b).not.toContain("Essayer avec ma photo");
      expect(b).not.toContain("Le même dessin");
    }
  });

  it("la ligne carte de Noël reste sur les fiches Noël, en A comme en B", () => {
    for (const v of VARIANTES) {
      expect(rendre(v, "noel")).toContain(LIGNE_CARTE_NOEL);
      expect(rendre(v, "dinosaures")).not.toContain(LIGNE_CARTE_NOEL);
    }
  });

  it("P : prix présent ; S : aucun prix, « Aperçu gratuit, en une minute. »", () => {
    for (const relance of [false, true]) {
      for (const theme of ["noel", "dinosaures"]) {
        for (const v of ["A-P", "B-P"] as const) {
          expect(rendre(v, theme, relance)).toContain(PRIX);
        }
        for (const v of ["A-S", "B-S"] as const) {
          const html = rendre(v, theme, relance);
          expect(html).not.toContain(PRIX);
          expect(html).not.toMatch(/\d\s*€|€/);
          expect(html).toContain("Aperçu gratuit, en une minute.");
        }
      }
    }
  });

  it("la relance suit les deux facteurs", () => {
    expect(rendre("A-P", "noel", true)).toContain(
      `Et si le prochain, c'était ta famille ? Aperçu gratuit, puis ${PRIX} s'il te plaît.`,
    );
    const bs = rendre("B-S", "noel", true);
    expect(bs).toContain("Ton coloriage se télécharge.");
    expect(bs).toContain("ta photo de famille, dessinée au trait. Aperçu gratuit, en une minute.");
    expect(bs).toContain("Transformer ma photo");
    expect(rendre("A-S", "noel", true)).toContain("Essayer avec ma photo");
  });

  it("le HTML servi (avant hydratation) est celui d'origine, A-P, quel que soit le cookie", () => {
    expect(VARIANTE_SERVEUR).toBe("A-P");
    const serveur = renderToStaticMarkup(
      createElement(OffreCreer, { theme: "noel", relance: false, origine: "fiche-encart" }),
    ).replace(/&#x27;/g, "'");
    expect(serveur).toBe(rendre("A-P", "noel"));
    expect(serveur).toContain(`Aperçu gratuit, puis ${PRIX} si le dessin te plaît.`);
  });
});

describe("suivre", () => {
  it("les 4 événements de l'entonnoir portent la variante du cookie", () => {
    const nav = fauxNavigateur();
    nav.poser(`${COOKIE_AB_ENCART}=B-S`);
    suivre("creer-clique", { origine: "fiche-encart" });
    suivre("photo-deposee");
    suivre("generation-reussie", { detail: "x" });
    suivre("paiement-reussi");
    expect(nav.track.mock.calls).toEqual([
      ["creer-clique", { origine: "fiche-encart", variante: "B-S" }],
      ["photo-deposee", { variante: "B-S" }],
      ["generation-reussie", { detail: "x", variante: "B-S" }],
      ["paiement-reussi", { variante: "B-S" }],
    ]);
  });

  it("sans cookie, aucune variante ; hors entonnoir, jamais de variante", () => {
    const nav = fauxNavigateur();
    suivre("creer-clique", { origine: "header" });
    suivre("paiement-reussi");
    nav.poser(`${COOKIE_AB_ENCART}=A-P`);
    suivre("coloriage-telecharge", { format: "pdf", slug: "s" });
    expect(nav.track.mock.calls).toEqual([
      ["creer-clique", { origine: "header" }],
      ["paiement-reussi", undefined],
      ["coloriage-telecharge", { format: "pdf", slug: "s" }],
    ]);
  });

  it("creer-clique hors encart ne porte pas la variante, même avec un cookie", () => {
    const nav = fauxNavigateur();
    nav.poser(`${COOKIE_AB_ENCART}=B-P`);
    for (const origine of ["header", "fiche-bas", "accueil", "guide", "hub-coloriage", "autre"]) {
      suivre("creer-clique", { origine });
    }
    suivre("creer-clique");
    for (const origine of ["fiche-encart", "hub-encart", "apres-telechargement"]) {
      suivre("creer-clique", { origine, theme: "noel" });
    }
    expect(nav.track.mock.calls.map((c) => c[1]?.variante ?? null)).toEqual([
      null, null, null, null, null, null, null, "B-P", "B-P", "B-P",
    ]);
  });

  it("encart-vu attend la sonde Umami si elle n'est pas encore chargée", () => {
    vi.useFakeTimers();
    try {
      const track = vi.fn();
      const win: { umami?: { track: typeof track } } = {};
      vi.stubGlobal("window", win);
      suivreDesQuePret("encart-vu", { variante: "A-S", origine: "fiche-encart" });
      vi.advanceTimersByTime(1500);
      expect(track).not.toHaveBeenCalled();
      win.umami = { track };
      vi.advanceTimersByTime(500);
      vi.advanceTimersByTime(5000);
      expect(track.mock.calls).toEqual([["encart-vu", { variante: "A-S", origine: "fiche-encart" }]]);

      // Sonde jamais chargée (bloqueur) : on abandonne, sans boucle infinie.
      vi.stubGlobal("window", {});
      suivreDesQuePret("encart-vu", { variante: "A-P", origine: "hub-encart" });
      expect(vi.getTimerCount()).toBe(1);
      vi.advanceTimersByTime(20 * 500);
      expect(vi.getTimerCount()).toBe(0);

      // Annulé au démontage : rien ne part.
      const w2: { umami?: { track: typeof track } } = {};
      vi.stubGlobal("window", w2);
      const annuler = suivreDesQuePret("encart-vu", { variante: "B-P", origine: "hub-encart" });
      annuler();
      w2.umami = { track };
      vi.advanceTimersByTime(5000);
      expect(track).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it("encart-vu part avec variante et origine", () => {
    const nav = fauxNavigateur();
    suivre("encart-vu", { variante: "A-S", origine: "hub-encart" });
    expect(nav.track).toHaveBeenCalledWith("encart-vu", { variante: "A-S", origine: "hub-encart" });
  });

  it("sans sonde, rien ne lève", () => {
    vi.stubGlobal("window", {});
    vi.stubGlobal("document", { cookie: `${COOKIE_AB_ENCART}=A-P` });
    expect(() => suivre("creer-clique")).not.toThrow();
  });
});

describe("lecture du résultat (scripts/ab-encart.mjs)", () => {
  it("somme par cellule et par facteur, taux clic / vu, ignore les valeurs inconnues", async () => {
    const { agreger, tableau } = await import("../scripts/ab-encart.mjs");
    const r = agreger({
      "encart-vu": [
        { value: "A-P", total: 100 },
        { value: "A-S", total: 100 },
        { value: "B-P", total: 100 },
        { value: "B-S", total: 100 },
        { value: "Z-Q", total: 999 },
      ],
      "creer-clique": [
        { value: "A-P", total: 1 },
        { value: "B-S", total: 5 },
        { value: "B-P", total: 3 },
      ],
      "photo-deposee": [{ value: "B-S", total: 2 }],
    });
    expect(r.cellules["B-S"]).toMatchObject({ "encart-vu": 100, "creer-clique": 5, "photo-deposee": 2, taux: 0.05 });
    expect(r.facteurs["accroche B"]).toMatchObject({ "encart-vu": 200, "creer-clique": 8, taux: 0.04 });
    expect(r.facteurs["accroche A"].taux).toBe(0.005);
    expect(r.facteurs["prix S"]["creer-clique"]).toBe(5);
    expect(r.cellules["A-S"]["generation-reussie"]).toBe(0);
    expect(tableau(r)).toContain("| accroche B | 200 | 8 | 2 | 0 | 0 | 4.00 % |");
  });
});
