"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import { ArrowRight } from "lucide-react";
import { BoutonCreer } from "@/components/BoutonCreer";
import { suivreDesQuePret, type OrigineCreer } from "@/lib/analytics";
import {
  textesEncart,
  tirerVariante,
  VARIANTE_SERVEUR,
  type Variante,
} from "@/lib/abEncart";
import { LIGNE_CARTE_NOEL } from "@/lib/pricing";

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
 *
 * T-031 : les textes dépendent d'une cellule A/B (`abEncart.ts`), tirée après
 * hydratation à chaque affichage, sans rien stocker. Le HTML servi reste celui
 * d'origine (`A-P`), et le lien reste `/creer` tant que rien n'est tiré.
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
  // `null` tant que la cellule n'est pas tirée : on rend alors les textes
  // d'origine, identiques au HTML servi (pas d'écart d'hydratation).
  const [variante, setVariante] = useState<Variante | null>(null);
  const encart = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setVariante(tirerVariante());
  }, []);

  // Le dénominateur : une fois par page, quand l'encart entre à l'écran.
  // La sonde Umami arrive après l'hydratation (`afterInteractive`) : si
  // l'encart est visible avant elle, on attend la sonde (10 s au plus,
  // `suivreDesQuePret`) au lieu de perdre l'événement (revue T-031, même piège que `BoutonCarte`).
  useEffect(() => {
    const element = encart.current;
    if (!variante || !element) return;
    let annuler = () => {};
    const envoyer = () => {
      annuler = suivreDesQuePret("encart-vu", { variante, origine });
    };
    if (typeof IntersectionObserver === "undefined") {
      envoyer();
      return () => annuler();
    }
    const observateur = new IntersectionObserver((entrees) => {
      if (entrees.some((entree) => entree.isIntersecting)) {
        observateur.disconnect();
        envoyer();
      }
    });
    observateur.observe(element);
    return () => {
      observateur.disconnect();
      annuler();
    };
    // `origine` est fixe pour une page : l'encart ne se recompte pas à la relance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variante]);

  return (
    <EncartCreer
      ref={encart}
      variante={variante ?? VARIANTE_SERVEUR}
      tiree={variante !== null}
      theme={theme}
      relance={relance}
      origine={origine}
    />
  );
}

/** Le rendu seul, pour une cellule donnée. Exporté pour les tests. */
export function EncartCreer({
  ref,
  variante,
  tiree = false,
  theme,
  relance,
  origine,
}: {
  ref?: Ref<HTMLDivElement>;
  variante: Variante;
  /** La cellule a été tirée côté client : elle part avec le clic et dans l'URL. */
  tiree?: boolean;
  theme: string;
  relance: boolean;
  origine: OrigineCreer;
}) {
  const textes = textesEncart({ variante, theme, relance });

  return (
    <div ref={ref} className="rounded-card border-2 border-grape bg-grape-soft p-4">
      <div aria-live="polite">
        <p className="font-display font-bold leading-snug">{textes.titre}</p>
        <p className="mt-1 text-sm text-muted">{textes.sousTitre}</p>
      </div>
      {theme === "noel" && (
        <p className="mt-1 text-sm font-semibold">{LIGNE_CARTE_NOEL}</p>
      )}
      <BoutonCreer
        origine={relance ? "apres-telechargement" : origine}
        theme={theme}
        variante={tiree ? variante : null}
        size="md"
        className="mt-3"
      >
        {textes.bouton}
        <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
      </BoutonCreer>
    </div>
  );
}
