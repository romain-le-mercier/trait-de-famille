# T-003 — Établir pourquoi le texte SVG du filigrane ne rend pas en production

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **mesure** (requalifié le 2026-12-02 par le chef : la condition de D-007 « rien à dissuader tant qu'aucun achat n'est possible » est tombée, Stripe vend depuis le 30/11, paiement-reussi 1 → ≥ 10 au 15/12). Rend lisible la couverture du filigrane de l'aperçu gratuit, jamais mesurée en production ; décide si l'aperçu gratuit dispense d'acheter (filigrane à renforcer ou non avant le pic du 15/12) |
| Chantier roadmap | H0 — Offre payante en ligne / régression filigrane trouvée en production |
| KPI visé | Aucun KPI chiffré (dissuasion de l'aperçu gratuit, pas un KPI suivi) |
| Créé le | 2026-09-13 par pm-lead |
| Estimation | < 1 jour (sinon découper) |

## Pourquoi

**Actualisé le 2026-09-17 — priorité 2 sur 2, à prendre après T-002, et CE TICKET N'EST PAS CLOS PAR LA RÉPARATION.** Le correctif de conséquence (bandes diagonales `<rect>`, T-000) a été **commité, poussé et déployé** le 2026-09-13 à 21:58 (`e31c103`, merge `dadc448`) et **vérifié à l'œil par Romain sur le site** — il n'attend donc plus de feu vert, contrairement à ce qu'écrit la section « Hors périmètre » ci-dessous, **qui reste valable sur le fond** : ne pas y revenir tant que la cause n'est pas établie. **Deux choses restent dues, et c'est tout l'objet de ce ticket** : (1) **la cause racine du non-rendu du texte SVG demeure inconnue** — sans elle, le prochain qui ajoutera du texte à une image refera le même défaut sans le savoir ; (2) **la couverture du filigrane n'a JAMAIS été mesurée en production** — les 30,19 % sont une mesure locale, le poste de pilotage ne peut pas la rejouer (403 `Cf-Mitigated: challenge`). **Ce critère est déclaré non prouvé : il ne se coche pas.** Si le dev parvient à la mesurer en ligne, qu'il le consigne ; s'il ne le peut pas, qu'il l'écrive comme non prouvé — les deux réponses sont acceptables, une case cochée sans preuve ne l'est pas. **Priorité 2 et non 1** : ce ticket ne sert aucune cible chiffrée, et la dissuasion qu'il protège n'a rien à dissuader tant qu'aucun achat n'est possible (Stripe suspendu, décision de Romain du 14/09).

Le filigrane mesuré sur l'aperçu servi est passé de 10,68 % de pixels filigranés en local à **0,00 % en production** (constat du 2026-09-13, vérifié à l'œil sur les deux images) : le motif est un SVG `<text>`, et ce texte ne se dessine pas sur le serveur de production. Un correctif de conséquence (bandes diagonales `<rect>`, sans texte) a déjà été fait hors ticket et attend un feu vert de Romain pour être poussé — mais il bouche l'effet, pas la cause. On attend de ce ticket une **explication reproductible** de pourquoi le texte ne rend pas, pas une nouvelle rustine.

## Quoi

- Établir la cause du non-rendu du `<text>` SVG dans l'environnement de production (candidats à vérifier, liste non limitative) : absence de police dans l'image du conteneur de production, bibliothèque de rendu SVG différente de celle utilisée en local (ou une de ses dépendances système, ex. `librsvg`, `resvg`, `sharp`/`libvips` et sa configuration de rendu texte), variable d'environnement ou option de build qui change de comportement entre local et production.
- Reproduire le défaut de façon isolée (le plus petit cas possible : un SVG `<text>` seul, converti dans les mêmes conditions que la production) pour ne pas dépendre du reste du pipeline de génération.
- Consigner la cause trouvée avec la preuve qui la confirme (sortie de commande, diff de configuration, comparaison d'image).
- Dire, une fois la cause connue, si le correctif à bandes diagonales (T-000, non commité) reste nécessaire ou si le texte peut être restauré directement.

## Critère de fin (vérifiable par le dev, seul)

- [x] La cause du non-rendu est identifiée et reproduite dans un cas isolé (pas seulement observée en aval). — `scripts/diagnostic-texte-svg.mjs` dans `railpack-runtime:mise-2026.11.12` (image du plan Railpack de ce dépôt) : `"polices":0,"pixelsTexte":"0.00 %"` ; même image + `/usr/share/fonts` : `5.02 %`. Reproduite sur l'image du plan, pas observée dans le conteneur en marche (voir Retour dev).
- [x] La preuve de la cause est consignée (commande, config, ou comparaison d'image) — une hypothèse non vérifiée ne clôt pas le ticket. — tableau à 5 environnements du Retour dev + `construireApercu` réel : 41,72 % local / 30,41 % image du plan / 41,72 % image + polices ; `railpack plan .` (seul apt : libatomic1) ; `coolify.js info` (`build_pack railpack`) et `envs` (aucun `RAILPACK_*`).
- [x] « Retour dev » dit explicitement si le correctif à bandes (T-000) reste nécessaire une fois la cause connue, ou s'il peut être retiré/remplacé. — oui, il reste nécessaire (§ « Le correctif à bandes »).

## Hors périmètre

- Ne pas retoucher au paywall (T-001, déjà en production).
- Ne pas revenir sur les bandes diagonales (T-000, non commité) tant que la cause n'est pas établie : ni les enlever, ni les modifier, ni les pousser.
- Pas de nouvelle fonctionnalité de filigrane : ce ticket diagnostique, il ne redessine pas.

## Prérequis

**Ce projet ne se construit qu'en conteneur `node:20`.** Node 18 sous WSL bloque `next build` (reste bloqué sur « Creating an optimized production build » sans consommer de CPU, constaté trois fois sur T-001) — le savoir avant de commencer évite une perte de temps garantie.

## À consigner dans journal.md

- La cause identifiée, avec sa preuve.
- Si le correctif T-000 reste nécessaire ou non, et pourquoi.
- Toute différence d'environnement (image de base, paquets système, variables) trouvée entre local et production.

---

## Retour dev

*(rempli par le dev, en doing/ ou review/ — fait, partiellement fait, bloqué, abandonné ; ce qui s'est révélé faux dans le ticket ; ce que le PM ne peut pas voir)*

**2026-12-02 — fait (diagnostic, 3/3 critères). Couverture en production : non prouvée, et c'est écrit comme tel.**

**Cause : l'image d'exécution que Railpack produit pour ce dépôt ne contient aucun fichier de police.** Coolify construit le site avec
**Railpack** (`coolify.js info` : `build_pack railpack`). Le plan Railpack de ce dépôt (`railpack plan .`, v0.44.0) pose
le conteneur final sur `ghcr.io/railwayapp/railpack-runtime:mise-2026.11.12` (Debian 13 trixie) et n'y ajoute qu'un
paquet apt, `libatomic1`. Cette image n'a ni `/usr/share/fonts`, ni `/etc/fonts`, ni `fc-list`. sharp 0.34.5 embarque
sa propre libvips 8.17.3 + librsvg 2.61.2 + fontconfig, mais pas de police : sans aucun fichier de police, librsvg
dessine le `<text>` à vide, ne lève aucune erreur, et sharp composite un calque transparent. Le message
`Fontconfig error: Cannot load default config file` sur stderr n'est **pas** une signature du défaut : il signale
l'absence de `/etc/fonts`, et sort aussi quand une police est présente et que le texte rend (lignes 4 et 5 du tableau).
Ni sharp, ni le code n'y sont pour quelque chose : c'est l'image. Aucune variable `RAILPACK_*` côté Coolify
(`coolify.js envs`, 13 variables, noms seuls) : rien n'ajoute de paquet au plan.

**Cas isolé** : `scripts/diagnostic-texte-svg.mjs` (un `<text>` seul composité par sharp sur fond blanc, même police
demandée que le filigrane). Mêmes `node_modules`, Node 22. « Fichiers de police » = fichiers réels comptés par le
script (liens résolus, dédoublonnés) — indicatif, c'est la colonne pixels qui fait foi :

| Environnement | fichiers de police | pixels du texte |
|---|---|---|
| WSL local | 32 | **5,02 %** |
| `railpack-runtime:mise-2026.11.12` + libatomic1 (image du plan) | 0 | **0,00 %** |
| idem + `/etc/fonts` seul (config, aucune police) | 0 | **0,00 %** |
| idem + `/usr/share/fonts` seul (polices, sans config ; `Fontconfig error` affiché) | 32 | **5,02 %** |
| idem + `fonts-dejavu-core` seul par apt (sans config ; `Fontconfig error` affiché) | 8 | **5,02 %** |

Ce qui manque, c'est **un fichier de police**, pas la configuration fontconfig.

**Le vrai `construireApercu` (filigrane.ts actuel) sur une page blanche 3508×2337**, aperçu 1400×933 : **41,72 %** en
local, **30,41 %** dans l'image du plan Railpack, **41,72 %** dans cette image avec des polices. Ça recoupe les
30,19 % (bandes seules, mesure locale du 13/09) et les « 41 % si le texte rend » de la ROADMAP. **Lecture : si le
conteneur en marche est bien cette image — tout l'indique, rien ne l'a observé —, le mot ne se dessine toujours pas
en production et seules les bandes protègent.**

**Couverture en production : NON PROUVÉE.** La mesurer exige de générer un aperçu en ligne (POST `/api/generate`,
appel payant au modèle, quota consommé) : c'est une action en ligne qui écrit, interdite à cette session. 30,41 % est
une simulation sur l'image que construit le plan Railpack local (v0.44.0), pas une mesure en ligne : **la cause est
reproduite sur cette image, elle n'a pas été observée dans le conteneur qui tourne** (cette session n'a pas d'accès
au serveur). Contrôle à portée de qui a l'accès, sans rien écrire ni rien payer : après MEP de ce ticket,
`docker exec <conteneur trait-de-famille> node scripts/diagnostic-texte-svg.mjs` → `"polices":0,"pixelsTexte":"0.00 %"`
confirme ; avant MEP, `docker exec <conteneur> ls /usr/share/fonts /usr/local/share/fonts` (absents = même défaut).
Ne pas se fier à `grep Fontconfig` dans les logs : ce message sort aussi quand le texte rend.

**Le correctif à bandes (T-000) reste nécessaire.** Le texte ne rend pas dans l'image de prod reproduite ; les bandes sont
la seule chose qui protège l'aperçu (≈ 30 %), et elles ne dépendent d'aucune police — elles restent même si on
restaure le texte. **Restaurer le texte** ne demande pas de code : installer une police dans l'image, p. ex. variable
Coolify `RAILPACK_DEPLOY_APT_PACKAGES=fonts-dejavu-core` (geste console, hors périmètre, non fait) ; couverture
attendue alors ≈ 41,7 % (`fonts-dejavu-core` seul suffit pour le cas isolé, ligne 5 du tableau ; le 41,7 % est reporté de la mesure
locale, où la police résolue est déjà DejaVu Sans Bold). Alternative sans console :
embarquer un `.ttf` dans le dépôt et le rendre visible de fontconfig — plus de code, à ne faire que sur ticket. Sans l'un ou l'autre, **tout texte ajouté à une image par sharp/SVG côté
serveur sera vide en production** (carte de Noël, PDF, vignettes : à vérifier par qui y touche).

**Différences d'environnement local / prod trouvées** : base Debian 13 trixie slim (prod) contre WSL avec 32 fichiers de police (105 entrées `fc-list`) ;
aucun paquet police ni fontconfig en prod ; Node 22 (`.nvmrc`) en prod, 24 en local ; même sharp/libvips/librsvg
(prébuilts npm identiques). **Non établi** : le pack de build en septembre (Nixpacks ou Railpack) — les logs de build
détaillés sont masqués par Coolify (83 lignes sur 107). La cause de la régression du 13/09 est donc **inférée**
(même symptôme, même mécanisme), pas prouvée ; celle d'aujourd'hui est reproduite sur l'image du plan.

**Ce qui s'est révélé faux dans le ticket** : la liste des candidats pensait à une bibliothèque de rendu différente ;
c'est la même (prébuilts sharp identiques), seule la présence d'une police diffère. Le prérequis « ne se construit
qu'en `node:20` » n'a pas servi : aucun build nécessaire.

Revue adversariale du 2026-12-02 (niveau léger : diff = un script de diagnostic autonome hors app + le Retour dev ;
un reviewer, `reviewer-fiabilite`, deux tours) : 5 défauts rapportés, 5 retenus et corrigés, 0 mineur restant,
0 hérité, 0 réfuté. Corrigés : contrôle de prod par `grep Fontconfig` non discriminant (→ `docker exec` du script) ;
conclusions « en production » bornées à l'image du plan Railpack ; comptage des polices sans doublon de liens ;
unités alignées ; renvois au tableau.

## Validation PM

**VALIDÉ** le 2026-12-02 par /valider (agent valideur). Reste en `review/` : passage en `done/`, merge, push et MEP au chef d'orchestre.

Critères rejoués :
- [atteint] Cause identifiée et reproduite en cas isolé : `node scripts/diagnostic-texte-svg.mjs` en local → 32 polices, 5,02 % ; dans `railpack-runtime:mise-2026.11.12` (réseau coupé) → `etcFonts:false`, `usrShareFonts:false`, 0 police, 0,00 %, `Fontconfig error`. Lignes 1 et 2 du tableau reproduites.
- [atteint] Preuve consignée : tableau à 5 environnements cohérent ; lignes 3 à 5, chiffres `construireApercu` (41,72 / 30,41 %), `coolify.js` et `railpack plan` non rejoués.
- [atteint] Retour dev dit que le correctif à bandes T-000 reste nécessaire, justifié.
- [NON VÉRIFIABLE] Couverture en production : déclarée non prouvée par le ticket (mesure = POST `/api/generate`, payant) ; contrôle proposé par `docker exec` après MEP.

Périmètre respecté : script autonome hors app, ticket, journal ; paywall et bandes non touchés.

Réserves du valideur :
- La cause en production est reproduite sur l'image du plan Railpack, pas observée dans le conteneur qui tourne. Le ticket le dit. Un `docker exec` après MEP la confirmera.
- La cause de la régression du 13/09 est inférée : les logs de build sont masqués par Coolify. Le ticket le dit aussi.
- Le 30,41 % est une simulation sur l'image du plan, pas une mesure en ligne.
- Le script lui-même ne contient pas de défaut.
