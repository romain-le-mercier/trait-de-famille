"use client";

import type { ComponentProps } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { suivre, type OrigineCreer } from "@/lib/analytics";

type Mesure = {
  /** D'où part le clic. */
  origine: OrigineCreer;
  /** Le thème de la bibliothèque, sur ses fiches et ses hubs. Jamais de slug. */
  theme?: string;
};

function mesurer({ origine, theme }: Mesure) {
  // `suivre` ne lève jamais et n'attend rien : la navigation part tout de
  // suite, que la sonde soit là ou non (règles 1 et 2 d'`analytics.ts`).
  suivre("creer-clique", theme ? { origine, theme } : { origine });
}

/**
 * Le bouton vers `/creer`, compté. Un composant client à part pour que les
 * pages serveur puissent le poser sans devenir clientes elles-mêmes.
 */
export function BoutonCreer({
  origine,
  theme,
  onClick,
  ...rest
}: Mesure & Omit<ComponentProps<typeof ButtonLink>, "href">) {
  return (
    <ButtonLink
      href="/creer"
      onClick={(event) => {
        mesurer({ origine, theme });
        onClick?.(event);
      }}
      {...rest}
    />
  );
}
