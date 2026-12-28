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

- [x] Compte à 0 crédit, dessin en attente, `/api/checkout/verify` en échec puis en succès (réponses simulées) : au rechargement, le dessin est débloqué et affiché. Rejoué pour une coupure réseau, 501, 502 et 402. → **Preuve** : rejoué en navigateur pour les quatre échecs : 1er chargement, dessin gardé et solde 0 ; rechargé, dessin affiché, 3 crédits ajoutés et 1 débité (solde 2). Captures `.pilotage/preuves/T-051/merci-502-390.png` et `merci-502-puis-recharge-390.png`
- [x] Dans ces quatre cas, au premier chargement, ni « Tes crédits sont ajoutés » ni « Il manque le coloriage » ne s'affichent, y compris avec un crédit restant d'avant. → **Preuve** : aucune des deux phrases, à 0 crédit comme avec 1 crédit d'avant. Titre : « On n'a pas pu confirmer ton paiement »
- [x] Recharger /merci après une livraison réussie ne débite aucun second crédit. → **Preuve** : solde lu en base, inchangé (2) après rechargement, dans les quatre cas et en nominal
- [x] Parcours nominal inchangé : vérification réussie du premier coup → dessin affiché, un seul crédit débité. → **Preuve** : dessin affiché, solde 3 → 2, un seul appel de déblocage
- [x] Typecheck, lint, tests et build passent. → **Preuve** : typecheck, lint et build OK ; 60 tests passés, dont les 6 d'intégration habituellement ignorés, joués sur base jetable

## Hors périmètre

Les routes `/api/checkout*` et le webhook Stripe, les prix, les textes de Noël (T-050), les messages d'échec de génération (T-036).

## Prérequis

T-049 en production : partir de `main` après sa fusion, il modifie le même fichier. Aucun appel à Stripe réel : session et base jetables, réponses simulées.

## À consigner dans journal.md

Date de MEP, commit, comportement avant/après sur les quatre échecs.

Secrets : nommer les variables, jamais leurs valeurs.

## Retour dev

**Fait** (2026-12-28), non déployé. Rejoué dans un navigateur à 390 px : build local, vraies routes, base Postgres et session jetables. Seule la vérification du paiement était simulée, aucun appel à Stripe.

**Avant / après, au retour de paiement avec un dessin en attente et 0 crédit**

| Vérification | Avant (lu dans le code) | Après (rejoué) |
|---|---|---|
| coupure réseau, 501, 502, 402 | « Il manque le coloriage » ; dessin oublié, non livré au rechargement | « On n'a pas pu confirmer ton paiement », dessin gardé ; livré au rechargement |

**Choix du point 2 (second débit)**
- Dessins gardés sur le serveur (`/api/oeuvres/[id]/debloquer`) : la route est idempotente, elle ressert un dessin déjà payé sans débiter. Le dessin reste donc en attente si le déblocage échoue.
- Anciens dessins, gardés dans le navigateur (`/api/credits/consume`) : chaque appel débite. Si la réponse se perd, un second essai pourrait débiter deux fois. Le dessin est donc oublié avant l'appel, et remis en attente seulement sur un 401 ou un 402, qui ne débitent rien.

**À savoir**
- Le déblocage serveur est maintenant tenté même si le solde affiché est à 0. La route refuse sans débiter s'il n'y a pas de crédit. Cela couvre deux cas : un dessin déjà payé dont la réponse s'est perdue, et un crédit arrivé par le webhook.
- Vérification échouée mais crédit restant d'avant : le dessin est livré tout de suite avec ce crédit, comme sur `main`.
- Dessin en attente introuvable sur le serveur (expiré après 30 jours) : la page le dit et l'oublie. Le ticket ne parlait que de la galerie ; sans cela, `/debloquer` l'aurait promis à chaque achat.
- Sur 400, 401, 403 et 422, recharger ne suffit pas : la page ne le conseille plus.
- `src/lib/store.ts` est touché : un dessin débloqué depuis la galerie n'est plus en attente.

Revue adversariale du 2026-12-28 (niveau léger, fiabilité seule, sans contre-expert, deux tours) : 6 défauts rapportés, 5 corrigés, 1 remonté au PM. La correction du second tour a été rejouée en navigateur, mais pas relue par le reviewer.

**À qualifier par le PM**
1. Un dessin en attente n'a pas de date. Un acheteur qui ne recharge pas après un échec, puis achète un pack des semaines plus tard pour une autre photo, verra l'ancien dessin débloqué et un crédit débité. `/debloquer` annonce ce dessin avant le paiement, mais comme « celui que tu viens de choisir ». Le cas existait après un abandon de Stripe ; garder le dessin l'élargit. Piste : le faire expirer après quelques jours.
2. Sur un 401, `/merci` demande de se connecter sans donner de lien.

**Attend après la MEP** : vérifier en ligne, puis la seconde ligne au journal.

## Validation PM

Validé le 2026-12-28 par /valider — **VALIDÉ** (reste en review/, non déployé).

Critères rejoués sur une copie de la branche (build de production, vraies routes, Postgres et session jetables, Chromium 390 px, vérification simulée, aucun appel Stripe) :
- [atteint] 0 crédit, échec puis succès (coupure réseau, 501, 502, 402) : dessin gardé au 1er chargement, débloqué et affiché au rechargement, solde 2.
- [atteint] Ni « Tes crédits sont ajoutés » ni « Il manque le coloriage » au 1er chargement, dans les quatre cas. Avec 1 crédit d'avant et un dessin en attente, le titre est « C'est prêt ! ».
- [atteint] Recharger après livraison : aucun second débit, aucun nouvel appel de déblocage.
- [atteint] Nominal : dessin affiché, un seul crédit débité, un seul appel de déblocage.
- [atteint] Typecheck, lint, build OK ; 60 tests sur 60, intégration comprise.

Périmètre : respecté.

Réserves du valideur :
- La preuve du 2e critère est mal formulée. Elle annonce le titre « On n'a pas pu confirmer ton paiement » aussi avec 1 crédit d'avant. Ce n'est vrai que sans dessin en attente ; avec un dessin, on voit « C'est prêt ! ». Le critère reste atteint, et « Retour dev » décrit le bon comportement.
- La correction du second tour de revue n'a pas été relue par un reviewer, ce que le ticket déclare.
- Le risque signalé par le dev reste à qualifier : un dessin en attente sans date peut être débité lors d'un achat bien plus tardif.
- Le prérequis « T-049 en production » n'a pas été vérifié en ligne. Seule sa présence dans `main` l'a été.
- Rien n'est déployé. La vérification en ligne et la seconde ligne au journal restent à faire après la MEP.
