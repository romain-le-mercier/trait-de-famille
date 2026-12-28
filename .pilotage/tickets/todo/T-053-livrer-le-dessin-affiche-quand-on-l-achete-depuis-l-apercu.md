# T-053 — Livrer le dessin affiché quand on l'achète depuis l'aperçu

| | |
|---|---|
| Projet | trait-de-famille |
| Type | obligation (vente : le dessin acheté n'est pas livré après le paiement) |
| Chantier roadmap | Parcours d'achat |
| KPI visé | un achat commencé sur /apercu à 0 crédit livre sur /merci le dessin affiché : 0 (lu dans le code) → tous |
| Créé le | 2026-12-28 |
| Estimation | 1 h |
| Niveau de revue | léger (fiabilité) |

## Pourquoi

Remonté par la revue de T-052 (Retour dev, « À qualifier par le PM », point 1), relu dans le code par le chef le 28/12. Établi par lecture, pas rejoué.

`src/app/apercu/PreviewFlow.tsx`, carte d'achat : à 0 crédit, le bouton « Débloquer en HD — prix » est un simple lien vers `/debloquer`. Il ne met pas le dessin affiché en attente ; seule la fonction `unlock` le fait, et elle n'est appelée que s'il reste des crédits à l'écran. C'est donc le chemin normal d'un premier achat.

L'acheteur paie, puis `/merci` dit « Tes crédits sont ajoutés » sans livrer son dessin. Il doit le retrouver et le débloquer lui-même dans « Mes coloriages ». S'il avait un autre dessin en attente depuis moins de 3 jours, c'est celui-là qui est débloqué et débité.

Mesuré sur 28 jours au 28/12 (Umami) : 24 `apercu-vu`, 22 `generation-reussie`. Peu de monde, mais c'est l'étape où ils paient.

## Quoi

1. Au clic sur ce bouton, le dessin affiché devient le dessin en attente (il remplace un éventuel ancien, avec une date neuve), puis on va sur `/debloquer`, variante d'A/B test (`?v=`) conservée.
2. Le bouton suit la même règle que « Débloquer en HD » avec crédits : inactif tant qu'aucun dessin à jour n'est affiché (génération en cours, réglages modifiés depuis le dernier dessin). On ne vend jamais un dessin qui n'est pas celui à l'écran.

## Critère de fin

Rejoué dans un navigateur, à 390 px, en local, réponses du paiement simulées (aucun appel à Stripe réel) :

- [ ] 0 crédit, dessin affiché, clic, retour de paiement réussi : `/merci` livre ce dessin et débite 1 crédit, une seule fois. Rejouer aussi avant correction, pour prouver le défaut.
- [ ] Même parcours avec un autre dessin déjà en attente depuis 1 jour : c'est le dessin affiché qui est livré, l'ancien n'est ni débloqué ni débité.
- [ ] `/debloquer` annonce que le dessin est gardé.
- [ ] Réglages modifiés sans nouveau dessin, ou génération en cours : le bouton est inactif.
- [ ] `?v=` présent dans l'adresse de `/debloquer` s'il l'était sur `/apercu`.
- [ ] Inchangés : visiteur non connecté (« Se connecter »), acheteur avec crédits, achat d'un pack depuis les tarifs ou le menu du compte.
- [ ] Types, lint, tests et build passent.

## Hors périmètre

- Prix, packs, textes de vente, création du paiement côté serveur.
- Deux onglets ouverts qui se réécrivent le dessin en attente (mineur, rare, noté au Retour dev de T-052).

## Prérequis

T-052 en production : la date de mise en attente vient de lui.

## À consigner dans `journal.md`

Date de MEP, commit, résultat des deux premiers critères avant et après.

Aucun secret dans le ticket, le journal ou les preuves : nommer la variable, jamais sa valeur.

## Retour dev

## Validation PM
