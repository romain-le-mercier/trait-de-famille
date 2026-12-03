# T-025 — Faire rendre le mot du filigrane sans aucune police installée sur le serveur

| | |
|---|---|
| Type | **obligation** (sécurité du paywall : l'aperçu gratuit ne doit pas valoir le produit vendu) — ticket imposé par le chef d'orchestre le 03/12 |
| Projet | `trait-de-famille` |
| Chantier roadmap | H0 — paywall ; suite de T-003 (diagnostic du 02/12) ; vente de Noël (KPI nord réactivé le 30/11) |
| KPI visé | Ventes Stripe (KPI nord : 10 achats au 15/12) — protège la vente, ne la crée pas |
| Créé le | 2026-12-03 par pm-lead |
| Estimation | < 1 jour |
| Niveau de revue | complet (chemin de l'argent : l'aperçu est le pivot du paywall) |

## Pourquoi

Le 02/12, T-003 a établi la cause et le chef l'a confirmée **dans le conteneur en ligne** (`docker exec … node scripts/diagnostic-texte-svg.mjs` : polices 0, `/etc/fonts` absent, rsvg 2.61.2, **pixels du texte 0,00 %**). L'image Railpack n'a aucun fichier de police : le mot `APERÇU · TRAIT DE FAMILLE` de `src/lib/server/filigrane.ts` ne se dessine pas, seules les bandes protègent l'aperçu (**30,41 %** de couverture simulée sur l'image du plan, contre **41,72 %** quand le texte rend). Stripe vend depuis le 30/11 : un aperçu sans le mot est un coloriage imprimable gratuit, et un aperçu partagé ne porte pas la marque.

On attend : le mot rendu en production quelle que soit l'image, sans geste console (le jeton Coolify n'écrit pas, `RAILPACK_DEPLOY_APT_PACKAGES` est donc écarté).

## Quoi

Rendre le texte du filigrane **indépendant des polices du système**. Deux voies connues, au choix du dev :
- le mot converti en **tracés** (`<path>`) depuis un fichier de police versionné (conversion au build ou chaîne précalculée, la chaîne est fixe) ;
- un fichier de police versionné dans le dépôt et rendu visible de fontconfig/librsvg au démarrage (config fontconfig du dépôt).

Attention : librsvg n'est pas réputé lire `@font-face` ni une police en `data:` dans le SVG ; si le dev tente cette voie, il la prouve dans l'image sans police avant de la retenir.
Police sous licence libre (OFL, licence DejaVu ou équivalent), fichier de licence versionné à côté. Les bandes (`<rect>`) restent : elles ne dépendent de rien, la règle écrite dans `filigrane.ts` tient.

Ajouter un script de contrôle sans écriture ni appel payant (ex. `scripts/diagnostic-filigrane.mjs`) qui passe une page blanche 3508×2337 dans le vrai `construireApercu` et imprime la couverture et le nombre de polices système vues — c'est lui que le chef jouera dans le conteneur en ligne après MEP.

## Critère de fin (vérifiable par le dev, seul)

- [x] Dans l'image du plan Railpack (même méthode que T-003 : `railpack-runtime` + `libatomic1`, **0 fichier de police**), le script de contrôle donne une couverture **≥ 40 %** (30,41 % aujourd'hui), à ± 1 pt de la même mesure en WSL. — `node scripts/diagnostic-filigrane.mjs` dans `railpack-runtime:mise-2026.11.12` + `libatomic1` (image locale `t025-plan` ; `/usr/share/fonts` et `/etc/fonts` absents ; réseau coupé ; Node 22.23.5 monté) : `{"polices":0,"apercu":"1400×933","couverture":"41.73 %"}`. Même image avec le code de main : **30.41 %**. En WSL (32 polices) : **41.73 %** (l'ancien `<text>` en WSL : 41,72 %).
- [x] Une capture de l'aperçu produit dans cette image montre le mot lisible (recadrage joint au Retour dev, chemin versionné ou décrit). — `.pilotage/preuves/T-025-apercu-image-sans-police.webp` : aperçu de `demo/case_268_image-trait.jpg` produit dans l'image sans police. À gauche le code de main (bandes seules), à droite T-025 (« TRAIT DE FAMILLE » lisible).
- [x] `scripts/diagnostic-texte-svg.mjs` reste tel quel (il décrit le système, pas le filigrane) ; le nouveau script le dit en tête. — `git diff main...HEAD -- scripts/diagnostic-texte-svg.mjs` est vide. L'en-tête de `scripts/diagnostic-filigrane.mjs` dit : « À ne pas confondre avec scripts/diagnostic-texte-svg.mjs (T-003), qui décrit le système ».
- [x] Taille ajoutée au dépôt par la police ≤ 1 Mo (sous-ensemble si besoin) ; aucun téléchargement réseau au runtime. — `assets/polices/DejaVuSans-Bold.ttf` 708 920 o, licence 2 653 o, tracé généré 12 969 o : ≈ 0,72 Mo en tout. La police n'est lue qu'à la génération, par le script ; au runtime, le code n'importe qu'une constante. Mesures faites avec `--network none`.
- [x] Tests et build passent ; l'aperçu d'une vraie photo en local garde son allure (bandes + mot, même opacité qu'avant). — `pnpm test` 17/17, `pnpm typecheck` et `pnpm lint` OK, `next build` OK dans `node:22-bookworm-slim`. Aperçu de `demo/case_268_image-trait.jpg` en WSL, ancien code contre nouveau : écart moyen de 0,30 sur 255 par octet, 0,000 % d'octets écartés de plus de 40. Opacité, angle et couleur inchangés.

## Hors périmètre

- Changer le dessin du filigrane (opacité, angle, densité, couleur) : on restaure le mot, on ne redessine pas.
- Toute variable ou geste Coolify (`RAILPACK_*`, Dockerfile, paquets apt).
- Générer un aperçu en ligne pour mesurer (appel payant, quota) : la mesure en prod passe par `docker exec` du chef.
- La carte de Noël, les PDF, les vignettes : aucun n'utilise de `<text>` côté serveur aujourd'hui (grep du 03/12), rien à y faire.

## Prérequis

Aucun.

## À consigner dans journal.md

- Date et commit de MEP, vérifiés en ligne.
- Couverture avant / après dans l'image sans police (30,41 % → x %), et en WSL.
- La commande exacte du contrôle en prod pour le chef (`docker exec <conteneur> node scripts/…`) et la valeur attendue.
- Police retenue, licence, poids ajouté.

---

## Règle de rédaction — secrets

On ne recopie jamais la valeur d'un secret en clair : on nomme la variable, jamais sa valeur (voir `_pilotage/templates/ticket.md`).

---

## Retour dev

**2026-12-03 — fait (5/5 critères).** Voie retenue : **le mot en tracés**.

- `scripts/generer-trace-filigrane.mjs` lit la police versionnée `assets/polices/DejaVuSans-Bold.ttf` (licence Bitstream Vera, changements DejaVu dans le domaine public : `assets/polices/LICENCE-DejaVu.txt`). Un petit lecteur TrueType maison (cmap 4, glyphes simples et composés, kern) en tire `src/lib/server/filigrane-trace.ts` : la chaîne `APERÇU · TRAIT DE FAMILLE · ` ×3 en un seul contour de 12 Ko. Aucune dépendance ajoutée. DejaVu Sans Bold est la police que le `<text>` résolvait en local, le dessin est donc le même.
- `filigrane.ts` pose ce tracé une seule fois en `<defs>`, puis l'appelle par `<use>` à la place de chaque `<text>`. Position (centré sur la ligne de base), taille, couleur, opacité et angle ne changent pas, les bandes non plus. Si le tracé ne correspond plus à `MOT`, le module lève une erreur dès son chargement.
- Effet de bord : dans l'image sans police, le nouveau code n'écrit plus `Fontconfig error` sur stderr, puisqu'il ne demande plus de police.
- `tests/filigrane.test.ts` vérifie deux choses : le SVG ne contient ni `<text` ni `font-family`, et la couverture d'une page blanche atteint au moins 40 %. Le premier test **échoue sur le code de main** (vérifié).

**Contrôle en prod pour le chef, après MEP** (sans écriture, sans appel payant) : `docker exec <conteneur trait-de-famille> node scripts/diagnostic-filigrane.mjs`. Attendu : `"polices":0`, `"couverture":"41.73 %"`. Vers 41,7 %, le mot est là ; vers 30,4 %, il manque encore.
- Le script exige **Node ≥ 22.13**, parce qu'il lit le `.ts` par `module.stripTypeScriptTypes`. La version de Node en prod n'est pas relevée : T-003 dit « 22 », et mise prend la dernière 22.x. S'il répond « Node ≥ 22.13 requis », c'est le script qui ne tourne pas, pas le filigrane qui manque.
- Il lit `src/`, le source du commit déployé, pas le bundle `.next`.

**Ce qui s'est révélé faux ou à préciser dans le ticket** : rien de faux.
- La mesure dans l'image date du premier commit (`9288dd2`). Le second (`8b70c5f`, après revue) ne change pas le rendu : un `export`, des commentaires et le test.
- Je n'ai pas pu la rejouer sur `8b70c5f` : Docker Desktop renvoyait une erreur 500.
- Pour la rejouer, le valideur prend l'image `railpack-runtime:mise-2026.11.12`, y installe `libatomic1` par apt, monte un binaire Node 22, coupe le réseau (`--network none`) et lance `node scripts/diagnostic-filigrane.mjs`.

**Ce que le PM ne peut pas voir** : la couverture en ligne n'est pas mesurée tant que le chef n'a pas joué le `docker exec`. Rien n'incombe à Romain.

Revue adversariale du 2026-12-03 (niveau complet) : 7 défauts rapportés, 1 retenu et corrigé, 4 mineurs notés, 0 hérité remonté au PM, 2 réfutés. Le retenu fusionne deux rapports : le test de couverture passait aussi sur l'ancien `<text>` en WSL ; il est désormais doublé d'une garde sur le SVG.
- Mineur : le comptage des pixels est dupliqué entre le test et `diagnostic-filigrane.mjs`. Le partager avec `diagnostic-texte-svg.mjs` est exclu, le ticket le veut tel quel.
- Mineur : le champ `polices` compte les fichiers sur le disque, pas ce que fontconfig voit. C'est précisé en tête du script, et ça reste comparable à la mesure de T-003.
- Mineur : le diagnostic lit `src/`, pas `.next`, et exige Node ≥ 22.13. C'est dit en tête du script et ci-dessus.
- Mineur : le commentaire du générateur promettait un test ; corrigé, c'est l'erreur levée au chargement qui protège.

## Validation PM

**VALIDÉ** le 2026-12-03 par /valider (agent valideur), sur `ticket/T-025` (commit 8b70c5f).

Critères rejoués :
- Couverture ≥ 40 % sans police : non rejouable dans l'image Railpack (Docker Desktop en erreur 500) ; preuve équivalente : `node scripts/diagnostic-filigrane.mjs` avec un fontconfig vide → 41,73 %, identique à la mesure avec 32 polices. Le diff ne contient plus de `<text>` ni de `font-family`, seulement `<path id="mot">` réutilisé par `<use>`. 30,41 % sur main : chiffre du ticket, non rejoué.
- Capture : `.pilotage/preuves/T-025-apercu-image-sans-police.webp` lue, « TRAIT DE FAMILLE » lisible en tracés à droite.
- `scripts/diagnostic-texte-svg.mjs` inchangé (absent du diff `main...ticket/T-025`).
- Police ≤ 1 Mo sans réseau : TTF 708 920 o, tracé 12 969 o, licence versionnée ; `filigrane.ts` n'importe que `filigrane-trace.ts`.
- Tests : `pnpm test` 17/17 (rejoué). Build, typecheck, lint non rejoués. Opacités 0.20 / 0.10, `rotate(-30)`, `#7b61ff` inchangés.
- Périmètre respecté (ni Coolify, ni `RAILPACK_*`, ni Dockerfile).

Réserves du valideur (recopiées) :
- La mesure dans l'image sans police date du commit `9288dd2`. Le dev ne l'a pas rejouée sur le commit `8b70c5f`, ce qu'il déclare, et je ne l'ai pas rejouée non plus (Docker en panne). Seul le contrôle en prod par le chef le prouvera : `docker exec <conteneur> node scripts/diagnostic-filigrane.mjs`, avec 41,7 % attendu.
- Ce script exige Node ≥ 22.13. La version de Node en prod n'est pas relevée. S'il répond « Node ≥ 22.13 requis », c'est le script qui ne tourne pas, pas le filigrane qui manque.
- Le ticket reste en `review/`. La date de MEP et la couverture en ligne sont à consigner après le déploiement.
