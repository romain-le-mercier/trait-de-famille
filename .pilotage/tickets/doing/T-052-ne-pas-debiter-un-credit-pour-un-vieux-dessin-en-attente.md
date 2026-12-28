# T-052 — Ne pas débiter un crédit pour un vieux dessin resté en attente

| | |
|---|---|
| Projet | trait-de-famille |
| Type | obligation (vente : crédit payé dépensé pour un dessin non voulu) |
| Chantier roadmap | Parcours d'achat |
| KPI visé | aucun crédit débité sur /merci pour un dessin mis en attente il y a plus de 3 jours |
| Créé le | 2026-12-28 |
| Estimation | 1 h |
| Niveau de revue | léger (fiabilité) |

## Pourquoi

Remonté par la revue de T-051 (Retour dev, « À qualifier par le PM »), relu dans le code par le chef le 28/12. Établi par lecture, pas observé chez un acheteur : fréquence inconnue.

`pendingUnlockId` (`src/lib/store.ts`) est gardé dans le navigateur sans date. Un visiteur choisit un dessin, abandonne le paiement ou voit sa vérification échouer, puis achète un pack des semaines plus tard depuis les tarifs, sans choisir de dessin. `/merci` débloque alors l'ancien dessin et débite un crédit. `/debloquer` l'annonce, mais comme un dessin qu'il viendrait de choisir. Choisir un autre dessin avant de payer remplace l'ancien : ce cas-là n'est pas touché.

T-051 garde le dessin en attente plus souvent, donc élargit le cas.

## Quoi

1. Dater la mise en attente. Au-delà de 3 jours, le dessin n'est plus en attente : ni promis sur `/debloquer`, ni débloqué sur `/merci`. Il reste dans « Mes coloriages ».
2. Un dessin déjà en attente sans date, au moment de la MEP, prend la date du premier chargement : un acheteur dont le paiement vient d'échouer ne doit pas perdre le sien.
3. Sur un 401 de la vérification, `/merci` donne un lien de connexion qui ramène sur la même adresse, `session_id` compris.

## Critère de fin

- [ ] Dessin en attente depuis 4 jours, achat d'un pack sans choisir de dessin (vérification simulée en succès) : solde = crédits du pack, aucun débit, `/debloquer` ne promet aucun dessin, le dessin est toujours dans « Mes coloriages ».
- [ ] Dessin en attente depuis 1 jour, même achat : dessin débloqué et affiché, un seul crédit débité.
- [ ] État enregistré avant le ticket (dessin en attente sans date) : la galerie est intacte et le dessin est livré au retour de paiement.
- [ ] Vérification en 401 : lien de connexion présent, et retour sur `/merci` avec le même `session_id` après connexion.
- [ ] Les quatre échecs de T-051 (coupure réseau, 501, 502, 402) puis rechargement : dessin toujours livré.
- [ ] Typecheck, lint, tests et build passent.

## Hors périmètre

Les routes `/api/checkout*` et le webhook Stripe, les prix, les textes de Noël (T-050), la durée de garde des dessins sur le serveur.

## Prérequis

T-051 en production : partir de `main` après sa fusion, il modifie les mêmes fichiers. Aucun appel à Stripe réel : session et base jetables, réponses simulées.

## À consigner dans journal.md

Date de MEP, commit, comportement avant/après à 1 jour et à 4 jours.

Secrets : nommer les variables, jamais leurs valeurs.

## Retour dev

*(rempli par le dev à la livraison)*

## Validation PM

*(rempli au passage en done/ ou au renvoi)*
