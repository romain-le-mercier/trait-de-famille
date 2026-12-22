# T-044 — Publier le guide « carte de Saint-Valentin à colorier »

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **pari** : sur le modèle des guides saisonniers (carte de Noël, Pâques), un guide Saint-Valentin publié avant le 15/01 fait ≥ 50 impressions du 2027-01-15 au 2027-02-14 (départ 0, `/guides/carte-de-saint-valentin-a-colorier` en 404 le 20/12). Objectif servi : packs de crédits Stripe, par « transformer une photo en carte à colorier » (`/creer`) |
| Chantier roadmap | Guides saisonniers vers `/creer` |
| KPI visé | Impressions et clics de l'URL (GSC) ; `creer-clique` d'origine guide (Umami) |
| Créé le | 2026-12-20 par pm-lead |
| Estimation | < 1 jour |
| Niveau de revue | léger |

## Pourquoi

Le gabarit `/guides/<1>` : 5 pages, 41 impressions, 2 clics (GSC 90 j au 2026-12-13), CTR 4,9 %, le meilleur du site. Après Noël, la Saint-Valentin est la prochaine occasion de carte faite à la main (enfant pour un parent, couple), et aucun guide ne la couvre.

## Quoi

`src/app/guides/carte-de-saint-valentin-a-colorier/page.tsx` et son entrée dans `lib/guides`, au format de `carte-de-noel-a-colorier` : idées de cartes à partir d'une photo (enfant pour maman ou papa, couple, grands-parents), choix de la photo (renvoi vers `quelle-photo-choisir`), impression et pliage, **dessins déjà publiés seulement** (aucun dessin neuf, comme pour T-043), CTA vers `/creer`. Lien depuis `/guides`.

## Critère de fin (vérifiable par le dev, seul)

- [x] L'URL répond 200, canonical, au sitemap, liée depuis `/guides`. — build de prod local (`next start`) : 200, canonical auto-référente, 1 `<loc>` au sitemap, lien présent dans `/guides`, 1 seul `<h1>`.
- [x] ≥ 600 mots servis ; chaque phrase sur une image ne décrit que l'image publiée ; aucun prix en dur. — 856 mots dans `<main>` (titres, encart final compris) ; les 7 dessins et la paire photo/trait regardés un par un avant d'écrire ; prix par `formatPrice(PACKS[0].amount)`.
- [x] CTA `/creer` mesuré par l'événement Umami existant avec l'origine du guide. — clic joué dans Chromium, `umami.track` remplacé par un témoin : `["creer-clique",{"origine":"guide"}]`.

## Hors périmètre

Nouveaux dessins, thème Saint-Valentin dans la bibliothèque, promotion, prix.

## Prérequis

Aucun.

## À consigner dans journal.md

- Date et commit de mise en production, vérifiés en ligne (curl de la page servie, pas supposés).
- Liste des URL publiées, avec leur nombre de mots servi.

---

## Retour dev

**Fait.** Code : `64903d2`, branche `ticket/T-044`. Non déployé.

Revue adversariale du 2026-12-22 (niveau léger, reviewer-seo seul) : 3 défauts rapportés, 2 retenus et corrigés, 0 mineur noté, 1 hérité remonté au PM, 0 réfuté.

Vérifié sur la version finale : typecheck, eslint (il s'exécute ici), 40 tests passés et 6 ignorés, build. Vérifié avant les deux corrections de texte, non rejoué après : rendu à 1100 et 390 px sans débordement ni image cassée, liens et images en 200, clic Umami.

Faux ou imprécis dans le ticket :
- « au format de carte-de-noel » : le bouton « Carte à plier (PDF) » n'existe que sur les fiches Noël. Pour les dessins gratuits, le guide propose donc d'imprimer à 70 %, découper et coller. La carte à plier est décrite pour le coloriage photo acheté, où elle existe toute l'année.
- L'origine Umami est `guide`, commune à tous les guides : `creer-clique` ne dira pas à lui seul combien de clics viennent de celui-ci.

À savoir pour la MEP :
- `updated` vaut 2026-12-22 dans `src/lib/guides.ts` : à aligner sur la date réelle.
- La ROADMAP gèle les déploiements mi-décembre, le pari veut une publication avant le 15/01 : date à fixer par le chef.
- `next build` a échoué 2 fois sur 4 ici, sur `next/font` (récupération des Google Fonts), sans lien avec le ticket. Si Coolify échoue avec « Cannot read properties of null (reading '1') » dans `layout.tsx`, relancer.
- Le guide entre dans les 3 derniers du pied de page et en fait sortir un, sur toutes les pages.

À ticketer (hérité, hors périmètre) :
- `/guides/coloriages-de-paques` dit de plier le PDF A4 gratuit en deux avec le dessin sur la face : le pli tombe au milieu du dessin. Reprendre la méthode de ce guide, avant la saison de Pâques.

## Validation PM

