# T-040 — Étoffer 18 fiches animaux (ferme, jardin, petites bêtes) : indexées mais jamais montrées

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **pari** : si les 18 fiches animaux de la liste passent de ~30 à ≥ 150 mots propres au dessin (sections de T-034), leurs impressions GSC passent de **0 (du 2026-11-01 au 2026-12-13)** à **≥ 100 en mars 2027** (mois civil, somme des 18 URL), jugé le 2027-04-05 |
| Chantier roadmap | Après Noël : un site qui vit hors saison (98 % des impressions sur 90 j viennent des fiches, Noël en tête) |
| KPI visé | Impressions GSC mensuelles des 18 URL (`gsc-fetch.js --pages-mensuel`) ; indexation 18 / 18 maintenue (`gsc-inspect.js`) |
| Objectif servi | Ventes Stripe : l'encart « Et si c'était ton enfant ? » de chaque fiche ne vend que si la fiche est montrée hors saison |
| Créé le | 2026-12-16 par pm-lead (séance rédaction ; Romain le 07/12 : « utiliser le budget token pour de la rédaction, le low value content ; les rendre rentables ») |
| Estimation | < 1 jour (18 textes, image sous les yeux ; T-034 en a fait 22) |
| Niveau de revue | léger |

## Pourquoi

Mesuré le 2026-12-16 :
- **Indexation : 36 / 36 fiches animaux + le hub « Envoyée et indexée »** (`gsc-inspect.js`), crawl entre le 07/09 et
  le 01/12. Le problème n'est donc pas l'entrée dans l'index.
- **Impressions : 0 sur les 36 fiches du 2026-11-01 au 2026-12-13** (`gsc-fetch.js --pages-mensuel`, export du 16/12 ;
  1 seule en octobre, 81 en septembre à des positions 46 à 85). Sur la même période, les 22 pages Noël (fiches étoffées par T-007,
  T-033, et hub) font 21 710 impressions et 230 clics, et les dinosaures encore minces 201 impressions sur 90 j.
- **Contenu servi** (curl du 16/12, `<main>`) : 201 à 213 mots par fiche, dont **une à deux phrases propres au dessin
  (~25-30 mots)** ; le reste est le gabarit commun (badges, conseils d'impression, liens « D'autres coloriages »,
  encart). Exemple, `/coloriages/animaux/lapin` : « Un lapin aux grandes oreilles dressées, assis près d'une carotte.
  Les oreilles et le ventre forment de grandes surfaces faciles à remplir. » et rien d'autre.

Indexées, crawlées, jamais montrées : c'est le profil d'une page jugée sans valeur propre. T-034 gardait les animaux
pour après le jugement des dinosaures (≥ 15 / 22 **indexées** au 15/02) ; ce verrou portait sur l'indexation, que les
animaux ont déjà. Le levier testé ici est différent : la visibilité de pages déjà indexées. Les URL ne recoupent pas
celles de T-034 : les deux paris restent lisibles séparément.

## Quoi

Pour les 18 sujets du thème `animaux` ci-dessous, remplir dans `src/lib/coloriages/themes.ts` les champs `dessin`,
`colorier`, `ideeActivite` (créés par T-007 et T-034, déjà rendus par la fiche), exactement comme T-034 :

`lapin` · `poule` · `canard` · `cochon` · `mouton` · `vache` · `cheval` · `chien` · `chat` · `coccinelle` · `abeille` ·
`papillon` · `escargot` · `grenouille` · `herisson` · `ecureuil` · `hibou` · `renard`

- **Ce que montre le dessin** : écrit d'après **l'image publiée**, téléchargée en lecture seule depuis la prod
  (`/coloriages/image/coloriage-<slug>-a-imprimer.jpg`) et regardée par le dev, jamais d'après le `nom` envoyé au modèle ;
- **Pour le colorier** : zones, âge annoncé par `difficulte`, idées de couleurs ;
- **Une idée d'activité** : un usage concret hors saison (jour de pluie, anniversaire, cahier de la ferme, printemps et
  Pâques pour lapin, poule, canard, mouton) ; un lien vers un guide existant si pertinent
  (`/guides/activites-enfants-jour-de-pluie`, `/guides/anniversaire-enfant-coloriage`, `/guides/coloriages-d-hiver`
  pour hérisson, écureuil, hibou, renard).

Une phrase factuelle sur l'animal est permise si elle est vraie et banale (la poule pond, le hérisson hiberne) ; aucun
chiffre (taille, poids, durée de vie), aucune affirmation qu'un dictionnaire ou une encyclopédie grand public ne
confirmerait pas. Aucune affirmation sur le dessin qui ne se voie pas sur l'image.

## Critère de fin (vérifiable par le dev, seul)

- [x] En local (build de prod, même base semée que T-034), les 18 fiches affichent les trois `<h2>` « Ce que montre le
      dessin », « Pour le colorier », « Une idée d'activité » ; les 18 autres fiches animaux, une fiche Noël et une
      fiche dinosaure : HTML normalisé identique main / branche.
      Preuve : `next build` de main (`92f66cd`, worktree) et de la branche (`8e2e6be`) sur Postgres 16 jetable (tmpfs,
      détruit depuis) semé des 79 fiches du sitemap de prod, `next start` sur deux ports : 18/18 fiches à 3 `<h2>` ; HTML
      normalisé identique (20/20) sur les 18 autres animaux, `noel/sapin-de-noel-facile` et `dinosaures/t-rex`.
- [x] Mots propres par fiche (`intro` + `dessin` + `colorier` + `ideeActivite`, comptés dans `themes.ts`) avant / après,
      pour les 18 : **après ≥ 150 pour chacune**. Tableau au Retour dev, avec les mots de `<main>` servis.
      Preuve : 19-29 → **195-218** (minimum : escargot, 195) ; `<main>` 192-204 → 379-404. Tableau au Retour dev.
- [x] Texte commun entre deux fiches du lot (shingles de 5 mots, page entière, méthode de T-034) : moyenne et max
      avant / après, en baisse.
      Preuve : 153 paires, |A∩B| / min(|A|,|B|) sur le texte servi (head, script, style retirés) : moyenne
      **75,2 % → 42,7 %**, max **86,2 % → 49,4 %**.
- [x] Les 18 textes cités (diff ou Retour dev), chacun avec une ligne de relecture « vu sur l'image ».
      Preuve : textes dans le diff de `8e2e6be` (`src/lib/coloriages/themes.ts`) ; 18 lignes « vu sur l'image » au Retour dev.
- [x] `<title>`, meta description, canonical, JSON-LD et nombre de `<loc>` du sitemap inchangés ; seuls les `<lastmod>`
      des 18 changent (`reviseLe` recalé sur la date de MEP).
      Preuve : title, meta description, canonical et JSON-LD identiques main / branche sur les 18 ; sitemap 99 `<loc>`
      des deux côtés, mêmes URL ; `<lastmod>` changés : les 18 **et le hub `/coloriages/animaux`** (il prend la date de
      sa fiche la plus récente, `sitemap.ts`). `reviseLe` = 2026-12-17T15:49:43+01:00 : **à recaler à la date de MEP**.
- [ ] `tsc --noEmit`, `eslint .`, tests et `next build` verts.
      Preuve partielle : `tsc --noEmit` 0 ; vitest 38 passés, 6 ignorés ; `next build` vert (main et branche).
      **`eslint .` ne tourne pas ici** : `eslint-plugin-react-hooks` introuvable depuis `eslint-config-next` (déjà vu par
      T-034, indépendant du diff, qui ne change que des chaînes dans `themes.ts`).

## Hors périmètre

- Les 18 autres fiches animaux (T-041), le hub `/coloriages/animaux` (T-042), les dinosaures (T-034), Noël.
- Titles, metas, nouvelles images, nouveaux sujets, maillage.
- Retirer ou changer les liens « Coloriages de Noël » du gabarit (décision du 07/12 : retrait au déploiement après le 06/01).

## Prérequis

Aucun (T-034 est sur main : champ `ideeActivite` disponible). MEP souhaitée **avant le 2027-01-15**, pour que
l'effet se lise sur février et mars.

## À consigner dans journal.md

- Date et commit de MEP, vérifiés en ligne (curl d'une des 18 fiches : les trois sections servies).
- Mots propres avant / après par fiche ; taux de texte commun avant / après.
- Baseline : 0 impression sur les 18 URL du 2026-11-01 au 2026-12-13, 18 / 18 indexées au 16/12.

## Jugement du pari (PM, pas le dev)

- Mesure : `node _pilotage/scripts/gsc-fetch.js --pages-mensuel trait-de-famille.fr 2027-03 2027-03 <csv>`, somme des
  impressions des 18 URL. Visé : ≥ 100. Jugé le 2027-04-05.
- Arrêt : moins de 10 impressions sur les 18 en février 2027 ⇒ pari perdu, on n'étoffe plus de fiches sur ce modèle
  avant d'avoir compris pourquoi.

---

## Règle de rédaction — secrets

On nomme la variable, jamais sa valeur. Voir `_pilotage/templates/ticket.md`.

---

## Retour dev

**Fait**, sauf une case laissée vide : `eslint .`, qui ne tourne pas dans cet environnement. Commit `8e2e6be` sur la branche `ticket/T-040`, ni poussé ni déployé.

Revue adversariale du 2026-12-17 (niveau léger, reviewer-seo seul) : 3 défauts rapportés, 0 retenu et corrigé, 0 mineur, 3 hérités remontés au PM, 0 réfuté.

- **Hérité, chat.** L'intro dit « la queue enroulée autour des pattes ». Le dessin n'a **aucune queue** : le chat est assis sur un coussin. Le nouveau texte décrit le dessin, donc la page se contredit.
- **Hérité, mouton.** L'intro dit « toison bouclée… les boucles occupent tout le corps : long à colorier ». Le dessin montre un nuage lisse, l'un des plus simples du lot. T-043 l'avait déjà relevé.
- **Hérité, hérisson.** L'intro dit « chaque piquant est un trait fermé ». Le dessin montre une masse striée de traits ouverts. La même phrase fausse figure dans le guide hiver (`src/app/guides/coloriages-d-hiver/page.tsx:86`).
- **Vu en passant, chien.** L'intro dit « le poil est suggéré par quelques traits ». Le dessin n'en a aucun. Défaut mineur.
- **Pourquoi je ne les ai pas corrigées.** `intro` sert aussi de meta description (`page.tsx:98`, quand il n'y a pas de `descriptionRecherche`) et de description JSON-LD (`page.tsx:179`), que ce ticket gèle.
- **Ticket à écrire** : réécrire ces 4 intros d'après le dessin, ainsi que la phrase du guide hiver, en acceptant que leur meta change. Les 14 autres intros n'ont pas été relues une à une contre l'image, ce qui était hors périmètre.

### Mots propres et mots de `<main>`

Mots propres = intro + 3 sections dans `themes.ts`. Mots de `<main>` = texte servi, main puis branche.

| fiche | propre avant | propre après | `<main>` main → branche |
|---|---|---|---|
| lapin | 22 | 202 | 197 → 388 |
| poule | 25 | 201 | 198 → 385 |
| canard | 22 | 202 | 197 → 388 |
| cochon | 26 | 213 | 200 → 398 |
| mouton | 22 | 213 | 199 → 401 |
| vache | 29 | 218 | 204 → 404 |
| cheval | 22 | 215 | 197 → 401 |
| chien | 23 | 216 | 197 → 401 |
| chat | 28 | 218 | 203 → 404 |
| coccinelle | 19 | 203 | 196 → 391 |
| abeille | 21 | 204 | 194 → 388 |
| papillon | 20 | 208 | 193 → 392 |
| escargot | 21 | 195 | 194 → 379 |
| grenouille | 23 | 205 | 198 → 391 |
| herisson | 22 | 201 | 195 → 385 |
| ecureuil | 25 | 202 | 200 → 388 |
| hibou | 19 | 205 | 192 → 389 |
| renard | 22 | 205 | 195 → 389 |

### Vu sur l'image

Relu le 2026-12-17 sur les images de prod, téléchargées en lecture seule.

- **lapin** : assis vers la droite ; une oreille dessinée en double ; queue en pompon à gauche ; carotte aux fanes frisées ✔
- **poule** : tournée vers la gauche ; crête festonnée ; barbillon ; trois poussins ; herbe et cailloux ✔
- **canard** : nage vers la gauche, bec ouvert, langue visible ; collier ; massettes des deux côtés ; deux lignes de vagues ✔
- **cochon** : tourné vers la gauche ; groin ovale à deux narines ; oreilles tombantes ; queue en spirale ; sabots fendus ; sans décor ✔
- **mouton** : corps en nuage sans boucles ; houppe frisée sur la tête ; touffe en guise de queue ✔
- **vache** : vue de trois quarts ; cornes ; cloche au collier ; taches ; queue à houppe ; rond d'herbe ; collines ; une fleur ✔
- **cheval** : au galop vers la droite ; lignes de muscles ; crinière et queue en mèches ; sans décor ✔
- **chien** : chiot assis, tête penchée ; langue sortie ; oreilles tombantes ; queue en arc à gauche ; sans décor ✔
- **chat** : de face sur un coussin rond ; yeux ronds sans pupille ; trois moustaches de chaque côté ; queue invisible ✔
- **coccinelle** : vue de dessus sur une grande feuille ; élytres séparés en V ; huit points ; six pattes ✔
- **abeille** : vole vers une grande fleur ; rayures ; deux ailes ; dard ✔
- **papillon** : symétrique, à queues ; cases, croissants, ronds et gouttes ; corps annelé ✔
- **escargot** : tourné vers la gauche sur une feuille nervurée ; yeux au bout des cornes ; coquille en spirale découpée en tranches ; pas de bouche ✔
- **grenouille** : de face sur un nénuphar ; ronds aux joues ; taches ; roseaux ; bulles ✔
- **herisson** : trottine vers la droite sur un chemin ; masse de piquants striée ; buissons, fleurs, baies, deux champignons ✔
- **ecureuil** : sur une branche de chêne ; tient un gros gland ; queue en panache ; feuilles de chêne ✔
- **hibou** : aigrettes ; yeux en cercles emboîtés ; plumes en chevrons et en gouttes ; branche de chêne avec glands ✔
- **renard** : assis, tête tournée vers la gauche ; plastron blanc ; queue devant les pattes, bout en zigzag ; rond d'herbe ✔

### Liens posés

`lienIdeeActivite` est rempli sur 8 fiches sur 18, vers des guides existants qui répondent tous 200 en local.

- lapin → `/guides/coloriages-de-paques`. Ce guide vient de T-043 : il est sur main mais **pas encore en prod**.
- mouton, escargot → `/guides/activites-enfants-jour-de-pluie`.
- cheval → `/guides/anniversaire-enfant-coloriage`.
- herisson, ecureuil, hibou, renard → `/guides/coloriages-d-hiver`.

### Ce que le PM ne voit pas

- **`reviseLe` vaut 2026-12-17T15:49:43+01:00 sur les 18 fiches.** Il faut le recaler sur la date de MEP (gel de mi-décembre). Le hub `/coloriages/animaux` reprend cette date dans son lastmod.
- **Le lien du lapin suppose que T-043 soit en ligne**, avant T-040 ou en même temps.
- **Aucun texte ne parle de Noël.** Les liens « Coloriages de Noël » du gabarit restent, hors périmètre.
- **Le lint est cassé dans cet environnement**, indépendamment du diff.

## Validation PM

**VALIDÉ** le 2026-12-17 par /valider (agent valideur, branche ticket/T-040 vs main).

Critères rejoués :
- Trois `<h2>` sur les 18 fiches, autres fiches identiques : atteint, rejoué en partie. Les deux `next build` n'ont pas été relancés. Le diff de `themes.ts` compte 158 ajouts et 0 suppression : sur chacune des 18 fiches, il ajoute `dessin`, `colorier`, `ideeActivite`, `reviseLe` et des `lienIdeeActivite`. Les `<h2>` viennent du gabarit existant.
- Mots propres ≥ 150 : atteint. Le valideur a importé `THEMES` avec tsx et compte 199 à 223 mots par fiche, l'escargot étant au minimum.
- Texte commun 75,2 % → 42,7 % en moyenne, 86,2 % → 49,4 % au maximum : NON VÉRIFIABLE par rejeu, faute de builds servis et du script de shingles. Le sens est plausible : 18 textes propres ajoutés sur un gabarit inchangé.
- Textes écrits d'après les images : atteint. Les 18 textes sont dans le diff de 8e2e6be, et le Retour dev a 18 lignes « vu sur l'image ».
- title, meta, canonical, JSON-LD et nombre de `<loc>` inchangés : atteint par le diff, qui ne touche ni `intro`, ni `titre`, ni `sitemap.ts`. Seuls les `<lastmod>` bougent, celui du hub compris.
- tsc, vitest, eslint, build : `tsc --noEmit` donne 0. `vitest` donne 38 passés et 6 ignorés. `next build` n'a pas été rejoué. `eslint` n'est pas exécutable ici (erreur de configuration) ; le diff ne change que des chaînes.

Réserves du valideur (recopiées) :
- `reviseLe` vaut 2026-12-17T15:49:43+01:00. Il faut le recaler à la vraie date de MEP.
- Le lien du lapin pointe vers `/guides/coloriages-de-paques` (T-043). Ce guide n'est pas encore en prod, donc T-043 doit partir avant T-040 ou avec lui, sinon le lien est mort.
- Les intros de chat (queue), mouton (boucles), hérisson (piquants) et chien (poil) contredisent l'image. Elles étaient déjà là avant ce ticket. Le dev ne les a pas touchées, car elles servent de meta description et de JSON-LD. Elles restent à ticketer. Le même défaut figure dans le guide hiver.
- Mes recomptes confirment que les mots propres dépassent 150. Les critères de similarité et d'identité HTML reposent sur les mesures du dev et sur l'analyse du diff, pas sur un rejeu complet.
