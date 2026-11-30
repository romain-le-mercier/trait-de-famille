# T-023 — La carte de Noël à plier aussi dans « Mes coloriages »

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **Pari** (prolonge T-022) : `carte-perso-telechargee` ≥ 5 sur 28 j au 27/12 (baseline 0, T-022 en ligne le 30/11) |
| Objectif servi | KPI nord : ventes Stripe (saison de Noël) |
| Créé le | 2026-11-30 par le chef d'orchestre, sur la réserve du valideur de T-022 |
| Estimation | < 1/2 jour |
| Priorité | Avant le 12/12 |

## Pourquoi

T-022 offre la carte à plier sur /merci seulement. Un acheteur qui quitte /merci sans la télécharger ne peut plus la
récupérer, et le message d'échec de /merci (`SuccessFlow.tsx`, « Réessaie depuis « Mes coloriages » ») renvoie vers une
page qui ne la propose pas : promesse non tenue.

## Quoi

Dans `src/app/mes-coloriages/GalleryFlow.tsx`, pour chaque œuvre payée, le même bouton « Carte de Noël à plier (PDF) »
que /merci (même composant, même libellé saisonnier, même événement `carte-perso-telechargee` avec l'origine
`mes-coloriages`). Absent pour une œuvre non payée.

## Critère de fin vérifiable

- [ ] Une œuvre payée de « Mes coloriages » propose la carte ; le PDF est identique à celui de /merci pour la même œuvre.
- [ ] Une œuvre non payée ne la propose pas, et la route serveur refuse la carte pour elle (diff serveur nul ou testé).
- [ ] L'événement part avec `origine: mes-coloriages`.
- [ ] À 390 px, pas de débordement horizontal sur « Mes coloriages ».
- [ ] tsc, lint, build verts.

## Hors périmètre

- Toute autre mise en page de « Mes coloriages ».
- Les cartes hors Noël.

## Ce que le dev doit consigner

Commit, capture ou relevé à 390 px, et la valeur de `scrollWidth`.

## Retour dev

