# T-029 — Ne rendre un crédit que s'il vient d'être débité

| | |
|---|---|
| Type | **obligation** (sécurité du paywall : un compte connecté se fabrique des crédits sans payer) |
| Projet | `trait-de-famille` |
| Chantier roadmap | Vente de Noël (KPI nord réactivé le 30/11) |
| KPI visé | Ventes Stripe (KPI nord : 10 achats au 15/12) ; crédits rendus sans débit préalable : illimités aujourd'hui → 0 |
| Créé le | 2026-12-05 par pm-lead |
| Estimation | < 1 jour |
| Niveau de revue | complet (argent, paywall) |

## Pourquoi

`DELETE /api/credits/consume` (`src/app/api/credits/consume/route.ts`, l. 36-46 sur origin/main du 05/12) appelle `refundCredit` pour tout compte connecté, sans rien vérifier ; `refundCredit` (`src/lib/server/accounts.ts`, l. ~288-298) fait `UPDATE accounts SET credits = credits + $2 WHERE id = $1`, sans condition. Chaque appel ajoute donc un crédit, sans plafond, et un crédit débloque un original sans filigrane (`POST /api/oeuvres/[id]/debloquer`, qui répond 402 « Tu n'as plus de crédit » quand le solde est nul). La route est en ligne (GET à l'origine : 405, le module est servi avec POST et DELETE). Le client ne l'appelle qu'en filet de sécurité après un débit réussi (`src/lib/artworks.ts:269`, `debloquerEnLocal`), mais le serveur ne le sait pas : un `curl -X DELETE` avec son cookie de session suffit.

En pleine saison de vente (KPI nord : 10 achats au 15/12, une vente au 30/11), une porte qui rend le paiement facultatif retire des ventes au seul chiffre qui compte. Non exploité en prod par nous (interdit) : la preuve est le code et la route servie.

## Quoi

Un remboursement ne doit être possible que pour un débit réel, récent, du même compte, et une seule fois par débit. Solution au choix du dev, par exemple : le POST renvoie un identifiant de débit (ligne en base ou jeton signé à durée courte) que le DELETE doit présenter, et qui est consommé ; ou supprimer le DELETE et faire le débit et la livraison dans une même transaction serveur, comme le fait déjà `oeuvres/[id]/debloquer`. Le dev dit au Retour dev si le chemin `debloquerEnLocal` sert encore (ou s'il est mort depuis le flux serveur des œuvres) et choisit en conséquence.

## Critère de fin (vérifiable par le dev, seul)

- [x] Test (route ou intégration, base locale) : un compte à 0 crédit qui appelle le remboursement sans débit préalable reste à 0 (réponse 4xx) ; deux remboursements pour un seul débit rendent 1 crédit, pas 2 ; un remboursement présenté par un autre compte que celui du débit est refusé.
  Preuve : `TEST_DATABASE_URL=… pnpm test` → 6 fichiers, 44 tests verts dont les 6 de `tests/credits-remboursement.test.ts` (base Postgres 16 jetable, migrations 001-005 appliquées par `scripts/migrate.mjs`) ; tests « sans débit préalable » (corps absent, `{}`, non-UUID, UUID inconnu → 400/409, solde 0), « deux remboursements » (2 DELETE concurrents → 200 + 409, puis 409 ; solde 1), « autre compte » (409, soldes inchangés). Avant, sur main : DELETE sans débit → 200, solde 0 → 1 (rejoué au test).
- [x] Le filet légitime marche toujours : débit réussi puis échec de préparation → solde rendu une fois (test).
  Preuve : test « filet légitime » (solde 2 → POST 1 → DELETE {debitId} 200, crédits 2) et « deux remboursements » (un seul rendu). Côté serveur seulement : le corps envoyé par `debloquerEnLocal` n'a pas de test client (voir Mineurs).
- [x] `grep -n "refundCredit" src` : tout appel restant est conditionné à un débit identifié (ligne citée au Retour dev).
  Preuve : un seul appel, `src/app/api/credits/consume/route.ts:51` `refundCredit({ id: session.user.id }, debitId)` ; `refundCredit` (`src/lib/server/accounts.ts:318`) ne crédite que si `debits_credit` a une ligne `id = debitId AND account_id = compte AND rendu_le IS NULL AND created_at > now() - 15 min`, marquée rendue dans la même instruction.
- [ ] Après MEP : `ssh obsidian 'curl -sk -o /dev/null -w "%{http_code}" -X DELETE --resolve trait-de-famille.fr:443:127.0.0.1 https://trait-de-famille.fr/api/credits/consume'` sans session → 401 ou 405 (aucun appel authentifié en prod).
  Non fait : dépend de la MEP (chef d'orchestre). À rejouer après déploiement.

## Hors périmètre

- Prix, packs, Stripe, webhook, quotas d'aperçu, filigrane (T-003, T-025).
- Recompter ou corriger des soldes existants en base de prod : si le dev voit des soldes suspects en local, il le note au Retour dev, rien de plus.

## Prérequis

Aucun.

## À consigner dans journal.md

- Date et commit de mise en production, vérifiés en ligne.
- Mécanisme retenu ; chemin `debloquerEnLocal` gardé ou retiré.
- Réponse du DELETE sans débit avant (200, +1 crédit) / après (4xx), au test.

## Retour dev

**Statut : fait** (sauf le critère « après MEP », qui attend la mise en production).

**Mécanisme retenu** : ligne en base. Migration `migrations/005_debits_credit.sql` (table `debits_credit` : id UUID, account_id, amount, created_at, rendu_le). `consumeCredit` débite et écrit la trace dans une seule instruction (CTE) ; le POST renvoie `debitId`. Le DELETE exige `{ debitId }` en JSON : 400 s'il manque, 409 s'il n'est pas un débit de ce compte, de moins de 15 min et pas encore rendu. `refundCredit(identity, debitId)` marque le débit et rend le crédit dans une seule instruction : deux remboursements concurrents ne passent pas tous les deux.

**`debloquerEnLocal` : gardé.** Il n'est pas mort : `unlockArtwork` (`src/lib/artworks.ts:128-131`) le prend pour tout dessin sans `oeuvreId`, c'est-à-dire les dessins produits avant le flux serveur, dont le fichier est encore en local (promesse « payer plus tard sans redessiner »). Il envoie maintenant le `debitId` reçu au POST.

**Ce que le PM ne voit pas :**
- La migration 005 s'applique seule au démarrage du conteneur (`pnpm start`). Additive, l'ancien code l'ignore : un retour arrière ne demande rien.
- Soldes suspects : pas de base locale avec des données (base de test jetable), rien à signaler.
- `pnpm typecheck` propre. `pnpm lint` échoue sur la résolution du plugin `eslint-plugin-react-hooks` (environnement, indépendant du diff).
- Le test d'intégration est sauté sans `TEST_DATABASE_URL` (pour ne jamais toucher la base de dev) ; la commande pour monter une base jetable est en tête du fichier.

Revue adversariale du 2026-12-06 (complet ; reviewer-seo omis, route API sans surface indexable) : 11 défauts rapportés, 0 retenu, 5 mineurs notés, 1 hérité remonté au PM, 2 réfutés (3 doublons fusionnés).

Mineurs :
- Débit puis remboursement après un déblocage **réussi** reste possible sur l'ancien chemin (DELETE manuel dans les 15 min) : un crédit payé suffit pour débloquer tous ses anciens dessins. Limité aux dessins dont l'original HD est déjà dans le navigateur (le paywall de ce chemin était déjà côté client). Plus aucune création de crédit sans paiement. Pour fermer complètement : faire livrer ce chemin par le serveur, ou retirer le chemin local (autre ticket).
- Si `response.json()` lève après un POST 200, le filet ne rend plus le crédit (pas de `debitId`). Rare (corps de quelques octets coupé).
- Un onglet ouvert avant la MEP (ancien client, DELETE sans corps) reçoit 400 : crédit non rendu si `saveThumb` échoue dans cette fenêtre. Non compensé, sinon la faille se rouvre.
- Aucun test client du corps du DELETE envoyé par `debloquerEnLocal` (clé cohérente aujourd'hui).
- `debits_credit` n'est jamais purgée (une ligne par crédit dépensé ; volume négligeable, `purchases` ne l'est pas non plus).

Hérité :
- `artworks.ts` : le statut du DELETE de filet n'est jamais lu et `.catch(() => {})` avale l'erreur : un remboursement raté ne se voit nulle part (GlitchTip compris). Même code sur main.

## Validation PM

**VALIDÉ** le 2026-12-06 par /valider (agent valideur), sur la branche `ticket/T-029` (abf8d0a). Reste en `review/` : passage en `done/`, merge, push et MEP au chef d'orchestre.

Critères rejoués :
- [atteint] Tests sans débit / deux remboursements pour un débit / autre compte : Postgres 16 jetable, migrations 001–005, `pnpm test` → 6 fichiers, 44 tests verts (`tests/credits-remboursement.test.ts`).
- [atteint] Filet légitime : test vert ; DELETE avec `debitId` valide → 200 `{ credits }`.
- [atteint] `grep -n "refundCredit" src` : un seul appel (`src/app/api/credits/consume/route.ts:51`), après vérification du `debitId` (400 si absent).
- [NON VÉRIFIABLE avant MEP] DELETE sans session → 401/405 en ligne. Le code répond 401 ; à rejouer après la MEP.

Réserves du valideur (telles quelles) :
- Faille résiduelle, déclarée au ticket. Sur l'ancien chemin `debloquerEnLocal`, on peut débiter, débloquer, puis rendre le crédit à la main dans les 15 minutes. Aucun crédit n'est plus créé sans paiement, mais un crédit payé peut servir plusieurs fois sur les anciens dessins.
- Un onglet ouvert avant la MEP envoie un DELETE sans corps et reçoit 400. Si le filet joue pendant cette fenêtre, le crédit n'est pas rendu.
- Le statut du DELETE de filet n'est jamais lu côté client, donc un remboursement raté ne se voit nulle part. Même code sur main.
- `pnpm lint` échoue sur la résolution du plugin `react-hooks` d'après le dev. Je ne l'ai pas rejoué.
- Après la MEP, la migration 005 s'applique au démarrage du conteneur. Penser à rejouer le critère 4.
