import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  avecVariante,
  lireVarianteUrl,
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

/**
 * Un faux navigateur minimal : une URL, une sonde Umami, et un `document.cookie`
 * qui échoue au moindre accès (T-031 : rien n'est stocké chez le visiteur).
 */
function fauxNavigateur(recherche = "") {
  const track = vi.fn();
  const interdit = () => {
    throw new Error("aucun cookie ne doit être lu ni posé");
  };
  vi.stubGlobal("document", {
    get cookie() {
      return interdit();
    },
    set cookie(_v: string) {
      interdit();
    },
  });
  const location = { protocol: "https:", search: recherche };
  vi.stubGlobal("window", { location, umami: { track } });
  return { track, aller: (r: string) => (location.search = r) };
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

describe("la variante suit l'URL, sans rien stocker", () => {
  it("lue dans l'URL : même cellule de page en page tant qu'elle est dans l'URL", () => {
    expect(lireVarianteUrl("?v=B-S")).toBe("B-S");
    expect(lireVarianteUrl("?pack=solo&v=A-S")).toBe("A-S");
    expect(lireVarianteUrl("session_id=cs_1&v=A-P")).toBe("A-P");
    expect(lireVarianteUrl("")).toBeNull();
  });

  it("une valeur trafiquée est ignorée", () => {
    expect(lireVarianteUrl("?v=Z-Q")).toBeNull();
    expect(lireVarianteUrl("?v=%3Cscript%3E")).toBeNull();
    expect(lireVarianteUrl("?v=b-s")).toBeNull();
  });

  it("avecVariante ajoute ?v ou &v, garde l'ancre, ne touche rien sans cellule", () => {
    expect(avecVariante("/creer", "B-S")).toBe("/creer?v=B-S");
    expect(avecVariante("/debloquer?pack=solo", "A-P")).toBe("/debloquer?pack=solo&v=A-P");
    expect(avecVariante("/merci?session_id={CHECKOUT_SESSION_ID}", "A-S")).toBe(
      "/merci?session_id={CHECKOUT_SESSION_ID}&v=A-S",
    );
    expect(avecVariante("/creer#depot", "B-P")).toBe("/creer?v=B-P#depot");
    expect(avecVariante("/creer", null)).toBe("/creer");
    expect(avecVariante("/creer", "X-Y" as Variante)).toBe("/creer");
  });

  it("tirée à chaque affichage : deux visites peuvent donner deux cellules", () => {
    expect(tirerVariante(() => 0)).toBe("A-P");
    expect(tirerVariante(() => 0.99)).toBe("B-S");
  });

  it("le code de l'A/B ne touche ni cookie, ni localStorage, ni sessionStorage", async () => {
    const fs = await import("node:fs");
    for (const f of ["src/lib/abEncart.ts", "src/components/coloriages/OffreCreer.tsx", "src/components/BoutonCreer.tsx"]) {
      // Hors commentaires : la doc a le droit de nommer ce qu'on s'interdit.
      const code = fs.readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
      expect(code).not.toMatch(/document\.cookie|localStorage|sessionStorage/);
    }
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

  it("le lien porte la cellule une fois tirée, et reste /creer avant", () => {
    const tire = renderToStaticMarkup(
      createElement(EncartCreer, { variante: "B-S", tiree: true, theme: "noel", relance: false, origine: "fiche-encart" }),
    );
    expect(tire).toContain('href="/creer?v=B-S"');
    expect(rendre("B-S", "noel")).toContain('href="/creer"');
  });

  it("le lien retour du tunnel sert un href nu côté serveur", async () => {
    const { LienRetour } = await import("@/components/layout/LienRetour");
    // TS exige `children` dans les props de LienRetour : la règle React ne s'applique pas à ce rendu de test.
    // eslint-disable-next-line react/no-children-prop
    const html = renderToStaticMarkup(createElement(LienRetour, { href: "/apercu", children: "Retour" }));
    expect(html).toContain('href="/apercu"');
  });

  it("le HTML servi (avant hydratation) est celui d'origine, A-P, lien /creer", () => {
    expect(VARIANTE_SERVEUR).toBe("A-P");
    const serveur = renderToStaticMarkup(
      createElement(OffreCreer, { theme: "noel", relance: false, origine: "fiche-encart" }),
    ).replace(/&#x27;/g, "'");
    expect(serveur).toBe(rendre("A-P", "noel"));
    expect(serveur).toContain(`Aperçu gratuit, puis ${PRIX} si le dessin te plaît.`);
    expect(serveur).toContain('href="/creer"');
  });
});

describe("suivre", () => {
  it("la suite de l'entonnoir porte la variante de l'URL", () => {
    const nav = fauxNavigateur("?v=B-S");
    suivre("photo-deposee");
    nav.aller("?v=B-S");
    suivre("generation-reussie", { detail: "x" });
    nav.aller("?session_id=cs_1&v=B-S");
    suivre("paiement-reussi");
    expect(nav.track.mock.calls).toEqual([
      ["photo-deposee", { variante: "B-S" }],
      ["generation-reussie", { detail: "x", variante: "B-S" }],
      ["paiement-reussi", { variante: "B-S" }],
    ]);
  });

  it("sans ?v dans l'URL, aucune variante ; hors entonnoir, jamais de variante", () => {
    const nav = fauxNavigateur("");
    suivre("photo-deposee");
    suivre("paiement-reussi");
    nav.aller("?v=A-P");
    suivre("coloriage-telecharge", { format: "pdf", slug: "s" });
    suivre("creer-clique", { origine: "header" });
    expect(nav.track.mock.calls).toEqual([
      ["photo-deposee", undefined],
      ["paiement-reussi", undefined],
      ["coloriage-telecharge", { format: "pdf", slug: "s" }],
      ["creer-clique", { origine: "header" }],
    ]);
  });

  it("creer-clique porte la variante seulement quand l'encart la donne (BoutonCreer)", async () => {
    const nav = fauxNavigateur("");
    const { BoutonCreer } = await import("@/components/BoutonCreer");
    // Le clic est simulé en appelant le onClick rendu par le composant.
    const el = BoutonCreer({ origine: "fiche-encart", theme: "noel", variante: "A-S", children: "x" }) as {
      props: { href: string; onClick: (e: unknown) => void };
    };
    expect(el.props.href).toBe("/creer?v=A-S");
    el.props.onClick({});
    const sans = BoutonCreer({ origine: "header", children: "x" }) as {
      props: { href: string; onClick: (e: unknown) => void };
    };
    expect(sans.props.href).toBe("/creer");
    sans.props.onClick({});
    expect(nav.track.mock.calls).toEqual([
      ["creer-clique", { origine: "fiche-encart", theme: "noel", variante: "A-S" }],
      ["creer-clique", { origine: "header" }],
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
    expect(() => suivre("photo-deposee")).not.toThrow();
    vi.stubGlobal("window", { location: { search: "?v=A-P" } });
    expect(() => suivre("paiement-reussi")).not.toThrow();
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
