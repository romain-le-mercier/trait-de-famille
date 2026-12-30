# T-059 — Donner un titre principal à /guides et supprimer le débordement à 320 px

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **obligation (défaut d'affichage)** |
| Chantier roadmap | qualité des pages |
| KPI visé | `h1` de `/guides` : 0 → 1 ; débordement horizontal à 320 px : 48 px → 0 ; décalage (CLS) de `/` à 1024 px en 4G lente : 0,07-0,10 → < 0,05 |
| Créé le | 2026-12-30 par le chef d'orchestre |
| Estimation | < 1 jour |
| Niveau de revue | léger |

## Pourquoi

Relevés par le dev de T-058 le 2026-12-30 : à 320 px de large, la page défile sur le côté (55 px avant T-058, 48 après). `/guides` n'a pas de `h1`, son titre est un `h2`.

Mesuré en ligne après la MEP de T-058 (chef, 2026-12-30, 1024 × 768, 150 ms, 200 Ko/s, trois mesures) : à l'arrivée des polices, le visuel de l'accueil (`Hero.tsx`) descend de 24 px, CLS de 0,07 à 0,10. Rien de tel à 390 et 1440 px.

## Quoi

- Passer le titre de `/guides` en `h1`, sans changer son allure.
- Trouver l'élément qui déborde à 320 px et le corriger.
- Supprimer le saut du visuel de l'accueil à 1024 px quand les polices arrivent.
- Vérifier les autres gabarits publics sur ces deux points ; corriger s'ils ont le même défaut.

## Critère de fin (vérifiable par le dev, seul)

- [ ] Un seul `h1` sur chaque gabarit public (liste des adresses dans le Retour dev).
- [ ] À 320 px, `scrollWidth` = largeur de l'écran sur `/`, `/creer`, `/guides`, un guide et un coloriage, polices chargées.
- [ ] CLS de `/` à 1024 × 768 en 4G lente (150 ms, 200 Ko/s) < 0,05 sur trois mesures, et pas plus haut qu'avant à 390 et 1440 px.
- [ ] À 390 et 1440 px, captures avant et après sans autre changement.

## Hors périmètre

Les textes, les polices, le parcours d'achat.

## Prérequis

T-058 en production.

## À consigner dans journal.md

- Débordement avant et après à 320 px.
- Date et commit de la MEP.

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

