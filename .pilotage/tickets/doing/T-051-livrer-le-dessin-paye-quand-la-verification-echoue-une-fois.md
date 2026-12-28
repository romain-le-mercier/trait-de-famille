# T-051 — Livrer le dessin payé même quand la vérification du paiement échoue une première fois

| | |
|---|---|
| Projet | trait-de-famille |
| Type | obligation (vente : dessin payé non livré sur /merci) |
| Chantier roadmap | Parcours d'achat |
| KPI visé | aucun acheteur payé sans dessin affiché après rechargement de /merci |
| Créé le | 2026-12-28 |
| Estimation | 1 à 2 h |
| Niveau de revue | léger (fiabilité) |

## Pourquoi

Hérité de T-049 (Retour dev, défauts 1 et 2), relu dans le code par le chef le 28/12. Établi par lecture, pas observé chez un acheteur : fréquence inconnue.

Dans `src/app/merci/SuccessFlow.tsx`, `setPendingUnlock(null)` est appelé avant de savoir s'il y a un crédit. Acheteur à 0 crédit dont `/api/checkout/verify` échoue une fois (réseau, 501, 502, 402) : le dessin mis de côté est oublié. La page lui dit de recharger ; au rechargement les crédits arrivent, mais le dessin promis n'est plus livré. Il doit le retrouver seul dans « Mes coloriages ».

Dans le même cas, le titre affiche « Tes crédits sont ajoutés 🎉 » s'il restait un crédit d'avant, ou « Il manque le coloriage » sinon : deux phrases fausses quand c'est la vérification qui a échoué.

## Quoi

1. N'oublier le dessin en attente que lorsqu'il est débloqué ou introuvable dans la galerie. Tant que le paiement n'est pas confirmé ou qu'il n'y a pas de crédit, le garder.
2. Si le déblocage échoue alors qu'un crédit existe : décider après lecture de `/api/oeuvres/[id]/debloquer` si un second essai peut débiter deux fois. S'il est idempotent, garder le dessin en attente ; sinon l'oublier. Écrire le choix dans le Retour dev.
3. Vérification échouée : un titre propre à ce cas, qui n'affirme ni l'ajout des crédits ni la perte du dessin. Le message de T-049 reste dessous.

## Critère de fin

- [ ] Compte à 0 crédit, dessin en attente, `/api/checkout/verify` en échec puis en succès (réponses simulées) : au rechargement, le dessin est débloqué et affiché. Rejoué pour une coupure réseau, 501, 502 et 402.
- [ ] Dans ces quatre cas, au premier chargement, ni « Tes crédits sont ajoutés » ni « Il manque le coloriage » ne s'affichent, y compris avec un crédit restant d'avant.
- [ ] Recharger /merci après une livraison réussie ne débite aucun second crédit.
- [ ] Parcours nominal inchangé : vérification réussie du premier coup → dessin affiché, un seul crédit débité.
- [ ] Typecheck, lint, tests et build passent.

## Hors périmètre

Les routes `/api/checkout*` et le webhook Stripe, les prix, les textes de Noël (T-050), les messages d'échec de génération (T-036).

## Prérequis

T-049 en production : partir de `main` après sa fusion, il modifie le même fichier. Aucun appel à Stripe réel : session et base jetables, réponses simulées.

## À consigner dans journal.md

Date de MEP, commit, comportement avant/après sur les quatre échecs.

Secrets : nommer les variables, jamais leurs valeurs.

## Retour dev

*(rempli par le dev)*

## Validation PM

*(rempli au passage en done/ ou au renvoi)*
