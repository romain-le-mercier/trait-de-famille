# T-039 — Monter Next au-delà des failles critiques publiées

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **obligation (sécurité)** : le serveur de production tourne sur une version de Next visée par des failles critiques publiées (exécution de code à distance non authentifiée par l'API d'optimisation d'images, ouverte et répondant 200 en production). Protège le chiffre objectif du site en protégeant le serveur, les comptes et les crédits payés. |
| Chantier roadmap | Obligations — sécurité (transverse Next, 16/12) |
| KPI visé | aucun KPI d'audience : avis `next` dans `pnpm audit --prod` (9 avis, dont 3 critiques et 1 haut, le 16/12) → 0 critique |
| Créé le | 2026-12-16 par pm-lead |
| Estimation | < 1/2 jour |
| Niveau de revue | complet |

## Pourquoi

Le 16/12, `pnpm-lock.yaml` d'origin/main fixe **`next` 15.5.22** (déclaré `^15.5.22`, `eslint-config-next` aussi) et `@sentry/nextjs` 10.78.0 (aucun avis). `pnpm audit --prod` rend pour `next` **9 avis, dont 3 critiques** (GHSA-2464-fhr4-w9xw, RCE optimisation d'images + SVG ; GHSA-2xp9-vwfh-vxw4, RCE AVIF ; GHSA-p293-qw3h-jr36, Windows seulement) **et 1 haut** ; tous paquets : 3 critiques, 11 hauts. Correctif sans majeure : **15.5.31**. À l'origine le 16/12, `/_next/image?url=%2Ffavicon.ico&w=64&q=75` répond **200** (`image/x-icon`). Le site n'a pas de middleware ; `next.config.ts` : `images.remotePatterns: []`, `serverExternalPackages: ["sharp"]` (filigrane), `src/instrumentation*.ts` (GlitchTip, sans `withSentryConfig`).

## Quoi

- Monter `next` et `eslint-config-next` à **15.5.31** ; régénérer `pnpm-lock.yaml` avec pnpm.
- Lire les notes de version 15.5.22 → 15.5.31 pour `images`, `serverExternalPackages`, `instrumentation`. Adapter ce qui casse, rien d'autre.
- Corriger sans majeure les transitives de production qui le permettent.

## Critère de fin (vérifiable par le dev, seul)

- [ ] `pnpm ls next eslint-config-next` : `next` 15.5.31.
- [ ] `pnpm audit --prod` : **0 critique sur `next`** ; les hauts restants listés dans « Retour dev » avec paquet et raison.
- [ ] `pnpm install --frozen-lockfile && pnpm build` exit 0 ; `pnpm test` avec au moins autant de tests réussis qu'avant (compte avant/après ; 6 fichiers le 16/12, dont `filigrane.test.ts`, `credits-remboursement.test.ts` et les `observability-*.test.ts`) ; `pnpm typecheck` et `pnpm lint` exit 0.
- [ ] En local après `pnpm start` : `/` et une page publique témoin en 200 ; `/_next/image?url=%2Ffavicon.ico&w=64&q=75` en 200 ; une image filigranée produite comme avant (commande et résultat consignés).

## Hors périmètre

- Next 16, React, Node, next-auth ; toute modification de `images` non exigée par la montée.

## Prérequis

Aucun. Le démarrage lance `scripts/migrate.mjs` : la MEP surveille le premier build et le démarrage.

## À consigner dans journal.md

- Date et commit de mise en production, vérifiés en ligne (pas supposés).
- Versions avant / après : `next` 15.5.22 → ?.
- `pnpm audit --prod` sur `next` avant / après : 9 (3 critiques, 1 haut) → ?.
- Après MEP, à l'origine (`trait-de-famille.fr`) : `/` 200, `/_next/image?url=%2Ffavicon.ico&w=64&q=75` 200.

---

## Règle de rédaction — secrets (vaut pour tout le portefeuille, posée le 2026-09-22)

**On ne recopie jamais la valeur d'un secret en clair : ni dans le corps d'un ticket, ni dans le
journal, ni dans ROADMAP ou KPIS. On nomme la variable, jamais sa valeur.**

Mot de passe, clé d'API, jeton, chaîne de connexion, `whsec_`, `sk_live_` : on écrit
« `MARIADB_ROOT_PASSWORD` contient un mot de passe en clair, ligne 7 » — jamais le mot de passe.

**Pourquoi c'est une règle et pas une précaution.** Un ticket est un fichier versionné, qui part sur
le remote au même titre que le code. La règle existait déjà pour le journal ; elle n'avait pas été
écrite pour le corps des tickets, et l'omission a coûté : sur `plan2table`, un mot de passe cité dans
un ticket est parti sur `origin/main` (`fe61c97`) et **y reste lisible dans l'historique**
(`git log -p --all -S`). Expurger le fichier après coup ne le retire pas de l'historique — seule la
rotation de l'identifiant remédie vraiment, et elle appartient à Romain.

**Elle s'applique au PM d'abord.** Un ticket de sécurité décrit par nature des secrets : c'est
exactement là que la faute se commet, en croyant être précis. Le PM qui écrit le ticket est le
premier tenu par la règle — c'est lui qui a introduit le défaut sur plan2table.

**Conduite du dev s'il trouve un secret en clair dans un ticket qu'il prend** : l'expurger du ticket
(prose comprise) avant tout commit, le signaler dans « Retour dev », et **ne pas réécrire
l'historique git de lui-même** — c'est une décision de Romain, pas un geste de livraison.

---

## Retour dev

*(rempli par le dev, en doing/ ou review/ — fait, partiellement fait, bloqué, abandonné ; ce qui s'est révélé faux dans le ticket ; ce que le PM ne peut pas voir)*

## Validation PM

*(rempli par pm-lead au passage en done/ ou au renvoi en todo/)*
