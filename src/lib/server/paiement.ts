/**
 * Le paiement est-il ouvert sur ce serveur ? Une seule lecture de la condition,
 * partagée par `GET /api/checkout` (ce que voit le client) et le balisage de
 * l'accueil (ce que voit Google) : les deux ne peuvent pas diverger.
 *
 * Lue à chaque appel, jamais figée au build : la clé se pose ou se retire
 * dans l'environnement d'exécution, sans rebuild.
 */
export function paiementOuvert(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

/** Clé de l'accord de rétractation dans les métadonnées de la session Stripe. */
export const CLE_ACCORD_RETRACTATION = "accordRetractationLe";

/**
 * Date de l'accord portée par une session Stripe (T-055), ou `null` : une
 * session ouverte avant la case n'en a pas, et une valeur illisible ne doit
 * jamais empêcher de créditer un achat payé.
 */
export function lireAccordRetractation(
  metadata: Record<string, string> | null | undefined,
): Date | null {
  const date = new Date(metadata?.[CLE_ACCORD_RETRACTATION] ?? "");
  return Number.isNaN(date.getTime()) ? null : date;
}
