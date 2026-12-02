import * as Sentry from "@sentry/nextjs";

/**
 * Envoie à GlitchTip une erreur que la route a rattrapée pour répondre
 * proprement au visiteur — sans quoi `onRequestError` ne la verrait jamais.
 * C'est le cas des échecs de génération et de paiement : une réponse 502
 * soignée, et jusqu'ici aucune trace. T-024.
 *
 * Seule l'erreur part, avec le nom de la zone. Jamais la photo, le formulaire
 * ou la session Stripe : le filtre de `observability.ts` repasse derrière.
 * Sans DSN, le SDK n'est pas initialisé et l'appel ne fait rien.
 */
export function signaler(error: unknown, zone: "generate" | "checkout" | "checkout-verify"): void {
  Sentry.captureException(error, { tags: { zone } });
}
