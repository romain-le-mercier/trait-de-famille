# T-049 — Retirer de la page de paiement les messages destinés au développeur

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **obligation** (vente cassée : un avertissement technique est montré à l'acheteur au moment de payer) |
| Chantier roadmap | Vente (KPI nord : achats Stripe) |
| KPI visé | `paiement-ouvert` / `apercu-vu` (Umami) |
| Créé le | 2026-12-27 par le chef d'orchestre |
| Estimation | < 1 heure |
| Niveau de revue | léger (affichage seul ; aucune route de paiement touchée) |

## Pourquoi

`/debloquer` affiche, dès que Stripe est en réel, un encart orange : « Stripe est en mode **réel** : tout paiement sera réellement débité. Utilise une clé `sk_test_` pour tester. » Vérifié en ligne le 27/12 : `GET /api/checkout` répond `enabled: true, mode: "live"`, et le texte est dans le bundle servi. Stripe est en réel depuis le 30/11 : tout acheteur le voit depuis.

Du 07/12 au 27/12 : 24 `apercu-vu`, **0 `paiement-ouvert`**. Un seul visiteur est arrivé sur `/debloquer` : le message n'explique pas à lui seul ce zéro, mais il attend chaque acheteur suivant.

## Quoi

- `src/app/debloquer/PaywallFlow.tsx` : l'encart ne s'affiche plus en mode `live`. En mode `test` seulement, un message court peut dire que le paiement est fictif (utile en local).
- Même fichier, carte « Paiement indisponible » : retirer « Si tu administres ce site : renseigne `STRIPE_SECRET_KEY`… » et « n'est pas configuré sur ce serveur » ; dire au visiteur que le paiement est momentanément indisponible et que son dessin est gardé, si c'est bien le cas dans le code.
- Relire les messages d'erreur montrés au visiteur sur `/apercu`, `/debloquer` et `/merci` : aucun nom de variable, de clé ou de fournisseur technique.

## Critère de fin (vérifiable par le dev, seul)

- [x] Avec une clé factice en `sk_live_` (locale, inventée), `/debloquer` ne montre ni « mode réel », ni « sk_test_ » ; capture à 390 px. → **Preuve** : build local, clé inventée, `GET /api/checkout` = `enabled:true, mode:live` ; aucun des deux textes dans l'en-tête ni le corps de la page, connecté et anonyme. `.pilotage/preuves/T-049/debloquer-live-390.png`
- [x] Sans clé, la carte « Paiement indisponible » ne contient ni `STRIPE_SECRET_KEY` ni « administres ». → **Preuve** : `.pilotage/preuves/T-049/debloquer-sans-cle-390.png`
- [x] `grep -rn "sk_test_\|STRIPE_SECRET_KEY" src/app src/components` : aucun résultat dans un texte affiché. → **Preuve** : 4 résultats, tous `process.env.STRIPE_SECRET_KEY` dans des routes API ; aucun dans `.next/static`
- [x] Le bouton de paiement et l'événement `paiement-ouvert` ne changent pas (diff). → **Preuve** : `suivre("paiement-ouvert", { pack: packId })` et le bouton absents des lignes modifiées ; clic rejoué avec réponse simulée : `["paiement-ouvert",{"pack":"pack10"}]`

## Hors périmètre

Prix, packs, routes `/api/checkout*`, connexion obligatoire avant l'achat, `/creer` (T-035), textes de Noël (T-050).

## Prérequis

Aucun.

## À consigner dans journal.md

- Date et commit de mise en production, vérifiés en ligne (texte absent du bundle servi de `/debloquer`).
- Textes remplacés, avant et après.

On ne recopie jamais la valeur d'un secret : on nomme la variable.

---

## Retour dev

**Fait** (2026-12-28), non déployé. Typecheck, lint, tests (40 passés, 6 ignorés) et build : OK. Vérifié en navigateur sur build local, session et base jetables ; aucun appel à Stripe.

**Textes remplacés**

| Où | Avant | Après |
|---|---|---|
| `/debloquer`, encart orange | « Stripe est en mode réel… clé `sk_test_` pour tester » | retiré |
| `/debloquer`, carte | « Le paiement n'est pas configuré sur ce serveur… Si tu administres ce site : renseigne `STRIPE_SECRET_KEY`… » | « Le paiement est momentanément indisponible. [Ton dessin est gardé dans « Mes coloriages ».] Réessaie un peu plus tard. » |
| `/debloquer`, clé retirée au clic | « Le paiement n'est pas configuré sur ce serveur. » | « Le paiement n'a pas pu démarrer. » |
| `/debloquer`, retour annulé | « ton dessin t'attend… » dans tous les cas | seulement si le dessin existe encore, verrouillé |
| `/merci`, vérification en 501 | « Stripe n'est pas configuré. » | « On n'a pas pu vérifier le paiement pour l'instant. Recharge la page un peu plus tard : une fois le paiement confirmé, tes crédits s'ajoutent à ton compte. » |
| `/apercu`, moteur absent | « …si tu administres ce site, renseigne `LITELLM_BASE_URL` et `LITELLM_API_KEY`… » | « La création de dessins est indisponible pour l'instant. Réessaie un peu plus tard. » |
| `/api/generate`, 501 | « …pas configuré… » (deux textes) | même phrase que ci-dessus |
| `/api/generate`, 502 | texte brut de l'erreur (« LiteLLM n'a pas renvoyé d'image »…) | « Le moteur n'a pas répondu. Réessaie dans un instant. » |
| `/api/oeuvres/[id]/debloquer`, 501 | « Le serveur n'est pas configuré pour livrer les coloriages. » | « Le déblocage est indisponible pour l'instant. Aucun crédit n'a été utilisé. » |
| erreurs réseau du navigateur | « Failed to fetch » | une phrase en français |
| en-tête commun, connexion non configurée | « SSO non configuré », infobulle nommant trois variables | « Connexion indisponible » |

**Choix**
- « Ton dessin est gardé » ne s'affiche que si le dessin mis de côté est encore dans la galerie et non débloqué : sinon ce serait faux.
- Pas de message en mode test (le ticket le laissait facultatif) : l'API classe « test » toute clé qui ne commence pas par `sk_live`, donc aussi une clé restreinte `rk_live_`. Le message aurait pu dire « fictif » à un vrai acheteur. README et `.env.example`, qui décrivaient l'encart, sont mis à jour.
- Fichiers touchés au-delà de `PaywallFlow.tsx` : ceux d'où viennent les messages des trois pages. Aucune route `/api/checkout*` modifiée. Dans les deux autres routes, seuls des textes changent.
- « Paiement sécurisé par Stripe » reste : c'est un argument de confiance.
- T-036 compare ses messages à `main` : prendre `main` après la fusion de ce ticket.

Revue adversariale du 2026-12-28 (niveau léger, fiabilité seule, sans contre-expert, deux tours) : 8 défauts rapportés, 6 corrigés, 2 hérités remontés au PM. Les corrections du second tour ont été rejouées en navigateur, sauf celle de `src/lib/artworks.ts` (ancien chemin de déblocage, réseau coupé), vérifiée par lecture, typecheck et tests seulement. Les textes de `/apercu` ont été vérifiés par lecture et dans le bundle, pas à l'écran.

**Hérités, à qualifier par le PM (établis par lecture du code, classés majeurs par le reviewer)**
1. `src/app/merci/SuccessFlow.tsx` : le dessin en attente est oublié (`setPendingUnlock(null)`) avant de savoir s'il y a un crédit. Si la vérification du paiement échoue une fois (501, 502, 402) chez un acheteur à 0 crédit, recharger ajoute les crédits mais ne livre plus le dessin promis. Il reste à débloquer dans « Mes coloriages ».
2. Même page : après une vérification échouée, le titre dit « Tes crédits sont ajoutés » (s'il en restait un) ou « Il manque le coloriage ».

**Attend après la MEP** : vérifier l'absence des textes dans le bundle servi de `/debloquer`, puis la seconde ligne au journal.

## Validation PM

**VALIDÉ** — validé le 2026-12-28 par /valider (agent `valideur`). Le ticket reste en `review/` : passage en `done/`, merge, push et MEP reviennent au chef d'orchestre.

**Critères rejoués** (build neuf d'une copie de `ticket/T-049`, navigateur à 390 px, session et appels de paiement simulés)
- atteint — clé factice `sk_live_` : `GET /api/checkout` = `{"enabled":true,"mode":"live"}` ; ni « mode réel » ni « sk_test_ » sur `/debloquer` (anonyme, connecté, après annulation).
- atteint — sans clé : carte « Paiement indisponible » sans `STRIPE_SECRET_KEY` ni « administres ».
- atteint — aucun `sk_test_` / `STRIPE_SECRET_KEY` dans un texte affiché (seulement `process.env` dans des routes API ; rien dans `.next/static`).
- atteint — bouton et `paiement-ouvert` inchangés ; clic simulé : `["paiement-ouvert",{"pack":"pack10"}]`.

Typecheck et lint OK, tests 40 réussis / 6 ignorés, build réussi au second essai (le premier a échoué au chargement de la police Google `next/font`, cause non cherchée). Périmètre respecté.

**Réserves du valideur**
- Rien n'est déployé. La production répond toujours en mode `live` avec l'ancien code, d'après le ticket. Après la MEP, il reste à vérifier le bundle servi et à écrire la seconde ligne au journal.
- Les deux défauts hérités sur `/merci` sont à qualifier par le PM. Rejoué avec un 501 simulé et aucun crédit, l'écran titre « Il manque le coloriage » au-dessus du message de vérification impossible. Un acheteur peut s'en inquiéter.
- Sans clé et avec un dessin en attente, l'encart « après le paiement, tu reçois exactement celui-là » reste affiché au-dessus de « Paiement indisponible ».
- Je n'ai pas vu à l'écran le message « moteur absent » de `/apercu` (sans photo, la page demande d'abord d'en ajouter une) ni l'ancien déblocage avec réseau coupé. Aucun des deux n'est un critère de fin.
