/**
 * L'accord demandé avant tout paiement (T-055) : l'article L221-28, 13° du
 * Code de la consommation veut une demande expresse de livraison immédiate et
 * la reconnaissance de la perte du droit de rétractation.
 *
 * Une seule phrase, affichée par la case de `/debloquer` et citée par les CGV :
 * les deux ne peuvent pas diverger. La changer change ce que les acheteurs
 * acceptent ; l'historique git dit quelle version valait à quelle date.
 */
export const ACCORD_RETRACTATION =
  "Je demande à recevoir ma commande tout de suite, sans attendre la fin du délai de rétractation de 14 jours, et je reconnais que je perds alors mon droit de rétractation.";
