# T-033 — Étoffer les 9 fiches Noël publiées le 30/11 : ce que montre le dessin, comment le colorier, quoi en faire

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **pari** : si les 9 fiches Noël de T-005 passent de ~235 à ~400 mots (sections de T-007), alors **≥ 7 / 9 sont indexées au 2026-12-20** (gsc-inspect) et le pari T-005 (≥ 300 impressions cumulées sur ces URL du 01/12 au 31/12) n'échoue pas pour contenu mince |
| Chantier roadmap | Ventes de Noël (30/11) ; série Noël de longue traîne (T-005) |
| Objectif servi | Ventes Stripe : **1 achat** (paiement-reussi, 28 j au 07/12), cible 10 entre le 01/11 et le 15/12 (réactivée le 30/11) ; visites qui voient l'encart « ta famille sur le dessin » |
| Créé le | 2026-12-07 par pm-lead (mise à plat du portefeuille) |
| Estimation | < ½ jour (9 textes, image sous les yeux) |
| Niveau de revue | léger |

## Pourquoi

Mesuré par curl le 07/12 : les 12 fiches Noël étoffées par T-007 font **371 à 426 mots**, les 9 fiches publiées le 30/11
(T-005 : pain d'épices, crèche, sapin facile, Père Noël maternelle, ange, étoile, mandala, lettre au Père Noël, lutin
farceur) en font **231 à 240** : intro seule, sans les sections « Ce que montre le dessin », « Pour le colorier »,
« Une idée pour Noël ». T-005 l'avait prévu (« leur étoffage se fera par un ticket séparé après publication »).
Les 12 fiches étoffées portent **3 777 impressions et 43 clics sur 90 j** au 27/11, contre 135 impressions pour les
30 fiches animaux et dinosaures restées minces (digest GSC, `--liste`). La saison confond une partie de l'écart ; le
contenu reste le seul levier que l'on contrôle avant le 25/12.

## Quoi

Pour les 9 sujets ci-dessus, remplir dans `src/lib/coloriages/themes.ts` les champs `dessin`, `colorier`, `ideeNoel`
(créés par T-007), exactement comme pour les 12 premiers :
- **Ce que montre le dessin** : écrit d'après **l'image publiée**, regardée par le dev (téléchargée en lecture seule
  depuis la prod), jamais d'après le `nom` envoyé au modèle ;
- **Pour le colorier** : zones, âge annoncé par `difficulte`, idées de couleurs ;
- **Une idée pour Noël** : un usage concret (carte à plier, étiquette, décoration de table) ; le produit payant peut
  être cité tel qu'il est vendu aujourd'hui (2,99 €), rien de plus.

Aucune affirmation sur le dessin qui ne se voie pas sur l'image, aucun chiffre hors âge et prix servis.

## Critère de fin (vérifiable par le dev, seul)

- [ ] En local, les 9 fiches affichent les 3 sections ; les 12 fiches T-007 et une fiche animaux : HTML inchangé.
- [ ] Mots de texte propre par fiche, avant / après, pour les 9 (avant ≈ 235 mots de page, ≈ 35 d'intro).
- [ ] Les 9 textes joints au Retour dev, chacun avec une ligne de relecture « vu sur l'image ».
- [ ] `<title>`, meta description, canonical et JSON-LD des 9 fiches inchangés ; sitemap : nombre d'URL inchangé.

## Hors périmètre

- Nouveaux sujets, nouvelles images.
- Titles et metas (mesure T-013).
- Les fiches animaux et dinosaures (T-034).
- Le hub `/coloriages/noel`.

## Prérequis

Aucun. **MEP avant le 2026-12-12**, sinon l'effet ne se lit plus avant Noël (indexation en 8 à 14 jours mesurée sur ce site).

## À consigner dans journal.md

- Date et commit de MEP, vérifiés en ligne.
- Les 9 URL et leurs mots avant / après.
- Baseline : 9 fiches à 231-240 mots le 07/12 ; indexation des 9 relevée par gsc-inspect à la MEP.

---

## Règle de rédaction — secrets

On nomme la variable, jamais sa valeur. Voir `_pilotage/templates/ticket.md`.

---

## Retour dev

## Validation PM
