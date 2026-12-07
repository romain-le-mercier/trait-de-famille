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

- [ ] `/apercu` (aperçu de test en local) et `/debloquer` affichent la phrase, à moins de 200 px au-dessus ou au-dessous du bouton de paiement / déblocage (capture 390 px et 1280 px jointe).
- [ ] La phrase vient de `LIGNE_CARTE_NOEL` (une seule source) : `git grep -n "carte de Noël à plier" src` ne montre pas de nouveau texte en dur.
- [ ] Événements inchangés : `apercu-vu`, `paiement-ouvert` partent comme avant (aucune nouvelle propriété).
- [ ] `scrollWidth` = 390 à 390 px sur les deux pages ; build et tests passent.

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

## Validation PM
