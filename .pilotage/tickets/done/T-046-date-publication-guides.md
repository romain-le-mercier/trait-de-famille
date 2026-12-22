# T-046 — Date de publication distincte des guides, tailles d'impression du guide de Pâques

| | |
|---|---|
| Type | **obligation** (exactitude) : `GuideArticle.tsx:25` donne à `datePublished` la valeur de `updated` ; chaque retouche d'un guide le fait passer pour neuf auprès de Google (signal de fraîcheur faux). Le guide de Pâques propose des « étiquettes pour les paniers » et un « décor de table » sans dire à quelle taille imprimer un PDF A4 pleine page. Objectif servi : packs de crédits (`/creer`), par des guides justes. |
| Écrit le | 2026-12-22, chef d'orchestre (relevé par le dev de T-045) |
| Échéance | MEP avant le 15/02/2027 |

## Quoi
1. Ajouter un champ `published` à chaque guide de `src/lib/guides.ts` (date de première mise en ligne : la plus ancienne connue, par `git log` du fichier de la page), et l'utiliser pour `datePublished` ; `dateModified` garde `updated`.
2. Guide de Pâques, puces « étiquettes » et « décor de table » : indiquer comment imprimer en petit (plusieurs pages par feuille dans la boîte d'impression, taille visée en cm).

## Critère de fin vérifiable
- [x] Sur chaque page `/guides/<slug>` servie, le JSON-LD a `datePublished` ≠ `dateModified` quand le guide a été retouché, et `datePublished` = date de `published`. — `next start` local, base jetable : 10 guides en 200, dates du JSON-LD conformes à la table ci-dessous ; `lastmod` du sitemap = `updated`.
- [x] La page de Pâques servie donne une consigne de taille pour les étiquettes et le décor de table. — servi : « 9 pages par feuille », environ 6 cm de large ; « 4 pages par feuille », environ 9 cm pour la plupart des dessins.
- [x] Build de production vert. — `next build` en 0 sur le code final ; `tsc` et `eslint` (fichiers des guides) en 0 ; 40 tests passés, 6 ignorés.

## Hors périmètre
Tout autre texte des guides, le tri des guides (reste sur `updated`), tout nouveau dessin.

## À consigner
Date de MEP, commit, la table slug → published retenue et sa source.

---

## Retour dev

**Fait.** Code : `41258b6` puis `dc84b18`, branche `ticket/T-046`. Ni poussé ni déployé : date de MEP à consigner par le chef.

Revue adversariale du 2026-12-22 (niveau léger, reviewer-seo seul) : 2 défauts rapportés, 2 retenus et corrigés, 0 hérité, 0 réfuté. Corrections contrôlées sur les pages servies, sans second passage du reviewer.

Table retenue. Source de `published` : date du premier commit de chaque `page.tsx` (`git log`).

| Guide | `published` | commit | `updated` avant → après |
|---|---|---|---|
| transformer-une-photo-en-coloriage | 2026-08-25 | f70da23 | 2026-03-12 → 2026-08-25 |
| quelle-photo-choisir | 2026-08-25 | f70da23 | 2026-04-28 → 2026-08-25 |
| cadeau-grands-parents | 2026-08-25 | f70da23 | 2026-05-19 → 2026-08-25 |
| activites-enfants-jour-de-pluie | 2026-08-25 | f70da23 | 2026-06-30 → 2026-08-25 |
| anniversaire-enfant-coloriage | 2026-08-25 | f70da23 | 2026-08-11 → 2026-08-25 |
| calendrier-de-l-avent-coloriage | 2026-11-15 | f66d7b6 | 2026-11-15, inchangé |
| carte-de-noel-a-colorier | 2026-11-16 | f041670 | 2026-11-16 → 2026-11-30 (retouche T-022) |
| coloriages-d-hiver | 2026-11-30 | 4bf066d | 2026-11-30 → 2026-12-17 (retouche T-043) |
| coloriages-de-paques | 2026-12-17 | 8fbfc36 | 2026-12-22, inchangé |
| carte-de-saint-valentin-a-colorier | 2026-12-22 | 682b818 | 2026-12-22, inchangé |

Ce que le ticket ne prévoyait pas : sept `updated` étaient faux, je les ai corrigés.
- Cinq guides se disaient révisés avant d'exister (mars à août, premier commit le 25/08, aucune retouche depuis). Avec `published`, ils auraient annoncé une modification antérieure à la publication.
- Deux guides retouchés avaient gardé leur date d'origine : le premier critère de fin échouait.

Effets visibles : la date « Mis à jour le » et le `lastmod` de ces sept guides changent. Le code du tri n'est pas touché, mais les cinq premiers guides sont désormais ex aequo : en bas de `/guides`, ils s'affichent dans l'ordre inverse d'avant.

À savoir pour la MEP :
- `updated` du guide de Pâques vaut 2026-12-22 : à recaler si la MEP tombe un autre jour.
- La ROADMAP gèle le code hors contenu jusqu'au 26/12. Ce diff touche du contenu, des dates et une ligne du JSON-LD : au chef de fixer la date.
- `next/font` a fait échouer un build sur quatre (Google Fonts, déjà vu en T-044) : relancer.

Limites : les tailles sont calculées (`src/lib/pdf.ts` et dimensions des 10 images en ligne), pas mesurées sur une impression papier. Un PDF n'a qu'une page, donc une feuille ne porte qu'un petit dessin : la page le dit. Le « poussin » cité pour les étiquettes n'a pas de dessin à lui, il figure sur celui de la poule, donc bien plus petit que 6 cm (texte existant, hors périmètre).

---

## Validation PM

Validé le 2026-12-22 par `/valider` : **VALIDÉ**. Le ticket reste en `review/` : passage en `done/`, merge, push et MEP au chef d'orchestre.

Rejoué par le valideur sur une copie de la branche (tête `8797ac1`, code `dc84b18`), base Postgres jetable et `next start` local. Rien n'est prouvé en production.

Critères rejoués :
- [atteint] `datePublished` = `published`, distinct de `dateModified` quand le guide a été retouché : 10 `/guides/<slug>` en 200. Noël 2026-11-16 / 11-30, hiver 11-30 / 12-17, Pâques 12-17 / 12-22 ; les 7 autres ont deux dates égales (aucune retouche ultérieure de leur page dans git). Les 10 `published` = date du premier commit de chaque `page.tsx` ; `lastmod` du sitemap = `updated` pour les 10.
- [atteint] Taille sur la page de Pâques : « 9 pages par feuille » / environ 6 cm, « 4 pages par feuille » / environ 9 cm. Recalculé avec `src/lib/pdf.ts` et les 10 images en ligne : à 4 par feuille, 9,4 cm pour 7 dessins sur 10 ; à 9 par feuille, 6,3 cm pour lapin, coccinelle et poule. Calcul, pas une impression papier.
- [atteint] `next build` : 0 au premier essai ; `tsc --noEmit` : 0 ; `eslint` sur les fichiers des guides : 0 ; `vitest run` : 40 passés, 6 ignorés.

Périmètre respecté. Seul écart avec la demande : 7 valeurs de `updated` corrigées, annoncé et justifié dans « Retour dev ».

Réserves du valideur :
- À refaire en ligne après la MEP : la production sert encore `datePublished` = `dateModified` (vérifié sur Pâques, hiver, Noël), ce qui est attendu avant déploiement.
- `updated` de Pâques (2026-12-22) à recaler si la MEP tombe un autre jour ; même commentaire dans guides.ts pour la Saint-Valentin.
- Gel noté à la ROADMAP (ligne 122) : changement de code hors contenu gelé jusqu'au 26/12. Ce diff est du contenu, des dates et une ligne de JSON-LD ; la date de MEP reste au chef.
- Effets visibles : « Mis à jour le » et `lastmod` changent sur 7 guides ; les 5 guides d'août, ex aequo, s'affichent dans l'ordre inverse sur /guides (déclaré).
- Tailles : escargot et hérisson sortent plus petits (environ 5 cm à 9 par feuille) ; le mouton, en paysage, plus grand (13,8 cm à 4 par feuille). Les dessins cités pour les étiquettes sont bien à 6 cm ; le poussin n'est qu'un détail du dessin de la poule (déclaré).
