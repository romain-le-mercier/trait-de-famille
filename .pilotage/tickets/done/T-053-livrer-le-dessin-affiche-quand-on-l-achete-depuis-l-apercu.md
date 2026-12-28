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

- [x] 0 crédit, dessin affiché, clic, retour de paiement réussi : `/merci` livre ce dessin et débite 1 crédit, une seule fois. Rejouer aussi avant correction, pour prouver le défaut. — **Preuve** : rejoué, solde de départ 0, pack simulé de 3 crédits. Avant : « Tes crédits sont ajoutés », solde 3, dessin non livré, 0 appel de déblocage. Après : « C'est prêt ! », œuvre affichée débloquée en base, solde 2, 1 seul appel ; page rechargée : solde toujours 2.
- [x] Même parcours avec un autre dessin déjà en attente depuis 1 jour : c'est le dessin affiché qui est livré, l'ancien n'est ni débloqué ni débité. — **Preuve** : rejoué. Avant : l'ancien dessin est débloqué et débité (solde 2), l'affiché non livré. Après : l'affiché est livré, l'ancien ni débloqué ni débité (solde 2, 1 appel), date d'attente neuve (2 s au lieu de 86 414 s).
- [x] `/debloquer` annonce que le dessin est gardé. — **Preuve** : « Le dessin que tu viens de choisir est gardé » visible. Avant : absent quand rien n'attendait déjà.
- [x] Réglages modifiés sans nouveau dessin, ou génération en cours : le bouton est inactif. — **Preuve** : inactif pendant la première génération, après un changement de réglage et pendant la régénération ; actif dès que le dessin est à jour, ou repris de la galerie. Avant : cliquable dans tous les cas.
- [x] `?v=` présent dans l'adresse de `/debloquer` s'il l'était sur `/apercu`. — **Preuve** : `/apercu?v=B-S` mène à `/debloquer?v=B-S` ; sans `?v=`, `/debloquer` seul.
- [x] Inchangés : visiteur non connecté (« Se connecter »), acheteur avec crédits, achat d'un pack depuis les tarifs ou le menu du compte. — **Preuve** : mêmes résultats avant et après : non connecté → « Se connecter » vers `/connexion?next=/apercu?v=B-S` ; 2 crédits → livré, solde 1 ; pack depuis les tarifs et depuis le menu du compte → 3 crédits, 0 déblocage.
- [x] Types, lint, tests et build passent. — **Preuve** : `pnpm typecheck`, `pnpm lint`, `pnpm build` : code 0 ; `pnpm test` : 66/66 (8 fichiers, base de test comprise).

## Hors périmètre

- Prix, packs, textes de vente, création du paiement côté serveur.
- Deux onglets ouverts qui se réécrivent le dessin en attente (mineur, rare, noté au Retour dev de T-052).

## Prérequis

T-052 en production : la date de mise en attente vient de lui.

## À consigner dans `journal.md`

Date de MEP, commit, résultat des deux premiers critères avant et après.

Aucun secret dans le ticket, le journal ou les preuves : nommer la variable, jamais sa valeur.

## Retour dev

**Fait** (28/12/2026), non déployé. Commits 9c6de17 et dbe4991, un seul fichier de code : `src/app/apercu/PreviewFlow.tsx`.

- Le bouton à 0 crédit met le dessin affiché en attente (date neuve), puis mène à `/debloquer` avec `?v=`. Il suit la même règle d'activation que le bouton avec crédits.
- Ajout issu de la revue : un dessin déjà payé et réaffiché sur l'aperçu mène à son fichier (`/merci?id=…`) au lieu de `/debloquer`, et un autre dessin en attente garde sa place. Rejoué avant et après.
- Le défaut décrit dans le ticket est confirmé, rien ne s'y est révélé faux.

Conditions du rejeu : Chromium à 390 px, build de `main` et de la branche côte à côte, base Postgres jetable, vraie route de déblocage. Simulés : le moteur de dessin, la session de connexion, la création et la vérification du paiement (crédits du pack ajoutés en base par le banc). Non joués : Stripe réel, son webhook, la connexion Google réelle.

Revue adversariale du 2026-12-28 (niveau léger, fiabilité, deux tours, sans contre-expert) : 3 défauts rapportés, 1 retenu et corrigé, 1 mineur noté, 1 hérité remonté au PM, 0 réfuté. Second tour : clos, rien de neuf.

- Mineur : si le navigateur refuse de garder le dessin (stockage plein ou navigation privée), le bouton d'achat reste inactif sans explication. C'est voulu (rien ne pourrait être livré), mais un message manque.
- Mineur, vu au second tour : sur un dessin déjà payé, le bouton affiche encore « Débloquer en HD — prix » alors qu'il mène au fichier sans rien facturer. Texte de vente, hors périmètre.
- Hérité, à qualifier (lu dans le code, pas rejoué) : un ancien dessin gardé seulement dans le navigateur et déjà payé peut être débité une seconde fois si on reclique sur « Débloquer en HD » avec des crédits (`src/lib/artworks.ts`, `unlockArtwork` ne regarde pas s'il est déjà payé). Population sans doute très petite, non mesurée.

## Validation PM

Validé le 2026-12-28 par /valider : **VALIDÉ** (valideur, commit 26735ba). Reste en `review/`.

Critères rejoués (builds de `main` et de `ticket/T-053` côte à côte, Chromium 390 px, Postgres jetable, vraie route de déblocage ; session, moteur de dessin et paiement simulés, aucun appel à Stripe) :

- atteint : 0 crédit, paiement réussi. Avant : solde 3, 0 déblocage. Après : dessin affiché débloqué, solde 2, 1 appel, inchangé au rechargement.
- atteint : autre dessin en attente depuis 1 jour. Avant : l'ancien débloqué et débité. Après : seul l'affiché, solde 2, date d'attente neuve.
- atteint : `/debloquer` annonce que le dessin est gardé.
- atteint : bouton inactif pendant la génération, après un changement de réglage, pendant la régénération et « Générer une autre version ».
- atteint : `?v=` conservé jusqu'à `/merci` ; rien d'ajouté sans lui. Un premier passage a échoué dans le banc (page `/creer`, hors diff), réussi à la relance avec une attente.
- atteint : non connecté, acheteur avec crédits, pack depuis les tarifs et le menu du compte : identiques avant et après.
- atteint : `typecheck`, `lint`, `build` code 0 ; tests 66/66.
- ajout de la revue rejoué : dessin déjà payé à 0 crédit → `/merci?id=…` (avant : `/debloquer`), l'autre attente garde sa place.

Périmètre respecté.

Réserves du valideur :

- Si le navigateur refuse de garder le dessin, le bouton d'achat reste inactif sans explication, alors qu'avant il menait aux packs. C'est déclaré dans « Retour dev » (lu dans le code, pas rejoué).
- Sur un dessin déjà payé, le bouton affiche encore « Débloquer en HD — prix » (déclaré).
- Le second débit possible d'un ancien dessin local déjà payé reste à qualifier (hérité, non rejoué).
- Rien n'est déployé. Stripe réel, son webhook et la connexion Google réelle n'ont pas été joués.
- Deux conteneurs arrêtés, `t053-db` et `t053-ps`, traînent sur le poste. Je ne les ai pas créés et n'y ai pas touché.

Note du dev sur la dernière réserve : ces deux conteneurs (images MariaDB et PrestaShop, créés le 25/12) ne viennent pas de ce ticket ; laissés en place.
