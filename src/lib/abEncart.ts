import { formatPrice, PACKS } from "@/lib/pricing";

/**
 * T-031 — A/B de l'encart « Créer » sous les téléchargements, plan 2×2.
 *
 * Deux facteurs tirés indépendamment (50/50 chacun) **à chaque affichage** de
 * l'encart :
 *
 * - l'accroche : `A` = textes d'origine, `B` = « Transforme ta photo… » ;
 * - le prix : `P` = phrase de prix d'origine, `S` = sans prix.
 *
 * Chaque facteur se juge sur la moitié du trafic, pas sur un quart.
 *
 * La cellule est choisie **côté client**, après hydratation : le HTML servi
 * (et mis en cache) est toujours celui de `A-P`, les textes d'avant l'A/B.
 * Google voit donc la même page qu'avant, et le cache reste un seul objet.
 *
 * **Rien n'est stocké chez le visiteur** (ni cookie, ni localStorage, ni
 * sessionStorage : ePrivacy les couvre tous). La cellule voyage dans l'URL
 * (`?v=B-S`) depuis le clic sur l'encart : `/creer` → `/apercu` → `/debloquer`
 * → Stripe → `/merci`. Un visiteur qui revient peut donc voir un autre texte.
 */

export type Accroche = "A" | "B";
export type Prix = "P" | "S";
export type Variante = `${Accroche}-${Prix}`;

export const VARIANTES: readonly Variante[] = ["A-P", "A-S", "B-P", "B-S"];

/** La cellule rendue côté serveur et avant hydratation : les textes d'origine. */
export const VARIANTE_SERVEUR: Variante = "A-P";

/** Le paramètre d'URL qui porte la cellule. */
export const PARAM_VARIANTE = "v";

export function estVariante(valeur: unknown): valeur is Variante {
  return typeof valeur === "string" && (VARIANTES as readonly string[]).includes(valeur);
}

/** Deux tirages indépendants, un par facteur. `hasard` rend [0, 1). */
export function tirerVariante(hasard: () => number = Math.random): Variante {
  const accroche: Accroche = hasard() < 0.5 ? "A" : "B";
  const prix: Prix = hasard() < 0.5 ? "P" : "S";
  return `${accroche}-${prix}`;
}

/** La cellule lue dans une chaîne de requête (`?v=B-S&…`), si elle est valide. */
export function lireVarianteUrl(recherche: string): Variante | null {
  try {
    const valeur = new URLSearchParams(recherche).get(PARAM_VARIANTE);
    return estVariante(valeur) ? valeur : null;
  } catch {
    return null;
  }
}

/** La cellule portée par l'URL de la page courante : `null` hors parcours A/B. */
export function varianteDeLaPage(): Variante | null {
  if (typeof window === "undefined") return null;
  try {
    return lireVarianteUrl(window.location.search);
  } catch {
    return null;
  }
}

/**
 * Le chemin `chemin` avec la cellule en paramètre, s'il y en a une. Le chemin
 * est interne et peut déjà porter une requête (`/debloquer?pack=solo`).
 */
export function avecVariante(chemin: string, variante: Variante | null | undefined): string {
  if (!variante || !estVariante(variante)) return chemin;
  const diese = chemin.indexOf("#");
  const base = diese < 0 ? chemin : chemin.slice(0, diese);
  const ancre = diese < 0 ? "" : chemin.slice(diese);
  const sep = base.includes("?") ? "&" : "?";
  return `${base}${sep}${PARAM_VARIANTE}=${variante}${ancre}`;
}

/** Les textes de l'encart pour une cellule. */
export type TextesEncart = {
  titre: string;
  sousTitre: string;
  bouton: string;
};

export function textesEncart({
  variante,
  theme,
  relance,
  prix = formatPrice(PACKS[0].amount),
}: {
  variante: Variante;
  theme: string;
  relance: boolean;
  prix?: string;
}): TextesEncart {
  const [accroche, affichagePrix] = variante.split("-") as [Accroche, Prix];
  const noel = theme === "noel";

  if (relance) {
    const invite =
      accroche === "A"
        ? "Et si le prochain, c'était ta famille ?"
        : "Le prochain : ta photo de famille, dessinée au trait.";
    const suite =
      affichagePrix === "P"
        ? `Aperçu gratuit, puis ${prix} s'il te plaît.`
        : "Aperçu gratuit, en une minute.";
    return {
      titre: "Ton coloriage se télécharge.",
      sousTitre: `${invite} ${suite}`,
      bouton: accroche === "A" ? "Essayer avec ma photo" : "Transformer ma photo",
    };
  }

  const titre =
    accroche === "B"
      ? "Transforme ta photo de famille en dessin"
      : noel
        ? "Pour Noël, offre un coloriage de ta famille"
        : "Le même dessin, avec tes enfants dedans";
  const suite =
    affichagePrix === "P"
      ? `Aperçu gratuit, puis ${prix} si le dessin te plaît.`
      : "Aperçu gratuit, en une minute.";
  return {
    titre,
    sousTitre: `Envoie une photo, on la dessine au trait. ${suite}`,
    bouton: accroche === "A" ? "Essayer avec ma photo" : "Transformer ma photo",
  };
}
