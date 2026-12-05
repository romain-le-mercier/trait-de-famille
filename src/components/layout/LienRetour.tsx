"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { avecVariante, varianteDeLaPage } from "@/lib/abEncart";

/**
 * Le lien « retour » du tunnel. T-031 : il garde la cellule A/B de la page
 * (`?v=`), ajoutée après hydratation : le HTML servi garde le lien nu.
 */
export function LienRetour({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const [cible, setCible] = useState(href);
  useEffect(() => {
    // L'accueil n'est pas une étape du tunnel : il reste sans `?v`.
    if (href !== "/") setCible(avecVariante(href, varianteDeLaPage()));
  }, [href]);
  return (
    <Link href={cible} className={className}>
      {children}
    </Link>
  );
}
