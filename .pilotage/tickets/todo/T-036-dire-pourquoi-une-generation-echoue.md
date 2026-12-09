# T-036 — Dire pourquoi une génération échoue : la raison portée par `generation-echouee`

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **mesure** : rend lisible la marche `photo-deposee` → `generation-reussie` du KPI nord. **Décision qu'elle débloque** : au premier échec raisonné (ou au 2026-12-23), choisir entre relever le plafond (`quota`), traiter le délai (`delai` : 504 / 524 Cloudflare), une carte 🔑 LiteLLM (`moteur` : 502 ou 403 de la passerelle), ou rien (`navigateur`, `photo`) |
| Chantier roadmap | Vente de Noël (KPI nord : 10 achats au 15/12) ; génération de dessin |
| KPI visé | Ventes Stripe (KPI nord), marche `generation-reussie / (generation-reussie + generation-echouee)` |
| Créé le | 2026-12-09 par pm-lead |
| Estimation | < 1 jour |
| Niveau de revue | léger (aucune donnée personnelle ajoutée, aucun chemin d'argent modifié) |

## Pourquoi

Du 02/12 au 09/12 (`umami-digest.js --evenements --depuis`), **4 visiteurs ont lancé une génération : 1 a réussi, 3 ont échoué** (`generation-echouee` 1 le 04/12, 2 le 05/12 ; une réussite le 08/12). Sur la marche la plus chère du site, celle qui précède le paiement, **trois tentatives sur quatre ont raté pendant la vente de Noël, et personne ne sait pourquoi** :

- l'événement `generation-echouee` part **sans aucune donnée** (`src/app/apercu/PreviewFlow.tsx`, `suivre("generation-echouee")`) ;
- GlitchTip est **muet** : le conteneur en ligne imprime `[observability] GlitchTip inactif : NEXT_PUBLIC_GLITCHTIP_DSN absent` (logs lus par `coolify.js logs` le 09/12 ; la variable est un geste de Romain en attente depuis le 02/12) ;
- les logs du conteneur ne remontent que le démarrage (11 lignes le 09/12, aucune ligne `[generate]` alors qu'Umami compte une réussite le 08/12) : ils ne sont pas une source exploitable d'ici.

Or le client sait déjà distinguer les cas (`src/lib/lineart/render.ts`) : réponse JSON de l'app avec `message`, 429 du plafond (`quota: true`), 504 / 524 du délai devant l'app, 502 du moteur, absence de `X-Oeuvre`, exception réseau ou de décodage dans le navigateur. Il suffit de le dire à Umami.

## Quoi

- `generation-echouee` porte une propriété **`raison`** à valeurs fermées, par exemple : `quota` (429), `delai` (504, 524), `moteur` (502 de l'app), `passerelle` (autre statut HTTP sans JSON de l'app), `enregistrement` (pas de `X-Oeuvre`), `reseau` (`fetch` rejeté), `navigateur` (décodage, canvas, stockage local), `autre`. Et **`statut`** (code HTTP numérique, 0 si aucun).
- Le dev choisit la mise en œuvre (erreur typée renvoyée par `renderLineArt`, ou champ sur l'erreur), sans changer **les messages montrés au visiteur**.
- Aucune donnée personnelle, aucun texte libre d'erreur, aucun identifiant d'œuvre dans l'événement : seulement les deux propriétés fermées (et `variante`, déjà ajoutée par `suivre` si l'A/B la demande).
- Côté serveur, la ligne `[generate] échec après Xs` existante reste ; si elle ne dit pas déjà le statut renvoyé, l'y ajouter (une ligne, pas de refonte).

## Critère de fin (vérifiable par le dev, seul)

- [ ] Test unitaire (ou de composant) qui fait passer `renderLineArt` / le classement d'erreur par au moins 429, 502 avec JSON, 524 sans JSON, `fetch` rejeté, réponse 200 sans `X-Oeuvre` : chaque cas donne la `raison` et le `statut` attendus. Sortie du test collée au Retour dev.
- [ ] En local, `window.umami.track` espionné : une génération forcée en échec (par exemple quota abaissé, ou `/api/generate` coupé) envoie `generation-echouee` avec `{ raison, statut }` et rien d'autre (sauf `variante`). Capture de l'appel jointe.
- [ ] Le message affiché au visiteur pour chacun de ces cas est **identique** à celui de `main` (comparaison listée au Retour dev).
- [ ] `grep -rn "generation-echouee" src` : un seul endroit émet l'événement.

## Hors périmètre

- Corriger la cause : c'est le ticket suivant, choisi sur la `raison` (voir l'en-tête). Ne pas relever le plafond, ne pas toucher aux délais, ni à `src/lib/server/litellm.ts`.
- Le DSN GlitchTip et toute variable Coolify : geste de Romain (`a-faire-romain.md`, 02/12).
- Les messages d'erreur visibles, la relance automatique, le bouton « Réessayer ».
- `conversions:` de `sites.yml` : le chef y ajoute `generation-echouee` s'il le juge utile, pas le dev.

## Prérequis

Aucun. MEP avant le gel du 12/12 de préférence : chaque échec non raisonné d'ici Noël est une vente perdue sans leçon.

## À consigner dans journal.md

- Date et commit de MEP, vérifiés à l'origine (bundle servi de `/apercu` contenant les valeurs de `raison`).
- Baseline : `generation-reussie` 1, `generation-echouee` 3 du 02/12 au 09/12 (Umami, sans raison).
- La liste exacte des valeurs de `raison` retenues, pour que le PM la relise dans Umami.

---

## Règle de rédaction — secrets

On ne recopie jamais la valeur d'un secret en clair ; on nomme la variable. Voir `_pilotage/templates/ticket.md`.

---

## Retour dev

*(rempli par le dev, en doing/ ou review/ — fait, partiellement fait, bloqué, abandonné ; ce qui s'est révélé faux dans le ticket ; ce que le PM ne peut pas voir)*

## Validation PM

*(rempli par pm-lead au passage en done/ ou au renvoi en todo/)*
