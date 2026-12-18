# T-042 — Faire du hub `/coloriages/animaux` une vraie page d'entrée, rangée par familles d'animaux

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **pari** : si `/coloriages/animaux` passe d'une liste de 36 vignettes et ~40 mots de texte à une page rangée par familles (ferme, jardin et forêt, savane et jungle, mer, petites bêtes) avec ≥ 450 mots propres, ses impressions GSC passent de **0 (aucune impression sur toute la série, 2026-08-24 → 2026-12-13)** à **≥ 50 en mars 2027**, jugé le 2027-04-05 |
| Chantier roadmap | Après Noël : un site qui vit hors saison ; même recette que le hub Noël (T-008), seul hub qui fasse des impressions (213 en décembre) |
| KPI visé | Impressions GSC mensuelles de `/coloriages/animaux` (`gsc-fetch.js --pages-mensuel`) |
| Objectif servi | Ventes Stripe (encart du hub) ; porte d'entrée des 36 fiches animaux de T-040 / T-041 |
| Créé le | 2026-12-16 par pm-lead (séance rédaction) |
| Estimation | ½ jour |
| Niveau de revue | léger |

## Pourquoi

Mesuré le 2026-12-16 :
- `/coloriages/animaux` est **« Envoyée et indexée »** (`gsc-inspect.js`, crawl du 19/11) mais n'apparaît **dans aucune
  ligne** de la série page × mois de septembre à décembre (`gsc-fetch.js --pages-mensuel 2026-09 → 2026-12`) :
  **0 impression**. Le hub Noël, étoffé par T-008, en fait 213 sur le seul mois de décembre (au 13/12).
- **Texte servi** (curl, `<main>`, 371 mots) : un H1, une phrase de description (« Des coloriages d'animaux gratuits à
  imprimer en A4 : chat, éléphant, papillon, tigre et une trentaine d'autres… »), 36 titres de vignettes « Coloriage X
  à imprimer », une phrase sur l'hiver, l'encart. **Environ 40 mots écrits pour la page**, le reste est répétition de
  titres. Aucun regroupement, aucun repère d'âge, alors que chaque sujet a une `difficulte` dans `themes.ts`.
- `/coloriages` (hub de tous les thèmes, 192 mots servis) est **« Google ne reconnaît pas cette URL »** au 16/12 alors
  qu'il est au sitemap et lié depuis l'accueil : ce ticket n'y touche pas (c'est une question de découverte, pas de
  texte ; signalée au Retour PM, pas un pari de rédaction).

## Quoi

Réécrire le hub du thème `animaux` (texte du thème dans `src/lib/coloriages/themes.ts`, rendu par
`src/app/coloriages/[theme]/page.tsx`, sur le modèle de ce que T-008 a fait pour `noel`, sans changer les autres hubs) :

1. Une introduction de 60 à 100 mots : ce qu'on trouve ici (36 dessins au trait, A4, PDF, gratuits, sans compte).
2. Les 36 fiches **rangées en 4 à 6 familles** avec un `<h2>` chacune (par exemple : à la ferme ; au jardin et dans la
   forêt ; savane et jungle ; dans l'eau ; petites bêtes), chaque famille avec 2 à 4 phrases propres (ce que les
   dessins ont en commun, pour quel âge) puis ses vignettes. Chaque fiche apparaît **une seule fois**.
3. Une section « Par âge » qui s'appuie **uniquement** sur `difficulte` (quels dessins pour les tout-petits, lesquels
   pour les plus grands) : listes générées depuis les données, pas écrites à la main.
4. Garder la phrase « coloriages d'hiver » existante et son lien, l'encart, le JSON-LD existant.

Pas de faits extérieurs nécessaires ; si une phrase en cite un (« le hérisson hiberne »), il est vrai et banal. Aucun
chiffre hors le nombre de dessins réellement servis.

## Critère de fin (vérifiable par le dev, seul)

- [x] En local (build de prod, base semée), `/coloriages/animaux` : 1 `<h1>`, **4 à 6 `<h2>` de familles + 1 « Par âge »**,
      **36 liens fiches distincts** (`grep -oE 'href="/coloriages/animaux/[^"]+"' | sort -u | wc -l`), aucune fiche
      dans deux familles.
      Preuve : `next build` de main (`faa57ad`, worktree) et de la branche (`647c3d3`) sur un Postgres 16 jetable (tmpfs,
      détruit depuis), semé des 79 sujets du dépôt, puis `next start` sur 3491 / 3492. Branche : 1 `<h1>`,
      5 `<h2>` de familles + « Quel coloriage pour quel âge ? » + l'`<h2>` de l'encart, qui existait déjà. 36 liens fiches
      distincts. Fiches par famille, relevées dans le HTML servi : 8 + 7 + 4 + 10 + 7 = 36, aucune dans deux familles.
      Le test `tests/familles-animaux.test.ts` le verrouille côté données.
- [x] Mots propres de la page (texte écrit, hors titres de vignettes, encart et pied de page) avant / après :
      **après ≥ 450**. Comptage et méthode au Retour dev, avec les mots de `<main>` avant / après.
      Preuve : texte écrit pour la page **86 → 724** (texte neuf seul : 638). `<main>` **397 → 1189**. Méthode au Retour dev.
- [x] La section « Par âge » sort de `difficulte` : changer la `difficulte` d'un sujet en local change sa place (preuve
      au Retour dev, puis remis en l'état).
      Preuve : chat passé de `tout-petit` à `ado`, puis rebuild. Le chat quitte la liste « Dès 3 ans » pour « Dès 8 ans »
      (`['chat', 'loup', 'tigre']`), et son badge suit. Valeur remise ensuite ; `git diff` ne montre aucune ligne `difficulte` changée.
- [x] `/coloriages/noel`, `/coloriages/dinosaures`, `/coloriages` et une fiche animaux : HTML normalisé identique
      main / branche.
      Preuve : 6/6 identiques, normalisation faite en retirant les scripts Next et les hash `/_next/static`. Pages comparées :
      `/coloriages/noel`, `/coloriages/dinosaures`, `/coloriages`, `/coloriages/animaux/chat`, `/coloriages/animaux/loup`,
      `/coloriages/noel/sapin-de-noel-facile`.
- [x] `<title>` et meta description du hub relevés avant / après (inchangés, sauf si la meta cite un nombre devenu faux) ;
      canonical inchangé ; sitemap : même nombre de `<loc>`.
      Preuve : le title « Coloriages d'animaux à imprimer · Trait de Famille », la meta description « Des coloriages
      d'animaux gratuits à imprimer en A4 : chat, éléphant, papillon, tigre et une trentaine d'autres… » et le canonical
      `https://trait-de-famille.fr/coloriages/animaux` sont identiques des deux côtés. Sitemap : 99 = 99 `<loc>`.
- [ ] `tsc --noEmit`, `eslint .`, tests et `next build` verts.
      Preuve partielle : `tsc --noEmit` OK ; `vitest run` : 40 passés, 6 ignorés, 0 échec (dont les 2 tests ajoutés) ;
      `next build` OK sur main et sur la branche. **`eslint .` ne s'exécute pas ici** : le plugin `eslint-plugin-react-hooks`
      est introuvable, comme pour T-040 et T-041, et cela ne vient pas du diff. Case laissée vide.

## Hors périmètre

- Le texte des fiches (T-040, T-041), les autres hubs (Noël, dinosaures : jugement T-034 en cours), `/coloriages`.
- Title du hub, nouvelles images, nouveaux sujets, refonte visuelle des vignettes.

## Prérequis

Aucun. Indépendant de T-040 / T-041 (champ du thème, pas des sujets) ; s'ils sont en cours, attendre leur fin pour
éviter le conflit sur `themes.ts`. MEP souhaitée **avant le 2027-01-31**.

## À consigner dans journal.md

- Date et commit de MEP, vérifiés en ligne (curl : les `<h2>` de familles servis).
- Mots propres avant / après ; les familles retenues et leur nombre de fiches.
- Baseline : 0 impression sur la série 2026-08-24 → 2026-12-13, indexée (crawl 19/11).

## Jugement du pari (PM, pas le dev)

- Mesure : `gsc-fetch.js --pages-mensuel trait-de-famille.fr 2027-03 2027-03 <csv>`, ligne `/coloriages/animaux`.
  Visé : ≥ 50. Jugé le 2027-04-05.
- Arrêt : toujours 0 impression en février 2027 ⇒ pari perdu ; on ne réécrit pas le hub dinosaures sur ce modèle.

---

## Règle de rédaction — secrets

On nomme la variable, jamais sa valeur. Voir `_pilotage/templates/ticket.md`.

---

## Retour dev

*(rempli par le dev, en doing/ ou review/ — fait, partiellement fait, bloqué, abandonné ; ce qui s'est révélé faux dans le ticket ; ce que le PM ne peut pas voir)*

**Fait**, à une case près : `eslint .` ne s'exécute pas dans cet environnement. Commit `647c3d3` sur `ticket/T-042`,
ni poussé ni déployé.

Revue adversariale du 2026-12-18 (niveau léger, reviewer-seo seul) : 3 défauts rapportés, 0 retenu et corrigé, 2 mineurs notés, 0 hérité remonté au PM, 1 réfuté.

- **Mineur, noté.** Les textes de famille nomment les animaux. Si l'un d'eux est dépublié, le texte le cite encore
  alors que sa vignette a disparu. Le test vérifie les familles contre `theme.sujets`, pas contre la base. Aucun dessin
  n'est dépublié aujourd'hui.
- **Mineur, noté.** `reviseLe` du hub vaut `2026-12-18T10:00:00+01:00`. Cette heure est passée, donc le sitemap ne
  servira pas de lastmod dans le futur. Il faut la recaler sur la date de MEP, comme les fiches de T-040 et T-041.
- **Réfuté.** Le reviewer contestait « des dizaines de petites cases » sur le papillon. Le champ `colorier` de la fiche
  dit mot pour mot « des dizaines de petites cases ».

### Ce qui a été fait

- `GuideTheme` reçoit deux champs optionnels : `introduction`, où `{nombre}` est remplacé par le nombre de dessins
  servis, et `familles`. `imprimer` et `idees` deviennent optionnels. Le hub Noël garde les siens.
- Le gabarit `[theme]/page.tsx` range les vignettes par famille. Chaque famille a son `<h2>`, et les titres des
  vignettes y deviennent des `<h3>`. Sans familles, la grille plate et ses `<h2>` restent tels quels, d'où un HTML
  inchangé pour les autres hubs.
- Un dessin publié qu'aucune famille ne nomme s'affiche quand même, dans une grille sans titre après les familles.
  Une famille sans dessin publié disparaît.
- La section « Par âge » reprend le bloc de Noël (titre « Quel coloriage pour quel âge ? »). Les listes sont calculées
  depuis `difficulte`.

### Familles retenues

| famille | fiches | mots du texte |
|---|---|---|
| À la maison et à la ferme | 8 (chat, chien, lapin, vache, mouton, cochon, poule, cheval) | 80 |
| Au jardin et dans la forêt | 7 (renard, ours, hérisson, écureuil, hibou, tortue, loup) | 84 |
| Les petites bêtes | 4 (escargot, coccinelle, abeille, papillon) | 63 |
| Savane, jungle et forêts lointaines | 10 (éléphant, panda, girafe, lion, zèbre, singe, perroquet, crocodile, serpent, tigre) | 89 |
| Dans l'eau et au bord de l'eau | 7 (canard, grenouille, flamant rose, dauphin, baleine, pingouin, poisson) | 74 |

Les textes sont écrits d'après les champs `dessin` et `colorier` de chaque fiche, que T-040 et T-041 avaient relus sur
les images, et d'après `difficulte`. Le pingouin n'est toujours pas tranché : le texte dit « l'oiseau de la banquise ».

### Mots propres : méthode

- **Texte écrit pour la page**, compté sur les données (mots = suites de lettres ou de chiffres, apostrophes et traits
  d'union compris).
  - Avant : description 24 + les deux phrases de saison 30 + 32 = **86**. Le ticket disait environ 40 parce qu'il a été
    écrit avant la phrase de Pâques de T-043.
  - Après : 86 + introduction 97 + familles (titres et textes) 390 + par âge 37 + 43 + 38 + titre de section 6 = **724**.
    Texte neuf seul : **638**.
- **Contrôle sur le HTML servi.** On part de `<main>`, sans les titres de vignettes « Coloriage X à imprimer », les
  liens des listes par âge, les badges « Dès N ans » et l'encart. Résultat : 93 → 731. L'écart de 7 mots avec le
  comptage sur les données correspond au fil d'Ariane, à « Gratuit » et au H1.
- **`<main>` entier** : 397 → 1189.

### Ce que le PM ne voit pas

- **Le JSON-LD `CollectionPage` / `ItemList` est nouveau sur ce hub.** Le ticket demandait de « garder le JSON-LD
  existant », mais `/coloriages/animaux` n'en avait pas : le gabarit ne l'émet que pour les thèmes qui ont un guide.
  J'ai suivi le modèle de T-008, donc il apparaît maintenant. Il liste les 36 dessins dans l'ordre d'affichage, et la
  description qu'il porte reste `theme.description`.
- **La meta description, inchangée, dit toujours « une trentaine d'autres »** pour 36 dessins. Le chiffre n'est pas
  faux, je n'y ai pas touché.
- **Les textes de famille contiennent des indications d'âge écrites à la main** (« presque tous dès trois ans »,
  « attend les cinq ans »). Elles sont justes aujourd'hui. Si une `difficulte` change, les listes générées et les badges
  suivent, mais pas ces phrases.
- **Le `reviseLe` du hub est à recaler à la MEP**, avec ceux des fiches de T-040 et T-041. Le gel des déploiements de
  mi-décembre s'applique ; MEP souhaitée avant le 2027-01-31.
- **Le lint ne s'exécute pas dans cet environnement**, indépendamment du diff.

## Validation PM

*(rempli par pm-lead au passage en done/ ou au renvoi en todo/)*

**VALIDÉ** le 2026-12-18 par /valider (agent valideur), sur ad3fe38.

Critères rejoués :
- [atteint] Structure du hub (build local, Postgres jetable, 36 sujets) : 1 h1, 5 h2 de familles + « Quel coloriage pour quel âge ? » + encart ; 36 liens fiches distincts, familles 8+7+4+10+7 = 36 sans doublon ; 39 h3 ; test `tests/familles-animaux.test.ts`.
- [atteint] Mots propres ≥ 450 : textes neufs dans `themes.ts` nettement au-delà (724 annoncé non recompté exactement, ni le « avant » sur main).
- [non vérifiable] « Par âge » généré depuis `difficulte` : code cohérent (`parAge`, `NIVEAUX`), modification + rebuild non rejoués.
- [non vérifiable] HTML identique main / branche (Noël, dinosaures, /coloriages, une fiche) : main non construit ; diff cohérent (grille plate conservée sans `familles`).
- [atteint] title « Coloriages d'animaux à imprimer · Trait de Famille », canonical `/coloriages/animaux` ; title/description intouchés ; sitemap non rejoué.
- [non atteint, déclaré] `eslint .` échoue (plugin react-hooks introuvable) ; `tsc --noEmit` vert, `vitest run` 40 passés / 6 ignorés / 0 échec, `next build` vert.

Périmètre respecté.

Réserves du valideur :
- Le JSON-LD `CollectionPage` est nouveau sur ce hub, alors que le ticket demandait de garder « l'existant ». Le dev le déclare en toute franchise.
- `reviseLe` vaut 2026-12-18T10:00, une heure déjà passée. Il est à recaler à la MEP.
- Les phrases d'âge écrites à la main dans les textes de famille ne suivent pas `difficulte`.
- Le lint ne tourne pas dans cet environnement : c'est une panne d'outillage à traiter à part.
