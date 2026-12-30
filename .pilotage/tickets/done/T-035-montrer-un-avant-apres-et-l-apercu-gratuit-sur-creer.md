# T-035 — Montrer un avant / après et l'aperçu gratuit sur /creer, au-dessus du dépôt de photo

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **pari** : si `/creer` montre un exemple photo → dessin et dit « aperçu gratuit, tu ne paies que si le dessin te plaît » avant le dépôt, la part des `creer-clique` suivis d'un `photo-deposee` passe de 6 / 17 (35 %, 28 j au 2026-12-09) à ≥ 50 % sur les 14 jours au 2026-12-23 (≥ 20 `creer-clique`, sinon non concluant) |
| Chantier roadmap | Vente de Noël (KPI nord réactivé le 30/11 : 10 achats au 15/12 ; Romain le 30/11 et le 05/12 : mettre en avant la génération) |
| KPI visé | Ventes Stripe (KPI nord) par l'entonnoir `creer-clique` → `photo-deposee` → `generation-reussie` → `paiement-reussi` |
| Créé le | 2026-12-09 par pm-lead |
| Estimation | < 1 jour |
| Niveau de revue | léger (une page, aucune route serveur, aucun chemin d'argent) |

## Pourquoi

Le site a enfin du monde : 1 243 visites sur 28 j au 2026-12-09, dont 873 depuis google.com, et 884 `coloriage-telecharge` (`umami-digest.js`, `conversions.js`). L'entonnoir payant se perd en deux marches : `encart-vu` → `creer-clique` (l'A/B T-031 s'en occupe), puis `creer-clique` 17 → `photo-deposee` 6 (28 j), 5 sur 17 depuis le 02/12 : **deux visiteurs sur trois qui cliquent « Créer » repartent sans déposer de photo**. Ils viennent surtout des fiches coloriage (encart, relance après téléchargement), pas de l'accueil : ils n'ont jamais vu ce que devient une photo.

Vérifié en ligne le 2026-12-09 (`curl` de `https://trait-de-famille.fr/creer`, contenu de `<main>`) : la page ne montre **aucune image** et **ne dit ni « gratuit » ni le prix**. Elle dit seulement « Ajoute ta photo », la ligne carte de Noël, la zone de dépôt et trois conseils. L'accueil, lui, montre trois paires avant / après (`public/exemples/*-photo.jpg` et `*-trait.jpg`) et « Aperçu gratuit avant de payer · Paiement sécurisé · Sans abonnement » : la preuve et la promesse existent, elles ne sont pas là où la décision se prend.

## Quoi

Sur `/creer` (`src/app/creer/UploadFlow.tsx` ou `page.tsx`), **au-dessus de la zone de dépôt, visible sans défiler à 390 px** :

- **une** paire avant / après prise dans `public/exemples/` (photo puis dessin au trait, petites, côte à côte ; `next/image` avec tailles adaptées, pas de 3840 px sur mobile) ; le choix de la paire est libre ;
- une ligne de réassurance reprise mot pour mot d'une promesse **déjà servie** par l'accueil (« Aperçu gratuit avant de payer », « tu ne paies que si le dessin te plaît »), sans nouveau prix en dur : s'il y a un prix, il vient de la même source que l'accueil (`src/lib/pricing`).

Ne pas promettre « sans compte » ni « sans inscription » sans avoir vérifié dans `src/app/api/generate/route.ts` et `src/lib/server/visiteur.ts` qu'un visiteur non connecté obtient bien un aperçu : si c'est vrai, la mention est permise ; sinon, ne rien dire.

## Critère de fin (vérifiable par le dev, seul)

- [x] En local, capture de `/creer` à 390 px et 1280 px : la paire avant / après et la ligne « aperçu gratuit » sont au-dessus de la zone de dépôt ; à 390 px, la zone de dépôt (ou son bouton) reste visible sans défiler **ou** le dev donne la hauteur en px où elle commence (avant / après). — Build de production local, Chromium headless. À 390×844, la zone de dépôt commence à 482 px (308 avant) et finit à 742 px : entière sans défiler. À 1280×800 : 509 → 769 px (288 → 548 avant). Captures : `.pilotage/preuves/T-035/{avant,apres}-{390,1280}.png`.
- [x] `document.documentElement.scrollWidth` = 390 à 390 px (pas de débordement horizontal). — 390 à 390 px ; aussi 320 à 320 px.
- [x] Les deux `<img>` ont un `alt` descriptif (repris de l'accueil) et un `sizes` qui ne demande pas plus de ~800 px de large à 390 px (relevé de l'URL `/_next/image` servie). — `alt` identiques à ceux de `marketing/Examples.tsx`. À 390 px et densité 3, les deux URL servies sont en `w=640` (`/_next/image?url=%2Fexemples%2Fjardin-chien-photo.jpg&w=640&q=75`, idem `-trait.jpg`) ; `w=256` à 1280 px.
- [ ] Après MEP : `curl -s https://trait-de-famille.fr/creer` contient le texte de réassurance et le nom de fichier de l'exemple (`grep -c`), le tout dans le HTML servi, pas seulement après hydratation. — **Reste ouvert jusqu'à la MEP.** En local, dans le HTML servi par `next start` (`curl`, sans JavaScript) : `grep -c` = 1 pour « L'aperçu est gratuit. Tu ne paies que si le dessin te plaît. » (l'apostrophe y est échappée : chercher « Tu ne paies que si le dessin te plaît »), 1 pour `jardin-chien-photo.jpg`.
- [x] Le paramètre `?v=` de l'A/B (T-031) survit toujours de `/creer` à `/apercu` (test existant vert ou contrôle à la main consigné). — Parcours réel dans Chromium (photo déposée, clic sur « Transformer ma photo ») : A-P, A-S, B-P, B-S arrivent toutes sur `/apercu?v=` avec la même cellule ; sans `v` ou avec une valeur inconnue, `/apercu` nu. Tests A/B existants verts.

## Hors périmètre

- L'encart « Créer » des fiches et son A/B (`OffreCreer.tsx`, T-031, jugé au 2027-01-04) : ne rien y toucher.
- La zone de dépôt, ses messages d'erreur, les conseils photo, le flux `/apercu` : inchangés.
- Le cadre de Noël (T-028, hors file cette saison) et tout texte « Noël » nouveau : la ligne carte de Noël existante suffit.
- Les fiches dinosaures (T-034) et les en-têtes HTTP (T-032).

## Prérequis

Aucun. **Échéances remplacées par le chef le 28/12** : le ticket n'a pas été pris avant Noël, le gel est passé, la MEP peut partir dès la validation. Le pari se juge sur les 28 jours qui suivent la MEP (≥ 50 %, avec au moins 20 `creer-clique`), le 2027-02-01. Toute date de décembre citée ailleurs dans ce ticket est caduque. Rien de « Noël » dans le texte ni l'image de l'exemple. Base relue du 30/11 au 27/12 : 40 `creer-clique`, 23 `photo-deposee`, dont 15 le même jour (11/12), presque toutes d'un seul compte ; sans ce jour, 8 dépôts.

## À consigner dans journal.md

- Date et commit de MEP, vérifiés à l'origine (le `grep` du critère 4).
- Baseline du pari relue le jour de la MEP par `node _pilotage/scripts/conversions.js` (chef) ou Umami : `creer-clique` et `photo-deposee` sur 14 j et 28 j.
- La paire d'exemple retenue, et si la mention « sans compte » a été posée ou non (avec la ligne de code qui le prouve).

---

## Règle de rédaction — secrets

On ne recopie jamais la valeur d'un secret en clair ; on nomme la variable. Voir `_pilotage/templates/ticket.md`.

---

## Retour dev

**État : fait** (2026-12-30), commits `f411cb1` et `da3c3d2`, un seul fichier de code : `src/app/creer/UploadFlow.tsx`. Pas en ligne : le critère 4 se rejoue après la MEP.

- **Posé** : la paire `jardin-chien` (photo, dessin) côte à côte, puis « L'aperçu est gratuit. Tu ne paies que si le dessin te plaît. », mot pour mot de `marketing/FinalCta.tsx`. Aucun prix ajouté, aucun texte de Noël ajouté.
- **L'exemple et la promesse disparaissent dès qu'une photo est déposée.** Sinon ils poussaient « Transformer ma photo » hors de l'écran à 390×844 : haut du bouton à 784 px avant le ticket, 958 px au premier jet, 776 px maintenant (`apres-390-photo.png`).
- **« Sans compte » : non posé.** Ce serait vrai pour l'aperçu (`src/app/api/generate/route.ts`, `identifier()` puis quota anonyme ; `src/lib/server/visiteur.ts`, propriétaire `anon:<jeton>`), mais l'achat demande un compte : à côté de « tu ne paies que si », la mention prêterait à confusion.
- **Contrôles** : build, eslint et tsc à 0 ; vitest 81 passés, 20 ignorés. CLS à 390 px : 0 avant et après ; à 1280 px : 0,0013 avant et après.
- **Limite** : sur un téléphone à écran court (320×640), la zone de dépôt commence à 459 px et finit à 719 : son bas demande de défiler.

Revue adversariale du 2026-12-30 (niveau léger, `reviewer-fiabilite`, 2 tours) : 3 défauts rapportés, 1 retenu et corrigé (bouton hors écran), 0 mineur noté, 2 remontés au PM, 0 réfuté. Second tour : aucun défaut.

**À régler par le PM avant de juger le pari (hors code) :**
1. **Le ratio peut mentir.** `photo-deposee` part à chaque fichier accepté et `conversions.js` additionne des occurrences : un visiteur qui change trois fois de photo compte trois dépôts pour un clic, et une arrivée directe sur `/creer` compte un dépôt sans clic. C'est le cas du 11/12 (15 dépôts, presque tous d'un compte). Compter plutôt les sessions ayant `creer-clique` puis `photo-deposee`, sans nos essais, et fixer la règle avant la MEP.
2. **Pas de mesure posée** : `_pilotage/tests-mesures.json` n'a pas de clé `trait-de-famille T-035` ; le 2027-02-01, le test sortira « à juger sans mesure ».
3. **Baseline à relire le jour de la MEP** (14 j et 28 j, demandée par « À consigner ») : non relevée ici, elle dépend de cette date. T-058 (polices), validé et pas encore en ligne au dernier relevé du journal, change l'allure de `/creer` au même moment : à dater pour lire le pari.

## Validation PM

**VALIDÉ** — Validé le 2026-12-30 par /valider (agent valideur). Le ticket reste en review/.

Critères rejoués (build de production de `ticket/T-035`, Chromium headless) :
- 1 atteint : à 390×844, zone de dépôt de 482 à 742 px, entière sans défiler ; à 1280×800, 509 → 769 px. Les valeurs « avant » (308 et 288 px) n'ont pas été remesurées.
- 2 atteint : `scrollWidth` 390 à 390 px, 320 à 320 px.
- 3 atteint : `alt` identiques à `marketing/Examples.tsx` ; `w=640` à 390 px densité 3, `w=256` à 1280 px.
- 4 NON VÉRIFIABLE : MEP non faite (0 occurrence en ligne, attendu) ; en local, `grep -c` = 1 pour la promesse et pour `jardin-chien-photo.jpg`. À rejouer en ligne après la MEP.
- 5 atteint : A-P, A-S, B-P, B-S conservées jusqu'à `/apercu?v=` ; sans `v` ou `v=zz`, `/apercu` nu. Vitest 81 passés, 20 ignorés ; build, tsc, eslint à 0.
- Périmètre respecté.

Réserves du valideur :
- **Points 1 et 2 « à régler par le PM » : déjà traités.** `_pilotage/tests.md` compte désormais par sessions (départ 7 / 35, soit 20 %, visé 35 % du 31/12 au 27/01), et `_pilotage/tests-mesures.json` a la clé `trait-de-famille T-035`. Le « ≥ 50 % » en tête du ticket est donc périmé. Je n'ai pas exécuté la commande de mesure.
- **Dates de la mesure** : la fenêtre commence le 31/12 en dur. Si la MEP glisse, il faut décaler `--depuis`.
- **Baseline à consigner** : `creer-clique` et `photo-deposee` sur 14 j et 28 j restent à relever le jour de la MEP.
- **T-058 (polices)** : `origin/main` porte le commit `280f073` « T-058 en prod », alors que le Retour dev et le journal de la branche le disent pas encore en ligne. Sa date de MEP compte pour lire le pari.
- **Merge** : la branche part de `5ecea32`, un commit derrière `origin/main`. La fusion simulée avec `git merge-tree` passe sans conflit.
