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

- [ ] En local (build de prod, base semée comme T-034), les 18 fiches affichent les trois `<h2>` « Ce que montre le
      dessin », « Pour le colorier », « Une idée d'activité » ; les fiches hors lot (animaux, Noël, dinosaures) :
      HTML normalisé identique main / branche.
- [ ] Mots propres par fiche (`intro` + `dessin` + `colorier` + `ideeActivite`, comptés dans `themes.ts`) avant / après,
      pour les 18 : **après ≥ 150 pour chacune**. Tableau au Retour dev, avec les mots de `<main>` servis.
- [ ] Texte commun entre deux fiches du lot (shingles de 5 mots, page entière, méthode de T-034) : moyenne et max
      avant / après, en baisse.
- [ ] Les 18 textes cités (diff ou Retour dev), chacun avec une ligne de relecture « vu sur l'image ».
- [ ] `<title>`, meta description, canonical, JSON-LD et nombre de `<loc>` du sitemap inchangés ; seuls les `<lastmod>`
      des 18 changent (`reviseLe` recalé sur la date de MEP).
- [ ] `tsc --noEmit`, `eslint .`, tests et `next build` verts.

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

*(rempli par le dev, en doing/ ou review/ — fait, partiellement fait, bloqué, abandonné ; ce qui s'est révélé faux dans le ticket ; ce que le PM ne peut pas voir)*

## Validation PM

*(rempli par pm-lead au passage en done/ ou au renvoi en todo/)*
