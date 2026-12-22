# T-046 — Date de publication distincte des guides, tailles d'impression du guide de Pâques

| | |
|---|---|
| Type | **obligation** (exactitude) : `GuideArticle.tsx:25` donne à `datePublished` la valeur de `updated` ; chaque retouche d'un guide le fait passer pour neuf auprès de Google (signal de fraîcheur faux). Le guide de Pâques propose des « étiquettes pour les paniers » et un « décor de table » sans dire à quelle taille imprimer un PDF A4 pleine page. Objectif servi : packs de crédits (`/creer`), par des guides justes. |
| Écrit le | 2026-12-22, chef d'orchestre (relevé par le dev de T-045) |
| Échéance | MEP avant le 15/02/2027 |

## Quoi
1. Ajouter un champ `published` à chaque guide de `src/lib/guides.ts` (date de première mise en ligne : la plus ancienne connue, par `git log` du fichier de la page), et l'utiliser pour `datePublished` ; `dateModified` garde `updated`.
2. Guide de Pâques, puces « étiquettes » et « décor de table » : indiquer comment imprimer en petit (plusieurs pages par feuille dans la boîte d'impression, taille visée en cm).

## Critère de fin vérifiable
- Sur chaque page `/guides/<slug>` servie, le JSON-LD a `datePublished` ≠ `dateModified` quand le guide a été retouché, et `datePublished` = date de `published`.
- La page de Pâques servie donne une consigne de taille pour les étiquettes et le décor de table.
- Build de production vert.

## Hors périmètre
Tout autre texte des guides, le tri des guides (reste sur `updated`), tout nouveau dessin.

## À consigner
Date de MEP, commit, la table slug → published retenue et sa source.
