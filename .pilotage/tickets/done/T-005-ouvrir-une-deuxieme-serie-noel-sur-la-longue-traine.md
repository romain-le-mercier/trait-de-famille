# T-005 — Ouvrir une deuxième série Noël sur des requêtes peu disputées

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **pari** : 8 à 10 fiches Noël de longue traîne publiées avant le 06/12 → ≥ 5 indexées au 2026-12-20 et ≥ 300 impressions cumulées sur ces URL du 01/12 au 31/12 (GSC) |
| Chantier roadmap | Visites avant Noël (décision de Romain du 14/10 : « Focus visites ») |
| KPI visé | Clics GSC 28 j (0 au 11/10) ; pages Noël indexées |
| Créé le | 2026-10-15 par le PM, sur demande de Romain (« oui écris A et B ») |
| Estimation | < 1 jour de dev, plus le temps de génération et de relecture de Romain |

> **DÉGELÉ le 2026-11-30 par Romain** (« Je valide T-005 »). La condition de dégel est remplie : les pages Noël
> sont indexées et rapportent du trafic (301 visites Google sur 28 j, Umami au 30/11 ; 13 clics GSC sur 7 j au 20/11).
> **Les dates ci-dessous sont recalées** : le 05/11 est remplacé par « dès la MEP, avant le 06/12 ».

## Pourquoi

Les 12 sujets Noël de T-002 visent des requêtes courtes (« coloriage sapin de Noël », « coloriage Père Noël »)
tenues par des sites installés qui proposent des dizaines de dessins par page : un site neuf à un dessin par
fiche n'y passera pas cette saison (déduit par pm-seo le 14/10, aucun outil de volume). Les requêtes où il peut
se placer sont plus longues et moins servies : sujet rare, âge, usage précis.

Butoir : le délai d'indexation mesuré sur ce site est de **8 à 14 jours** (T-002). Publiés vers le 06/12, les dessins
entrent en index vers le 15-20/12, en plein pic des recherches de Noël (tard, assumé par Romain le 30/11).

## Quoi

Ajouter au thème `noel` de `src/lib/coloriages/themes.ts` **8 à 10 sujets** visant la longue traîne, chacun
avec son `nom`, son `titre` et une `intro` propre. Liste indicative, à ajuster par le dev avec Romain :
- lutin farceur ;
- lettre au Père Noël à colorier ;
- mandala de Noël ;
- étoile de Noël ;
- ange de Noël ;
- Père Noël facile pour la maternelle ;
- sapin de Noël facile pour 3 ans ;
- crèche de Noël ;
- pain d'épices.

**Retiré de la liste le 30/11 : « calendrier de l'Avent »**, déjà servi par le guide `/guides/calendrier-de-l-avent-coloriage` (T-016) ; une fiche du même nom lui ferait concurrence.
Les fiches existantes ont des sections rédigées après coup (T-007 : « Ce que montre le dessin », « Pour le colorier », « Une idée pour Noël ») ; elles décrivent l'image, que le dev ne verra qu'après génération. Les nouvelles fiches partent donc avec leur `intro` seule ; leur étoffage se fera par un ticket séparé après publication.

Règles de T-002 à respecter : slugs suffixés (`-de-noel` ou équivalent, le slug est la clé primaire tous thèmes
confondus) ; l'`intro` ne décrit rien d'absent du `nom` envoyé au modèle ; l'âge visé apparaît dans le `titre`
quand la requête le porte (« maternelle », « 3 ans »).

## Critère de fin (vérifiable par le dev, seul)

- [x] `themes.ts` : au moins 20 sujets `noel` ; aucune `intro`, aucun `titre`, aucun `slug` dupliqué sur tout le
      fichier (commande `sort | uniq -d` vide jointe).
      Preuve : 21 sujets dans `const NOEL` (12 + 9). `for k in slug titre intro titreRecherche descriptionRecherche; do grep -A1 -E "^\s+$k:" src/lib/coloriages/themes.ts | grep -oE '"[^"]+"' | sort | uniq -d; done` → sortie vide. `tsc --noEmit` et `eslint` OK.
- [x] Aucun slug existant ne change (diff limité à l'ajout).
      Preuve : `git diff main...HEAD --stat -- src` → `themes.ts | 102 +++`, 0 ligne retirée.
- [ ] En production, `/admin/coloriages` liste les nouveaux sujets avec un dessin en brouillon pour chacun
      (décompte consigné).
      **Ouvert — après MEP (chef d'orchestre)** : attendu 21 sujets Noël dont 9 nouveaux sans dessin, à générer par Romain.
- [ ] Après publication par Romain : `curl -s https://trait-de-famille.fr/sitemap.xml` contient au moins 20 URL
      `/coloriages/noel/` ; chaque nouvelle URL répond 200 avec title et meta description uniques.
      **Ouvert — après publication par Romain.** Avant publication, les 9 fiches répondent 404 (voulu : `notFound()` sans dessin publié) et ne sont pas au sitemap.

## Hors périmètre

- Les gabarits, le H1, le partage, Umami (T-004).
- Les autres thèmes, une page `/noel` d'atterrissage, un pack PDF global.

## Prérequis

- T-002 clos (voir T-004).
- **Romain** génère, relit et publie les dessins depuis `/admin/coloriages` **dès la MEP, au plus tard le 06/12** (carte dans `_pilotage/a-faire-romain.md`).

## À consigner dans journal.md

- Date et commit de mise en production, vérifiés en ligne.
- Date de publication des dessins par Romain (date du sitemap).
- Le PM relèvera l'indexation et les impressions des nouvelles URL à J+14 et J+28.

---

## Retour dev

**Fait** (code) ; MEP et publication des dessins restent à faire (chef d'orchestre, puis Romain).

- 9 sujets ajoutés au thème `noel`, chacun avec `nom`, `titre`, `intro`, `titreRecherche` (≤ 63 car.) et
  `descriptionRecherche` (≤ 155 car.), au standard T-013 ; pas de `reviseLe` (le sitemap prend la date de publication) :
  `lutin-farceur-de-noel` (5 ans), `lettre-au-pere-noel` (3 ans), `mandala-de-noel` (8 ans), `etoile-de-noel` (3 ans),
  `ange-de-noel` (5 ans), `pere-noel-maternelle` (3 ans, « maternelle » au titre), `sapin-de-noel-facile` (« 3 ans » au
  titre), `creche-de-noel` (5 ans), `pain-d-epices-de-noel` (3 ans). Liste du ticket prise telle quelle, sans
  « calendrier de l'Avent ». Total Noël : 21.
- Aucun texte d'image demandé au modèle : la lettre est une feuille à frise avec des lignes vides, sans « Cher Père
  Noël » écrit (le modèle déforme les lettres).
- Ambiguïté signalée : « étoile de Noël » désigne aussi la plante (poinsettia). La fiche vise l'étoile du sapin ; si
  Romain veut la plante, c'est le `nom` à changer avant génération.
- Pour Romain, à la génération : relire l'image contre l'`intro` (règle T-002). Les intros ne décrivent que le `nom`,
  mais un dessin qui s'en écarte se rejette ou se régénère.

Revue adversariale du 2026-11-30 (niveau léger, reviewer-seo seul) : 4 défauts rapportés, 2 retenus et corrigés, 1 mineur noté, 1 hérité remonté au PM, 0 réfuté.
- Corrigé : le titre « Lettre au Père Noël à colorier et à imprimer » était coupé en « … à colorier et » par `nomCourt`
  du guide des cartes (libellé, alt, JSON-LD) → titre « Lettre au Père Noël à colorier ».
- Corrigé : l'intro de l'ange parlait de plumes absentes du `nom` → « ailes de plumes » ajouté au `nom`.
- Mineur : `pere-noel` et `pere-noel-maternelle` sont tous deux « dès 3 ans » ; la meta de `pere-noel` (« Traits épais
  et grandes zones, dès 3 ans ») chevauche la nouvelle. Non touché (fiche existante, diff limité à l'ajout).
- **Hérité (PM)** : `/guides/carte-de-noel-a-colorier` liste tous les sujets Noël, y compris non publiés (nom sans lien
  ni image, choix de T-017). Entre la MEP et la publication, 9 noms nus y apparaissent, et un dessin refusé y reste
  pour toujours. Sa meta et son excerpt (`src/lib/guides.ts:94-96`) disent « 12 dessins » / « Douze » en dur : faux dès
  la publication. Ticket à écrire : n'afficher que les publiés, retirer le nombre en dur. **Conseil au chef :
  enchaîner MEP et génération par Romain le même jour pour réduire la fenêtre.**

## Validation PM

**VALIDÉ** le 2026-11-30 par /valider (agent valideur). Reste en `review/` : passage en `done/`, merge, push et MEP au chef d'orchestre.

Critères rejoués :
- [atteint] `themes.ts` : 21 sujets `noel` ; `grep | sort | uniq -d` sur slug, titre, intro, titreRecherche, descriptionRecherche : sorties vides ; `tsc --noEmit` passe (eslint non relancé).
- [atteint] Aucun slug existant ne change : `git diff main...ticket/T-005 -- src` sans ligne retirée ; 9 slugs nouveaux.
- [NON VÉRIFIABLE] `/admin/coloriages` liste les nouveaux sujets en brouillon en prod : admin protégé, MEP non faite.
- [NON VÉRIFIABLE] Sitemap ≥ 20 URL `/coloriages/noel/`, 200 avec title et meta uniques : dépend de la publication par Romain ; `curl -sI …/coloriages/noel/mandala-de-noel` → 404 aujourd'hui, comme annoncé.

Périmètre respecté : `themes.ts` (+102/−0), le ticket, `journal.md`.

Réserves du valideur :
- Les deux critères ouverts ne se rejouent qu'après la MEP puis la publication par Romain. Il faudra les rejouer en ligne à ce moment-là.
- La revue n'a été faite qu'au niveau léger, avec un seul reviewer. Ce choix est déclaré dans le ticket.
- Le dev a signalé un défaut hérité : `/guides/carte-de-noel-a-colorier` listera 9 noms sans lien entre la MEP et la publication. Le même guide affiche « 12 dessins » en dur (`src/lib/guides.ts:94-96`). Je n'ai pas relu ce fichier. Un ticket PM est à écrire. Le dev conseille d'enchaîner la MEP et la génération des dessins le même jour.
- L'ambiguïté « étoile de Noël » (l'étoile du sapin ou la plante) est signalée au dev et reste à trancher par Romain avant la génération.
