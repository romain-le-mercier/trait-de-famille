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

- [ ] En local, avec une œuvre débloquée (compte de test, ou crédit offert en base de dev), le bouton produit un PDF
      A4 paysage d'une page. Le dessin est placé comme dans la carte de T-017 : coordonnées mesurées et comparées
      à celles d'une carte de bibliothèque, valeurs dans le Retour dev. Le PDF est joint ou son chemin est donné.
- [ ] Une œuvre **non** débloquée n'a pas le bouton, et aucune route ne sert la carte d'une œuvre non payée. Le
      paywall de T-001 ne bouge pas : `git diff main -- src/lib/server src/app/api` est vide, ou chaque ligne est justifiée.
- [ ] `git grep -n '"carte-perso-telechargee"' src` : présent dans le type `Evenement` et à l'appel.
- [ ] La ligne « carte de Noël » est présente dans le HTML rendu de `/creer` et d'une fiche Noël.
- [ ] Tests et build verts.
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

