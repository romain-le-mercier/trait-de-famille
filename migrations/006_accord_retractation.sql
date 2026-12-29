-- Accord sur le droit de rétractation (T-055).
--
-- Date à laquelle l'acheteur a demandé la livraison immédiate et reconnu
-- perdre son droit de rétractation (article L221-28, 13° du Code de la
-- consommation), case cochée avant l'ouverture du paiement. Posée par le
-- serveur, transportée par les métadonnées de la session Stripe.
--
-- NULL pour les achats antérieurs : cet accord ne leur a pas été demandé.

ALTER TABLE purchases ADD COLUMN IF NOT EXISTS accord_retractation_le TIMESTAMPTZ;
