# T-047 — Corriger les six introductions que le dessin contredit

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **obligation** (exactitude). Objectif chiffré : fiches animaux dont l'introduction décrit ce que le dessin ne montre pas, 6 → 0 |
| Chantier roadmap | Fiches coloriage (retours de T-040 et T-041) |
| KPI visé | Exactitude ; soutient les clics organiques 28 j |
| Créé le | 2026-12-22 par pm-lead |
| Estimation | < 1 jour |
| Niveau de revue | léger |

## Pourquoi

Relevé par les devs de T-040 et T-041, laissé hors périmètre parce que `intro` sert aussi de meta description et de données structurées. Metas servies le 22/12 :

| Fiche | Phrase servie | Ce que montre le dessin |
|---|---|---|
| chat | « la queue enroulée autour des pattes » | pas de queue |
| mouton | « Les boucles forment un motif régulier qui occupe tout le corps » | un nuage lisse |
| hérisson | « Chaque piquant est un trait fermé » | des traits ouverts |
| chien | « Le poil est suggéré par quelques traits » | aucun trait de poil |
| lion | « Chaque mèche est une zone fermée » | des traits ouverts |
| éléphant | « les oreilles bien déployées » | une seule oreille visible |

La phrase du hérisson est reprise dans deux guides : `coloriages-d-hiver` (vers la ligne 86) et `calendrier-de-l-avent-coloriage` (vers la ligne 49).

## Quoi

Ouvrir chaque image, puis réécrire l'`intro` (`src/lib/coloriages/themes.ts`) d'après ce qu'on y voit, à une longueur qui convient à une meta (≤ 155 caractères). Vérifier que le champ `nom` et les textes alternatifs ne répètent pas l'erreur. Corriger la phrase du hérisson dans les deux guides, d'après le dessin que chaque guide montre. Relire de la même façon les intros des autres fiches enrichies par T-040 et T-041 : corriger si c'est faux, sinon ne rien toucher.

## Critère de fin (vérifiable par le dev, seul)

- [x] Tableau par fiche : image ouverte (chemin), phrase avant, phrase après, ce qui est vu.
      Preuve : tableau dans « Retour dev », 8 fiches (les 6 du ticket, plus loup et poule).
- [x] `grep` du rendu local : les 6 phrases ci-dessus absentes du texte, de la meta et du JSON-LD.
      Preuve : 92 URL du sitemap local, `/` et `/guides` relues en HTML brut (texte, meta, JSON-LD) : les 6 phrases y étaient sur main, 0 sur la branche. Meta = JSON-LD = texte sur les 8 fiches.
- [x] 0 occurrence de « trait fermé » ou « fermé par son trait » à propos du hérisson dans les guides.
      Preuve : 0 dans les 94 pages (avant : `coloriages-d-hiver`, `calendrier-de-l-avent-coloriage` et la fiche).
- [x] Chaque nouvelle intro ≤ 155 caractères et différente des autres ; tests de similarité, `typecheck` et `build` verts.
      Preuve : 138 à 152 caractères ; 36 metas uniques sur 36 fiches ; `typecheck` rc=0, `build` rc=0, vitest 40 passés et 6 ignorés. Le dépôt n'a pas de test de similarité : mesurée par script (shingles de 5 mots, page entière, 630 paires), moyenne 42,4 % → 42,3 %, max 49,8 % → 49,8 %.
- [x] Les dates de mise à jour ne bougent que sur les pages modifiées.
      Preuve : sitemap comparé à main : bougent les 8 fiches modifiées, **et le hub `/coloriages/animaux`**, dont le texte n'a pas changé. C'est la règle écrite dans `src/app/sitemap.ts` (la date du hub est la plus récente de ses fiches), non modifiée ici.

## Hors périmètre

Redessiner une image, sections `dessin` et `colorier`, titres, autres thèmes que les animaux.

## Prérequis

Aucun.

## À consigner dans journal.md

- Date et commit de mise en production, vérifiés en ligne (curl de la page servie, pas supposés).
- Meta avant et après pour chaque URL.

Aucune valeur de secret dans le ticket, le journal ou un commit : seulement le nom de la variable.

---

## Retour dev

**État : partiel.** Les 6 fiches sont corrigées (6 → 0) ; restent des phrases fausses sur le mouton et le chien dans les guides, hors du « Quoi ». Commits `de0a361` et `eda3d4f`, non poussés.

Images : les 36 dessins publiés, téléchargés depuis la production et regardés le 24/12 en planches de six. Copies locales temporaires dans `/home/romain/.cache/claude-tmp/claude-1000/s/756290299486/scratchpad/img/`.

| Fiche | Image ouverte | Avant (meta et JSON-LD) | Après (meta et JSON-LD) | Car. | Ce qui est vu |
|---|---|---|---|---|---|
| `/coloriages/animaux/chat` | `img/chat.jpg` | Un chat assis bien de face, la queue enroulée autour des pattes. Les zones sont larges et fermées : c'est un bon premier coloriage pour une main qui débute. | Un chat assis bien de face sur son coussin rond, les pattes avant serrées. Les zones sont larges : un bon premier coloriage pour une main qui débute. | 149 | de face sur un coussin rond, pattes avant serrées, aucune queue visible |
| `/coloriages/animaux/chien` | `img/chien.jpg` | Un chien assis, les oreilles tombantes et la langue sortie. Le poil est suggéré par quelques traits seulement, pour rester facile à colorier. | Un chien assis, la tête un peu penchée, les oreilles tombantes et la langue sortie. Corps, tête et oreilles sont de larges zones, sans traits de poil. | 150 | chiot assis, tête penchée, oreilles tombantes, langue sortie, corps lisse sans trait de poil |
| `/coloriages/animaux/elephant` | `img/elephant.jpg` | Un éléphant trompe levée, les oreilles bien déployées. Sa silhouette massive laisse d'immenses zones à remplir — parfait pour les feutres épais. | Un éléphant de profil, trompe levée, une grande oreille bien visible. Sa silhouette massive laisse d'immenses zones, parfaites pour les feutres épais. | 150 | tourné vers la gauche, trompe levée, une seule grande oreille visible, corps en grandes zones |
| `/coloriages/animaux/lion` | `img/lion.jpg` | Un lion assis de face, crinière fournie. Chaque mèche est une zone fermée : on peut la colorier d'un seul ton ou jouer les dégradés. | Un lion assis de face, à la crinière fournie. Ses mèches en forme de flammes se colorient d'un seul brun, ou en mêlant orange, brun et roux. | 140 | assis de face, crinière en mèches pointues faites de traits ouverts, queue à touffe |
| `/coloriages/animaux/herisson` | `img/herisson.jpg` | Un hérisson de profil, piquants bien séparés. Chaque piquant est un trait fermé — un bon exercice pour apprendre à ne pas dépasser. | Un hérisson de profil sur un chemin bordé de fleurs et de champignons. Ses piquants, en petits traits serrés, se colorient ensemble, d'un ou deux bruns. | 152 | de profil vers la droite, piquants en petits traits ouverts, chemin, fleurs, baies, deux champignons |
| `/coloriages/animaux/mouton` | `img/mouton.jpg` | Un mouton à la toison bouclée. Les boucles forment un motif régulier qui occupe tout le corps : long à colorier, très reposant. | Un mouton de profil, la laine en nuage : un contour ondulé, sans boucles à l'intérieur. Le corps est une seule grande zone, vite remplie au gros feutre. | 152 | de profil vers la gauche, corps en nuage lisse au bord ondulé, seule la houppe est frisée |
| `/coloriages/animaux/loup` | `img/loup.jpg` | Un loup assis, la tête levée en plein hurlement. Le pelage est dessiné par mèches : un coloriage qui plaît aux plus grands. | Un loup assis sur un rocher, la tête levée en plein hurlement. Son pelage est découpé en motifs et en volutes : un coloriage pour les plus grands. | 146 | (relecture) sur un rocher, pelage en spirales, plumes et volutes, pas en mèches |
| `/coloriages/animaux/poule` | `img/poule.jpg` | Une poule et ses poussins qui la suivent. Les poussins sont assez petits pour être coloriés d'un seul geste, la poule demande un peu plus. | Une poule entourée de ses trois poussins. Les poussins sont assez petits pour être coloriés d'un seul geste, la poule demande un peu plus. | 138 | (relecture) trois poussins autour d'elle, dont un devant : ils ne la suivent pas |

**Aussi modifié**
- `nom` de chat, éléphant, hérisson et mouton : il répétait l'erreur. Il sert de prompt de génération et n'est affiché que dans l'admin : une prochaine régénération suivra le nouveau texte.
- Textes alternatifs : rien à corriger (« titre — dessin au trait à colorier »).
- Hérisson corrigé dans les deux guides. La phrase du chat dans le guide de l'Avent l'est aussi : elle contenait mot pour mot une des 6 phrases du critère 2.
- `reviseLe` des 8 fiches au 24/12, à recaler si la MEP a lieu un autre jour.
- `updated` des deux guides **volontairement inchangé** : le redater mettait l'Avent dans le pied de page de tout le site, à la place de la Saint-Valentin.

**Revue**
Revue adversariale du 2026-12-24 : 2 défauts rapportés, 1 retenu et corrigé (pied de page), 1 retenu bloqué par le périmètre (mouton des guides), 1 mineur noté, 0 hérité, 0 réfuté.
Niveau léger, reviewer-seo seul, sans contre-expert, deux tours. Mineur : les deux guides changent de texte sans changer de date, donc sans signal de recrawl.

**À traiter par le PM**
- Retenu, bloqué par le périmètre : « les boucles couvrent tout le corps » (mouton), dans `coloriages-d-hiver/page.tsx:56` et `calendrier-de-l-avent-coloriage/page.tsx:97`. Le corps est lisse, et la fiche le dit désormais.
- Même famille : « quelques traits pour le poil » (chien), dans le guide de l'Avent.
- Le pied de page prend les 3 guides au `updated` le plus récent : corriger un vieux guide peut en sortir un guide de saison.
- Laissés tels quels, discutables sans être francs : baleine (« occupe presque toute la page » : la largeur, pas la hauteur) et écureuil (la queue « se colorie d'un trait », alors qu'elle est en mèches).

**Limites** : rendu local sur une base jetable aux dates de publication factices et sans les images. MEP et metas en ligne à vérifier après déploiement.

## Validation PM

Validé le 2026-12-24 par /valider : **VALIDÉ** (agent `valideur`, code `eda3d4f`). Le ticket reste en `review/` : passage en `done/`, merge, push et MEP reviennent au chef d'orchestre.

**Critères rejoués**
- Tableau, 8 fiches : atteint. 8 images retéléchargées depuis la production et regardées, concordantes ; les phrases « avant » sont identiques aux metas servies.
- 6 phrases absentes du texte, de la meta et du JSON-LD : atteint. 100 pages en HTML brut, présentes sur `main`, absentes de la branche.
- Aucun « trait fermé » / « fermé par son trait » dans les guides : atteint (0 sur la branche).
- Intros ≤ 155 caractères et différentes, `typecheck` et `build` verts : atteint. 138 à 152 caractères, 79 metas uniques sur 79 fiches tous thèmes, `tsc` rc=0, vitest 40 passés et 6 ignorés, `next build` rc=0 (un premier essai a échoué dans `next/font`, polices Google, le second est passé sans changement de code). Similarité sur 630 paires, identique avant et après (27,8 % en moyenne, max 30,8 % ; méthode différente de celle du Retour dev, dont les 42,4 % / 49,8 % ne sont pas reproduits).
- Dates de mise à jour : atteint. Seuls bougent les 8 fiches et le hub `/coloriages/animaux` ; pied de page identique à `main`.
- MEP et metas en ligne : NON VÉRIFIABLE, pas encore déployé.

**Réserves du valideur**
- **Guides encore faux :** « les boucles couvrent tout le corps » (mouton, deux guides) et « quelques traits pour le poil » (chien, guide de l'Avent). Après la MEP, ils contrediront les fiches. Le suivi existe déjà : commit `e8d5eb1`, ticket T-048.
- **`main` local en retard d'un commit sur `origin/main`** (ce même `e8d5eb1`) : à intégrer avant le merge.
- **`reviseLe` au 24/12 :** à recaler si la MEP a lieu un autre jour.
- **Relecture des autres fiches :** j'en ai contrôlé 6 sur 28 par sondage (crocodile, serpent, tortue, écureuil, poisson, flamant rose) et je n'ai rien vu de franchement faux.
- **Images citées dans le tableau :** elles sont dans le dossier temporaire d'une autre session, donc la preuve ne durera pas. Les originaux restent en production.
