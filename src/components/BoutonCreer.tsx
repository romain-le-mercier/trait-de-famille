"use client";

import type { ComponentProps } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { avecVariante, type Variante } from "@/lib/abEncart";
import { suivre, type OrigineCreer } from "@/lib/analytics";

type Mesure = {
  /** D'où part le clic. */
  origine: OrigineCreer;
  /** Le thème de la bibliothèque, sur ses fiches et ses hubs. Jamais de slug. */
  theme?: string;
  /**
   * T-031 : la cellule A/B de l'encart, une fois tirée côté client. Elle part
   * avec le clic et dans l'URL (`/creer?v=…`) ; absente, le lien reste `/creer`.
   */
  variante?: Variante | null;
};

function mesurer({ origine, theme, variante }: Mesure) {
  // `suivre` ne lève jamais et n'attend rien : la navigation part tout de
  // suite, que la sonde soit là ou non (règles 1 et 2 d'`analytics.ts`).
  suivre("creer-clique", {
    origine,
    ...(theme ? { theme } : {}),
    ...(variante ? { variante } : {}),
  });
}

/**
 * Le bouton vers `/creer`, compté. Un composant client à part pour que les
 * pages serveur puissent le poser sans devenir clientes elles-mêmes.
 */
export function BoutonCreer({
  origine,
  theme,
  variante,
  onClick,
  ...rest
}: Mesure & Omit<ComponentProps<typeof ButtonLink>, "href">) {
  return (
    <ButtonLink
      href={avecVariante("/creer", variante)}
      onClick={(event) => {
        mesurer({ origine, theme, variante });
        onClick?.(event);
      }}
      {...rest}
    />
  );
}
