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

- [ ] Avec une clé factice en `sk_live_` (locale, inventée), `/debloquer` ne montre ni « mode réel », ni « sk_test_ » ; capture à 390 px.
- [ ] Sans clé, la carte « Paiement indisponible » ne contient ni `STRIPE_SECRET_KEY` ni « administres ».
- [ ] `grep -rn "sk_test_\|STRIPE_SECRET_KEY" src/app src/components` : aucun résultat dans un texte affiché.
- [ ] Le bouton de paiement et l'événement `paiement-ouvert` ne changent pas (diff).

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

*(rempli par le dev)*

## Validation PM

*(rempli au passage en done/ ou au renvoi)*
