/**
 * Adresse publique du site. Sert de base aux URL canoniques, au sitemap et aux
 * images de partage — toutes doivent être absolues.
 *
 * En production, `NEXT_PUBLIC_SITE_URL` doit pointer sur le domaine réel :
 * sans ça, les balises canoniques et le sitemap renverraient vers localhost.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/$/, "");

export const SITE_NAME = "Trait de Famille";

/** Adresse de contact publique, affichée par les quatre pages légales et la confirmation d'achat. */
export const EMAIL_CONTACT = "contact@trait-de-famille.fr";

/** Le vendeur, tel que le nomment les CGV et la confirmation d'achat (T-056). */
export const VENDEUR =
  "LM Phoenix, SAS au capital de 1\u00a0000\u00a0€, SIREN 892\u00a0345\u00a0604, 4 rue de l'Imprimerie, 05000 Gap, France";

/** URL absolue à partir d'un chemin interne. */
export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
