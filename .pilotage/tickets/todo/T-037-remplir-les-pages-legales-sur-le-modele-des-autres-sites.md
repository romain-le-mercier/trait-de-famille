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

- [ ] `grep -rn "à compléter" src/app/\(legal\)` : 0 résultat.
- [ ] Chaque valeur reprise cite sa source au Retour dev (fichier:ligne du site d'origine), une ligne par champ.
- [ ] `grep -rn "contact@" src` : une seule définition de l'adresse, utilisée par `/contact`, `/cgv`, `/confidentialite`, `/mentions-legales`.
- [ ] Après MEP et purge Cloudflare des 4 URL : `curl -s https://trait-de-famille.fr/<page> | grep -c "à compléter"` = 0 pour les quatre, et chacune répond 200.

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

*(rempli par le dev, en doing/ ou review/ — fait, partiellement fait, bloqué, abandonné ; ce qui s'est révélé faux dans le ticket ; ce que le PM ne peut pas voir)*

## Validation PM

*(rempli par pm-lead au passage en done/ ou au renvoi en todo/)*
