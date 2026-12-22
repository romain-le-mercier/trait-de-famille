# T-045 — Corriger la consigne de pliage du guide de Pâques

| | |
|---|---|
| Type | **obligation** (exactitude) : `/guides/coloriages-de-paques` dit de plier le PDF A4 en deux avec le dessin sur la face ; le pli tombe au milieu du dessin. Un parent qui suit la consigne rate sa carte. Objectif servi : packs de crédits Stripe (`/creer`), par la confiance dans nos guides. |
| Écrit le | 2026-12-22, chef d'orchestre (relevé par le dev de T-044, confirmé par le valideur) |
| Échéance | MEP avant le 15/02/2027 (saison de Pâques : recherches dès mars) |

## Quoi
Remplacer, dans le guide de Pâques, la consigne de pliage par la méthode du guide `carte-de-saint-valentin-a-colorier` (T-044). Rien d'autre dans la page.

## Critère de fin vérifiable
- La page servie `/guides/coloriages-de-paques` ne contient plus la consigne « plier en deux, dessin sur la face » ; elle décrit la méthode de T-044 (même logique de placement du dessin par rapport au pli).
- `updated` de ce guide dans `src/lib/guides.ts` = date de MEP.
- Build de production vert.

## Hors périmètre
Tout autre texte du guide, tout nouveau dessin, les autres guides.

## À consigner
Date de MEP, commit, ancienne phrase remplacée (citée), nouvelle phrase.
