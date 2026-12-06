-- Débits de crédit remboursables (T-029).
--
-- `DELETE /api/credits/consume` rendait un crédit à tout compte connecté qui
-- le demandait, sans débit préalable : un crédit gratuit par appel. Un
-- remboursement doit désormais présenter l'identifiant d'un débit réel, du
-- même compte, récent, et ne peut le consommer qu'une fois.
--
-- Le débit et sa ligne ici sont écrits dans la même instruction
-- (`consumeCredit`), le remboursement et le marquage aussi (`refundCredit`) :
-- aucun état intermédiaire n'est visible.

CREATE TABLE IF NOT EXISTS debits_credit (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id TEXT NOT NULL REFERENCES accounts (id) ON DELETE CASCADE,
  amount     INTEGER NOT NULL CHECK (amount > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- Posé au remboursement : un débit ne se rend qu'une fois.
  rendu_le   TIMESTAMPTZ
);
