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

- [x] Une œuvre payée de « Mes coloriages » propose la carte ; le PDF est identique à celui de /merci pour la même œuvre. — Preuve : build de prod (copie hors `.next` root) + Chrome headless, œuvre payée 1400×1000 semée en IndexedDB : bouton « Carte de Noël à plier (PDF) » présent ; les deux PDF (galerie, /merci?id=) font 41 998 octets et ne diffèrent que par `/CreationDate` et `/ID` de jsPDF (`diff` des `strings` hors ces deux lignes : vide). Même composant `BoutonCarte`, même fonction `buildColoringCardPdf`, même nom de fichier.
- [x] Une œuvre non payée ne la propose pas, et la route serveur refuse la carte pour elle (diff serveur nul ou testé). — Preuve : carte « Essai » de la galerie = « Débloquer » seul (texte relevé) ; `/merci?id=essai` : 0 bouton carte. `git diff main...HEAD --stat -- src/app/api src/lib/server*` : vide, diff serveur nul ; `reprendreOriginal` refuse côté client un item non `unlocked` (artworks.ts:212).
- [x] L'événement part avec `origine: mes-coloriages`. — Preuve : `window.umami` intercepté, clic sur la carte en galerie → `["carte-perso-telechargee", {"origine":"mes-coloriages"}]` ; /merci (1er tour, avant dédoublonnage) → `{"origine":"merci"}`. **À rejouer sur une œuvre jamais téléchargée en carte** (ou après effacement de `tdf:vu:carte:*`) : l'événement est compté une fois par œuvre et par navigateur.
- [x] À 390 px, pas de débordement horizontal sur « Mes coloriages ». — Preuve : `document.documentElement.scrollWidth` = **390** à 390 px (1280 à 1280 px) ; aucun bouton plus large que sa carte ni tronqué ; /merci 390. Le libellé passe à la ligne dans la colonne étroite (capture 1280 px vue).
- [x] tsc, lint, build verts. — Preuve : `tsc --noEmit` et `npm run lint` sans sortie d'erreur ; `next build` « ✓ Compiled successfully » dans une copie du dépôt (scratchpad), car `npm run build` dans le dépôt échoue en EACCES : `.next/server` et `.next/static` appartiennent à root (build Docker du 16/11), non touchés.

## Hors périmètre

- Toute autre mise en page de « Mes coloriages ».
- Les cartes hors Noël.

## Ce que le dev doit consigner

Commit, capture ou relevé à 390 px, et la valeur de `scrollWidth`.

## Retour dev

**Fait.** Commits 171d262, e070b32, 7026e2c.

- Le bouton de /merci est extrait en `src/components/BoutonCarte.tsx` (libellé saisonnier, garde `unlocked`, reprise serveur, PDF, événement) et posé à l'identique dans `GalleryFlow.tsx`, sous PDF/Supprimer, pleine largeur. `OrigineCarte = "merci" | "mes-coloriages"` dans `analytics.ts`.
- **Changement de mesure, à lire par le PM** : `carte-perso-telechargee` porte désormais `origine` (aussi sur /merci), et n'est compté **qu'une fois par œuvre et par navigateur** (avant : à chaque clic, depuis la MEP de T-022 le 30/11). Bascule à la MEP de T-023. Les fenêtres de T-022 (≥ 3 au 20/12) et T-023 (≥ 5 au 27/12) mélangent donc deux règles ; la nouvelle est la plus sévère (un acheteur qui clique 5 fois ne valide plus le pari seul).
- **Ce que le PM ne peut pas voir** : `umami-digest.js` et `conversions.js` ne lisent pas l'event-data → l'origine n'est lisible par aucun outil autorisé, et le compteur T-022 additionne maintenant les cartes de la galerie à celles de /merci. Pour juger T-023 séparément : faire lire l'event-data par umami-digest, ou un nom d'événement distinct (hors dépôt, `_pilotage/`).
- `.next/` du dépôt appartient à root : `npm run build` local échoue en EACCES (hors périmètre, pas touché).

Revue adversariale du 2026-11-30 (niveau léger, reviewer-fiabilite, deux tours) : 9 défauts rapportés, 5 retenus et corrigés (dédoublonnage par œuvre, message « introuvable », verrou busyId de la carte, œuvre supprimée en cours, clé posée seulement si Umami est chargé), 1 mineur noté, 2 hérités remontés au PM, 1 réfuté (preuves 390 px/build/PDF : fournies ci-dessus).
- Mineur : dans la galerie, `redownload` et `unlock` remettent `busyId` à null sans vérifier qu'il est le leur (code antérieur, hors diff) → le PDF d'une œuvre peut se réactiver pendant que sa carte se prépare ; route idempotente, aucun double débit.
- Hérité : umami-digest/conversions ne lisent pas `origine` (voir plus haut).
- Hérité : changement de règle de comptage en cours de pari T-022 à noter dans `tests.md`.


## Validation PM

**VALIDÉ** le 2026-11-30 par /valider (agent valideur), sur 8122588. Le ticket reste en review/ : le passage en done/, le merge et la MEP reviennent au chef d'orchestre.

Critères rejoués :
- Œuvre payée → carte proposée, PDF identique à /merci : atteint par lecture (BoutonCarte partagé, même `buildColoringCardPdf`, même nom de fichier ; posé pour chaque œuvre dans GalleryFlow). Rendu et PDF de 41 998 octets non rejoués.
- Œuvre non payée → pas de carte, diff serveur nul : atteint (BoutonCarte renvoie null hors `unlocked` ; `git diff main...ticket/T-023 -- src/app/api src/lib` ne touche que analytics.ts, client).
- `origine: mes-coloriages` : atteint par lecture (`suivre("carte-perso-telechargee", { origine })`) ; interception de `window.umami` non rejouée.
- Pas de débordement à 390 px : NON VÉRIFIABLE par le valideur (pas de navigateur) ; `whitespace-normal` + bouton pleine largeur vont dans le sens annoncé.
- tsc / lint : atteints (0 erreur). `next build` non rejoué (réseau TLS bloqué côté valideur, récupération de polices).

Réserves du valideur (recopiées) :
- Les preuves navigateur (PDF identique, événement, 390 px) et le build complet reposent sur le dev. Je les ai seulement recoupées avec le code. Un `curl` ou un rejeu en ligne après la MEP les confirmera.
- Pour le PM, comme le dit le dev : le compteur `carte-perso-telechargee` change de règle à cette MEP (une fois par œuvre et par navigateur, avant : à chaque clic). Aucun digest ne lit `origine`, et le pari T-022 (≥ 3 au 20/12) se mélange donc avec T-023 (≥ 5 au 27/12). À noter dans `tests.md`.
- `.next/` appartient à root dans le dépôt, donc `npm run build` y échoue en EACCES. Hors périmètre.
