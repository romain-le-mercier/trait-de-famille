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

- [ ] En local, les 22 fiches affichent les sections ; une fiche Noël et une fiche animaux : HTML inchangé.
- [ ] Mots de texte propre par fiche avant / après, pour les 22 (après ≥ 150 mots propres, hors gabarit).
- [ ] Texte commun entre deux fiches dinosaures (shingles de 5 mots, page entière) : avant / après, en baisse.
- [ ] Les 22 textes au Retour dev (ou le diff cité), avec une ligne de relecture « vu sur l'image » par fiche.
- [ ] Title, meta, canonical, JSON-LD et nombre d'URL du sitemap inchangés.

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

## Validation PM
