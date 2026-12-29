# T-037 — Remplir les pages légales (éditeur, contact, hébergeur, prestataires) sur le modèle des autres sites

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **obligation** (légal) : un site qui vend (Stripe live depuis le 30/11) doit nommer son vendeur, son éditeur, son hébergeur et une adresse de contact (LCEN art. 6, Code de la consommation) ; aujourd'hui personne ne peut joindre le vendeur ni demander l'effacement de ses données |
| Chantier roadmap | H0 — textes légaux (basse priorité levée : le site vend) ; KPI nord (10 achats au 15/12) |
| KPI visé | Nombre de `[à compléter]` servis sur les 4 pages légales : 32 → 0 |
| Créé le | 2026-12-09 par pm-lead |
| Estimation | < 1 jour |
| Niveau de revue | léger (texte seul) |

## Pourquoi

Relevé en ligne le 2026-12-09 (`curl -s https://trait-de-famille.fr/<page> | grep -o "à compléter" | wc -l`) : **`/mentions-legales` 16, `/cgv` 4, `/confidentialite` 10, `/contact` 2**, soit 32 trous, alors que le site encaisse. Signalé à Romain le 07/12 (`a-faire-romain.md`, ⚖️). **Sa réponse, le 08/12 : « reprend ce qu'on a pu mettre sur les autres site. »** C'est le feu vert : l'éditeur est le même que sur les autres sites du portefeuille, déjà publié et validé par lui.

## Quoi

Remplacer chaque `[à compléter]` de `src/app/(legal)/{mentions-legales,cgv,confidentialite,contact}/page.tsx` par une valeur **reprise des sites déjà en ligne**, sans rien inventer :

- **Éditeur, forme, capital, SIREN, siège, directeur de la publication, hébergeur, Cloudflare** : recopier depuis `mission-temoin` (`git -C ../mission-temoin show origin/main:src/app/mentions-legales/page.tsx`, validé par Romain le 25/11, commits `a13e3af`, `e39c32f`), en lecture seule. Si un champ du gabarit tdf n'a pas d'équivalent là-bas (n° de TVA intracommunautaire, RCS), le chercher dans `../plan2table/src/app/(marketing)/mentions-legales/page.tsx` ; absent des deux, **retirer la ligne** plutôt que la laisser vide ou l'inventer, et le dire au Retour dev.
- **Vendeur (CGV)** : la même société que l'éditeur.
- **Adresse de contact** : `contact@trait-de-famille.fr`, sur le modèle de `contact@missiontemoin.fr`. Le domaine a des MX OVH (`mx1/mx2/mx3.mail.ovh.net`, relevé DNS du 09/12, mêmes que missiontemoin.fr). **L'existence de la boîte ou de la redirection n'est pas vérifiable d'ici** : le dev l'écrit dans une seule constante, et le signale au Retour dev pour que le chef vérifie (envoi d'essai) à la MEP.
- **Confidentialité** : prestataire de génération = Google Gemini, appelé par la passerelle LiteLLM (`src/lib/server/litellm.ts`, modèle `LITELLM_MODEL`) ; formulation sur le modèle de la confidentialité de `mission-temoin` (même fournisseur). Mesure d'audience = Umami auto-hébergé, sans cookie (lire le script réellement chargé dans `src/app/layout.tsx` pour le confirmer). Paiement = Stripe. Responsable de traitement = l'éditeur. Date de dernière mise à jour = date de la MEP. **Ne pas réécrire** les sections exactes posées par T-024 (journal des erreurs) et T-030 (stockage) : seulement les trous.
- **Contact** : l'adresse ci-dessus, en lien `mailto:`.

## Critère de fin (vérifiable par le dev, seul)

- [x] `grep -rn "à compléter" src/app/\(legal\)` : 0 résultat. → 0 le 29/12 ; HTML du build : 0 / 0 / 0 / 0 (en ligne le même jour, avant MEP : 16 / 4 / 10 / 2).
- [x] Chaque valeur reprise cite sa source au Retour dev (fichier:ligne du site d'origine), une ligne par champ. → tableau du Retour dev.
- [x] `grep -rn "contact@" src` : une seule définition de l'adresse, utilisée par `/contact`, `/cgv`, `/confidentialite`, `/mentions-legales`. → `src/lib/site.ts:15` seul ; lien `mailto:` présent dans le HTML des quatre pages.
- [ ] Après MEP et purge Cloudflare des 4 URL : `curl -s https://trait-de-famille.fr/<page> | grep -c "à compléter"` = 0 pour les quatre, et chacune répond 200. → **à faire à la MEP**, invérifiable avant.

## Hors périmètre

- Réécrire les CGV ou la politique de confidentialité au-delà des trous (droit de rétractation, médiation, durées) : si un trou ne se comble pas par une valeur reprise ailleurs, le lister au Retour dev, ne pas improviser de texte juridique.
- Créer la boîte `contact@` chez OVH : geste de console, au chef puis à Romain si besoin.
- Les en-têtes de sécurité (T-032, qui notait ces pages « en attente de Romain » : la réponse est venue le 08/12).
- Le pied de page, les pages non légales.

## Prérequis

Aucun : la réponse de Romain du 08/12 vaut accord sur la reprise des informations des autres sites. MEP dès la validation (gel du 12/12 passé ; relu le 28/12, les « à compléter » sont toujours servis en ligne) ; une obligation légale ne devrait pas attendre janvier : si elle le manque, le chef décide.

## À consigner dans journal.md

- Date et commit de MEP, vérifiés à l'origine (le `curl` du dernier critère, quatre fois 0).
- Valeur avant : 16 / 4 / 10 / 2 `[à compléter]` servis le 09/12.
- L'adresse de contact retenue et si un envoi d'essai a abouti (ou « non vérifié »).

---

## Règle de rédaction — secrets

On ne recopie jamais la valeur d'un secret en clair ; on nomme la variable. Voir `_pilotage/templates/ticket.md`.

---

## Retour dev

**Fait** (29/12/2026), commits `819dbec` et `ff88ac3`. Reste le dernier critère, qui ne se vérifie qu'après la MEP.
Types, lint, 60 tests (6 ignorés) et build passent.

### Sources

MT = `mission-temoin`, `origin/main` ; P2T = `../plan2table/src/app/(marketing)/mentions-legales/page.tsx`.

| Champ | Source |
|---|---|
| Raison sociale, SAS, capital (aussi vendeur des CGV) | MT `src/app/mentions-legales/page.tsx:17` ; P2T :47-54 |
| SIREN | MT mentions :19 ; P2T :61 |
| Siège | MT mentions :21 ; P2T :57-58 |
| Directeur de la publication | MT mentions :27 ; P2T :64 |
| Hébergeur OVH (adresse, 1007) | MT mentions :31 ; P2T :76-82 |
| Cloudflare (adresse) | MT mentions :33 |
| Google (API Gemini), hors UE | MT `src/app/confidentialite/page.tsx:134-135` ; modèle : `src/lib/server/litellm.ts:41` |
| Photo et réglages transmis | `src/app/api/generate/route.ts:149-168` |
| Base légale (exécution du service) | MT confidentialité :77-78 |
| OVH (France), Cloudflare dans la confidentialité | MT confidentialité :130 et :138, adapté : ni Turnstile ni Brevo ici |
| Umami sans cookie | MT confidentialité :149 ; script : `src/app/layout.tsx` (`analytics.lmphoenix.fr`) |
| Responsable de traitement | l'éditeur, comme demandé par le ticket (MT nomme Romain Le Mercier en personne) |
| Adresse de contact | le ticket, modèle MT mentions :23 |

### Trous retirés faute de source, rien d'inventé

- **N° de TVA intracommunautaire** et **RCS** : absents des deux sites. La ligne « SIREN / RCS » devient « SIREN ».
- **Durée de conservation chez Google** et **engagement de non-réutilisation pour l'entraînement** : absents des deux sites.

### À vérifier par le chef à la MEP

1. **Envoi d'essai à `contact@trait-de-famille.fr`** : non vérifié. Les MX OVH répondent, cela ne prouve pas que la boîte existe. Sans elle, les demandes d'effacement et les réclamations se perdent.
2. **Offre du compte Google derrière LiteLLM** : `.env.example` exige une offre qui ne réutilise pas les photos pour l'entraînement. Invisible depuis le dépôt, et la page dit que la photo « sert uniquement à produire ton coloriage ».
3. **Date « 29 décembre 2026 »** en dur dans `confidentialite/page.tsx` : à ajuster si la MEP glisse.
4. Cloudflare masque les adresses e-mail dans le HTML servi de missiontemoin.fr (`cdn-cgi/l/email-protection`). S'il fait pareil ici, un `curl` ne montrera pas l'adresse : contrôler le lien dans un navigateur.

### Revue

Revue adversariale du 2026-12-29 (niveau léger, `reviewer-fiabilite`) : 5 défauts rapportés, 1 retenu et corrigé (OVH et Cloudflare absents de la confidentialité), 3 mineurs ou à vérifier à la MEP (points 1 à 3), 1 hérité remonté au PM, 0 réfuté. Pas de second passage du reviewer après la correction ; types, lint, tests et build rejoués.

- Hérité : les CGV disent les crédits « rattachés au navigateur utilisé lors de l'achat », alors qu'ils sont enregistrés par compte (`src/lib/server/accounts.ts`). Hors périmètre, à corriger par un ticket.
- Remarqué en passant : la confidentialité ne parle pas de la connexion Google (données reçues, cookies de session). Hors périmètre.

## Validation PM

Validé le 2026-12-29 par /valider : **VALIDÉ** (livraison avant MEP ; le dernier critère reste ouvert). Reste en review/.

Critères rejoués sur une copie de `ticket/T-037` (1f09b78), construite et servie en local :

- **atteint** : `grep -rn "à compléter" 'src/app/(legal)'` = 0 ; les quatre pages répondent 200 avec 0 occurrence. En ligne avant MEP : 16 / 4 / 10 / 2.
- **atteint** : les lignes citées dans `mission-temoin` et `plan2table` relues, valeurs identiques ; TVA et RCS absents des `src` des deux dépôts.
- **atteint** : `contact@` défini seulement dans `src/lib/site.ts:15`, lien `mailto:` sur les quatre pages.
- **NON VÉRIFIABLE** : 0 en ligne et 200 après MEP et purge Cloudflare (MEP pas faite).
- **atteint** : `tsc --noEmit`, lint, 60 tests (6 ignorés), build.

Périmètre respecté ; sections T-024 et T-030 non modifiées.

Réserves du valideur :

- **Boîte `contact@trait-de-famille.fr`** : son existence n'est pas vérifiée. Les MX OVH répondent, mais un envoi d'essai reste à faire à la MEP. Sans boîte, les réclamations et les demandes d'effacement se perdent.
- **Offre Google derrière LiteLLM** : la non-réutilisation des photos pour l'entraînement ne se vérifie pas depuis le dépôt. La page n'en dit rien et affirme que la photo « sert uniquement à produire ton coloriage ».
- **Manques légaux qui restent après T-037** : les CGV ne nomment aucun médiateur de la consommation, et les mentions n'ont ni téléphone de l'éditeur, ni TVA, ni RCS.
  - Le Retour dev signale la TVA et le RCS, pas le médiateur ni le téléphone.
  - T-055 ne couvre pas le médiateur ni le téléphone, et met TVA et RCS hors périmètre.
  - `_pilotage/a-faire-romain.md` (vers la ligne 771) relève déjà ce manque sur un autre site de la société. À porter au même endroit pour celui-ci.
- **Textes encore faux ou incomplets** : « crédits rattachés au navigateur », rien sur la connexion Google ni les cookies. T-055, présent sur `origin/main`, les reprend.
- **Avant le merge** : le `main` local a un commit de retard sur `origin/main` (547ae44, ajout du ticket T-055). Le mettre à jour d'abord.
- **À la MEP** : ajuster la date « 29 décembre 2026 » si la MEP glisse. Cloudflare peut masquer l'adresse dans le HTML servi ; un `curl` qui ne la montre pas ne prouve rien, vérifier le lien dans un navigateur.
