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

- [ ] `package-lock.json` supprimé, `pnpm-lock.yaml` versionné, `package.json` porte `packageManager` (`pnpm@…`) et l'autorisation des scripts d'installation est versionnée.
- [ ] `pnpm install --frozen-lockfile` sur un clone propre (sans `node_modules`) passe sans demande interactive ni « Ignored build scripts » pour un paquet utile.
- [ ] `pnpm build` et la suite de tests existante passent (mêmes résultats qu'avant la bascule, chiffres avant/après dans le Retour dev).
- [ ] `node_modules/.pnpm` existe et la taille propre du dossier tombe nettement (`du -sh node_modules` avant/après ; les fichiers sont des liens durs vers le magasin commun `~/.local/share/pnpm/store`).
- [ ] `grep -rn "npm \(ci\|install\|run\)" --include=*.md --include=Dockerfile --include=*.yml . | grep -v node_modules` ne renvoie plus rien d'actif (CLAUDE.md, AGENTS.md, README, skills `.claude/`, Dockerfile, workflows).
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

*(rempli par le dev, en doing/ ou review/ — fait, partiellement fait, bloqué, abandonné ; ce qui s'est révélé faux dans le ticket ; ce que le PM ne peut pas voir)*

## Validation PM


