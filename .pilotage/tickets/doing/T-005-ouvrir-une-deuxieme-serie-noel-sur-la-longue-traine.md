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

- [ ] `themes.ts` : au moins 20 sujets `noel` ; aucune `intro`, aucun `titre`, aucun `slug` dupliqué sur tout le
      fichier (commande `sort | uniq -d` vide jointe).
- [ ] Aucun slug existant ne change (diff limité à l'ajout).
- [ ] En production, `/admin/coloriages` liste les nouveaux sujets avec un dessin en brouillon pour chacun
      (décompte consigné).
- [ ] Après publication par Romain : `curl -s https://trait-de-famille.fr/sitemap.xml` contient au moins 20 URL
      `/coloriages/noel/` ; chaque nouvelle URL répond 200 avec title et meta description uniques.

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

*(rempli par le dev)*

## Validation PM

*(rempli au passage en done/ ou au renvoi en todo/)*
