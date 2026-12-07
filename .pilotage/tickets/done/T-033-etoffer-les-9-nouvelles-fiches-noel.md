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

- [x] En local, les 9 fiches affichent les 3 sections ; les 12 fiches T-007 et une fiche animaux : HTML inchangé.
      Preuve : builds de prod `ticket/T-033` (`7b64659`) et `main` côte à côte, même Postgres 16 jetable (tmpfs, détruit) semé des 79 fiches du sitemap de prod : `<h2>` « Ce que montre le dessin », « Pour le colorier », « Une idée pour Noël » présents sur 9/9 ; HTML (scripts et chemins `_next` normalisés, JSON-LD gardé) identique branche/main pour les 12 fiches T-007 et `/coloriages/animaux/chat` (13/13 `true`). Les commits suivants ne touchent que le texte et `reviseLe` des 9.
- [x] Mots de texte propre par fiche, avant / après, pour les 9 (avant ≈ 235 mots de page, ≈ 35 d'intro).
      Preuve : tableau du Retour dev (`<main>` : 272-281 → 440-502 ; 155 à 216 mots ajoutés par fiche).
- [x] Les 9 textes joints au Retour dev, chacun avec une ligne de relecture « vu sur l'image ».
      Preuve : section « Les 9 textes » du Retour dev ; relu aussi par reviewer-seo contre les images (aucune contradiction après correction des chaussettes du lutin).
- [x] `<title>`, meta description, canonical et JSON-LD des 9 fiches inchangés ; sitemap : nombre d'URL inchangé.
      Preuve : extraits title + meta description + canonical + tous les `ld+json` comparés branche/main → identiques 9/9 ; sitemap 98 `<loc>` → 98. Les `<lastmod>` des 9 et du hub changent ensuite par `reviseLe` (voir Retour dev).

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

**Fait** (2026-12-07). Commits `7b64659` (textes), `6eb5366` (reviseLe), `7f03f9b` (revue), `303fb58` (reviseLe recalé) sur `ticket/T-033`.

- Les 9 sujets reçoivent `dessin`, `colorier`, `ideeNoel` dans `src/lib/coloriages/themes.ts`, rédigés à la main, chaque
  image publiée regardée (téléchargée en lecture seule depuis `https://trait-de-famille.fr/coloriages/image/coloriage-<slug>-a-imprimer.png`).
  Aucun prix, aucun délai, aucun chiffre ; seuls nombres : les âges de `difficulte` en lettres et des quantités vues sur l'image (dix lignes, huit étoiles, deux et trois boules).
- **Hors lettre du ticket, à signaler** : `reviseLe` posé sur les 9 fiches (date du dernier commit de texte, `2026-12-07T…`, convention de T-010).
  Effet : le `<lastmod>` de ces 9 URL et du hub `/coloriages/noel` passe au 07/12 ; nombre d'URL inchangé. Sans lui, le sitemap aurait dit à Google que ces pages n'avaient pas changé.
- Le commentaire « partie avec l'intro seule… ticket séparé » au-dessus de la série T-005 est remplacé par « écrits d'après l'image publiée (T-033) ».
- **Ce qui s'est révélé faux / à savoir** : le compte « ≈ 235 mots » du ticket ne correspond pas à ma mesure (méthode différente) ; mes chiffres sont
  ci-dessous, avec la même méthode pour une fiche T-007 (sapin-de-noel : 473 mots dans `<main>`) : les 9 sont maintenant au niveau des 12.
- **Image Père Noël maternelle** : le bas du manteau n'est pas fermé par un trait (zones ouvertes vers le bord). Le texte le dit au lieu de le cacher ; régénérer l'image est hors périmètre.
- **Pour la MEP** : si elle glisse de plus d'un jour, recaler `reviseLe` des 9 fiches à la date du merge (le lastmod doit être ≥ à la mise en ligne). Avant le 12/12 (gel mi-décembre).

Revue adversariale du 2026-12-07 (niveau léger, reviewer-seo seul, sans contre-expert) : 3 défauts rapportés, 3 corrigés, 0 mineur restant, 0 hérité, 0 réfuté.
- Chaussettes du lutin dites « rayées » alors qu'elles sont côtelées → « les côtes des chaussettes ».
- Formules répétées (« annoncé dès trois ans, avec des craies grasses ou de gros feutres » ×3 ; « se pose en haut du sapin » ange/étoile ; « face d'une carte » lutin/sapin) → reformulées pour étoile, sapin facile et ange.
- lastmod antérieur à la MEP → `reviseLe` recalé sur le dernier commit de texte ; consigne de MEP ci-dessus.

### Mots, avant / après (mots de texte dans `<main>`, build de prod local, main vs branche à `7b64659`)

| Fiche | avant | après | ajoutés (version finale) |
|---|---|---|---|
| lutin-farceur-de-noel | 272 | 502 | 216 |
| lettre-au-pere-noel | 281 | 488 | 190 |
| mandala-de-noel | 274 | 467 | 180 |
| etoile-de-noel | 280 | 458 | 164 |
| ange-de-noel | 277 | 476 | 183 |
| pere-noel-maternelle | 273 | 479 | 192 |
| sapin-de-noel-facile | 272 | 445 | 156 |
| creche-de-noel | 276 | 500 | 206 |
| pain-d-epices-de-noel | 274 | 440 | 155 |

(La revue a changé les textes de ± 4 mots après la mesure ; la colonne « ajoutés » est celle de la version livrée.)

### Les 9 textes (version livrée), relus image sous les yeux

Ligne de relecture commune, fiche par fiche : **vu sur l'image** — chaque élément cité dans « Ce que montre le dessin » a été retrouvé sur l'image publiée ;
les couleurs et usages sont des propositions, pas des descriptions.

- **lutin-farceur-de-noel** (216 mots ajoutés)
  - Ce que montre le dessin : Le lutin est assis sur une planche de bois, les mains sur les genoux et les jambes dans le vide. Il a les oreilles pointues, des cheveux bouclés, un grand sourire et un bonnet rayé terminé par un pompon. Sa veste est couverte de zigzags, avec un col à pointes, des boutons et une ceinture ; ses chaussures se recourbent au bout. Sur l'étagère, à côté de lui : une plante en pot, une pile de livres, une petite étoile, et le rouleau de papier toilette dont la bande pend jusqu'en bas.
  - Pour le colorier : Le dessin compte beaucoup de petites zones : les zigzags de la veste, les rayures du bonnet, les côtes des chaussettes, les livres. D'où l'âge annoncé, dès cinq ans, avec des feutres fins. Rouge et vert pour la tenue, en alternant les rayures ; brun pour le bois de l'étagère, des couleurs vives pour les livres. Le papier toilette peut rester blanc : c'est lui qui raconte la bêtise.
  - Une idée pour Noël : Pour les familles qui font venir un lutin en décembre, le coloriage peut annoncer sa première bêtise : posé le matin sur la table du petit-déjeuner, à côté d'un vrai rouleau déroulé. Découpé en suivant son contour, le lutin se colle aussi sur la face d'une carte à plier, l'intérieur restant libre pour un mot.
- **lettre-au-pere-noel** (190 mots ajoutés)
  - Ce que montre le dessin : Le cadre fait tout le tour de la feuille : feuilles de houx avec leurs baies, sucres d'orge rayés et étoiles, en alternance. En haut à droite, le Père Noël passe la tête et les mains par-dessus le cadre, les yeux plissés de rire et la barbe bouclée. Au centre, dix lignes pour écrire, les deux premières plus courtes pour lui laisser la place.
  - Pour le colorier : Les contours sont épais et les formes simples, d'où l'âge annoncé, dès trois ans. Vert pour le houx, rouge pour les baies, rayures rouges et blanches pour les sucres d'orge, jaune pour les étoiles, rouge encore pour le bonnet et le manteau du Père Noël. Mieux vaut colorier avant d'écrire, pour ne pas baver sur les lignes. Un enfant qui n'écrit pas encore peut dessiner ses envies sur les lignes, ou les dicter à un grand.
  - Une idée pour Noël : La lettre se plie en trois et se glisse dans une enveloppe, ou se pose au pied du sapin la veille de Noël. Une copie gardée chaque année et rangée avec les décorations devient une petite archive de famille : on y retrouve l'écriture et les envies de chaque âge.
- **mandala-de-noel** (180 mots ajoutés)
  - Ce que montre le dessin : Au centre, une grande étoile faite de plusieurs étoiles emboîtées, aux branches fines et pointues. Autour, les anneaux se succèdent : de petites étoiles, puis des sapins et des boules décorées en alternance, des feuilles de houx, et sur le bord des flocons de neige de formes différentes, des branches de sapin avec leurs pommes de pin et quelques petits paquets. Le même motif revient tout autour du cercle.
  - Pour le colorier : C'est le plus détaillé de la série : beaucoup de petites zones, des branches des flocons aux spirales des boules. Il est annoncé dès huit ans et convient aussi aux adultes, avec des feutres fins ou des crayons bien taillés. On le colorie du centre vers le bord, une couleur par anneau : or pour l'étoile, vert pour les sapins, rouge pour les boules, des bleus pour les flocons.
  - Une idée pour Noël : Posé sur la table début décembre, le mandala se colorie à plusieurs mains, chacun son anneau, jusqu'à Noël. Terminé, il se découpe en rond et devient un set de table pour le réveillon, ou s'encadre et ressort chaque année avec les décorations.
- **etoile-de-noel** (164 mots ajoutés)
  - Ce que montre le dessin : Une grande étoile à cinq branches occupe le milieu de la page, tracée par deux contours : une large bordure tout autour, et le cœur de l'étoile au centre. Autour d'elle, huit petites étoiles et une vingtaine de petits ronds sont semés sur le fond blanc.
  - Pour le colorier : Les traits sont très épais et les zones peu nombreuses : la grande étoile, sa bordure, les petites étoiles et les ronds. D'où l'âge annoncé, dès trois ans : un gros feutre suffit pour chaque zone. Jaune ou doré pour le cœur, une autre couleur pour la bordure, et un coup de feutre pour chaque petit rond. Le fond peut se faire en bleu nuit, pour une étoile dans le ciel.
  - Une idée pour Noël : Coloriée et découpée en suivant le contour extérieur, la grande étoile se colle sur un carton et se fixe en haut du sapin, ou se suspend à la fenêtre. Les petites étoiles, découpées à part, deviennent des étiquettes de cadeaux : un prénom au dos de chacune.
- **ange-de-noel** (183 mots ajoutés)
  - Ce que montre le dessin : L'ange est une petite fille aux longs cheveux bouclés, couronnés de fleurs, l'auréole au-dessus de la tête. Elle sourit et tient contre elle une étoile qui brille. Ses ailes s'ouvrent de chaque côté en rangées de plumes. Sa robe aux manches larges est semée d'étoiles et de spirales et bordée de frises. Elle se tient pieds nus sur un nuage, d'où pendent deux petites boules de Noël.
  - Pour le colorier : Le dessin mêle grandes zones et petits détails : la robe et les ailes sont larges, mais les frises, les étoiles de la robe et les plumes demandent un feutre fin. D'où l'âge annoncé, dès cinq ans. Une idée de couleurs : blanc et bleu ciel pour la robe, or pour l'auréole et les étoiles, et une couleur claire différente pour chaque rangée de plumes.
  - Une idée pour Noël : Collé sur un carton fin et découpé avec ses ailes, l'ange devient une suspension : un fil passé au-dessus de l'auréole, il se pend à une branche du sapin. Colorié par chaque enfant de la maison, un prénom écrit au dos, il sert aussi de marque-place sur la table de Noël.
- **pere-noel-maternelle** (192 mots ajoutés)
  - Ce que montre le dessin : Le Père Noël est dessiné de très près : la tête et le haut du corps remplissent la feuille. Il lève la main pour dire bonjour, sourit sous sa grosse moustache et sa barbe en nuage, et porte un bonnet à large bordure dont le pompon retombe sur le côté. En bas, on voit juste le haut de son manteau et un bouton.
  - Pour le colorier : Les traits sont très épais et les zones très grandes : le bonnet, le visage, la barbe, la main. C'est ce qui le rend accessible dès trois ans, en petite section, avec des craies grasses ou de gros feutres. Rouge pour le bonnet et le manteau, rose pour les joues et le nez ; la barbe et le pompon restent blancs. Le bas du manteau n'est pas fermé par un trait : on le colorie jusqu'au bord de la feuille.
  - Une idée pour Noël : En classe ou à la maison, c'est un coloriage qu'un petit fait seul et qu'il aime offrir : collé sur un carton plié, il devient une carte, le Père Noël qui fait coucou en couverture. Plusieurs coloriés à la suite font aussi une frise pour le couloir de l'école.
- **sapin-de-noel-facile** (156 mots ajoutés)
  - Ce que montre le dessin : Le sapin est fait de trois triangles posés l'un sur l'autre, du plus petit en haut au plus grand en bas, sur un tronc rectangulaire. Une grosse étoile le coiffe. Les boules ont chacune leur petit crochet : deux sur l'étage du milieu, trois sur l'étage du bas ; le triangle du haut reste vide.
  - Pour le colorier : Les contours sont très épais et chaque zone est grande, une seule chose à colorier à la fois. D'où l'âge annoncé, dès trois ans ; les craies grasses couvrent vite les grands triangles. Vert pour les trois triangles, marron pour le tronc, jaune pour l'étoile, et une couleur différente par boule : une bonne façon de nommer les couleurs en coloriant.
  - Une idée pour Noël : Le triangle du haut, laissé vide, peut recevoir une gommette, des paillettes collées ou une boule dessinée par l'enfant. Découpé, le sapin se colle sur la porte de la chambre ou sur la vitre de la fenêtre, à hauteur d'enfant.
- **creche-de-noel** (206 mots ajoutés)
  - Ce que montre le dessin : L'étable est faite de poutres de bois sous un toit de paille, avec des bottes de foin au fond. Marie est agenouillée, les mains jointes, la tête couverte d'un voile ; Joseph se tient debout, appuyé sur son bâton de berger, une main sur le cœur. Entre eux, l'enfant Jésus dort, emmailloté, dans une mangeoire pleine de paille. Le bœuf et l'âne sont couchés de chaque côté. Dans le ciel : une grande étoile, d'autres plus petites et un croissant de lune.
  - Pour le colorier : La scène compte beaucoup de zones moyennes : personnages, animaux, poutres, paille. Elle est annoncée dès cinq ans et se colorie mieux en plusieurs fois, personnage par personnage. Bleu pour le voile de Marie, brun ou ocre pour la robe de Joseph, différents bruns pour le bois et les animaux, jaune paille pour le toit et la mangeoire. Le ciel peut se faire en bleu nuit, les étoiles laissées blanches ou dorées.
  - Une idée pour Noël : Coloriée pendant l'Avent, elle se pose à côté de la crèche de la maison, ou la remplace quand on n'en a pas. Les personnages et les animaux, découpés et collés sur du carton avec un pied plié derrière, deviennent une petite crèche à poser, que l'on installe à mesure qu'on les colorie.
- **pain-d-epices-de-noel** (155 mots ajoutés)
  - Ce que montre le dessin : Le bonhomme est vu de face : une grande tête ronde, deux yeux ronds et un large sourire. Il a les bras écartés et les jambes ouvertes. Le glaçage dessine des zigzags aux deux mains et aux deux pieds. Il porte au cou un nœud papillon rayé, et trois boutons ronds descendent le long de son ventre.
  - Pour le colorier : Une seule grande forme aux contours épais : c'est ce qui le rend accessible dès trois ans. Le biscuit se colorie d'un seul brun, clair ou foncé ; les zigzags du glaçage restent blancs. Les petites zones, nœud papillon et boutons, prennent les couleurs vives des bonbons : rouge, vert, jaune. Les rayures du nœud peuvent se colorier une sur deux.
  - Une idée pour Noël : Colorié puis découpé, le bonhomme décore la table du goûter de Noël, posé à côté de vrais biscuits faits ensemble. Plusieurs bonshommes alignés, collés main dans la main, font une guirlande de pain d'épices pour la cuisine.

## Validation PM

**VALIDÉ** le 2026-12-07 par /valider (agent valideur). Le ticket reste en `review/` : passage en `done/`, merge, push et MEP reviennent au chef d'orchestre.

Critères rejoués :
- 3 sections sur les 9 fiches, HTML inchangé pour les 12 fiches T-007 et une fiche animaux : atteint par lecture du diff `main...ticket/T-033` (seuls `dessin`, `colorier`, `ideeNoel`, `reviseLe` des 9 sujets T-005 changent) ; builds comparés non rejoués.
- Mots avant / après : 8 fiches sur 9 recomptées dans `themes.ts`, conformes au tableau (le lutin, 216, non recompté) ; total « avant » de `<main>` non rejoué.
- 9 textes joints avec relecture « vu sur l'image » : présents ; images de l'étoile et du sapin facile vérifiées, textes fidèles ; 7 autres non vérifiées.
- `<title>`, meta description, canonical, JSON-LD, nombre d'URL du sitemap : inchangés par le diff ; seul `<lastmod>` bouge par `reviseLe`, déclaré.
- Périmètre respecté ; `reviseLe` hors lettre mais déclaré et conforme à la convention de T-010.

Réserves du valideur (recopiées) :
- `reviseLe` vaut `2026-12-07T20:00:43+01:00`. Si la MEP glisse de plus d'un jour, il faut le recaler à la date du merge, comme le dit le Retour dev. La MEP doit avoir lieu avant le 12/12.
- L'image du Père Noël maternelle a le bas du manteau ouvert. Le texte le dit honnêtement, mais l'image reste à régénérer, hors périmètre.
- La baseline PM de « 231-240 mots » ne coïncide pas avec la mesure « 272-281 » du dev, qui utilise une autre méthode. Cela n'affecte pas le critère.
- L'indexation (≥ 7/9 au 20/12) reste à relever par gsc-inspect après la MEP : NON VÉRIFIABLE aujourd'hui.
