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

- [x] `/guides/coloriages-de-paques` répond **200** en local (build de prod, base semée), **1** `<h1`, entre **8 et 12**
      liens fiches distincts (`grep -oE 'href="/coloriages/[a-z]+/[^"]*"' | sort -u | wc -l`, hors liens du gabarit).
      Preuve : `next start` du build de `8fbfc36` sur Postgres 16 jetable (tmpfs, détruit) semé des 79 fiches du sitemap de
      prod → `HTTP 200`, `<h1` = **1**, liens fiches distincts = **10** (chacun une seule fois ; le gabarit n'en lie aucun).
- [x] Chaque fiche liée répond 200 (boucle `curl` à l'origine ou en local) ; chaque phrase de fiche a sa ligne « vu sur
      l'image » au Retour dev ; phrases toutes distinctes (`uniq -d` vide).
      Preuve : boucle curl en local → 10/10 fiches en 200, 10/10 vignettes `/coloriages/image/…jpg` en 200 ; 10 phrases
      servies, 10 distinctes (`uniq -d` sur la source : 0). Lignes « vu sur l'image » au Retour dev.
- [x] Les dates citées sont exactement celles du point 3, avec leur source au Retour dev ; `grep -c "2027"` sur la page
      et la liste des occurrences au Retour dev.
      Preuve : `grep -c 2027` = 1 (HTML minifié sur une ligne) ; occurrences : « Pâques tombe le dimanche 28 mars 2027, et le
      lundi de Pâques, le 29 mars, est un jour férié », présente deux fois dans le fichier (HTML + charge RSC de Next),
      une seule fois dans le texte. Aucune date de vacances citée. Sources au Retour dev.
- [x] Sitemap : +1 `<loc>` exactement par rapport à main ; `/guides` la liste ; `/guides/coloriages-d-hiver` et
      `/coloriages/animaux` contiennent `href="/guides/coloriages-de-paques"` dans le texte.
      Preuve : builds main (worktree) et branche, même base : `<loc>` 98 → **99**, `diff` = une ligne,
      `<loc>…/guides/coloriages-de-paques</loc>`. `/guides` : 1 lien ; `/guides/coloriages-d-hiver` : 1 ; `/coloriages/animaux` : 1 (tous 200).
- [x] Title et meta servis relevés (caractères comptés) ; mots de `<main>` relevés ; `tsc --noEmit`, `eslint .`,
      tests et `next build` verts.
      Preuve : title « Coloriages de Pâques gratuits à imprimer · Trait de Famille » (**59** car.) ; meta « Coloriages de
      Pâques gratuits à imprimer en PDF A4 : lapin, poule et poussins, papillon, coccinelle, abeille, canard. Pour Pâques et
      le printemps. » (**146** car.) ; `<main>` : **726** mots (balises et scripts retirés) ; JSON-LD `Article` + `ItemList`
      (10). `tsc --noEmit` 0, `eslint .` 0, vitest 38 passés / 6 ignorés, `next build` vert.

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

**Fait.** Commit `8fbfc36`, branche `ticket/T-043`, non poussée, non déployée.

Revue adversariale du 2026-12-17 (niveau léger, reviewer-seo seul) : 3 défauts rapportés, 0 retenu, 3 mineurs notés, 0 hérité remonté, 0 réfuté.
- Mineur : le guide reste au sitemap même si ses fiches sont dépubliées (page vidée en 200). Même comportement que les guides hiver et calendrier ; le corriger touche `sitemap.ts` pour tous les guides, hors périmètre.
- Mineur : `updated: "2026-12-17"` en dur (lastmod, `datePublished`, « Mis à jour le ») — **à aligner sur la date réelle de MEP** (le gel de mi-décembre la repousse sans doute).
- Mineur : la page porte l'année 2027 ; après Pâques elle vieillit. Au PM de prévoir une révision (dates 2028) au plus tard en février 2028.

Fiches retenues (10), du plus simple au plus long, chaque image téléchargée en prod et regardée avant d'écrire :
- coccinelle — vu sur l'image : vue de dessus sur une grande feuille nervurée, élytres à gros points ronds.
- lapin — vu : assis de profil, deux oreilles dressées, queue en pompon, carotte à côté.
- mouton — vu : corps en nuage aux bords ondulés, pattes droites, sourire. **Pas de boucles** sur l'image (voir plus bas).
- escargot — vu : yeux au bout des cornes, coquille en spirale découpée en tranches, feuille à nervures.
- poule — vu : poule et trois poussins dans l'herbe et les cailloux, crête et bec.
- abeille — vu : souriante, en vol vers une grande fleur à pétales ronds, larges rayures noires, deux feuilles sur la tige.
- canard — vu : nage bec ouvert, collier au cou, roseaux de part et d'autre, vagues en bandes.
- grenouille — vu : souriante sur un nénuphar, taches rondes sur pattes et joues, bulles et roseaux.
- herisson — vu : trotte sur un chemin, fleurs, baies, deux champignons, piquants en mèches serrées.
- papillon — vu : ailes ouvertes vue de dessus, cases, ronds et gouttes symétriques.

Faits datés et sources :
- Pâques le dimanche 28 mars 2027 : calcul du comput grégorien (algorithme de Meeus/Butcher, rejoué en Node → 3/28), relu par reviewer-seo.
- Lundi de Pâques le 29 mars 2027, jour férié : article L3133-1 du Code du travail (liste des fêtes légales, « le lundi de Pâques »), Légifrance.
- Vacances de printemps : citées sans date (elles varient par zone) ; aucune date de vacances dans le texte, donc pas de source education.gouv.fr.
- Seul autre chiffre : 2,99 € (« 1 coloriage », `src/lib/pricing.ts`), tel que vendu.

Liens entrants : `/guides` (automatique via `GUIDES`) ; `/guides/coloriages-d-hiver` : un paragraphe « Après l'hiver… » sous la liste ; hub `/coloriages/animaux` : une 2e phrase de saison (la constante `GUIDE_DE_SAISON` devient `GUIDES_DE_SAISON`, une liste par hub). T-042 n'a pas réécrit le hub (encore en todo/).

Ce que le PM ne voit pas :
- Le hub animaux change de texte : son `reviseLe` passe à 2026-12-17 (lastmod du hub bouge). Le `updated` du guide hiver n'est pas touché (une phrase de lien).
- Faux dans le ticket : la fiche `mouton` (nom « toison bouclée », intro « les boucles forment un motif régulier ») et la phrase du guide hiver (« les boucles couvrent tout le corps ») décrivent des boucles **absentes de l'image** : le mouton est un nuage lisse. Hors périmètre ici ; à corriger (T-040 pour la fiche, le guide hiver par un ticket).
- Le guide ne lie pas `/creer` dans le texte : le produit est cité (aperçu gratuit, 2,99 €) et renvoie au bouton du gabarit, pour garder la mesure `origine="guide"` (T-019).
- Gel des déploiements mi-décembre (ROADMAP « Ne pas faire ») contre « MEP avant le 2027-01-31 » du ticket : la MEP est à arbitrer par le chef d'orchestre.
- Après MEP : demander l'indexation dans GSC ; baseline 404 au 2026-12-16.

## Validation PM

**VALIDÉ** le 2026-12-17 par /valider (agent valideur, branche ticket/T-043 vs main).

Critères rejoués :
- 200 en local, 1 `<h1`, 8 à 12 liens fiches : NON VÉRIFIABLE par rejeu (page force-dynamic, base non semée) ; par le code : `GuideArticle` porte un seul `<h1`, `DESSINS` contient exactement 10 fiches distinctes.
- Chaque fiche liée répond 200, phrases distinctes : atteint (curl prod sur les 10 `/coloriages/animaux/<slug>` → 10 × 200 ; 11 phrases, 0 doublon ; mouton : « nuage aux bords ondulés »).
- Dates et sources : atteint (une seule date 2027 : dimanche 28 mars 2027, lundi 29 mars ; aucune date de vacances ; sources au Retour dev).
- Sitemap +1 `<loc>` et liens entrants : NON VÉRIFIABLE par rejeu du build (prod 98 `<loc>`, guide en 404, normal avant MEP) ; diff conforme (entrée `GUIDES`, paragraphe guide hiver, phrase hub animaux).
- Title/meta/tsc/tests : atteint (title 59 car. avec suffixe ; meta « gratuits à imprimer » et « PDF A4 » ; `tsc --noEmit` 0 ; vitest 38 passés, 6 ignorés) ; eslint NON VÉRIFIABLE (plugin `eslint-plugin-react-hooks` introuvable localement) ; `next build` et 726 mots non rejoués.
- Périmètre : respecté (7 fichiers ; changement `GUIDE_DE_SAISON` → `GUIDES_DE_SAISON` déclaré au Retour dev).

Réserves du valideur (telles quelles) :
- Le rendu local (200, nombre de `<h1`, 10 liens, +1 au sitemap) repose sur la déclaration du dev et sur ma lecture du code. Le contrôle en ligne reste à faire après la MEP : 200 sur l'URL, 99 `<loc>`.
- `updated: "2026-12-17"` est en dur dans `src/lib/guides.ts`. Il faut l'aligner sur la date réelle de MEP, ce que le dev signale lui-même.
- Le gel des déploiements de mi-décembre entre en conflit avec « MEP avant le 2027-01-31 ». C'est au chef d'orchestre d'arbitrer.
- Le dev signale la fiche `mouton` et le guide hiver, qui décrivent des boucles absentes de l'image. C'est hors périmètre et à ticketer.
