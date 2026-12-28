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

- [ ] En local, capture de `/creer` à 390 px et 1280 px : la paire avant / après et la ligne « aperçu gratuit » sont au-dessus de la zone de dépôt ; à 390 px, la zone de dépôt (ou son bouton) reste visible sans défiler **ou** le dev donne la hauteur en px où elle commence (avant / après).
- [ ] `document.documentElement.scrollWidth` = 390 à 390 px (pas de débordement horizontal).
- [ ] Les deux `<img>` ont un `alt` descriptif (repris de l'accueil) et un `sizes` qui ne demande pas plus de ~800 px de large à 390 px (relevé de l'URL `/_next/image` servie).
- [ ] Après MEP : `curl -s https://trait-de-famille.fr/creer` contient le texte de réassurance et le nom de fichier de l'exemple (`grep -c`), le tout dans le HTML servi, pas seulement après hydratation.
- [ ] Le paramètre `?v=` de l'A/B (T-031) survit toujours de `/creer` à `/apercu` (test existant vert ou contrôle à la main consigné).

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

*(rempli par le dev, en doing/ ou review/ — fait, partiellement fait, bloqué, abandonné ; ce qui s'est révélé faux dans le ticket ; ce que le PM ne peut pas voir)*

## Validation PM

*(rempli par pm-lead au passage en done/ ou au renvoi en todo/)*
