# T-041 — Étoffer 18 fiches animaux (sauvages, savane, mer) : le second lot

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **pari** : si les 18 fiches animaux de la liste passent de ~30 à ≥ 150 mots propres au dessin (sections de T-034), leurs impressions GSC passent de **0 (du 2026-11-01 au 2026-12-13)** à **≥ 100 en mars 2027** (mois civil, somme des 18 URL), jugé le 2027-04-05 |
| Chantier roadmap | Après Noël : un site qui vit hors saison |
| KPI visé | Impressions GSC mensuelles des 18 URL (`gsc-fetch.js --pages-mensuel`) ; indexation 18 / 18 maintenue (`gsc-inspect.js`) |
| Objectif servi | Ventes Stripe : l'encart « Et si c'était ton enfant ? » de chaque fiche |
| Créé le | 2026-12-16 par pm-lead (séance rédaction) |
| Estimation | < 1 jour (18 textes, image sous les yeux) |
| Niveau de revue | léger |

## Pourquoi

Même constat que T-040, mesuré le 2026-12-16 sur ces 18 URL : **18 / 18 « Envoyée et indexée »** (`gsc-inspect.js`,
crawl du 07/10 au 01/12), **0 impression du 2026-11-01 au 2026-12-13** (`gsc-fetch.js --pages-mensuel`, export du
16/12 ; en septembre 56 impressions sur 13 de ces pages, positions 33 à 85), et **201 à 213 mots de `<main>` servis dont
~25-30 propres au dessin** (curl du 16/12). Un second lot plutôt qu'un ticket de 36 fiches : chacun tient en une
session, et les deux paris se lisent séparément (ferme et jardin d'un côté, faune sauvage de l'autre, deux familles
de requêtes différentes).

## Quoi

Pour les 18 sujets du thème `animaux` ci-dessous, remplir dans `src/lib/coloriages/themes.ts` les champs `dessin`,
`colorier`, `ideeActivite`, exactement comme T-034 et T-040 :

`loup` · `panda` · `serpent` · `baleine` · `flamant-rose` · `perroquet` · `crocodile` · `tigre` · `zebre` · `singe` ·
`pingouin` · `poisson` · `ours` · `tortue` · `dauphin` · `girafe` · `lion` · `elephant`

- **Ce que montre le dessin** : écrit d'après **l'image publiée** (`/coloriages/image/coloriage-<slug>-a-imprimer.jpg`,
  lecture seule), jamais d'après le `nom` ;
- **Pour le colorier** : zones, âge annoncé par `difficulte`, idées de couleurs ;
- **Une idée d'activité** : usage concret hors saison (exposé ou imagier de la savane, de la mer, sortie au zoo ou à
  l'aquarium, jour de pluie) ; lien vers un guide existant si pertinent (`/guides/coloriages-d-hiver` pour pingouin,
  ours, loup).

Faits : une phrase vraie et banale sur l'animal est permise (le zèbre vit en Afrique, la baleine est un mammifère),
aucun chiffre, rien qu'une encyclopédie grand public ne confirmerait pas. **Attention au `pingouin`** : le hub
l'appelle « manchot » ; regarder l'image et ne rien affirmer de faux sur l'espèce (le manchot ne vole pas, le
pingouin vole) — si le doute reste, décrire l'oiseau sans trancher et le dire au Retour dev.

## Critère de fin (vérifiable par le dev, seul)

- [x] En local (build de prod, base semée comme T-034), les 18 fiches affichent les trois `<h2>` « Ce que montre le
      dessin », « Pour le colorier », « Une idée d'activité » ; les fiches hors lot (animaux, Noël, dinosaures) :
      HTML normalisé identique main / branche.
      Preuve : `next build` de main (`2800347`, worktree) et de la branche (`59b3e90`), Postgres 16 jetable (tmpfs, détruit
      depuis) semé des 79 fiches de T-040, `next start` sur 3481 / 3482 : 18/18 fiches à 3 `<h2>` ; HTML normalisé
      identique (20/20) sur les 18 animaux de T-040, `noel/sapin-de-noel-facile` et `dinosaures/t-rex`.
- [x] Mots propres par fiche (`intro` + `dessin` + `colorier` + `ideeActivite`, comptés dans `themes.ts`) avant / après,
      pour les 18 : **après ≥ 150 pour chacune**. Tableau au Retour dev, avec les mots de `<main>` servis.
      Preuve : 18-25 → **192-217** (minimum : poisson, 192) ; `<main>` 193-202 → 380-403. Tableau au Retour dev.
- [x] Texte commun entre deux fiches du lot (shingles de 5 mots, page entière, méthode de T-034) : moyenne et max
      avant / après, en baisse.
      Preuve : 153 paires, |A∩B| / min(|A|,|B|) sur le texte servi (head, script, style retirés) : moyenne
      **75,1 % → 42,7 %**, max **87,4 % → 49,9 %** (mesuré sur `59b3e90` ; le correctif de revue `e0a4e76` ne fait que
      retirer ou changer quatre mots dans deux fiches).
- [x] Les 18 textes cités (diff ou Retour dev), chacun avec une ligne de relecture « vu sur l'image ».
      Preuve : textes dans le diff de `59b3e90` + `e0a4e76` ; 18 lignes « vu sur l'image » au Retour dev.
- [x] `<title>`, meta description, canonical, JSON-LD et nombre de `<loc>` du sitemap inchangés ; seuls les `<lastmod>`
      des 18 changent (`reviseLe` recalé sur la date de MEP).
      Preuve : title, meta, canonical, JSON-LD identiques main / branche sur les 18 ; sitemap 99 `<loc>` des deux
      côtés ; 19 `<lastmod>` changent : les 18 fiches et le hub `/coloriages/animaux`, qui reprend la date la plus
      récente de ses fiches (comme à T-040). `reviseLe` vaut 2026-12-17T16:14:53+01:00 : **à recaler sur la MEP**.
- [ ] `tsc --noEmit`, `eslint .`, tests et `next build` verts.
      Preuve : `tsc --noEmit` 0 (rejoué après `e0a4e76`) ; `vitest` 38 passés, 6 ignorés ; `next build` vert sur main et
      branche. **`eslint .` ne s'exécute pas ici** (plugin `eslint-plugin-react-hooks` introuvable, panne de
      l'environnement déjà vue à T-040) : case laissée vide. Le diff ne change que des chaînes.

## Hors périmètre

- Les 18 fiches de T-040, le hub `/coloriages/animaux` (T-042), dinosaures, Noël.
- Titles, metas, nouvelles images, nouveaux sujets, maillage.

## Prérequis

Aucun ; indépendant de T-040 (autres sujets du même fichier : si T-040 est en cours, attendre sa fin pour éviter le
conflit sur `themes.ts`). MEP souhaitée **avant le 2027-01-15**.

## À consigner dans journal.md

- Date et commit de MEP, vérifiés en ligne (curl d'une des 18 fiches : les trois sections servies).
- Mots propres avant / après par fiche ; taux de texte commun avant / après ; ce qui a été tranché pour `pingouin`.
- Baseline : 0 impression sur les 18 URL du 2026-11-01 au 2026-12-13, 18 / 18 indexées au 16/12.

## Jugement du pari (PM, pas le dev)

- Mesure : `gsc-fetch.js --pages-mensuel trait-de-famille.fr 2027-03 2027-03 <csv>`, somme des 18 URL. Visé : ≥ 100.
  Jugé le 2027-04-05.
- Arrêt : moins de 10 impressions sur les 18 en février 2027 ⇒ pari perdu.

---

## Règle de rédaction — secrets

On nomme la variable, jamais sa valeur. Voir `_pilotage/templates/ticket.md`.

---

## Retour dev

**Fait**, sauf une case laissée vide : `eslint .`, qui ne s'exécute pas dans cet environnement. Commits `59b3e90` et
`e0a4e76` sur la branche `ticket/T-041`, ni poussés ni déployés.

Revue adversariale du 2026-12-17 (niveau léger, reviewer-seo seul) : 3 défauts rapportés, 2 retenus et corrigés, 0 mineur, 0 hérité remonté au PM, 1 réfuté.

- **Corrigé.** La fiche baleine rangeait la tortue dans un imagier de la mer, alors que le dessin de la tortue est une
  tortue de terre. Elle en est retirée.
- **Corrigé.** Le perroquet a deux fruits et un seul anneau autour de l'œil, pas trois fruits ni plusieurs anneaux.
- **Réfuté par la mesure.** Le reviewer craignait que des phrases répétées (« affiche de la savane », « visite au zoo »)
  fassent monter le texte commun. Mesuré : il baisse, de 75,1 % à 42,7 % en moyenne.

### Pingouin

L'image montre un oiseau de dessin animé, de face, sur un bloc de glace, sans marque d'espèce. **Je n'ai rien tranché** :
le texte décrit « l'oiseau ». L'idée d'activité donne le fait vrai : en français on dit souvent pingouin pour le manchot ;
le manchot vit dans l'hémisphère Sud et ne vole pas, le pingouin vit dans le Nord et vole.

### Mots propres et mots de `<main>`

Mots propres = intro + 3 sections dans `themes.ts`. Mots de `<main>` = texte servi, main → branche.

| fiche | propre avant | propre après | `<main>` main → branche |
|---|---|---|---|
| loup | 22 | 210 | 195 → 394 |
| panda | 24 | 212 | 197 → 396 |
| serpent | 19 | 206 | 196 → 394 |
| baleine | 21 | 213 | 198 → 403 |
| flamant-rose | 24 | 210 | 202 → 399 |
| perroquet | 23 | 205 | 198 → 391 |
| crocodile | 18 | 208 | 193 → 394 |
| tigre | 24 | 215 | 201 → 403 |
| zebre | 24 | 207 | 197 → 391 |
| singe | 25 | 213 | 199 → 398 |
| pingouin | 23 | 207 | 197 → 392 |
| poisson | 19 | 192 | 196 → 380 |
| ours | 21 | 201 | 198 → 389 |
| tortue | 21 | 203 | 195 → 388 |
| dauphin | 24 | 205 | 201 → 393 |
| girafe | 23 | 217 | 196 → 401 |
| lion | 24 | 207 | 197 → 391 |
| elephant | 21 | 201 | 196 → 387 |

(`<main>` mesuré avant le correctif de revue : baleine −2 mots depuis.)

### Vu sur l'image

Relu le 2026-12-17 sur les images de prod, téléchargées en lecture seule.

- **loup** : assis sur un rocher, hurle vers un croissant de lune ; pelage en motifs (spirales, plumes) ; sapins, collines, falaise, étoiles ✔
- **panda** : assis, tige de bambou à trois feuilles ; taches des yeux en goutte ; oreilles doublées ; ligne de sol seule ✔
- **serpent** : spirale, tête au centre ; langue fourchue ; ventre à bandes ; ronds, losanges, ondulations ; queue en bas à droite ✔
- **baleine** : vers la gauche, jet d'eau en gouttes ; plis de gorge ; queue à droite ; deux nuages, soleil, trois lignes de vagues ✔
- **flamant-rose** : sur une patte, l'autre repliée ; cou en S ; pointe du bec noire ; aile en festons ; butte et deux feuilles ✔
- **perroquet** : perché, tourné vers la gauche ; plumes de poitrine en écailles ; longue queue ; feuilles et deux fruits ✔
- **crocodile** : vers la gauche, gueule à dents ; écailles en cases ; crête dentelée ; queue recourbée ; ligne de sol ✔
- **tigre** : marche vers la gauche, patte levée ; queue enroulée ; grand arbre, feuillages, chemin, cailloux, feuilles tombées ✔
- **zebre** : debout vers la gauche sur une petite colline ; rayures jusqu'aux sabots ; crinière rayée ; queue à touffe ; nuages ✔
- **singe** : suspendu par un bras ; banane à moitié épluchée ; visage en cœur ; queue en spirale ✔
- **pingouin** : de face sur un bloc de glace ; visage en deux arrondis ; ventre ovale ; montagnes de glace, petit glaçon à droite ✔
- **poisson** : vers la gauche ; écailles en demi-cercles ; nageoires rayées ; bulles avec reflet ✔
- **ours** : debout de face ; dessin encadré ; arbres ronds, nuage, soleil à rayons, herbes, rochers ✔
- **tortue** : tortue de terre vers la gauche ; plaques doublées d'un second trait ; pattes écailleuses à griffes ; cailloux, herbe ✔
- **dauphin** : bondit vers la droite ; ventre séparé par une ligne ; gouttes ; vagues à crêtes enroulées ✔
- **girafe** : debout vers la droite ; deux cornes à bout rond ; courte crinière ; taches fermées ; queue à touffe ; ligne de sol ✔
- **lion** : assis de face ; crinière en flammes descendant en pointe ; griffes sorties ; queue à touffe à droite ✔
- **elephant** : éléphanteau vers la gauche, trompe levée ; une seule oreille visible ; ongles ; queue à touffe ; pas de défenses ✔

### Liens posés

`lienIdeeActivite` est rempli sur 3 fiches (loup, ours, pingouin), vers `/guides/coloriages-d-hiver`, qui cite déjà
ces trois animaux et répond 200 en local.

### Ce que le PM ne voit pas

- **`reviseLe` vaut 2026-12-17T16:14:53+01:00 sur les 18 fiches.** Il faut le recaler sur la date de MEP (gel de
  mi-décembre, MEP souhaitée avant le 15/01). Le hub `/coloriages/animaux` reprend cette date dans son lastmod.
- **Deux intros contredisent l'image** (hors périmètre, car l'intro sert de meta description et de JSON-LD) :
  lion, « chaque mèche est une zone fermée » (la crinière est faite de traits ouverts) ; éléphant, « les oreilles bien
  déployées » (une seule oreille visible). Ils s'ajoutent aux quatre intros relevées à T-040, dans le même ticket à écrire.
- **Aucun texte ne parle de Noël.**
- **Le lint ne s'exécute pas dans cet environnement**, indépendamment du diff.

## Validation PM

*(rempli par pm-lead au passage en done/ ou au renvoi en todo/)*

**VALIDÉ** le 2026-12-17 par /valider (agent valideur). Le ticket reste en `review/` : done/, merge, push et MEP reviennent au chef d'orchestre.

Critères rejoués :
- ≥ 150 mots propres par fiche : **atteint**, recompté sur `themes.ts` (intro + dessin + colorier + ideeActivite) : 193 à 219 mots, minimum poisson (193).
- 18 textes cités avec ligne « vu sur l'image » : **atteint** (textes dans le diff, 18 lignes au Retour dev ; images non rouvertes).
- `tsc --noEmit` : 0 ; `vitest` : 38 passés, 6 ignorés.
- Trois `<h2>` / HTML hors lot identique : non rejoué (builds non relancés) ; diff `themes.ts` = 138 lignes ajoutées, 0 supprimée, uniquement des chaînes sur les 18 sujets.
- Texte commun 75,1 % → 42,7 % : non rejoué (pages servies non reconstruites).
- title, meta, canonical, JSON-LD, sitemap : non touchés par le diff ; 19 `<lastmod>` = conséquence déclarée de `reviseLe`.
- eslint : non exécutable (plugin `eslint-plugin-react-hooks` introuvable), panne d'environnement déjà vue à T-040.
- Périmètre : respecté.

Réserves du valideur (telles quelles) :
- **`reviseLe` à recaler sur la date de MEP.** Il vaut 2026-12-17T16:14 sur les 18 fiches, et le hub reprend cette date dans son lastmod.
- **Les builds et les tests d'identité HTML ne sont pas rejoués.** Ce que j'ai vérifié, c'est que le diff se limite à des chaînes. Le lint reste non exécutable : à rejouer dès que l'environnement est réparé.
- **Intros fausses lion et éléphant.** Le dev les signale et les laisse hors périmètre : à mettre dans le ticket PM à écrire.
- **Pingouin.** Le texte décrit « l'oiseau » sans trancher l'espèce, ce qui est conforme au ticket.
- **Journal à compléter.** La ligne de MEP vérifiée en ligne reste à ajouter après déploiement.
