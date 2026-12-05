import { formatPrice, PACKS } from "@/lib/pricing";

/**
 * T-031 — A/B de l'encart « Créer » sous les téléchargements, plan 2×2.
 *
 * Deux facteurs tirés indépendamment (50/50 chacun) à la première rencontre
 * de l'encart, gardés 60 jours dans un cookie first-party :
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
 * Le cookie ne contient que la cellule (« B-S »), rien de personnel.
 */

export type Accroche = "A" | "B";
export type Prix = "P" | "S";
export type Variante = `${Accroche}-${Prix}`;

export const VARIANTES: readonly Variante[] = ["A-P", "A-S", "B-P", "B-S"];

/** La cellule rendue côté serveur et avant hydratation : les textes d'origine. */
export const VARIANTE_SERVEUR: Variante = "A-P";

export const COOKIE_AB_ENCART = "tdf_ab_encart";
const DUREE_COOKIE_S = 60 * 24 * 60 * 60;

export function estVariante(valeur: unknown): valeur is Variante {
  return typeof valeur === "string" && (VARIANTES as readonly string[]).includes(valeur);
}

/** Deux tirages indépendants, un par facteur. `hasard` rend [0, 1). */
export function tirerVariante(hasard: () => number = Math.random): Variante {
  const accroche: Accroche = hasard() < 0.5 ? "A" : "B";
  const prix: Prix = hasard() < 0.5 ? "P" : "S";
  return `${accroche}-${prix}`;
}

/** La cellule lue dans une chaîne `document.cookie`, si elle est valide. */
export function lireVarianteCookie(cookies: string): Variante | null {
  for (const morceau of cookies.split(";")) {
    const egal = morceau.indexOf("=");
    if (egal < 0) continue;
    if (morceau.slice(0, egal).trim() !== COOKIE_AB_ENCART) continue;
    let valeur = morceau.slice(egal + 1).trim();
    try {
      valeur = decodeURIComponent(valeur);
    } catch {
      return null;
    }
    return estVariante(valeur) ? valeur : null;
  }
  return null;
}

export function cookieVariante(variante: Variante, https: boolean): string {
  return (
    `${COOKIE_AB_ENCART}=${variante}; Max-Age=${DUREE_COOKIE_S}; Path=/; SameSite=Lax` +
    (https ? "; Secure" : "")
  );
}

/** La cellule du visiteur, sans en tirer une : `null` s'il n'en a pas. */
export function varianteDuVisiteur(): Variante | null {
  if (typeof document === "undefined") return null;
  try {
    return lireVarianteCookie(document.cookie);
  } catch {
    return null;
  }
}

/**
 * La cellule du visiteur : relue dans le cookie, sinon tirée et posée.
 * Le cookie est reposé à chaque visite : Safari (ITP) plafonne à 7 jours les
 * cookies écrits en JS, la fenêtre devient glissante (revue T-031).
 * Si le cookie est refusé, la cellule tirée vaut pour cette page seulement.
 */
export function assurerVariante(hasard: () => number = Math.random): Variante {
  const variante = varianteDuVisiteur() ?? tirerVariante(hasard);
  try {
    document.cookie = cookieVariante(variante, window.location.protocol === "https:");
  } catch {
    // Cookie refusé : on affiche quand même la cellule tirée.
  }
  return variante;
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
