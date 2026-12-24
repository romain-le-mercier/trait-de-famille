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
1. [x] Sur les pages servies (HTML brut : texte, meta, JSON-LD) des deux guides : 0 occurrence de « boucl » à propos du mouton ; la phrase du chien concorde avec l'intro de `/coloriages/animaux/chien`.
   Preuve : HTML brut du build servi en local, base jetable, 11 et 24 dessins listés : « boucl » 4 → 0 et « toison » 2 → 0 sur chaque guide (avant = production le 24/12). Chien : mêmes termes que la meta servie de la fiche (tête un peu penchée, oreilles tombantes, langue sortie, larges zones, sans traits de poil).
2. [x] Relire les autres animaux cités dans ces deux guides contre leur fiche (après T-047) ; toute contradiction restante est corrigée ou listée au Retour dev.
   Preuve : 12 animaux relus contre leur fiche et leur dessin publié ; loup (2 guides) et écureuil (Avent) corrigés ; une contradiction côté fiche listée au Retour dev.
3. [x] Build et checks verts.
   Preuve : `build`, `typecheck`, `lint` rc=0 ; vitest 40 passés, 6 ignorés.

## Hors périmètre
Les fiches animaux (T-047), les images, les autres guides que ces deux.

## Ce que le dev doit consigner
Chaque phrase avant/après, et le décompte de contradictions avant → après.

---

## Retour dev

**État : fait.** Commits `f494102` et `ec5000f`, non poussés, non déployés.
**Contradictions dans les deux guides : 6 → 0** (mouton ×2, chien ×1, loup ×2, écureuil ×1). Les deux dernières familles n'étaient pas nommées par le ticket ; elles relèvent du critère 2.

| Guide | Animal | Avant | Après |
|---|---|---|---|
| hiver | mouton | Le mouton et sa toison bouclée, la laine dont on tricote les écharpes : les boucles couvrent tout le corps, un motif long et reposant, à reprendre en plusieurs fois. | Le mouton et sa laine en nuage, celle dont on tricote les écharpes : le corps est une seule grande zone au contour ondulé, à laisser en blanc ou à colorier en crème au gros feutre. |
| hiver | loup | Le loup qui hurle, la tête levée vers le ciel : son pelage dessiné par mèches se prête aux gris et aux bleus d'une nuit froide, pour les plus grands. | Le loup qui hurle, la tête levée vers le ciel : son pelage découpé en motifs et en volutes se prête aux gris et aux bleus d'une nuit froide, pour les plus grands. |
| Avent | mouton | Le mouton à la toison bouclée : les boucles couvrent tout le corps, un motif long et reposant pour un soir où l'on a le temps. | Le mouton de profil, la laine en nuage au contour ondulé : son corps est une seule grande zone, vite remplie au gros feutre, pour un soir où l'on a peu de temps. |
| Avent | chien | Le chien assis, les oreilles tombantes et la langue sortie : quelques traits pour le poil, auquel on peut donner la couleur du chien de la famille. | Le chien assis, la tête un peu penchée, les oreilles tombantes et la langue sortie : de larges zones sans traits de poil, à colorier comme le chien de la famille. |
| Avent | loup | Le loup assis, la tête levée en plein hurlement : son pelage dessiné par mèches plaît aux plus grands, qui peuvent y passer plusieurs gris. | Le loup assis sur son rocher, la tête levée en plein hurlement : son pelage découpé en motifs et en volutes plaît aux plus grands, qui peuvent y passer plusieurs gris. |
| Avent | écureuil | […] sa queue en panache occupe la moitié de la feuille et se colorie d'un seul geste, en roux ou en gris. | […] sa queue en panache occupe la moitié de la feuille et se colorie mèche après mèche, en roux ou en gris. |

Relus, rien à changer : chat, lapin, hérisson, manchot, renard, hibou, ours, cheval. Les dessins de Noël des deux guides n'ont pas été relus (le ticket dit « animaux »).

**Revue**
Revue adversariale du 2026-12-24 : 2 défauts rapportés, 0 retenu, 2 mineurs (1 corrigé, 1 hors périmètre), 0 hérité, 0 réfuté.
Niveau léger, reviewer-seo seul, sans contre-expert, deux tours (le second : aucun défaut).

**À traiter par le PM**
- Fiche écureuil (`src/lib/coloriages/themes.ts`, `intro`, donc aussi meta et JSON-LD) : « la queue […] se colorie d'un trait », alors que le dessin et le champ `dessin` montrent de longues mèches. Le guide dit maintenant l'inverse. Fiches hors périmètre ici.
- `updated` des deux guides laissé inchangé, comme dans T-047 (sinon l'Avent remplace la Saint-Valentin au pied de page) : pas de signal de recrawl.
- Pages en ligne à vérifier après la MEP.

## Validation PM

**VALIDÉ** — validé le 2026-12-24 par /valider (valideur), le ticket reste en `review/`.

Critères rejoués :
- 1. `grep -rn "boucl\|toison"` sur les sources des deux guides : rien ; phrase du chien conforme à la fiche (`themes.ts` l.152). HTML servi non rejoué.
- 2. Loup (2 guides) et écureuil (Avent) corrigés dans le diff ; relecture des 12 animaux déclarée par le dev, non rejouée.
- 3. `npm run build` rc=0, typecheck et lint sans erreur, vitest 40 passés / 6 ignorés.

Périmètre respecté (deux `page.tsx`, ticket, journal).

Réserves du valideur :
- Le critère parle d'un HTML servi en local avec décomptes avant/après (4 → 0) : seuls les sources et le build ont été vérifiés.
- Rien n'est déployé : les pages en ligne restent à contrôler après la MEP.
- La fiche écureuil dit encore « d'un trait », le guide dit « mèche après mèche » (signalé au PM).
- `updated` des guides inchangé, donc aucun signal de recrawl.
- Intégrer `e8d5eb1` d'origin/main avant le merge (vaut aussi pour T-048, empilé sur T-047).
