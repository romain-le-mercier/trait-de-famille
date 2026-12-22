# T-045 — Corriger la consigne de pliage du guide de Pâques

| | |
|---|---|
| Type | **obligation** (exactitude) : `/guides/coloriages-de-paques` dit de plier le PDF A4 en deux avec le dessin sur la face ; le pli tombe au milieu du dessin. Un parent qui suit la consigne rate sa carte. Objectif servi : packs de crédits Stripe (`/creer`), par la confiance dans nos guides. |
| Écrit le | 2026-12-22, chef d'orchestre (relevé par le dev de T-044, confirmé par le valideur) |
| Échéance | MEP avant le 15/02/2027 (saison de Pâques : recherches dès mars) |

## Quoi
Remplacer, dans le guide de Pâques, la consigne de pliage par la méthode du guide `carte-de-saint-valentin-a-colorier` (T-044). Rien d'autre dans la page.

## Critère de fin vérifiable
- [x] La page servie `/guides/coloriages-de-paques` ne contient plus la consigne « plier en deux, dessin sur la face » ; elle décrit la méthode de T-044 (même logique de placement du dessin par rapport au pli). — `next start` local, base jetable : 200, « Plié en deux, le dessin » absent du HTML, nouvelle phrase présente (70 %, découper, coller sur la face d'une feuille pliée).
- [ ] `updated` de ce guide dans `src/lib/guides.ts` = date de MEP. — posé au 2026-12-22 (servi en `dateModified` et `lastmod`) ; la MEP n'a pas eu lieu, à recaler si elle tombe un autre jour.
- [x] Build de production vert. — `next build` sort en 0 ; `tsc` et `eslint` (fichiers des guides) en 0 ; 40 tests passés, 6 ignorés.

## Hors périmètre
Tout autre texte du guide, tout nouveau dessin, les autres guides.

## À consigner
Date de MEP, commit, ancienne phrase remplacée (citée), nouvelle phrase.

---

## Retour dev

**Partiel** : tout est fait, reste la date de MEP, qui se constate à la mise en ligne. Code : `9ac6538`, branche `ticket/T-045`. Non déployé.

Revue adversariale du 2026-12-22 (niveau léger, reviewer-seo seul) : 2 défauts rapportés, 0 retenu, 2 hérités remontés au PM, 0 réfuté.

Ancienne phrase : « Chaque fiche donne un PDF A4 gratuit, sans compte. Plié en deux, le dessin colorié sur la face, l'intérieur reste libre pour un mot aux grands-parents ou une invitation au déjeuner. »

Nouvelle : « Chaque fiche donne un PDF A4 gratuit, sans compte, en pleine page : plié tel quel, il aurait le pli au milieu du dessin. On l'imprime donc à 70 %, on découpe le dessin, et on le colle sur la face d'une feuille cartonnée pliée en deux. L'intérieur reste libre pour un mot aux grands-parents ou une invitation au déjeuner. »

À savoir pour la MEP :
- `updated` vaut 2026-12-22 : à recaler sur la date réelle.
- La ROADMAP gèle le code hors contenu jusqu'au 26/12. Ce ticket ne change que du contenu ; elle ne nomme toutefois que T-044 : au chef de fixer la date.

À ticketer (hérité, hors périmètre) :
- `GuideArticle.tsx:25` : `datePublished` reprend `updated`. Cette MEP déplacera donc la date de publication du guide de Pâques (2026-12-17 avant ce ticket). Vaut pour tous les guides ; il faudrait un champ `published` distinct.
- Même guide, puces « étiquettes pour les paniers » et « décor de table » : aucune taille d'impression indiquée, alors que le PDF est en pleine page A4. Trop grand pour une étiquette.

---

## Validation PM

Validé le 2026-12-22 par /valider. Verdict du valideur : **VALIDÉ** (ticket `partiel` : reste la date de MEP à constater).

Critères rejoués :
- [atteint] Consigne de pliage remplacée par la méthode de T-044 : `next start` local, base Postgres jetable, 200, 0 occurrence de « Plié en deux, le dessin », nouvelle phrase servie (70 %, découper, coller sur la face d'une feuille cartonnée pliée en deux) ; même logique que le guide Saint-Valentin.
- [non vérifiable] `updated` = date de MEP : la MEP n'a pas eu lieu. 2026-12-22 est servi en `datePublished`, `dateModified` et `lastmod`. Case laissée décochée à juste titre.
- [atteint] Build de production vert : `next build`, `tsc --noEmit`, `eslint` (`src/app/guides`, `src/lib/guides.ts`) en 0 ; `vitest run` 40 passés, 6 ignorés.

En production au moment du contrôle : 200, ancienne consigne et dates au 2026-12-17 (attendu avant MEP). Périmètre respecté.

Réserves du valideur :
- **Date à la MEP :** si elle ne tombe pas le 22/12, recaler `updated` avant le déploiement et cocher alors le deuxième critère.
- **Gel :** la ROADMAP (ligne 122) gèle jusqu'au 26/12 le code hors contenu. Ce diff ne change que du contenu et une date.
- **Date de publication :** `src/components/guides/GuideArticle.tsx:25` fait `datePublished: guide.updated`, donc la MEP déplacera la date de publication du guide. Le dev l'a signalé, à ticketer.
