"use client";

import { ArrowRight } from "lucide-react";
import { BoutonCreer } from "@/components/BoutonCreer";
import type { OrigineCreer } from "@/lib/analytics";
import { formatPrice, LIGNE_CARTE_NOEL, PACKS } from "@/lib/pricing";

/**
 * L'offre payante, posée juste sous les boutons de téléchargement.
 *
 * C'est là que la personne regarde : elle vient d'imprimer un coloriage pour
 * un enfant. Le bloc avant/après complet (`EtSiCetaitToi`) reste en bas de
 * page ; celui-ci tient en trois lignes et un bouton.
 *
 * Après un téléchargement réussi (`relance`), le texte change sur place pour
 * relancer : ni modale, ni toast. Le texte de relance n'est pas plus long que
 * celui d'origine, donc l'encart ne grandit pas ; et il est sous le titre et
 * les boutons, qui ne bougent pas quoi qu'il arrive. Il n'est pas rendu
 * caché d'avance : pas de texte invisible servi à Google.
 */
export function OffreCreer({
  theme,
  relance,
  origine,
}: {
  /** Pour la mesure, et pour l'angle « Noël » du texte. */
  theme: string;
  /** Un téléchargement vient d'être lancé. */
  relance: boolean;
  /** L'origine mesurée avant la relance (fiche ou hub). */
  origine: OrigineCreer;
}) {
  const accroche =
    theme === "noel"
      ? "Pour Noël, offre un coloriage de ta famille"
      : "Le même dessin, avec tes enfants dedans";

  const prix = formatPrice(PACKS[0].amount);

  return (
    <div className="rounded-card border-2 border-grape bg-grape-soft p-4">
      <div aria-live="polite">
        <p className="font-display font-bold leading-snug">
          {relance ? "Ton coloriage se télécharge." : accroche}
        </p>
        <p className="mt-1 text-sm text-muted">
          {relance
            ? `Et si le prochain, c'était ta famille\u00a0? Aperçu gratuit, puis ${prix} s'il te plaît.`
            : `Envoie une photo, on la dessine au trait. Aperçu gratuit, puis ${prix} si le dessin te plaît.`}
        </p>
      </div>
      {theme === "noel" && (
        <p className="mt-1 text-sm font-semibold">{LIGNE_CARTE_NOEL}</p>
      )}
      <BoutonCreer
        origine={relance ? "apres-telechargement" : origine}
        theme={theme}
        size="md"
        className="mt-3"
      >
        Essayer avec ma photo
        <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
      </BoutonCreer>
    </div>
  );
}
