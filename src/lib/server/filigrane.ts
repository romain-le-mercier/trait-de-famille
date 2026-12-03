import sharp from "sharp";
import {
  CHAINE_TRACEE,
  LARGEUR_TRACE,
  TRACE_MOT,
  UNITES_PAR_EM,
} from "./filigrane-trace";

/**
 * L'aperçu filigrané, produit côté serveur.
 *
 * C'est le pivot du paywall : le navigateur ne reçoit plus que cette image, et
 * l'original ne quitte le serveur qu'après paiement. Tant que le filigrane
 * était posé par le navigateur, il ne protégeait rien — le fichier propre
 * était déjà là.
 *
 * L'aperçu est aussi volontairement réduit : il s'affiche sur moins de 800 px
 * de large, et servir neuf mégapixels pour ça coûterait du temps de
 * chargement à chaque essai. Le fichier livrable, lui, reste intact.
 */

/** Grand côté de l'aperçu. */
const APERCU_MAX = 1400;

const MOT = "APERÇU · TRAIT DE FAMILLE";

/**
 * Le filigrane : des bandes diagonales, et le mot par-dessus.
 *
 * Les bandes ne sont pas décoratives. Le motif n'était d'abord que du texte, et
 * en production il ne s'est pas dessiné du tout : sharp composite alors un
 * calque vide, sans erreur et sans trace, et l'aperçu partait propre. Mesuré le
 * 2026-09-13 sur la même photo et le même code : 10,68 % de pixels filigranés
 * ici, 0,00 % en ligne.
 *
 * Un `<rect>` ne dépend d'aucune police, d'aucun moteur de texte, d'aucune
 * `fontconfig` : il se dessine partout où le SVG se dessine. Le mot reste, mais
 * il n'est plus ce qui protège — il est ce qui s'ajoute là où il peut. **Ne pas
 * refaire un filigrane qui repose sur le seul rendu de texte.**
 *
 * Le mot, lui, n'est plus du `<text>` (T-025). L'image de production n'a aucun
 * fichier de police (T-003 : 0 police, texte à 0,00 % dans le conteneur en
 * ligne), et librsvg y dessinait un mot vide. Il est désormais un `<path>`
 * précalculé depuis DejaVu Sans Bold, la police que le `<text>` résolvait en
 * local : même dessin, mais indépendant des polices du système. Le tracé se
 * régénère par `node scripts/generer-trace-filigrane.mjs` si MOT change.
 */
export function motif(largeur: number, hauteur: number): Buffer {
  const diagonale = Math.hypot(largeur, hauteur);
  const taille = Math.max(14, Math.round(diagonale * 0.035));
  const pas = taille * 3;
  const lignes = Math.ceil(diagonale / pas);

  // Assez large pour se voir, assez pâle pour qu'on juge le dessin dessous :
  // c'est un aperçu qu'on veut donner envie d'acheter, pas une image ruinée.
  const epaisseur = taille * 0.9;

  // Le tracé est en unités de la police : une taille de police `taille`
  // correspond à UNITES_PAR_EM unités.
  const echelle = taille / UNITES_PAR_EM;

  const bandes: string[] = [];
  const textes: string[] = [];
  for (let i = -lignes; i <= lignes; i += 1) {
    // La bande se glisse entre deux lignes de texte plutôt que dessous.
    bandes.push(
      `<rect x="${-diagonale}" y="${i * pas + pas / 2 - epaisseur / 2}" ` +
        `width="${diagonale * 2}" height="${epaisseur}" ` +
        `fill="#7b61ff" fill-opacity="0.10"/>`,
    );
    // Même place que l'ancien <text x="0" text-anchor="middle"> : centré sur
    // x = 0, ligne de base à y = i × pas, taille de police `taille`.
    textes.push(
      `<use href="#mot" transform="translate(${-(LARGEUR_TRACE * echelle) / 2} ${i * pas}) ` +
        `scale(${echelle})"/>`,
    );
  }

  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${largeur}" height="${hauteur}">` +
      `<defs><path id="mot" d="${TRACE_MOT}"/></defs>` +
      `<g transform="translate(${largeur / 2} ${hauteur / 2}) rotate(-30)">` +
      bandes.join("") +
      `<g fill="#7b61ff" fill-opacity="0.20">${textes.join("")}</g>` +
      `</g></svg>`,
  );
}

// Le tracé est généré pour `${MOT} · ` ×3 : s'il ne correspond plus à MOT,
// mieux vaut le savoir au démarrage que servir un ancien mot.
if (CHAINE_TRACEE !== `${MOT} · `.repeat(3)) {
  throw new Error(
    "Filigrane : le tracé ne correspond plus à MOT ; relancer scripts/generer-trace-filigrane.mjs.",
  );
}

export interface Apercu {
  data: Buffer;
  mimeType: string;
}

export async function construireApercu(original: Buffer): Promise<Apercu> {
  const meta = await sharp(original).metadata();
  const cote = Math.max(meta.width ?? 0, meta.height ?? 0);
  if (!meta.width || !meta.height || !cote) {
    throw new Error("Image illisible : dimensions inconnues.");
  }

  const facteur = Math.min(1, APERCU_MAX / cote);
  const largeur = Math.round(meta.width * facteur);
  const hauteur = Math.round(meta.height * facteur);

  const data = await sharp(original)
    .resize(largeur, hauteur, { kernel: "lanczos3" })
    // Le trait est noir sur blanc ; le filigrane est violet. L'aperçu doit
    // donc être en couleurs, contrairement au livrable.
    .toColourspace("srgb")
    .composite([{ input: motif(largeur, hauteur), top: 0, left: 0 }])
    .webp({ quality: 88 })
    .toBuffer();

  return { data, mimeType: "image/webp" };
}
