# T-018 — Passer de npm à pnpm (une copie de chaque paquet pour tout le poste)

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **obligation** (poste de travail) : consigne de Romain du 2026-11-23, « point important à intégrer dans nos projets » ; le disque du poste a frôlé 99 % en novembre. |
| Chantier roadmap | Socle technique |
| KPI visé | aucun KPI du site : place disque du poste (`node_modules` de ce projet : 729 Mo le 2026-11-23) |
| Créé le | 2026-11-23 par le chef d'orchestre |
| Estimation | < 1 demi-journée |
| Niveau de revue | léger |

## Pourquoi

Avec npm, chaque projet garde sa propre copie de ses paquets : environ 15 Go de `node_modules` sur les 13 projets du poste le 2026-11-23, pour des dépendances presque identiques (Next, React, Prisma). pnpm garde une seule copie de chaque version dans un magasin commun et y relie chaque projet ; on attend plusieurs Go gagnés sur le poste, sans changer une seule version de paquet.

## Quoi

- `corepack enable` (une fois), puis `corepack use pnpm@latest` (12.21 sur le poste le 2026-11-23) : écrit le champ `packageManager` dans `package.json`, pour que poste, Docker, CI et Coolify prennent la même version.
- `pnpm import` : crée `pnpm-lock.yaml` depuis `package-lock.json`, **mêmes versions**. Puis supprimer `node_modules` et `package-lock.json`, et `pnpm install`.
- **Scripts d'installation** : pnpm (depuis la 10) les bloque. Ne pas lancer `pnpm approve-builds` (interactif) : écrire l'autorisation dans un fichier versionné, sous la forme que **la version installée** documente (`onlyBuiltDependencies` ou `allowBuilds`, dans `package.json` ou `pnpm-workspace.yaml` : vérifier avec `pnpm help` / la doc de la version, ne pas supposer), avec ce dont le projet a besoin (selon le cas `prisma`, `@prisma/client`, `@prisma/engines`, `sharp`, `esbuild`, `@tailwindcss/oxide`, `unrs-resolver`…). Un `postinstall` qui fait `prisma generate` doit toujours tourner.
- **Dépendances fantômes** : pnpm refuse qu'un fichier importe un paquet non déclaré dans `package.json`. Si le build casse pour ça, déclarer le paquet **à la version déjà résolue** dans l'ancien lock ; `public-hoist-pattern` ou `shamefully-hoist` seulement en dernier recours, dit dans le Retour dev.
- **Déploiement sans Dockerfile** (Coolify Nixpacks ou équivalent) : il repère `pnpm-lock.yaml` et le champ `packageManager` ; rien à y changer, mais le premier déploiement fait foi (voir critère du chef).
- **Consignes** : dans `CLAUDE.md`, `AGENTS.md`, `README`, les skills de `.claude/` du projet : `npm install` → `pnpm install`, `npm ci` → `pnpm install --frozen-lockfile`, `npm run X` → `pnpm X`, `npx X` → `pnpm exec X` (ou `pnpm dlx` pour un outil non installé).

## Critère de fin (vérifiable par le dev, seul)

- [x] `package-lock.json` supprimé, `pnpm-lock.yaml` versionné, `package.json` porte `packageManager` (`pnpm@…`) et l'autorisation des scripts d'installation est versionnée.
  — Preuve : commit 56206e7 (`D package-lock.json`, `pnpm-lock.yaml` ajouté) ; `packageManager: pnpm@12.23.0+sha512…` et `engines.pnpm: 12.23.0` dans package.json ; autorisation versionnée dans `pnpm-workspace.yaml` (`allowBuilds: sharp: true, unrs-resolver: true, core-js: false`), forme écrite par `pnpm approve-builds <paquets>` (non interactif) de pnpm 12.23.
- [x] `pnpm install --frozen-lockfile` sur un clone propre (sans `node_modules`) passe sans demande interactive ni « Ignored build scripts » pour un paquet utile.
  — Preuve : `git clone` de la branche dans le scratchpad, `pnpm install --frozen-lockfile` → exit 0, « Done in 542ms » (0,72 s mur), scripts sharp et unrs-resolver exécutés, aucun « Ignored build scripts ». Rejoué par le reviewer sur 4928f9c : exit 0.
- [x] `pnpm build` et la suite de tests existante passent (mêmes résultats qu'avant la bascule, chiffres avant/après dans le Retour dev).
  — Preuve : pas de script de test. Avant (npm, main) : tsc 0, eslint 0, `next build` 0, 33/33 pages statiques, First Load JS partagé 103 kB. Après (pnpm, clone propre) : `pnpm typecheck` 0, `pnpm lint` 0, `pnpm build` 0, 33/33, 103 kB, liste des routes identique (diff vide), seule variation /merci 6.57 → 6.58 kB.
- [x] `node_modules/.pnpm` existe et la taille propre du dossier tombe nettement (`du -sh node_modules` avant/après ; les fichiers sont des liens durs vers le magasin commun `~/.local/share/pnpm/store`).
  — Preuve : `du -sh node_modules` 729M (npm) → 544M apparents, **31M propres** (`du -sh ~/.local/share/pnpm/store/v11 node_modules` : 3.9G + 31M) ; `stat` sur next/package.json : 2 liens durs ; même disque.
- [x] `grep -rn "npm \(ci\|install\|run\)" --include=*.md --include=Dockerfile --include=*.yml . | grep -v node_modules` ne renvoie plus rien d'actif (CLAUDE.md, AGENTS.md, README, skills `.claude/`, Dockerfile, workflows).
  — Preuve : la commande ne renvoie plus que des tickets clos de `.pilotage/tickets/done/` (historique, pas des consignes) et le corps de ce ticket. README, `.env.example`, `scripts/migrate.mjs` (commentaire) et les scripts `dev`/`start` de package.json passés à pnpm. Pas de Dockerfile, de workflow ni d'AGENTS.md ; CLAUDE.md et skills `.claude/` sans commande npm.
- [ ] (chef, à la MEP) le déploiement passe, la page servie répond 200 et le conteneur ne redémarre pas en boucle (RestartCount stable) : « Coolify sain » ne suffit pas.

## Hors périmètre

- Monter une version de paquet (même mineure), `pnpm update`, nettoyer des dépendances inutilisées : un autre ticket.
- Toucher au code applicatif, sauf la déclaration d'une dépendance fantôme.
- Supprimer le magasin pnpm ou les `node_modules` d'un autre projet ; `pnpm store prune` (le magasin est commun au poste).

## Prérequis

Aucun. Node 24 et corepack sont sur le poste ; le magasin `~/.local/share/pnpm/store` existe déjà.

## À consigner dans journal.md

- Taille de `node_modules` avant / après (`du -sh`), durée de `pnpm install --frozen-lockfile` sur clone propre.
- Les paquets autorisés à lancer leurs scripts d'installation et toute dépendance fantôme déclarée.
- Date et commit de mise en production vérifiés en ligne (le premier déploiement pnpm fait foi).

---

## Règle de rédaction — secrets (vaut pour tout le portefeuille, posée le 2026-09-22)

**On ne recopie jamais la valeur d'un secret en clair : ni dans le corps d'un ticket, ni dans le journal, ni dans ROADMAP ou KPIS. On nomme la variable, jamais sa valeur.**

## Retour dev

**Fait** (sauf le critère « chef, à la MEP », qui n'est pas au dev).

- Commits : 56206e7 (bascule), 4928f9c (engines.pnpm, corepack), c550f7b (README).
- **Mêmes versions** : comparaison nom@version entre l'ancien `package-lock.json` et `pnpm-lock.yaml` : 446 identiques ; 5 de moins côté pnpm (copies groupées @emnapi/@napi-rs/@tybys sous la variante wasm32 de tailwind oxide, non installées sur linux-x64). Aucune version n'a bougé.
- **Scripts d'installation** : autorisés `sharp`, `unrs-resolver` ; refusé `core-js` (message de don). Sans autorisation, pnpm 12 **fait échouer** l'install (ERR_PNPM_IGNORED_BUILDS) : ce n'est pas un simple avertissement.
- **Dépendances fantômes** : aucune.
- **Faux dans le ticket** : pnpm « 12.21 » → 12.23.0 installée. Le ticket suppose Nixpacks : l'app Coolify est en **Railpack** (lu par le reviewer via `coolify.js info`). Le lock pnpm 12 commence par `---` (deux documents YAML) : Railpack n'en déduit pas la version et retomberait sur pnpm 9, qui refuse ce lock. D'où `engines.pnpm: "12.23.0"`, que Railpack lit. `packageManager` et `engines.pnpm` montent désormais ensemble (écrit dans le README).
- **Pour le chef à la MEP** : la version de Railpack embarquée par Coolify est inconnue. pnpm 12.23.0 a 8 jours ; un Railpack d'avant juin 2026 (filtre d'âge 14 j sans repli, PATH pnpm ≥ 11) peut faire échouer le build — échec bruyant, l'ancien conteneur reste en ligne. Vérifier dans le log de déploiement la ligne d'installation de pnpm (12.23.0 attendu), puis 200 + RestartCount stable. Les scripts `start`/`dev` appellent `pnpm migrate` : pnpm doit être présent au runtime (le cas si Railpack lance `pnpm start`).
- Disque : node_modules de ce projet 729 Mo → 31 Mo propres.

Revue adversariale du 2026-11-30 (niveau léger, reviewer-fiabilite, 2 tours) : 4 défauts rapportés, 3 retenus et corrigés (pnpm 9 par Railpack → engines.pnpm ; README Node 20.9/corepack incohérent → Node 22 + corepack ^0.34.5 ; versions pnpm à lier → note README), 1 remonté au chef (version de Railpack chez Coolify, à vérifier à la MEP), 0 réfuté.

## Validation PM


**VALIDÉ** le 2026-11-30 par /valider (agent valideur, sur clone propre de `ticket/T-018` à 88d8073). Reste en `review/` : passage en `done/`, merge, push et MEP reviennent au chef d'orchestre.

Critères rejoués :
- [atteint] `package-lock.json` supprimé, `pnpm-lock.yaml` versionné, `packageManager` = `pnpm@12.23.0+sha512…`, `engines.pnpm` 12.23.0, `allowBuilds` versionné (sharp, unrs-resolver true ; core-js false).
- [atteint] `pnpm install --frozen-lockfile` sur clone propre : exit 0, « Done in 805ms using pnpm v12.23.0 », aucune question ni « Ignored build scripts » bloquant.
- [atteint] `pnpm typecheck` 0, `pnpm lint` 0, `pnpm build` 0, First Load JS shared 103 kB (pas de script de test). État avant npm et comparaison des 446 versions non rejoués.
- [atteint] `node_modules/.pnpm` présent (371 entrées), 544M apparents ; les 31M propres non rejoués.
- [atteint] Plus de consigne `npm ci/install/run` active (grep élargi `npx`, `.json`, `.mjs`, `.example`, hors `tickets/done`).
- [non vérifiable] Critère du chef à la MEP (déploiement, 200, RestartCount stable) : rien en ligne.

Périmètre respecté (`.env.example`, `README.md`, `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, commentaire de `scripts/migrate.mjs`, ticket, journal).

Réserves du valideur :
- Railpack chez Coolify : sa version est inconnue. Le Retour dev le signale lui-même. À la MEP, il faut vérifier que le log affiche bien pnpm 12.23.0, puis un 200 et un RestartCount stable.
- Les scripts `start` et `dev` appellent `pnpm migrate`, donc pnpm doit être présent au runtime.
- Dans la preuve du ticket, la formule « 31M propres » n'est pas rejouée de mon côté.
