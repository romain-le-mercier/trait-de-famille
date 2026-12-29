-- Confirmation de l'achat par e-mail (T-056), exigée par l'article L221-13 du
-- Code de la consommation.
--
-- `confirmation_envoyee_le` : le prestataire d'envoi a accepté le message.
-- `confirmation_reservee_le` : un envoi est en cours. C'est cette réservation,
-- prise en une seule instruction, qui empêche le webhook et le retour de
-- paiement d'écrire chacun à l'acheteur.
--
-- NULL partout pour les achats antérieurs : aucun message ne leur a été envoyé.

ALTER TABLE purchases ADD COLUMN IF NOT EXISTS confirmation_reservee_le TIMESTAMPTZ;
ALTER TABLE purchases ADD COLUMN IF NOT EXISTS confirmation_envoyee_le TIMESTAMPTZ;
