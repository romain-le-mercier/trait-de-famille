# T-054 — Ne jamais débiter deux fois un dessin déjà payé

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **obligation (vente)** |
| Chantier roadmap | H1, vente |
| KPI visé | crédits débités pour un ancien dessin local déjà payé : 1 par clic → 0 |
| Créé le | 2026-12-28 par le chef d'orchestre |
| Estimation | < 1/2 jour |
| Niveau de revue | léger |

## Pourquoi

Trois restes de T-053, relevés dans son Retour dev et relus dans le code par le chef :

- Les dessins d'avant T-001 (13/09/2026) n'existent que dans le navigateur (pas d'`oeuvreId`). Pour eux, `unlockArtwork` appelle `debloquerEnLocal` (`src/lib/artworks.ts`), qui appelle `/api/credits/consume` sans regarder `item.unlocked`. Sur `/apercu`, « Débloquer en HD » reste proposé avec des crédits : recliquer débite un second crédit. Le chemin serveur, lui, est idempotent. Peu de monde sans doute, mais c'est de l'argent.
- Sur un dessin déjà payé, `/apercu` affiche encore « Débloquer en HD — prix », alors que le bouton mène au fichier sans rien facturer.
- Si le navigateur refuse de garder le dessin (mémoire pleine, navigation privée), le bouton d'achat reste inactif sans dire pourquoi.

## Quoi

- `unlockArtwork` ne débite jamais un dessin local déjà payé : il rend un succès, avec le solde inchangé.
- Sur `/apercu`, un dessin déjà payé propose d'ouvrir son fichier, sans prix ni « débloquer », avec ou sans crédit.
- Quand le dessin n'a pas pu être gardé, une phrase courte dit pourquoi l'achat est bloqué et quoi faire.

## Critère de fin (vérifiable par le dev, seul)

- [x] Rejoué en local : dessin sans `oeuvreId`, déjà payé, 2 crédits, clic sur le bouton de `/apercu` → 0 appel à `/api/credits/consume`, solde 2, arrivée sur `/merci?id=…`. Le même rejeu sur `main` débite 1.
  → Chromium, build de production, Postgres jetable. Branche : 0 appel, solde 2, `/merci?id=vieux`. `main` : 1 appel, solde 1.
- [x] Un ancien dessin local **non** payé se débloque toujours pour 1 crédit.
  → 1 appel, solde 2 → 1. Deux onglets cliqués ensemble : 1 débit (2 sur `main`).
- [x] Dessin déjà payé affiché sur `/apercu` : aucun prix sur le bouton, à 0 et à 2 crédits.
  → « Ouvrir mon fichier » dans les deux cas (sur `main`, « Débloquer en HD — 2,99 € » à 0 crédit).
- [x] Stockage refusé (simulé) : le message s'affiche à 390 px, sans décaler le bouton hors de l'écran.
  → Écriture IndexedDB des dessins refusée. Message visible sous le bouton (bouton x 40 à 350, y 488 à 544 ; message y 556 à 704), largeur de page 390, capture relue.

## Hors périmètre

La route serveur de déblocage ; les prix ; la règle des 24 essais conservés ; `/api/credits/consume`.

## Prérequis

À prendre après la MEP de T-053.

## À consigner dans journal.md

- Date et commit de MEP, vérifiés en ligne.
- Crédits débités avant et après sur le rejeu.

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

**État : fait.** Commits `8d7a610`, `1df8a5c`, `9246abe`, `c9b747d`. Typecheck, eslint et build verts ; tests : 80 passés, 20 ignorés.

- `unlockArtwork` : un ancien dessin déjà payé rend un succès sans appel. Deux clics ou deux onglets simultanés ne font qu'un débit (verrou du navigateur ; sur un navigateur sans `navigator.locks`, seule la garde de l'onglet joue).
- `/apercu` : carte « Ce dessin est déjà à toi », bouton « Ouvrir mon fichier », sans prix.
- Dessin non gardé (IndexedDB ou localStorage plein) : message sous le bouton, qui dit pourquoi et quoi faire.
- Valeur remplacée : crédits débités au rejeu d'un dessin déjà payé, 1 → 0.

Revue adversariale du 2026-12-29 (niveau léger, comme l'indique le ticket : reviewer-fiabilite seul, recontrôle après correction) : 4 défauts rapportés, 3 corrigés, 0 retenu restant, 1 hérité remonté au PM. Le bloquant venait de cette branche : un onglet resté ouvert réécrivait la galerie avec une liste périmée. Corrigé, testé et rejoué.

À noter, le niveau léger exclut en principe les tickets qui touchent au paiement ; celui-ci y touche côté navigateur. J'ai suivi le ticket.

Mineur, non corrigé : si un onglet garde le verrou sur une requête sans réponse, l'autre attend sans délai limite (lu dans le code, non reproduit).

Hérités, pour le PM :
- Ancien dessin local, réseau coupé ou onglet fermé entre le débit et son enregistrement : recliquer débite un second crédit. Il faudrait que `/api/credits/consume` connaisse le dessin (route hors périmètre).
- Deux onglets ouverts : une action dans l'onglet périmé réécrit la galerie avec sa liste, et un dessin ajouté dans l'autre peut en disparaître.

Pas testé : un vrai compte Google, un vrai navigateur en navigation privée, Safari.

## Validation PM

**VALIDÉ** — Validé le 2026-12-29 par /valider (agent `valideur`). Reste en `review/` : passage en `done/`, merge, push et MEP reviennent au chef d'orchestre.

Critères rejoués (builds de production de `main` et de la branche, Chromium à 390 px, Postgres jetable, sessions forgées en local, requêtes externes coupées) :

- Atteint — ancien dessin déjà payé, 2 crédits : branche 0 appel à `/api/credits/consume`, solde 2, `/merci?id=vieux` ; `main` 1 appel, solde 1.
- Atteint — ancien dessin non payé : 1 appel, solde 2 → 1. Deux onglets cliqués ensemble : 1 débit sur la branche, 2 sur `main`.
- Atteint — aucun prix sur un dessin déjà payé : « Ouvrir mon fichier » à 0 et à 2 crédits (`main` : « Débloquer en HD — 2,99 € » à 0 crédit).
- Atteint — stockage refusé à 390 px (IndexedDB puis `localStorage`) : message sous le bouton, bouton inactif, largeur de page 390. Il faut faire défiler pour les voir, comme sur `main`.
- Atteint — `tsc` et `eslint` en 0, 80 tests passés et 20 ignorés, `/apercu` servi en 200.
- Non vérifiable — date et commit de MEP : la mise en production n'a pas eu lieu.

Périmètre respecté.

Réserves du valideur :
- Un ancien dessin peut encore être débité deux fois si le réseau coupe ou si l'onglet se ferme entre le débit et son enregistrement. Le dev le déclare ; le corriger demande de modifier la route, hors périmètre. Le titre « ne jamais débiter deux fois » n'est donc pas tenu dans ce cas.
- Le ticket demandait une revue « léger » alors qu'il touche au débit de crédits. Le dev le signale.
- Non testé, par le dev comme par moi : vrai compte Google, vraie navigation privée, Safari.

