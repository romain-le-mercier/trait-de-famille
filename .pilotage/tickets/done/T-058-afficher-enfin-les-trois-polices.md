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

- [x] Dans Chromium, `h1` en Baloo 2, texte en Nunito Sans, écriture manuscrite en Caveat là où le code la prévoit ; polices à l'état `loaded`.
  → Build de production local, Chromium (Playwright) : `h1` en baloo, texte en nunito, manuscrit en caveat sur `/` et `/merci` ; les trois à l'état `loaded`. Avant : police système partout, aucune chargée.
- [x] Captures avant/après en 390 px et 1440 px : accueil, `/creer`, `/apercu`, `/debloquer`, une fiche ou galerie, une page légale. Aucun texte coupé, aucun défilement horizontal.
  → 18 pages et 4 états du parcours (photo choisie, aperçu dessiné, galerie pleine, merci), avant et après, 390 et 1440 px : débord 0, aucun texte coupé nouveau. Captures : `/home/romain/.cache/claude-tmp/claude-1000/s/760370618968/scratchpad/capfin/{avant,apres}/` (dossier temporaire ; `/apercu` sans dessin dans `/home/romain/.cache/claude-tmp/claude-1000/s/760370618968/scratchpad/cap/`).
- [x] CLS de l'accueil et de `/creer` inférieur ou égal à 0,1 sur mobile, avant et après notés.
  → 390 px, 4G lente, pire de 3 essais : `/` 0,0020 → 0,0023 ; `/creer` 0,0035 → 0,0032.
- [x] Un test échoue si les variables quittent l'élément qui les rend visibles de `:root`.
  → `tests/polices.test.ts` : passe sur la branche, échoue avec le `layout.tsx` de main (`expected [] to include 'pose--font-baloo'`).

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

**Fait** (2026-12-30, commit `281bc08`), pas encore en ligne.

- **Correction** : les trois variables passent de `<body>` à `<html>` (`layout.tsx`).
- **Préchargement** : Caveat ne sert que sur `/` et `/merci`, elle n'est plus préchargée. Polices téléchargées : 135 → 63 Ko sur les autres pages ; l'accueil reste à 135 Ko, il l'utilise.
- **Ce qui cassait, corrigé dans `Hero.tsx`** : le trait orange sous « coloriages » se décollait du mot ; à 1440 px le titre passait de 2 à 3 lignes au chargement de Baloo (CLS 0,093 en 4G lente), la coupe est maintenant fixée sur grand écran : 0,0016.
- Vérifications : vitest 81 passés, 20 ignorés (ils demandent `TEST_DATABASE_URL`, sans rapport avec les polices) ; tsc, eslint et build à 0.

Revue adversariale du 2026-12-30 (niveau léger, reviewer-fiabilite seul) : 0 défaut rapporté, 0 retenu.

**Reste connu, non corrigé**
- Accueil à 1024 px en 4G lente : CLS 0,126 dans 2 essais sur 3 (0,0012 avant ; 0,0011 en connexion rapide). La liste des liens de Noël prend deux lignes de plus au chargement de la police et décale la carte. Hors critère (mobile).

**Antérieur, pour le PM**
- À 320 px de large, un défilement horizontal existe déjà : 55 px avant, 48 après.
- `/guides` n'a pas de `h1` : son titre est un `h2`.

**Après la MEP** : relever les polices en ligne avec `~/data/polices-en-ligne.js` et l'écrire au journal. L'allure de tout le site change ce jour-là : à garder en tête pour lire les tests en cours.

## Validation PM

Validé le 2026-12-30 par /valider : **VALIDÉ**. Le ticket reste en `review/`.

Critères rejoués (builds de production de `main` et de la branche, Chromium, base Postgres jetable) :

- **Polices** : atteint. `h1` en Baloo 2, texte en Nunito Sans, manuscrit en Caveat sur l'accueil, les trois `loaded` sur `/` (avant : aucune). Les autres pages chargent Baloo et Nunito. Caveat sur `/merci` n'est pas confirmé : la visite sans identifiant de coloriage n'affichait aucun élément manuscrit.
- **Captures 390 et 1440 px** : atteint. Défilement horizontal 0 partout, aucun texte coupé détecté ; six pages regardées à l'œil à chaque largeur.
- **CLS mobile ≤ 0,1** (390 px, 4G lente, 3 essais) : atteint. `/` 0,0020 → 0,0033 (le dev annonçait 0,0023) ; `/creer` 0,0035 → 0,0032.
- **Test de garde** : atteint. Passe sur la branche, échoue sur `main` (`expected [] to include 'pose--font-baloo'`).

Aussi retrouvés : vitest 81 passés et 20 ignorés ; `tsc`, `eslint`, build à 0 ; polices sur `/creer` 135 → 63 Ko ; débord à 320 px 55 → 48 px. Périmètre respecté.

Réserves du valideur :

- **CLS à 1024 px en 4G lente sur `/`** : je mesure 0,0012 avant et 0,094 après, sur 3 essais identiques. Le dev annonce 0,126 ; la liste de Noël venant de la base, la valeur dépend des données. En production elle peut dépasser 0,1, à remesurer après la MEP.
- **Pas en ligne** : sur `https://trait-de-famille.fr/`, les variables de police sont encore sur `<body>`. Le relevé des polices en ligne et la date de MEP restent à consigner au journal.

