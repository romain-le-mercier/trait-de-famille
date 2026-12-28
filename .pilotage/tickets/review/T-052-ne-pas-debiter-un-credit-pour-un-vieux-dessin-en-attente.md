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

- [x] Dessin en attente depuis 4 jours, achat d'un pack sans choisir de dessin (vérification simulée en succès) : solde = crédits du pack, aucun débit, `/debloquer` ne promet aucun dessin, le dessin est toujours dans « Mes coloriages ».
  → solde 3 pour un pack simulé de 3, 0 appel de déblocage, aucune promesse sur `/debloquer`, titre « Tes crédits sont ajoutés », les 2 essais toujours dans « Mes coloriages » avec leur bouton « Débloquer ».
- [x] Dessin en attente depuis 1 jour, même achat : dessin débloqué et affiché, un seul crédit débité.
  → promis sur `/debloquer`, « C'est prêt ! », dessin affiché, 1 appel, solde 2 sur 3.
- [x] État enregistré avant le ticket (dessin en attente sans date) : la galerie est intacte et le dessin est livré au retour de paiement.
  → état v3 sans date chargé directement sur `/merci` : 2 dessins sur 2 en galerie, dessin livré, solde 2. Test unitaire : la date posée au premier chargement ne bouge plus ensuite.
- [x] Vérification en 401 : lien de connexion présent, et retour sur `/merci` avec le même `session_id` après connexion.
  → 401 rendu par la vraie route ; bouton « Se connecter » vers `/connexion?next=/merci?session_id=…` (encodé) ; Auth.js retient cette adresse exacte comme retour. Google n'est pas joué : session posée à la main, puis retour sur cette adresse : dessin livré, solde 2.
- [x] Les quatre échecs de T-051 (coupure réseau, 501, 502, 402) puis rechargement : dessin toujours livré.
  → 4 sur 4 : « On n'a pas pu confirmer ton paiement », puis « C'est prêt ! », solde 2.
- [x] Typecheck, lint, tests et build passent.
  → typecheck, lint et build OK ; 66 tests sur 66, intégration Postgres comprise.

## Hors périmètre

Les routes `/api/checkout*` et le webhook Stripe, les prix, les textes de Noël (T-050), la durée de garde des dessins sur le serveur.

## Prérequis

T-051 en production : partir de `main` après sa fusion, il modifie les mêmes fichiers. Aucun appel à Stripe réel : session et base jetables, réponses simulées.

## À consigner dans journal.md

Date de MEP, commit, comportement avant/après à 1 jour et à 4 jours.

Secrets : nommer les variables, jamais leurs valeurs.

## Retour dev

**Fait** (2026-12-28), non déployé. Rejoué dans Chromium à 390 px : build local, vraies routes, Postgres et session jetables. Les réponses du paiement étaient simulées, sauf le 401 ; aucun appel à Stripe.

**Avant / après, achat d'un pack sans choisir de dessin**

| Dessin en attente depuis | Avant (lu dans le code) | Après (rejoué) |
|---|---|---|
| 1 jour | débloqué, 1 crédit débité | inchangé |
| 4 jours | débloqué, 1 crédit débité | aucun débit, rien de promis, dessin gardé en galerie |

**À savoir**
- L'état du navigateur passe en version 4 (`src/lib/store.ts`), avec la date de mise en attente.
- Un échec de vérification ou de déblocage ne rajeunit pas l'attente : les 3 jours courent depuis le choix du dessin.
- Attente qui expire entre `/debloquer` et `/merci` (paiement à la limite des 3 jours, ou onglet `/debloquer` laissé ouvert au-delà) : les crédits arrivent, le dessin promis n'est pas livré seul. Il se débloque depuis « Mes coloriages ». Redater au clic « Payer » l'évitait, mais permettait un débit au-delà de 3 jours : retiré.
- Même effet si l'acheteur recharge `/merci` plus de 3 jours après un échec, alors que la page disait « Ton dessin est gardé ». Aucun débit.

Revue adversariale du 2026-12-28 (niveau léger, fiabilité seule, sans contre-expert, deux tours) : 4 défauts rapportés, 1 corrigé, 1 mineur noté, 2 hérités remontés au PM. Second tour : correction confirmée ; 1 précision mineure, notée.

**À qualifier par le PM**
1. **Prioritaire. Le bouton d'achat de `/apercu` ne met pas le dessin affiché en attente** (`src/app/apercu/PreviewFlow.tsx`, « Débloquer en HD — prix », affiché à 0 crédit : simple lien vers `/debloquer`). Hérité, établi par lecture, pas rejoué. L'acheteur paie, puis `/merci` dit « Tes crédits sont ajoutés » sans livrer son dessin. S'il a un autre dessin en attente depuis moins de 3 jours, c'est celui-là qui est débloqué et débité. La phrase du ticket « choisir un autre dessin avant de payer remplace l'ancien » est donc fausse sur ce chemin. Piste : appeler `setPendingUnlock(activeId)` au clic.
2. Deux onglets ouverts : le plus ancien peut réécrire le dessin en attente choisi dans l'autre. Hérité, mineur, rare.

**Attend après la MEP** : vérifier en ligne, puis la seconde ligne au journal.

## Validation PM

*(rempli au passage en done/ ou au renvoi)*
