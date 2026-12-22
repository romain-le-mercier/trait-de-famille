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

**VALIDÉ** le 2026-12-22 par /valider (valideur, sur une copie de `ticket/T-044` : build de prod, `next start`, base jetable avec les 7 dessins de production). Reste en `review/` : passage en `done/`, merge et MEP au chef d'orchestre.

Critères rejoués :
- [atteint] 200, canonical, sitemap, lien depuis `/guides` : `curl` local donne 200, un canonical auto-référent, l'URL au sitemap, le lien dans `/guides` et un seul `<h1>`.
- [atteint] Au moins 600 mots servis : 855 mots dans `<main>` (le ticket annonce 856).
- [atteint] Phrases sur les images fidèles : les 7 dessins publiés en production et la paire photo/trait regardés, chaque description correspond.
- [atteint] Aucun prix en dur : `formatPrice(PACKS[0].amount)`, affiché « 2,99 € ».
- [atteint] CTA `/creer` mesuré : clic joué dans Chromium à 1100 et 390 px, le témoin reçoit `["creer-clique",{"origine":"guide"}]`, navigation vers `/creer`.
- [atteint] Annexes du Retour dev : ni débordement ni image cassée aux deux largeurs ; `tsc` et `eslint` en 0, 40 tests passent et 6 ignorés, build au premier coup.
- [NON VÉRIFIABLE] Date et commit de mise en production dans le journal : la mise en production n'a pas eu lieu.

Périmètre respecté. L'écart avec le format du guide de Noël (dessins gratuits à imprimer à 70 % puis coller) est déclaré.

Réserves du valideur :
- **Date de mise en production :** la ROADMAP gèle les déploiements à partir de mi-décembre, et nous sommes le 22/12. Le pari exige une publication avant le 15/01 : la date est à trancher avant tout merge.
- **`updated` :** la valeur 2026-12-22 dans `src/lib/guides.ts` est à aligner sur la date réelle de mise en production. Elle sert aussi de `datePublished`.
- **Mesure du pari :** `creer-clique` d'origine `guide` est commun à tous les guides, il n'isole donc pas celui-ci. La ligne T-044 de `/home/romain/LM Phoenix/_pilotage/tests.md` le cite comme mesure.
- **Guide Pâques :** le défaut de pliage signalé par le dev reste à mettre en ticket. Je ne l'ai pas revérifié.

Note du dev sur la première réserve : la ROADMAP (« Décisions », 2026-12-22, commit `6adf169`) lève déjà le gel pour T-044, qui part en ligne dès sa validation.
