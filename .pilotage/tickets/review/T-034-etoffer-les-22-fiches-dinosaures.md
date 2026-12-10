# T-034 — Étoffer les 22 fiches dinosaures : sortir du contenu mince hors saison

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **pari** : si les 22 fiches dinosaures passent de ~30 à ~180 mots propres au dessin, alors **≥ 15 / 22 sont indexées au 2027-02-15** (gsc-inspect) et leurs impressions passent de **53 sur 90 j au 27/11** à **≥ 150 sur les 28 j finissant le 2027-02-28** (GSC) |
| Chantier roadmap | Après Noël : un site qui vit hors saison (le trafic de décembre est à 94 % sur les fiches Noël) |
| Objectif servi | Ventes Stripe (1 achat au 07/12) : l'encart « Et si c'était ton enfant ? » de chaque fiche ne vend que si la fiche reçoit des visites hors Noël ; pages indexées (cible 60 / 90) |
| Créé le | 2026-12-07 par pm-lead (mise à plat du portefeuille, Romain : « se concentrer sur le low value content ») |
| Estimation | < 1 jour (22 textes, image sous les yeux) |
| Niveau de revue | léger |

## Pourquoi

Mesuré par curl le 07/12 : une fiche dinosaure ou animaux fait **171 à 183 mots** de page, dont deux phrases propres au
dessin (~30 mots) ; le reste est le gabarit commun (62 % de texte commun entre deux fiches animaux, shingles de 5 mots).
C'est la définition du contenu mince, et ces 58 fiches font 60 % du sitemap (98 URL). Sur 90 j au 27/11, les
22 fiches dinosaures ne portent que **53 impressions et 1 clic** (12 fiches vues), quand les 12 fiches Noël étoffées
(T-007) en portent 3 777. Indexation des dinosaures : 3 / 22 au 04/11 (T-014, jugé le 15/12 sur le seul maillage).
On commence par les dinosaures parce que leur indexation est mesurée ; les 36 fiches animaux suivront si le pari prend.

## Quoi

Pour les 22 sujets du thème `dinosaures` de `src/lib/coloriages/themes.ts`, ajouter deux ou trois courtes sections
rendues sur la fiche, sur le modèle de T-007 :
- **Ce que montre le dessin** : écrit d'après **l'image publiée**, regardée par le dev, pas d'après le `nom` ;
- **Pour le colorier** : zones, âge annoncé par `difficulte`, idées de couleurs ;
- **Une idée d'activité** (au lieu de `ideeNoel`, champ à nommer par le dev) : un usage concret hors saison
  (anniversaire dinosaure, jour de pluie, avec le guide existant `/guides/anniversaire-enfant-coloriage`).
Une phrase factuelle sur l'animal est permise si elle est vraie et banale (période, régime) ; aucune affirmation
douteuse, aucun chiffre de taille ou de poids non sourcé.

## Critère de fin (vérifiable par le dev, seul)

- [x] En local, les 22 fiches affichent les sections ; une fiche Noël et une fiche animaux : HTML inchangé.
      Preuve : builds de prod `main` (16c5128, worktree) et `ticket/T-034` (c415d54) côte à côte (`next start` :3402 / :3401), même Postgres 16 jetable (tmpfs, détruit) semé des 79 fiches du sitemap de prod. `<h2>` « Ce que montre le dessin », « Pour le colorier », « Une idée d'activité » sur 22/22 fiches dinosaures. HTML normalisé (scripts et chemins `_next` retirés, JSON-LD gardé) identique main/branche sur **57/57** fiches Noël + animaux (pas seulement une de chaque).
- [x] Mots de texte propre par fiche avant / après, pour les 22 (après ≥ 150 mots propres, hors gabarit).
      Preuve : propre = `intro` + `dessin` + `colorier` + `ideeActivite`, comptés dans `themes.ts` ; avant = `intro` seule (25-35 mots). Après : **180 à 207** (min famille-de-dinosaures 180). Tableau par fiche ci-dessous, avec les mots de `<main>` (build local).
- [x] Texte commun entre deux fiches dinosaures (shingles de 5 mots, page entière) : avant / après, en baisse.
      Preuve : 231 paires, texte de la page entière (balises et scripts retirés), part des shingles communs rapportée à la plus petite page : moyenne **73,4 % → 44,4 %**, max **84,8 % → 50,7 %**.
- [x] Les 22 textes au Retour dev (ou le diff cité), avec une ligne de relecture « vu sur l'image » par fiche.
      Preuve : textes : `git show 0c04cb7 -- src/lib/coloriages/themes.ts`. Les 22 images de prod (`/coloriages/image/coloriage-<slug>-a-imprimer.jpg`) relues le 09/12 face au texte `dessin` : liste « vu sur l'image » ci-dessous.
- [x] Title, meta, canonical, JSON-LD et nombre d'URL du sitemap inchangés.
      Preuve : `<title>`, meta description, canonical et JSON-LD identiques main/branche sur 22/22 ; sitemap **98 = 98** `<loc>`. Seul `<lastmod>` des 22 dinos change (2026-11-0x → 2026-12-09T00:27:28Z, `reviseLe`), voulu.

## Hors périmètre

- Les 36 fiches animaux (ticket suivant, si ≥ 15 / 22 au 15/02).
- Titles, metas, nouvelles images, nouveaux sujets.
- Le maillage (T-014, déjà en ligne).

## Prérequis

**MEP après le 2026-12-15** (jugement de T-014 sur le maillage seul, pour ne pas mélanger les deux effets) et après
T-033. Développement possible avant.

## À consigner dans journal.md

- Date et commit de MEP, vérifiés en ligne.
- Mots propres avant / après par fiche ; taux de texte commun avant / après.
- Baseline : 53 imp. / 1 clic sur 90 j au 27/11 (12 fiches vues sur 22) ; indexation relevée par gsc-inspect à la MEP.

---

## Règle de rédaction — secrets

On nomme la variable, jamais sa valeur. Voir `_pilotage/templates/ticket.md`.

---

## Retour dev

**État : fait.** Commits `0c04cb7` (textes + section) et `c415d54` (`reviseLe`), branche `ticket/T-034`.

- Champ ajouté : `ideeActivite` (+ `lienIdeeActivite`) dans `Sujet`, rendu sous le titre « Une idée d'activité » dans `src/app/coloriages/[theme]/[slug]/page.tsx` ; absent des fiches Noël et animaux, donc sans effet sur elles.
- Liens internes posés : t-rex et volcan-et-dinosaures → `/guides/anniversaire-enfant-coloriage` ; tricératops et parasaurolophus → `/guides/activites-enfants-jour-de-pluie` ; famille-de-dinosaures → `/guides/cadeau-grands-parents` (guides existants).
- Faits sur l'animal limités à la période et au régime (Jurassique/Crétacé, herbivore/carnivore), plus « on pense que le vélociraptor portait des plumes ». Pas de taille ni de poids.

### Mots propres par fiche (avant = intro ; après = intro + 3 sections) et mots dans `<main>`

| fiche | propre avant | propre après | `<main>` main → branche |
|---|---|---|---|
| dinosaure | 31 | 196 | 213 → 395 |
| t-rex | 31 | 200 | 217 → 405 |
| diplodocus | 33 | 199 | 218 → 409 |
| triceratops | 30 | 207 | 211 → 406 |
| stegosaure | 34 | 194 | 218 → 400 |
| velociraptor | 25 | 199 | 209 → 402 |
| brachiosaure | 35 | 200 | 216 → 399 |
| spinosaure | 31 | 196 | 212 → 395 |
| ankylosaure | 29 | 193 | 210 → 395 |
| parasaurolophus | 27 | 190 | 209 → 390 |
| pteranodon | 30 | 199 | 214 → 402 |
| iguanodon | 26 | 190 | 209 → 394 |
| allosaure | 25 | 186 | 208 → 390 |
| mosasaure | 33 | 200 | 218 → 405 |
| plesiosaure | 33 | 198 | 216 → 402 |
| dimetrodon | 28 | 202 | 212 → 406 |
| archeopteryx | 29 | 192 | 211 → 395 |
| bebe-dinosaure | 32 | 200 | 218 → 407 |
| oeuf-de-dinosaure | 33 | 194 | 218 → 401 |
| squelette-de-dinosaure | 26 | 185 | 213 → 388 |
| volcan-et-dinosaures | 30 | 191 | 221 → 403 |
| famille-de-dinosaures | 26 | 180 | 212 → 380 |

### Vu sur l'image (relu le 2026-12-09, image de prod sous les yeux)

- dinosaure : debout, piques arrondies tête→queue, aucun décor ✔
- t-rex : gueule ouverte, langue, taches rondes, fougères et cailloux ✔
- diplodocus : cou en arc vers l'arbre à droite, tronc évasé ✔
- triceratops : trois cornes, bec, collerette à pointes, chemin sinueux ✔
- stegosaure : vers la gauche, plaques striées, pointes de queue, plantes et cailloux ✔
- velociraptor : course vers la droite, rayures, grande griffe, montagnes et palmes ✔
- brachiosaure : cou dressé, queue enroulée en bas à droite, seule une ligne de sol ✔
- spinosaure : voile à rayons, queue en crochet, ruisseau et rochers ✔
- ankylosaure : plaques à pointes, massue à deux bosses levée ✔
- parasaurolophus : crête en arc, nuages, collines, sentier ✔
- pteranodon : une aile haute à droite, une basse à gauche, nuages ✔
- iguanodon : pouce levé, grandes feuilles, rochers ✔
- allosaure : vers la gauche, cornes sur le crâne, sol caillouteux seul ✔
- mosasaure : enroulé, bulles, algues et corail, cadre autour de la page ✔
- plesiosaure : cou rayé, tête vers la gauche, palmiers, soleil en haut à droite ✔
- dimetrodon : à quatre pattes, voile festonnée, carré de terre ✔
- archeopteryx : perché, baies, longue queue emplumée ✔
- bebe-dinosaure : coquille en chapeau, tache sur la joue, éclats au sol ✔
- oeuf-de-dinosaure : trois œufs dans un nid, tête à bec dans celui du milieu ✔
- squelette-de-dinosaure : T-Rex monté sur deux tiges et un socle ✔
- volcan-et-dinosaures : tricératops + long cou, volcan qui fume ✔
- famille-de-dinosaures : un grand long cou, deux bébés en bas à droite ✔

### Ce que le PM ne voit pas

- **`reviseLe` = 2026-12-09T01:27:28+01:00** (date du commit de texte, règle du champ). La MEP est prévue après le 15/12 : à recaler à la date de MEP au moment de la mise en ligne, comme pour T-033, sinon le sitemap annonce une révision antérieure à la mise en ligne. Les 22 valeurs étant identiques, le hub `/coloriages/dinosaures` prend la même date.
- `pnpm lint` ne tourne pas dans cet environnement : `eslint-plugin-react-hooks` est introuvable depuis `eslint-config-next`. C'est indépendant du diff, à remonter. `pnpm typecheck` passe, et `pnpm test` aussi (38 passés, 6 ignorés).
- Le premier `pnpm build` a échoué sur `next/font` (Google Fonts). Le second est passé sans aucun changement : c'était transitoire.

Revue adversariale du 2026-12-09 (niveau léger, `reviewer-seo` seul) : 2 défauts rapportés, 0 retenu et corrigé, 2 mineurs notés, 0 hérité, 0 réfuté.
- Mineur : les 22 `lastmod` sont identiques et antérieurs à la MEP. Pas de correction possible avant de connaître la date de MEP ; à recaler à la MEP (voir plus haut).
- Mineur : les sections `colorier` partagent des tournures (« annoncé dès cinq ans », « herbivore du Jurassique »). Le texte commun de page entière, mesuré, baisse de 73,4 % à 44,4 %, et le critère est tenu. Laissé tel quel.

## Validation PM

**VALIDÉ** le 2026-12-09 par /valider (agent valideur), sur la branche `ticket/T-034` (commit 85af59c).
Le ticket reste en `review/` : le passage en `done/`, le merge, le push et la MEP reviennent au chef d'orchestre.

Critères rejoués :
- Sections sur les 22 fiches, HTML Noël et animaux inchangé : atteint pour l'essentiel. La comparaison 57/57 n'a pas été rejouée. Elle est remplacée par la lecture du diff : `page.tsx` ajoute une seule entrée « Une idée d'activité » à une liste déjà filtrée sur `!!texte`. `ideeActivite` est présent sur 22 sujets seulement, et `ideeNoel` n'est pas touché.
- ≥ 150 mots propres par fiche : atteint. Le recomptage du valideur donne 180 à 210 mots, minimum 180 (famille-de-dinosaures).
- Texte commun 73,4 % → 44,4 % : non rejoué, parce qu'il faut les pages rendues. Le diff va dans le sens annoncé.
- 22 textes avec relecture « vu sur l'image » : atteint. Les faits se limitent à la période, au régime et aux plumes, sans taille ni poids.
- Title, meta, canonical, JSON-LD et sitemap inchangés : atteint, constaté indirectement. Seul `lastmod` bouge, par `reviseLe`. `pnpm typecheck` passe. `pnpm test` : 38 réussis, 6 ignorés.
- Guides cités existants : atteint (anniversaire-enfant-coloriage, activites-enfants-jour-de-pluie, cadeau-grands-parents).

Réserves du valideur, recopiées telles quelles :
- `reviseLe` vaut 2026-12-09, avant la MEP prévue après le 15/12. Il faudra le recaler à la date de MEP, comme le ticket l'indique déjà.
- `pnpm lint` ne tourne pas dans cet environnement (`eslint-plugin-react-hooks` introuvable). Le dev l'a signalé, et ce n'est pas lié au diff.
- La comparaison HTML 57/57 et la mesure de texte commun ne sont pas rejouées par moi. Elles reposent sur la déclaration du dev.

## Validation
Valideur (/valider, le 2026-12-10) : **VALIDÉ** — 22 sujets dinosaures, 180 à 210 mots propres ; diff limité à page.tsx (+1) et themes.ts (+180, 0 suppression) ; typecheck OK, 38 tests passés. Non rejoués : HTML 57/57 et texte commun 44,4 % (build avec Postgres). **MEP après le 2026-12-15** : avant le merge, recaler les 22 `reviseLe` sur la date de MEP et rejouer le build comparé main / branche.
