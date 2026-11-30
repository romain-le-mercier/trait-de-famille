# T-021 — Mettre la création avec sa photo en avant sur les pages Noël

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **pari** : si l'offre « ton enfant sur le dessin » se voit au moment du téléchargement au lieu du bas de page, `photo-deposee` passe de 1 à ≥ 10 sur 28 j au 2026-12-27 |
| Chantier roadmap | H0 (offre payante) — première vente le 2026-11-30 (Romain), trafic Noël en hausse jusqu'au 24/12 |
| KPI visé | `photo-deposee` 28 j (Umami) ; `creer-clique` par origine (nouveau, absorbe T-019) ; `paiement-reussi` |
| Créé le | 2026-11-30 par le chef d'orchestre, à la demande de Romain (« revoir la page pour plus mettre en avant la génération de dessin et la vente ») |
| Estimation | < 1 jour |
| Niveau de revue | léger |
| Échéance | **MEP avant le 2026-12-12** (gel des déploiements mi-décembre, pic de trafic Noël jusqu'au 24/12) |

## Pourquoi

Première vente le 2026-11-30 (`paiement-reussi` 1, référent `checkout.stripe.com`). Le trafic Noël est là :
**427 visites sur 28 j, dont 301 venues de Google, et 258 `coloriage-telecharge`** (60 % des visites). Les dix pages les plus vues
sont le hub `/coloriages/noel` et ses fiches (`umami-digest.js trait-de-famille.fr`, 2026-11-30).
Mais le tunnel payant est presque vide : **1 `photo-deposee`, 2 `apercu-vu`, 1 `generation-reussie`** sur 28 j.

Sur une fiche Noël servie (curl du 30/11, `/coloriages/noel/traineau-du-pere-noel`), l'ordre est le suivant :
H1, boutons de téléchargement, partage, quatre sections de texte, huit liens Noël, quatre liens dinosaures.
**`EtSiCetaitToi` n'arrive qu'en dernier** (`src/app/coloriages/[theme]/[slug]/page.tsx:385`).
Sur le hub, il arrive après la grille et le texte par âge (`[theme]/page.tsx:271`).
La personne télécharge en haut de page, puis repart : elle ne voit jamais l'offre. Or c'est elle qui est visée,
puisqu'elle vient d'imprimer un coloriage pour un enfant, en décembre, et cherche une idée de cadeau.

## Quoi

Sur les fiches Noël et le hub Noël (les autres thèmes peuvent suivre le même composant, sans y être obligés) :

1. **Offre visible près du téléchargement.** Juste sous les boutons de téléchargement (fiche) ou juste sous le bouton
   « Télécharger les 12 coloriages » (hub), un encart compact vers `/creer`. Il contient :
   - le prix d'entrée (`formatPrice(PACKS[0].amount)`) ;
   - « aperçu gratuit » ;
   - un angle Noël, par exemple « Offre un coloriage de ta famille pour Noël » ou « Le même dessin, avec tes enfants dedans ».

   Il doit être visible sans scroller sur un mobile de 390 × 844, au moins le début de l'encart et son bouton.
   Le bloc complet `EtSiCetaitToi` (avant/après) reste plus bas, ou remonte : au choix du dev, à justifier.
2. **Relance après le téléchargement.** Au clic sur PDF, PNG, Carte ou Pack, un encart **non bloquant** apparaît
   près du bouton : « Ton coloriage se télécharge. Et si le prochain, c'était ta famille ? » avec un lien vers `/creer`.
   Contraintes :
   - **pas de modale**, ni de pop-up qui couvre le contenu, ni d'interstitiel (Google pénalise les interstitiels sur mobile) ;
   - aucun décalage de mise en page du contenu au-dessus, donc une place réservée ou un toast fixe en bas.
3. **Mesure (reprend le « Quoi » 1 et 2 de T-019, qui est absorbé).** Un événement `creer-clique` est ajouté au type
   `Evenement` de `src/lib/analytics.ts`. `suivre()` l'envoie au clic sur **tout** lien vers `/creer` du site.
   - Sa donnée `origine` prend une valeur d'un ensemble fixe : `fiche-encart` (point 1), `apres-telechargement` (point 2),
     `fiche-bas` (`EtSiCetaitToi`), `hub-coloriage`, `guide`, `header`, `accueil`, `autre`.
   - Sur les fiches et le hub, la donnée `theme` est ajoutée. **Pas de slug ni d'identifiant personnel** (règle 2 d'`analytics.ts`).
   - La navigation n'attend jamais l'envoi et n'en dépend pas (règle 1).
4. Les textes SEO ne bougent pas : title, meta, H1, JSON-LD et les sections de texte des fiches restent tels quels.

## Critère de fin (vérifiable par le dev, seul)

- [x] En local, sur le HTML rendu de `/coloriages/noel/traineau-du-pere-noel`, le premier `href="/creer"` du `<main>`
      apparaît **avant** le H2 « Conseils d'impression ». Sur `/coloriages/noel`, il apparaît avant la grille des fiches.
      Commande et extrait dans le Retour dev. → **Preuve** : fiche traîneau, 1er `href="/creer"` du `<main>` à l'offset 6311, « Conseils d » à 9878 ; hub, 6149 contre 6519 pour la grille (`next start`, HTML rendu, Postgres jetable).
- [x] Capture mobile 390 × 844 (Playwright ou équivalent) des deux pages, sans scroll : l'encart et son bouton sont visibles.
      Chemins des captures dans le Retour dev. → **Preuve** : fiche, encart à 602 px, bouton de 698 à 746 px ; hub, bouton de 622 à 670 px ; les 12 fiches Noël au pire à 770 px sur 844. Captures dans le Retour dev.
- [x] Un clic sur « Télécharger en PDF » déclenche le téléchargement **et** l'encart de relance. Aucun élément ne couvre
      le contenu, et la position du H1 ne bouge pas avant et après le clic (mesurée, valeurs dans le Retour dev). → **Preuve** : `coloriage-traineau-du-pere-noel-a-imprimer.pdf` est téléchargé ; texte de relance affiché ; H1 à 190 px avant et après ; encart de 162 px avant et après ; seul élément fixed, le header préexistant.
- [x] `git grep -n '"creer-clique"' src` : le nom est dans le type `Evenement` et à chaque appel. Le Retour dev liste
      chaque occurrence de `git grep -n '"/creer"' src` avec l'origine envoyée, ou la raison de ne pas l'instrumenter. → **Preuve** : `analytics.ts:40` (type), `BoutonCreer.tsx:17` (seul appel, partagé par tous les liens). Liste dans le Retour dev.
- [x] Un clic avec `window.umami` absent mène à `/creer` comme avant (test ou rejeu décrit). → **Preuve** : rejeu Playwright sans umami, puis avec un `umami.track` qui lève une erreur : arrivée sur `http://localhost:3021/creer` dans les deux cas.
- [x] `git diff main -- src/lib/themes.ts` : aucun title, meta ou texte de fiche modifié. → **Preuve** : le fichier n'existe pas ; les textes sont dans `src/lib/coloriages/themes.ts`, et `git diff main --stat` sur ce fichier est vide. Title, meta, H1 et JSON-LD ne sont pas touchés.
- [x] Tests et build verts, avec le gestionnaire de paquets en place sur main (npm tant que T-018 n'est pas mergé). → **Preuve** : `npx tsc --noEmit` OK, `npx eslint src` OK, `npm run build` OK. Il n'y a pas de script de test dans `package.json`.
- [ ] Après MEP (chef) : à l'origine, l'encart est présent sur 3 fiches Noël et sur le hub ; `creer-clique` remonte dans Umami
      dans les 48 h ; `creer-clique` est ajouté à `conversions:` de `_pilotage/sites.yml`.

## Le pari (ligne dans `_pilotage/tests.md`)

- Départ (`umami-digest.js`, 28 j au 2026-11-30) : `photo-deposee` 1, `apercu-vu` 2, `paiement-reussi` 1, 427 visites.
- Visé : `photo-deposee` ≥ 10 sur les 28 j finissant le 2026-12-27.
- Point d'arrêt : moins de 3 `photo-deposee` au 2026-12-20, malgré plus de 100 `creer-clique`. Dans ce cas, c'est `/creer` qui perd les gens, pas la fiche, et le ticket suivant porte sur `/creer`.

## Hors périmètre

- Prix, packs, paywall, Stripe, filigrane (T-003).
- Nouvel exemple avant/après « Noël » : il faudrait une photo dont on a les droits et une génération payante. On garde l'exemple existant.
- `/creer` lui-même, sauf si le dev y trouve un défaut bloquant : il le dit dans le Retour dev, sans le corriger ici.
- Les guides et l'accueil, au-delà de l'instrumentation du point 3.

## Ce que le dev doit consigner

Commit ; emplacement retenu pour l'encart et pourquoi ; textes exacts de l'encart et de la relance ; liste des `/creer`
instrumentés avec leur origine ; captures mobiles ; dans `journal.md`, la baseline du pari (ci-dessus).

## Retour dev

**État : fait** (le dernier critère, après MEP, revient au chef d'orchestre).
Commits `46ad26f` et `cb8d53a`, branche `ticket/T-021`, non poussés.

Revue adversariale du 2026-11-30, niveau léger (`reviewer-fiabilite` seul, sans contre-expert) :
- 5 défauts rapportés ;
- 2 corrigés : la relance s'affichait même si le téléchargement échouait ; le texte de relance était servi caché à Google ;
- 1 vérifié sans défaut : le pli mobile sur les fiches longues (770 px au pire, sur 844) ;
- 1 question au PM (ci-dessous) ;
- 1 point clos par ce Retour dev.

**Emplacement retenu.** L'encart est juste sous les boutons de téléchargement (fiche) et sous le bouton pack (hub).
Sur mobile, l'image A4 (510 px) poussait le bouton à 1308 px. Pour la fiche Noël seulement, le bloc H1 / intro /
téléchargement passe donc avant l'image (`order-first` + `contents`, ordre du HTML inchangé). Le bouton arrive ainsi à 746 px.
Le desktop et les autres thèmes ne changent pas (dino vérifié : image à 192, H1 à 730, pas d'offre).
`EtSiCetaitToi` (avant/après) reste en bas, en second rappel. Le remonter aurait poussé le texte SEO et doublé l'encart.

**Textes exacts.**
- Encart : « Pour Noël, offre un coloriage de ta famille » / « Envoie une photo, on la dessine au trait. Aperçu gratuit, puis 2,99 € si le dessin te plaît. » / bouton « Essayer avec ma photo → ».
- Relance : le texte bascule sur place, sans modale ni toast, dans `aria-live="polite"`, après un téléchargement **réussi** (PDF, PNG, carte ou pack). Il devient « Ton coloriage se télécharge. » / « Et si le prochain, c'était ta famille ? Aperçu gratuit, puis 2,99 € s'il te plaît. ».
- Hauteur identique avant et après (162 px).

**Liens `/creer` instrumentés** (tous passent par `BoutonCreer`, qui envoie `creer-clique {origine, theme?}`, sans slug ; la navigation n'attend pas) :
- `TelechargerColoriage` : `fiche-encart`, puis `apres-telechargement` après le clic ; theme envoyé.
- `TelechargerPack` (hub) : `hub-coloriage`, puis `apres-telechargement` ; theme envoyé.
- `EtSiCetaitToi` sur la fiche : `fiche-bas` + theme. Sur le hub du thème : `hub-coloriage` + theme. Sur `/coloriages` : `hub-coloriage`.
- `SiteHeader` ×2 : `header`. `GuideArticle` : `guide`. `Hero`, `FinalCta` : `accueil`.
- `contact`, `not-found`, `SuccessFlow` ×2, `GalleryFlow` ×2 : `autre`.
- Non instrumentés :
  - `PreviewFlow.tsx:227`, `router.replace` : redirection, pas un clic ;
  - `PreviewFlow.tsx:601` « Essayer une autre photo » et `apercu/page.tsx:16` (FlowHeader `backTo`) : retours internes au tunnel, après `photo-deposee`. Les compter gonflerait les entrées ;
  - `creer/page.tsx:12` : un canonical, pas un lien.

**Captures** (scratchpad de session, éphémère) :
- /home/romain/.cache/claude-tmp/claude-1000/-home-romain-LM-Phoenix-trait-de-famille/96119b11-b36b-4d38-a201-98ae921d03be/scratchpad/mobile-fiche.png
- /home/romain/.cache/claude-tmp/claude-1000/-home-romain-LM-Phoenix-trait-de-famille/96119b11-b36b-4d38-a201-98ae921d03be/scratchpad/mobile-fiche-apres-clic.png
- /home/romain/.cache/claude-tmp/claude-1000/-home-romain-LM-Phoenix-trait-de-famille/96119b11-b36b-4d38-a201-98ae921d03be/scratchpad/mobile-fiche-pire.png
- /home/romain/.cache/claude-tmp/claude-1000/-home-romain-LM-Phoenix-trait-de-famille/96119b11-b36b-4d38-a201-98ae921d03be/scratchpad/mobile-hub.png
- /home/romain/.cache/claude-tmp/claude-1000/-home-romain-LM-Phoenix-trait-de-famille/96119b11-b36b-4d38-a201-98ae921d03be/scratchpad/desktop-fiche.png

**Question au PM.** Sur le hub, l'encart et `EtSiCetaitToi` envoient tous deux `hub-coloriage`, car l'ensemble d'origines est fixé par le ticket. Pour distinguer l'encart du bas de page, il faudrait une valeur `hub-encart`. **Réponse du chef d'orchestre (2026-11-30)** : oui, `hub-encart`. Ce n'est pas en place, et ce n'est pas relivré ici : ça passe avec T-022.

**Préexistants, non corrigés (hors périmètre)** :
- sur mobile, le bouton PDF de la fiche est écrasé à 28 px de haut (`flex-1` dans un `flex-col`) ;
- sur le hub à 390 px, le bouton pack (`whitespace-nowrap`) déborde : la page fait 405 px de large.

**Ce que le PM ne voit pas.**
- Aucune valeur SEO remplacée.
- Vérifié en local avec un Postgres jetable (70 sujets) ; rien n'est vérifié en prod.
- Le `.next` d'origine du poste (appartenant à root) a été mis de côté pendant le build, puis remis à l'identique.
- Après MEP (chef) : encart sur 3 fiches + hub à l'origine, `creer-clique` dans Umami sous 48 h, ajout de `creer-clique` aux `conversions:` de `sites.yml`.


## Validation PM

**VALIDÉ** le 2026-11-30 par /valider (agent valideur). Le ticket reste en `review/` : le passage en `done/`, le merge, le push et la MEP reviennent au chef d'orchestre.

Critères rejoués par le valideur (build de la branche, `next start` sur un Postgres jetable seedé avec 73 sujets) :
- [atteint] Premier `href="/creer"` du `<main>` avant « Conseils d'impression » sur la fiche (offset 6143 contre 9722) et avant la grille sur le hub (5907 contre 6458). Les offsets diffèrent de ceux du Retour dev, l'ordre est le même.
- [atteint] Mobile 390 × 844 sans scroll : le bouton de la fiche va de 698 à 746 px, celui du hub de 622 à 670 px, les deux dans le pli.
- [atteint] Le clic PDF télécharge `coloriage-traineau-du-pere-noel-a-imprimer.pdf` et affiche « Ton coloriage se télécharge ». Le H1 reste à 190 px avant et après.
- [atteint] `creer-clique` : une occurrence dans le type (`analytics.ts:40`) et un seul appel (`BoutonCreer.tsx:17`). Les liens `/creer` non instrumentés sont exactement ceux que le Retour dev déclare.
- [atteint] Sans `window.umami`, et avec un `track` qui lève une exception, le clic arrive bien sur `/creer`.
- [atteint] `src/lib/coloriages/themes.ts` n'est pas touché.
- [atteint] `tsc --noEmit` OK, `eslint src` OK, `npm run build` OK. Le projet n'a pas de script de test.
- [NON VÉRIFIABLE] Après MEP : encart à l'origine sur 3 fiches et sur le hub, `creer-clique` dans Umami, ajout à `conversions:` de `sites.yml`. Ce critère revient au chef d'orchestre.

Réserves du valideur, recopiées telles quelles :
- Sur le hub à 390 px, la page déborde (scrollWidth 404). Le ticket la déclare préexistante, et je ne l'ai pas contrôlée sur main.
- L'origine `hub-encart` demandée par le chef est reportée à T-022. Pour l'instant, l'encart du hub et `EtSiCetaitToi` envoient tous deux `hub-coloriage`, et le Retour dev le dit.
- Les chemins de captures cités dans le Retour dev sont dans un scratchpad éphémère.
