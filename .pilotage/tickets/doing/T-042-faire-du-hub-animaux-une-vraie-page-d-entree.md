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

- [ ] En local (build de prod, base semée), `/coloriages/animaux` : 1 `<h1>`, **4 à 6 `<h2>` de familles + 1 « Par âge »**,
      **36 liens fiches distincts** (`grep -oE 'href="/coloriages/animaux/[^"]+"' | sort -u | wc -l`), aucune fiche
      dans deux familles.
- [ ] Mots propres de la page (texte écrit, hors titres de vignettes, encart et pied de page) avant / après :
      **après ≥ 450**. Comptage et méthode au Retour dev, avec les mots de `<main>` avant / après.
- [ ] La section « Par âge » sort de `difficulte` : changer la `difficulte` d'un sujet en local change sa place (preuve
      au Retour dev, puis remis en l'état).
- [ ] `/coloriages/noel`, `/coloriages/dinosaures`, `/coloriages` et une fiche animaux : HTML normalisé identique
      main / branche.
- [ ] `<title>` et meta description du hub relevés avant / après (inchangés, sauf si la meta cite un nombre devenu faux) ;
      canonical inchangé ; sitemap : même nombre de `<loc>`.
- [ ] `tsc --noEmit`, `eslint .`, tests et `next build` verts.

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

## Validation PM

*(rempli par pm-lead au passage en done/ ou au renvoi en todo/)*
