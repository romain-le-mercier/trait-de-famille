"use client";

import { ArrowRight } from "lucide-react";
import { BoutonCreer } from "@/components/BoutonCreer";
import type { OrigineCreer } from "@/lib/analytics";
import { cx } from "@/lib/cx";
import { formatPrice, PACKS } from "@/lib/pricing";

/**
 * L'offre payante, posée juste sous les boutons de téléchargement.
 *
 * C'est là que la personne regarde : elle vient d'imprimer un coloriage pour
 * un enfant. Le bloc avant/après complet (`EtSiCetaitToi`) reste en bas de
 * page ; celui-ci tient en trois lignes et un bouton.
 *
 * Après un clic sur un téléchargement (`relance`), le texte change sur place
 * pour relancer. Les deux textes occupent la même case de grille, l'un
 * invisible : l'encart a d'emblée la hauteur du plus long, donc rien ne
 * bouge à l'écran quand il bascule — ni modale, ni toast, ni décalage.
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
  const etats = [
    {
      visible: !relance,
      titre: accroche,
      texte: `Envoie une photo, on la dessine au trait. Aperçu gratuit, puis ${prix} si le dessin te plaît.`,
    },
    {
      visible: relance,
      titre: "Ton coloriage se télécharge.",
      texte: `Et si le prochain, c'était ta famille\u00a0? Envoie une photo : aperçu gratuit, puis ${prix} s'il te plaît.`,
    },
  ];

  return (
    <div className="rounded-card border-2 border-grape bg-grape-soft p-4">
      <div className="grid" aria-live="polite">
        {etats.map(({ visible, titre, texte }) => (
          <div
            key={titre}
            className={cx("[grid-area:1/1]", !visible && "invisible")}
            aria-hidden={!visible}
          >
            <p className="font-display font-bold leading-snug">{titre}</p>
            <p className="mt-1 text-sm text-muted">{texte}</p>
          </div>
        ))}
      </div>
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
