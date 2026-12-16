# T-043 — Publier un guide « coloriages de Pâques et de printemps » avec les dessins déjà en ligne

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **pari** : si une page `/guides/coloriages-de-paques` réunit 8 à 12 dessins de printemps déjà publiés (aucun dessin neuf), elle passe de **404 (servi le 2026-12-16)** à **indexée au 2027-03-01** (`gsc-inspect.js`) et **≥ 50 impressions GSC en mars 2027** (Pâques : dimanche 28 mars 2027), jugé le 2027-04-05 |
| Chantier roadmap | Après Noël : un contenu de saison pour le premier trimestre 2027, sur le modèle de T-016 et T-020 |
| KPI visé | Indexation de la page ; impressions et clics GSC de mars 2027 (`gsc-fetch.js --pages-mensuel`) |
| Objectif servi | Ventes Stripe : le trafic de Noël (98 % des impressions sur 90 j) tombe après le 25/12 ; Pâques est la fête familiale suivante où l'on imprime des coloriages |
| Créé le | 2026-12-16 par pm-lead (séance rédaction ; Romain : contenus de saison janvier-avril) |
| Estimation | < 1 jour |
| Niveau de revue | léger |

## Pourquoi

Mesuré le 2026-12-16 : `/guides/coloriages-de-paques`, `/guides/coloriages-de-printemps` et `/coloriages/paques`
répondent **404** (curl) ; aucune page du site ne parle de Pâques. Le site a déjà, en 200 au sitemap, des dessins qui
vont avec : `lapin` (« assis près d'une carotte »), `poule` (« avec ses poussins », d'après son `nom`), `canard`,
`mouton`, `papillon`, `coccinelle`, `abeille`, `escargot`, `grenouille`, `herisson`.

**Confiance faible, et c'est écrit** : les guides prennent mal sur ce site. Sur 90 j au 13/12, les 8 guides font
41 impressions ; `coloriages-d-hiver` (T-020, en ligne fin novembre) en fait 18 en décembre en position 66 ;
`calendrier-de-l-avent-coloriage` (T-016) et `cadeau-grands-parents` sont **« Google ne reconnaît pas cette URL »** au
16/12. Ce pari dit donc aussi si un guide de saison publié **deux mois avant** sa fête (et non trois semaines, comme
T-016) entre dans l'index à temps. Les fiches, elles, rankent (Noël) : c'est pourquoi le guide lie chaque fiche.
Un guide reste dans la règle « Ne pas faire » du 12/09 (aucune nouvelle page coloriage), comme T-016 et T-020.

## Quoi

1. Un guide `/guides/coloriages-de-paques` déclaré dans `src/lib/guides.ts` (il entre dans `/guides` et le sitemap,
   `updated` = date de MEP réelle), corps dans `src/app/guides/coloriages-de-paques/page.tsx` sur le modèle de
   `coloriages-d-hiver` (`GuideArticle`).
2. Le corps : une introduction qui situe la page (vacances de printemps, week-end de Pâques, chasse aux œufs), puis
   **8 à 12 fiches** choisies dans la liste de « Pourquoi » après avoir **regardé chaque image** : un lien `<a href>`
   vers la fiche, sa vignette déjà servie (`alt` existant) et une phrase propre au dessin, vraie sur l'image. Puis une
   section « Comment s'en servir » (carte de Pâques à plier, étiquettes de panier, décor de table), sans promettre un
   produit qui n'existe pas ; le produit payant peut être cité tel qu'il est vendu (2,99 €).
3. **Faits datés, tous sourcés** : Pâques le dimanche 28 mars 2027 et lundi de Pâques le 29 mars (jour férié, article
   L3133-1 du Code du travail). Si le texte cite les vacances de printemps, ce sont les dates du calendrier officiel
   (education.gouv.fr), par zone, URL de la source au Retour dev ; sinon, ne pas les citer. Aucun autre chiffre.
4. Liens vers le guide depuis `/guides`, `/guides/coloriages-d-hiver` (une phrase « après l'hiver ») et le hub
   `/coloriages/animaux` (une phrase ; si T-042 a réécrit le hub, la placer dans la famille la plus proche).
5. Title ≤ 65 caractères servi, avec « coloriage » et « Pâques » ; meta description avec « gratuits à imprimer » et
   « PDF A4 » (comme T-013, T-020). Un H1. JSON-LD `Article` comme les autres guides, plus `ItemList` des fiches.

## Critère de fin (vérifiable par le dev, seul)

- [ ] `/guides/coloriages-de-paques` répond **200** en local (build de prod, base semée), **1** `<h1`, entre **8 et 12**
      liens fiches distincts (`grep -oE 'href="/coloriages/[a-z]+/[^"]*"' | sort -u | wc -l`, hors liens du gabarit).
- [ ] Chaque fiche liée répond 200 (boucle `curl` à l'origine ou en local) ; chaque phrase de fiche a sa ligne « vu sur
      l'image » au Retour dev ; phrases toutes distinctes (`uniq -d` vide).
- [ ] Les dates citées sont exactement celles du point 3, avec leur source au Retour dev ; `grep -c "2027"` sur la page
      et la liste des occurrences au Retour dev.
- [ ] Sitemap : +1 `<loc>` exactement par rapport à main ; `/guides` la liste ; `/guides/coloriages-d-hiver` et
      `/coloriages/animaux` contiennent `href="/guides/coloriages-de-paques"` dans le texte.
- [ ] Title et meta servis relevés (caractères comptés) ; mots de `<main>` relevés ; `tsc --noEmit`, `eslint .`,
      tests et `next build` verts.

## Hors périmètre

- Nouveaux dessins (œuf, poussin seul, cloche) : ce serait une nouvelle page coloriage, interdite par la règle du 12/09.
- Le texte des fiches (T-040, T-041), la réécriture du hub (T-042) au-delà d'une phrase de lien.
- Un thème `paques` ou une catégorie dans la bibliothèque.

## Prérequis

Aucun. **MEP avant le 2027-01-31** : indexation mesurée sur ce site en 8 à 14 jours pour les fiches, plus lente pour
les guides ; la page doit être dans l'index avant que les recherches de Pâques montent en mars.

## À consigner dans journal.md

- Date et commit de MEP, vérifiés en ligne (curl 200 sur l'URL).
- Les fiches retenues ; title et meta servis.
- Baseline : 404 au 2026-12-16 ; indexation relevée par `gsc-inspect.js` à J+14 de la MEP.

## Jugement du pari (PM, pas le dev)

- Indexation au 2027-03-01 (`gsc-inspect.js`) ; impressions de mars 2027 (`gsc-fetch.js --pages-mensuel`) ≥ 50,
  jugé le 2027-04-05.
- Arrêt : non indexée au 2027-03-01 ⇒ pari perdu, et plus aucun guide de saison avant d'avoir compris pourquoi les
  guides n'entrent pas dans l'index (calendrier de l'Avent, cadeau grands-parents).

---

## Règle de rédaction — secrets

On nomme la variable, jamais sa valeur. Voir `_pilotage/templates/ticket.md`.

---

## Retour dev

*(rempli par le dev, en doing/ ou review/ — fait, partiellement fait, bloqué, abandonné ; ce qui s'est révélé faux dans le ticket ; ce que le PM ne peut pas voir)*

## Validation PM

*(rempli par pm-lead au passage en done/ ou au renvoi en todo/)*
