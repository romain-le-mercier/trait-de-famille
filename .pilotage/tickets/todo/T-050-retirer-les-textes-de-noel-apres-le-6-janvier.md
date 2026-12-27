# T-050 — Retirer les textes de Noël et la carte de « Mes coloriages » après le 6 janvier

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **obligation** (exactitude : une offre de Noël affichée après Noël ; et application des points d'arrêt de T-022, T-023 et T-027) |
| Chantier roadmap | Vente ; consignes du chef des 30/11 et 07/12 dans ROADMAP.md |
| KPI visé | aucun gain attendu ; textes « de Noël » hors saison sur le parcours d'achat → 0 |
| Créé le | 2026-12-27 par le chef d'orchestre |
| Estimation | < 1 jour |
| Niveau de revue | léger |

## Pourquoi

`LIGNE_CARTE_NOEL` et `ACCROCHE_NOEL` vendent « pour Noël » sur l'accueil, `/creer`, `/apercu`, `/debloquer` et les encarts. Elles se retirent au premier déploiement après le 06/01/2027.

Jugement du 27/12 : 0 `carte-perso-telechargee` depuis le 30/11 (un seul achat sur la période, le 30/11). Point d'arrêt de T-023 atteint (< 2) : la carte reste sur `/merci` seule.

## Quoi

- Retirer `LIGNE_CARTE_NOEL` (`src/lib/pricing.ts`) et ses usages.
- Passer `ACCROCHE_NOEL` (`src/components/marketing/Hero.tsx`) à `null` : le badge et le sous-titre d'avant reviennent.
- Retirer `BoutonCarte` de `src/app/mes-coloriages/GalleryFlow.tsx` ; il reste sur `/merci`.
- Relire le texte du bouton sur `/merci` : s'il dit « de Noël », le rendre valable toute l'année.

## Critère de fin (vérifiable par le dev, seul)

- [ ] `grep -rn LIGNE_CARTE_NOEL src` : 0 résultat.
- [ ] HTML de `/` et de `/creer` : plus de « pour Noël » ni « carte de Noël » dans l'offre de création (les liens vers les fiches et le hub Noël restent).
- [ ] « Mes coloriages » sans bouton carte, `/merci` avec ; captures à 390 px.

## Hors périmètre

Fiches, hub et guides de Noël ; A/B de l'encart (T-031) ; prix.

## Prérequis

Pas de prise avant le 07/01/2027.

## À consigner dans journal.md

- Date et commit de mise en production, vérifiés en ligne ; textes remplacés, avant et après.

---

## Retour dev

*(rempli par le dev)*

## Validation PM

*(rempli au passage en done/ ou au renvoi)*
