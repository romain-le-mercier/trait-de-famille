import { lireDsn, optionsCommunes, sansIntegrationsDeVisite } from "@/lib/observability";

/**
 * Journal des erreurs côté navigateur (GlitchTip). T-024.
 *
 * Le SDK n'est chargé que si un DSN a été fourni au build : sans lui, cette
 * branche est morte et aucun octet de Sentry n'est servi. Avec lui, il arrive
 * dans un morceau à part, chargé après le reste, pour ne rien retarder.
 * Pas de session replay : ce serait filmer un parcours qui montre des photos
 * d'enfants.
 */
// Le test littéral d'abord : Next le remplace au build, et sans DSN le
// minifieur supprime toute la branche, import dynamique compris.
const dsn = process.env.NEXT_PUBLIC_GLITCHTIP_DSN ? lireDsn() : undefined;
if (dsn) {
  void import("@sentry/nextjs").then((Sentry) => {
    // Ni session à chaque page vue, ni mesure de navigation : des erreurs.
    Sentry.init({ ...optionsCommunes(dsn), integrations: sansIntegrationsDeVisite });
  });
}
