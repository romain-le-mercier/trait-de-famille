# T-048 — Guides : phrases du mouton et du chien alignées sur les dessins

**Type** : obligation (exactitude du contenu : le contenu « low value » fait refuser AdSense, une description fausse en est un).
**Objectif servi** : l'acceptation AdSense par un contenu exact et utile (même objectif que T-047).

## Quoi
T-047 a corrigé les intros des fiches animaux. Restent dans les guides des phrases qui décrivent un dessin qui n'est pas le nôtre (relevé du dev de T-047, Retour dev) :
- **mouton** dans `coloriages-d-hiver` et `calendrier-de-l-avent-coloriage` : « toison bouclée », « boucles » alors que le dessin est une laine en nuage, contour ondulé, sans boucles à l'intérieur ;
- **chien** dans `calendrier-de-l-avent-coloriage` : la description doit suivre l'intro corrigée de la fiche chien par T-047.

## Pourquoi
Une page qui contredit l'image qu'elle présente est le contenu que Google et AdSense jugent faible ; T-047 n'a pas pu les toucher (hors périmètre).

## Critère de fin vérifiable
1. Sur les pages servies (HTML brut : texte, meta, JSON-LD) des deux guides : 0 occurrence de « boucl » à propos du mouton ; la phrase du chien concorde avec l'intro de `/coloriages/animaux/chien`.
2. Relire les autres animaux cités dans ces deux guides contre leur fiche (après T-047) ; toute contradiction restante est corrigée ou listée au Retour dev.
3. Build et checks verts.

## Hors périmètre
Les fiches animaux (T-047), les images, les autres guides que ces deux.

## Ce que le dev doit consigner
Chaque phrase avant/après, et le décompte de contradictions avant → après.
