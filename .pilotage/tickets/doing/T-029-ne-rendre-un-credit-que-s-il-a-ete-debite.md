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

- [ ] Test (route ou intégration, base locale) : un compte à 0 crédit qui appelle le remboursement sans débit préalable reste à 0 (réponse 4xx) ; deux remboursements pour un seul débit rendent 1 crédit, pas 2 ; un remboursement présenté par un autre compte que celui du débit est refusé.
- [ ] Le filet légitime marche toujours : débit réussi puis échec de préparation → solde rendu une fois (test).
- [ ] `grep -n "refundCredit" src` : tout appel restant est conditionné à un débit identifié (ligne citée au Retour dev).
- [ ] Après MEP : `ssh obsidian 'curl -sk -o /dev/null -w "%{http_code}" -X DELETE --resolve trait-de-famille.fr:443:127.0.0.1 https://trait-de-famille.fr/api/credits/consume'` sans session → 401 ou 405 (aucun appel authentifié en prod).

## Hors périmètre

- Prix, packs, Stripe, webhook, quotas d'aperçu, filigrane (T-003, T-025).
- Recompter ou corriger des soldes existants en base de prod : si le dev voit des soldes suspects en local, il le note au Retour dev, rien de plus.

## Prérequis

Aucun.

## À consigner dans journal.md

- Date et commit de mise en production, vérifiés en ligne.
- Mécanisme retenu ; chemin `debloquerEnLocal` gardé ou retiré.
- Réponse du DELETE sans débit avant (200, +1 crédit) / après (4xx), au test.
