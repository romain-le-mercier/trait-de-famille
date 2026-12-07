# T-027 — Rappeler la carte de Noël à plier sur l'aperçu et sur la page de paiement

| | |
|---|---|
| Type | **pari** — si le visiteur qui regarde son aperçu apprend, au moment de payer, que son dessin sort aussi en carte de Noël à plier, alors plus d'aperçus deviennent des paiements |
| Projet | `trait-de-famille` |
| Chantier roadmap | Vente de Noël (KPI nord réactivé le 30/11) ; prolonge T-022 / T-023 |
| KPI visé | Ventes Stripe (KPI nord : 10 achats au 15/12) ; étapes `apercu-vu` → `paiement-ouvert` → `paiement-reussi` |
| Créé le | 2026-12-03 par pm-lead |
| Estimation | < 1 jour |
| Niveau de revue | léger |

## Pourquoi

La carte à plier du coloriage acheté existe depuis le 30/11 (T-022 sur `/merci`, T-023 dans « Mes coloriages »), et `LIGNE_CARTE_NOEL` est posée sur les fiches Noël, le bloc avant/après et `/creer` (curl du 03/12 : « Aussi en carte de Noël à plier, à colorier et à offrir. »). Elle **n'apparaît ni sur `/apercu` ni sur `/debloquer`** (grep du 03/12 de `PreviewFlow.tsx` et `PaywallFlow.tsx` : aucune occurrence) : c'est-à-dire pas à l'endroit où l'on décide de payer — la carte n'est découverte qu'après l'achat.
Tunnel sur 28 j au 30/11 (Umami, journal T-021) : `apercu-vu` 2, `paiement-reussi` 1. Volume trop faible pour un taux : le pari se lit en nombres absolus.

## Quoi

- `/apercu`, dans la carte « Débloque la version imprimable » (et sa variante « Débloquer en HD » pour qui a des crédits) : la phrase de `LIGNE_CARTE_NOEL`, ou une formulation de la même constante, près du bouton.
- `/debloquer`, près du choix du pack : la même phrase.
- Optionnel si ça tient dans le jour : une vignette « ton dessin plié en carte » (gabarit statique, pas une génération).

Même règle de retrait que `LIGNE_CARTE_NOEL` (premier déploiement après le 06/01/2027) : retirer la constante retire tout.

## Critère de fin (vérifiable par le dev, seul)

- [x] `/apercu` (aperçu de test en local) et `/debloquer` affichent la phrase, à moins de 200 px au-dessus ou au-dessous du bouton de paiement / déblocage (capture 390 px et 1280 px jointe). — Build de production local (copie du dépôt), Playwright + Chrome, brouillon injecté (localStorage + IndexedDB), `/api/me` simulé. Écart ligne ↔ bouton : `/apercu` 12 px (anonyme « Se connecter », 0 crédit « Débloquer en HD — 2,99 € », 3 crédits « Débloquer en HD ») ; `/debloquer` 24 px sous « Payer et télécharger » (0 et 3 crédits, Stripe simulé actif). Captures : `.pilotage/preuves/T-027/` (12 fichiers, anonyme / credits0 / credits3 × 390 / 1280 × deux pages).
- [x] La phrase vient de `LIGNE_CARTE_NOEL` (une seule source) : `git grep -n "carte de Noël à plier" src` → une seule ligne, `src/lib/pricing.ts:63`.
- [x] Événements inchangés : `apercu-vu`, `paiement-ouvert` partent comme avant (aucune nouvelle propriété). — `git diff main...HEAD -- src | grep suivre` : vide ; aucun appel `suivre` touché.
- [x] `scrollWidth` = 390 à 390 px sur les deux pages ; build et tests passent. — scrollWidth 390 dans les 6 cas à 390 px (il valait 408 sur `/debloquer` avant le correctif des boutons de pack) ; `next build` OK (exit 0) ; `pnpm test` 38 réussis / 6 ignorés ; `pnpm typecheck` OK.

## Hors périmètre

- Le contenu ou la mise en page de la carte à plier elle-même (T-017/T-022).
- Prix, packs, ordre des packs, remise.
- La connexion Google avant paiement (voir la note au chef : sujet de conseil, pas de ce ticket).

## Prérequis

Aucun. MEP avant le 12/12.

## Pari

- **On espère voir** : `paiement-ouvert` / `apercu-vu` sur 14 j après MEP supérieur au même rapport sur 28 j avant ; `paiement-reussi` ≥ 10 au 2026-12-15 (KPI nord, partagé avec T-021/T-022/T-026).
- **Jugé le** : 2026-12-27 (volume de Noël complet).
- **Arrêt** : si `apercu-vu` ≥ 20 sur la période et que `paiement-ouvert` n'a pas bougé, la ligne n'est pas reconduite en 2027.

## À consigner dans journal.md

- Date et commit de MEP, vérifiés en ligne (`/debloquer` servi en curl ; `/apercu` à l'œil, c'est une page cliente).
- Base à la prise : `apercu-vu`, `paiement-ouvert`, `paiement-reussi` sur 28 j (Umami ou cockpit), et « Œuvres générées / débloquées » du tableau de bord admin si lisible.

---

## Règle de rédaction — secrets

On ne recopie jamais la valeur d'un secret en clair (voir `_pilotage/templates/ticket.md`).

---

## Retour dev

**Fait.** Commits `17d46f4`, `afc5fce` sur `ticket/T-027`.

- `/apercu` : `LIGNE_CARTE_NOEL` sous le bouton de la carte violette, dans ses trois variantes (anonyme, crédits, sans crédit), juste avant « Essayer une autre photo ».
- `/debloquer` : entre la liste des packs et le bouton « Payer et télécharger ». Masquée quand le paiement est indisponible (`stripe.enabled === false`) : pas de promesse là où on ne peut pas acheter.
- **Hors lettre du ticket, nécessaire au critère scrollWidth** : les boutons de pack de `/debloquer` débordaient déjà à 390 px (scrollWidth 408, préexistant, la grille implicite prenait la largeur du badge « Le préféré des familles »). Correctif CSS seul : `grid-cols-1` sur le radiogroup, `min-w-0` + `flex-wrap` sur le nom du pack. Prix, packs et ordre inchangés. Ce débordement existe en prod aujourd'hui.
- Option vignette « ton dessin plié en carte » : non faite.

Ce que le PM ne peut pas voir :
- Les captures de `/apercu` montrent l'aside avec un aperçu vide (pas de moteur LiteLLM en local) : la distance ligne ↔ bouton ne dépend pas du dessin, mais l'état « dessin affiché » n'a pas été photographié.
- En local, l'état anonyme de `/debloquer` n'affiche pas la ligne (pas de clé Stripe en local, donc paiement indisponible). En prod, Stripe est actif : elle s'affiche. À vérifier à l’œil après MEP (page cliente).
- `pnpm lint` est cassé avant ce ticket (`eslint-plugin-react-hooks` introuvable) ; `next build` échoue dans le dépôt car `.next/diagnostics`, `server`, `static`, `types` appartiennent à root (build Docker du 16/11) : build fait dans une copie. Romain ou le chef : `sudo rm -rf .next` dans le dépôt.
- Base à la prise (Umami, `umami-digest.js`, 2026-11-09 → 2026-12-07, 28 j) : `apercu-vu` 2, `paiement-ouvert` 1, `paiement-reussi` 1.

Revue adversariale du 2026-12-07 (léger, `reviewer-fiabilite` seul) : 4 défauts rapportés, 2 retenus et corrigés, 2 mineurs notés, 0 hérité, 0 réfuté.
- Corrigé : ligne rendue sans condition (une constante vidée laissait un `<p>` vide) → `{LIGNE_CARTE_NOEL && …}`, commentaire de `pricing.ts` rectifié.
- Corrigé : promesse affichée quand le paiement est indisponible → masquée.
- Mineur : après le 06/01, la ligne dit encore « de Noël » si aucun déploiement n'a lieu, alors que `libelleCarte` (BoutonCarte.tsx) bascule seul à la date. Règle de retrait du ticket et de la roadmap respectée ; une bascule datée côté client est possible si le PM le veut.
- Mineur : captures `/apercu` sans dessin généré (voir plus haut).

## Validation PM

**VALIDÉ** le 2026-12-07 par /valider (agent valideur), sur `ticket/T-027` @ ddc8437.

Critères rejoués :
- [atteint] Phrase sur `/apercu` et `/debloquer` à moins de 200 px du bouton, captures 390/1280 px : 12 captures dans `.pilotage/preuves/T-027/` ; `debloquer-credits0-390.png` montre la phrase ~24 px au-dessus de « Payer et télécharger » ; le diff place la ligne sous le bouton carte sur `/apercu`. Mesures Playwright (12/24 px) non rejouées.
- [atteint] Source unique : `git grep -n "carte de Noël à plier" ticket/T-027 -- src` → une seule ligne, `src/lib/pricing.ts:63`.
- [atteint] Événements inchangés : aucun appel `suivre` ajouté ni modifié dans le diff de `src`.
- [atteint] `pnpm typecheck` OK ; `pnpm test` 38 réussis, 6 ignorés. `next build` non relancé (`.next` root-owned) ; `scrollWidth` non remesuré, correctif CSS cohérent avec la capture 390 px.

Périmètre : respecté (PreviewFlow.tsx, PaywallFlow.tsx, commentaire pricing.ts). Correctif CSS des boutons de pack au-delà de la lettre, déclaré et au service du critère `scrollWidth`. Vignette optionnelle non faite (déclaré).

Réserves du valideur :
- L'état de `/apercu` avec un dessin affiché n'a pas été photographié (pas de moteur en local).
- Après MEP, il faut vérifier à l'œil `/debloquer`, où Stripe est actif (page cliente, la ligne n'apparaît pas en local) et `/apercu`.
- Après le 06/01, la ligne dit encore « de Noël » tant qu'aucun déploiement ne la retire. Le dev l'a noté et c'est conforme à la règle du ticket.
- `pnpm lint` est cassé avant ce ticket. Le dossier `.next` appartenant à root reste à nettoyer.
