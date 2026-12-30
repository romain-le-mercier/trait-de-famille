# T-058 — Afficher enfin les trois polices du site

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **obligation (défaut d'affichage)** |
| Chantier roadmap | H1, qualité des pages |
| KPI visé | polices de la charte appliquées à l'écran : 0 → 3 |
| Créé le | 2026-12-30 par le chef d'orchestre |
| Estimation | < 1 jour |
| Niveau de revue | léger |

## Pourquoi

Relevé en ligne dans Chromium le 2026-12-30 sur l'accueil : Baloo 2, Nunito Sans et Caveat sont déclarées, aucune n'est chargée, et le `h1` comme le texte sortent dans la police système. Le visiteur précharge 138 Ko pour rien (mesure du dev de T-057) et ne voit pas l'identité voulue.

Cause : `globals.css` déclare `--font-sans: var(--font-nunito)…` sur `:root`, alors que `--font-nunito` n'existe que sur `<body>`. La variable est donc invalide.

**Décidé par le chef d'orchestre** : on corrige. Ce n'est pas un changement de charte, c'est la charte prévue dans le code qui n'a jamais été servie.

## Quoi

- Rendre les trois variables visibles de `:root` (par exemple les trois `.variable` sur `<html>`).
- Relire chaque gabarit : ces polices n'ont jamais été vues en vrai, un titre ou un bouton peut déborder. Corriger ce qui casse, rien de plus.
- Ne précharger que ce qui sert au premier écran.

## Critère de fin (vérifiable par le dev, seul)

- [ ] Dans Chromium, `h1` en Baloo 2, texte en Nunito Sans, écriture manuscrite en Caveat là où le code la prévoit ; polices à l'état `loaded`.
- [ ] Captures avant/après en 390 px et 1440 px : accueil, `/creer`, `/apercu`, `/debloquer`, une fiche ou galerie, une page légale. Aucun texte coupé, aucun défilement horizontal.
- [ ] CLS de l'accueil et de `/creer` inférieur ou égal à 0,1 sur mobile, avant et après notés.
- [ ] Un test échoue si les variables quittent l'élément qui les rend visibles de `:root`.

## Hors périmètre

Changer de police, de graisse ou de taille par goût ; les textes ; les polices des images générées.

## Prérequis

T-057 en production (polices dans le dépôt).

## À consigner dans journal.md

- Date et commit de MEP, polices relevées en ligne dans un navigateur (`~/data/polices-en-ligne.js` fait le relevé).
- CLS avant et après. L'allure change ce jour-là : utile pour lire les tests en cours.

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

