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

- [ ] L'URL répond 200, canonical, au sitemap, liée depuis `/guides`.
- [ ] ≥ 600 mots servis ; chaque phrase sur une image ne décrit que l'image publiée ; aucun prix en dur.
- [ ] CTA `/creer` mesuré par l'événement Umami existant avec l'origine du guide.

## Hors périmètre

Nouveaux dessins, thème Saint-Valentin dans la bibliothèque, promotion, prix.

## Prérequis

Aucun.

## À consigner dans journal.md

- Date et commit de mise en production, vérifiés en ligne (curl de la page servie, pas supposés).
- Liste des URL publiées, avec leur nombre de mots servi.

---

## Retour dev

## Validation PM

