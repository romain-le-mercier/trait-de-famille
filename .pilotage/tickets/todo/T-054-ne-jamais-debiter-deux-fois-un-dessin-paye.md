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

- [ ] Rejoué en local : dessin sans `oeuvreId`, déjà payé, 2 crédits, clic sur le bouton de `/apercu` → 0 appel à `/api/credits/consume`, solde 2, arrivée sur `/merci?id=…`. Le même rejeu sur `main` débite 1.
- [ ] Un ancien dessin local **non** payé se débloque toujours pour 1 crédit.
- [ ] Dessin déjà payé affiché sur `/apercu` : aucun prix sur le bouton, à 0 et à 2 crédits.
- [ ] Stockage refusé (simulé) : le message s'affiche à 390 px, sans décaler le bouton hors de l'écran.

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

*(rempli par le dev, en doing/ ou review/ — fait, partiellement fait, bloqué, abandonné ; ce qui s'est révélé faux dans le ticket ; ce que le PM ne peut pas voir)*

## Validation PM

*(rempli par pm-lead au passage en done/ ou au renvoi en todo/)*

