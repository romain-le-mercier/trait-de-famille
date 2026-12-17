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

- [ ] En local (build de prod, même base semée que T-034), les 18 fiches affichent les trois `<h2>` « Ce que montre le
      dessin », « Pour le colorier », « Une idée d'activité » ; les 18 autres fiches animaux, une fiche Noël et une
      fiche dinosaure : HTML normalisé identique main / branche.
- [ ] Mots propres par fiche (`intro` + `dessin` + `colorier` + `ideeActivite`, comptés dans `themes.ts`) avant / après,
      pour les 18 : **après ≥ 150 pour chacune**. Tableau au Retour dev, avec les mots de `<main>` servis.
- [ ] Texte commun entre deux fiches du lot (shingles de 5 mots, page entière, méthode de T-034) : moyenne et max
      avant / après, en baisse.
- [ ] Les 18 textes cités (diff ou Retour dev), chacun avec une ligne de relecture « vu sur l'image ».
- [ ] `<title>`, meta description, canonical, JSON-LD et nombre de `<loc>` du sitemap inchangés ; seuls les `<lastmod>`
      des 18 changent (`reviseLe` recalé sur la date de MEP).
- [ ] `tsc --noEmit`, `eslint .`, tests et `next build` verts.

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

*(rempli par le dev, en doing/ ou review/ — fait, partiellement fait, bloqué, abandonné ; ce qui s'est révélé faux dans le ticket ; ce que le PM ne peut pas voir)*

## Validation PM

*(rempli par pm-lead au passage en done/ ou au renvoi en todo/)*
