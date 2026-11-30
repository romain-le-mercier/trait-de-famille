# T-022 — Ton coloriage personnel en carte de Noël à plier

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **pari** : si le coloriage fait depuis sa photo se télécharge aussi en carte de Noël à plier, et que l'offre le dit, l'achat devient un cadeau. `paiement-reussi` passe de 1 au 30/11 à ≥ 10 entre le 01/11 et le 15/12 (cible retenue du KPI nord), dont ≥ 3 cartes perso téléchargées |
| Chantier roadmap | H0 (offre payante), KPI nord réactivé le 2026-11-30 |
| KPI visé | `paiement-reussi` (Umami) ; nouvel événement `carte-perso-telechargee` |
| Créé le | 2026-11-30 par le chef d'orchestre, à la demande de Romain (« pousser rapidement pour la saison ») |
| Estimation | < 1/2 jour |
| Niveau de revue | léger |
| Priorité | **Après T-021**, qui modifie les mêmes encarts. **MEP avant le 2026-12-12.** |

## Pourquoi

La carte de Noël à plier existe déjà pour les 12 coloriages Noël de la bibliothèque (T-017) : `format=carte` dans
`src/components/coloriages/TelechargerColoriage.tsx`, PDF A4 paysage construit dans le navigateur, rien côté serveur.
Le coloriage **acheté**, lui, ne se télécharge qu'en PDF A4 ou en PNG (`src/app/merci/SuccessFlow.tsx:135`).

En décembre, « ta famille en coloriage » se vend mieux comme **cadeau** : une carte que les enfants colorient puis
envoient aux grands-parents. C'est le même dessin dans une mise en page qui existe déjà, sans nouveau produit et
sans nouveau prix.

## Quoi

1. Dans `SuccessFlow`, après l'achat ou le déblocage, un troisième bouton « Carte de Noël à plier (PDF) » produit le
   dessin acheté dans la même mise en page que la carte de T-017 : même fonction, factorisée si besoin, sans copie.
   La photo d'origine ne s'y trouve pas, seulement le dessin.
2. Un événement `carte-perso-telechargee` est envoyé par `suivre()` au clic. Il ne porte aucune donnée personnelle et
   n'identifie pas l'œuvre.
3. La carte est mentionnée là où l'offre est vendue : l'encart de T-021, `EtSiCetaitToi` et `/creer`. Une ligne
   suffit, par exemple « Aussi en carte de Noël à plier, à colorier et à offrir ». Pas de nouvelle page.
4. Le bouton reste visible jusqu'au 2027-01-06 au moins. Le dev dit s'il le laisse toute l'année (une carte de vœux
   sert aussi aux anniversaires) ou s'il le date : au choix du dev, à justifier.

## Ajouts du 2026-11-30 (chef, réserves de T-021 et T-005)

5. Origine `hub-encart` pour `creer-clique` : l'encart du hub Noël (T-021), distinct de `hub-coloriage` (bas de page).
6. Le hub `/coloriages/noel` déborde à 390 px de large (scrollWidth 404, valideur de T-021) : le ramener à 390.
7. `/guides/carte-de-noel-a-colorier` affiche aussi les sujets non publiés, sans lien, et sa meta porte « 12 dessins »
   en dur (session T-005). Correction : n'afficher que les fiches publiées, et compter le nombre depuis la base.
   Critère : avec un sujet en brouillon en local, il n'apparaît pas sur le guide, et le nombre de la meta suit.

## Critère de fin (vérifiable par le dev, seul)

- [x] En local, avec une œuvre débloquée (compte de test, ou crédit offert en base de dev), le bouton produit un PDF
      A4 paysage d'une page. Le dessin est placé comme dans la carte de T-017 : coordonnées mesurées et comparées
      à celles d'une carte de bibliothèque, valeurs dans le Retour dev. Le PDF est joint ou son chemin est donné.
      → **Preuve** : galerie simulée sous Chrome headless (store + IndexedDB, œuvre `unlocked: true`), `/merci?id=u1`,
      clic « Carte de Noël à plier (PDF) ». PDF : 1 page, MediaBox `0 0 841.89 595.28` (A4 paysage). Coordonnées dans
      le Retour dev. Fichiers : `/home/romain/.cache/claude-tmp/claude-1000/-home-romain-LM-Phoenix-trait-de-famille/3024a620-f5c2-4fe2-98e4-c9319da2c854/scratchpad/dl/perso-u1.pdf`, `perso-u2.pdf`,
      et la carte de bibliothèque `coloriage-traineau-du-pere-noel-a-imprimer-carte-a-plier.pdf` (même dossier).
- [x] Une œuvre **non** débloquée n'a pas le bouton, et aucune route ne sert la carte d'une œuvre non payée. Le
      paywall de T-001 ne bouge pas : `git diff main -- src/lib/server src/app/api` est vide, ou chaque ligne est justifiée.
      → **Preuve** : `/merci?id=l1` (œuvre `unlocked: false`) : boutons `PDF`, `PNG`, `Partage`, pas de carte.
      `download("carte")` refuse aussi sans `debloque`. La carte est fabriquée dans le navigateur, aucune route.
      `git diff main -- src/lib/server src/app/api | wc -l` → 0.
- [x] `git grep -n '"carte-perso-telechargee"' src` : présent dans le type `Evenement` et à l'appel.
      → `src/app/merci/SuccessFlow.tsx` (appel, après `downloadBlob`) et `src/lib/analytics.ts:42` (type). Au rejeu
      avec un `umami.track` espion : `["carte-perso-telechargee", null]` une fois par carte, sans donnée.
- [x] La ligne « carte de Noël » est présente dans le HTML rendu de `/creer` et d'une fiche Noël.
      → `curl localhost:3022<url> | grep -c 'Aussi en carte de Noël à plier'` : `/creer` 1,
      `/coloriages/noel/traineau-du-pere-noel` 3 (encart, bloc du bas, charge RSC), `/coloriages/noel` 3,
      `/coloriages/animaux` 0.
- [x] Tests et build verts.
      → pas de suite de tests dans le projet ; `tsc --noEmit` OK, `eslint .` OK, `next build` OK (dans une copie du
      dépôt : le `.next` du dépôt contient des fichiers root du 16/11, je n'y ai pas touché).
- [ ] Après MEP (chef) : la ligne est présente à l'origine sur `/creer`, et `carte-perso-telechargee` est ajouté à
      `conversions:` de `_pilotage/sites.yml`.

## Hors périmètre

- Nouveau prix, nouveau produit Stripe, carte cadeau prépayée : ce sont des décisions d'argent, à Romain.
- Impression et envoi postal.
- Changer la carte de bibliothèque de T-017.

## Ce que le dev doit consigner

Commit ; fonction de mise en page partagée ou non, et pourquoi ; textes ajoutés et où ; baseline dans `journal.md`
(`paiement-reussi` 1 au 2026-11-30, 0 carte perso).

## Retour dev

**État : fait.** Commits `08990f4`, `5fb4792` sur `ticket/T-022`, non poussés.

- **Mise en page partagée** : oui, `buildColoringCardPdf` de `src/lib/pdf.ts` (T-017) est appelée telle quelle par
  `SuccessFlow`, aucune copie, la carte de bibliothèque n'a pas bougé.
- **Coordonnées mesurées** (matrice `cm` de l'image, en pt, A4 paysage 841,89 × 595,28) :
  carte bibliothèque (image 1024²) `347,24 × 347,24 à (466,30 ; 124,02)` ; carte perso, image 1024²
  **identique** `347,24 × 347,24 à (466,30 ; 124,02)` ; carte perso paysage 1400 × 1000 : `347,24 × 248,03 à
  (466,30 ; 173,62)`, même largeur et même origine x, centrée en hauteur. Le dessin occupe la moitié droite.
- **Bouton toute l'année, libellé daté** : la carte sert aussi aux anniversaires. Le bouton reste ; il s'appelle
  « Carte de Noël à plier (PDF) » du 1er novembre au 6 janvier, « Carte à plier (PDF) » ensuite (`libelleCarte`).
  N'apparaît que pour une œuvre `unlocked` : `/merci?id=` sait aussi afficher un essai verrouillé.
- **Événement compté une fois la carte produite**, pas au clic (écart volontaire au « au clic » du ticket, après la
  revue) : un échec répété aurait validé seul le « ≥ 3 cartes ».
- **Texte ajouté** : « Aussi en carte de Noël à plier, à colorier et à offrir. » (`LIGNE_CARTE_NOEL`, `src/lib/pricing.ts`),
  dans `OffreCreer` (encart T-021, thème Noël), `EtSiCetaitToi` (thème Noël : fiches et hub Noël) et `/creer`
  (sous « Une photo nette… »). **Non datée** : `/creer` est rendue au build. **À retirer au premier déploiement après
  le 6 janvier** (une ligne à supprimer dans `pricing.ts` et ses trois appels) : à inscrire dans la ROADMAP, le PM.
- **hub-encart** : `TelechargerPack` envoie désormais `hub-encart` ; `hub-coloriage` reste au bloc du bas et à
  l'index. Les tableaux qui lisaient `hub-coloriage` pour l'encart doivent ajouter la nouvelle valeur.
- **Débord 390 px** : c'était le bouton du pack (« Télécharger les 21 coloriages (PDF A4) », insécable). Libellé
  autorisé à passer à la ligne. scrollWidth à 390 px : `/coloriages/noel` 404 → **390** ; fiche, `/creer`, guide : 390.
- **Guide cartes** : n'affiche que les fiches publiées (plus de vignettes sans lien) ; meta, JSON-LD et corps
  comptent depuis la base (`{nombre}` dans `guides.ts`, pluriel géré). Avec `etoile-de-noel` en brouillon :
  meta « 20 dessins », `numberOfItems` 20, aucune trace d'étoile ; publiée : « 21 dessins », lien présent.
  L'extrait de l'index des guides disait « Douze dessins » : passé à « Les dessins », sans nombre (même défaut).
- **Ce que le PM ne voit pas** : le message d'erreur de `/merci` renvoie vers « Mes coloriages », qui ne donne pas la
  carte. Pour la carte, il dit maintenant « réessaie dans un instant ». Un acheteur qui quitte `/merci` sans cliquer,
  ou l'acheteur du 30/11, **ne peut plus obtenir sa carte** : le bouton dans la galerie (`GalleryFlow`) est hors
  ticket, et c'est un ticket utile pour tenir la promesse affichée.
- Préexistant, non touché : `/merci?id=<essai verrouillé>` propose PDF et PNG de l'aperçu filigrané.
- Vérifié en local seulement (Postgres jetable, port 55499, supprimé en fin de session). Rien en prod.
- Baseline : `paiement-reussi` 1 au 2026-11-30, 0 carte perso.

Revue adversariale du 2026-11-30 (niveau léger, reviewer-fiabilite seul) : 5 défauts rapportés, 4 retenus et corrigés
(carte comptée avant d'exister ; message d'erreur vers une page sans carte ; commentaire « daté » faux ; pluriel
de la meta à 1), 0 mineur, 1 hérité remonté au PM (carte absente de « Mes coloriages »), 1 réfuté (débord non
mesuré : mesuré, 390).

## Validation PM

**VALIDÉ** le 2026-11-30 par /valider (agent valideur), sur `ticket/T-022` @ 1ff6884. Reste en `review/` : passage en `done/`, merge, push et MEP au chef d'orchestre.

Critères rejoués :
- [atteint] PDF A4 paysage d'une page, placé comme la carte de T-017 : les trois PDF joints ont `/Count 1`, MediaBox 841,89 × 595,28 ; matrices `cm` identiques à la carte de bibliothèque (perso-u1 : 347,24 × 347,24 à 466,30 ; 124,02 ; perso-u2 paysage : 347,24 × 248,03 à 466,30 ; 173,62). `buildColoringCardPdf` appelée sans copie. Clic non rejoué en navigateur.
- [atteint] Pas de bouton sans `debloque`, `download("carte")` refuse aussi ; `git diff main -- src/lib/server src/app/api | wc -l` → 0, aucune route.
- [atteint] `carte-perso-telechargee` : `SuccessFlow.tsx:177` (sans donnée) et `analytics.ts:42` ; compté une fois la carte produite (écart déclaré).
- [atteint] Ligne carte dans `UploadFlow` (/creer), `EtSiCetaitToi` et `OffreCreer`, limitée au thème Noël pour les deux derniers ; `curl` non rejoués (pas de serveur, Postgres requis).
- [atteint] `tsc --noEmit` code 0, `eslint src` muet ; pas de suite de tests ; `next build` non relancé.
- [non vérifiable avant MEP] Ligne à l'origine sur `/creer` et `carte-perso-telechargee` dans `conversions:` de `sites.yml` : au chef après déploiement.
- [atteint] Ajouts 5 à 7 : origine `hub-encart` ; débord 390 px (mesure du dev, non rejouée) ; guide cartes limité aux publiés, meta/JSON-LD au nombre publié avec pluriel (non rejoué en base).

Réserves du valideur (telles quelles) :
- Une carte perso ne s'obtient que sur `/merci`. Elle n'est pas dans « Mes coloriages » (`GalleryFlow`), donc l'acheteur du 30/11 ou celui qui quitte la page ne peut plus la récupérer. Le dev le signale et propose un ticket. C'est à écrire avant la MEP, sinon la promesse affichée n'est pas tenue.
- La ligne « Aussi en carte de Noël… » n'est pas datée. Il faut l'inscrire dans la ROADMAP pour la retirer après le 06/01 (`LIGNE_CARTE_NOEL` dans `pricing.ts`).
- Le libellé du bouton (`libelleCarte`) dépend de l'horloge du navigateur de l'acheteur. Pas de gravité.
- Pour le chef : `hub-encart` est une nouvelle valeur d'origine. Les tableaux de bord qui lisent `hub-coloriage` pour l'encart doivent l'ajouter.
