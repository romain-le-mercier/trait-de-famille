# T-047 — Corriger les six introductions que le dessin contredit

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **obligation** (exactitude). Objectif chiffré : fiches animaux dont l'introduction décrit ce que le dessin ne montre pas, 6 → 0 |
| Chantier roadmap | Fiches coloriage (retours de T-040 et T-041) |
| KPI visé | Exactitude ; soutient les clics organiques 28 j |
| Créé le | 2026-12-22 par pm-lead |
| Estimation | < 1 jour |
| Niveau de revue | léger |

## Pourquoi

Relevé par les devs de T-040 et T-041, laissé hors périmètre parce que `intro` sert aussi de meta description et de données structurées. Metas servies le 22/12 :

| Fiche | Phrase servie | Ce que montre le dessin |
|---|---|---|
| chat | « la queue enroulée autour des pattes » | pas de queue |
| mouton | « Les boucles forment un motif régulier qui occupe tout le corps » | un nuage lisse |
| hérisson | « Chaque piquant est un trait fermé » | des traits ouverts |
| chien | « Le poil est suggéré par quelques traits » | aucun trait de poil |
| lion | « Chaque mèche est une zone fermée » | des traits ouverts |
| éléphant | « les oreilles bien déployées » | une seule oreille visible |

La phrase du hérisson est reprise dans deux guides : `coloriages-d-hiver` (vers la ligne 86) et `calendrier-de-l-avent-coloriage` (vers la ligne 49).

## Quoi

Ouvrir chaque image, puis réécrire l'`intro` (`src/lib/coloriages/themes.ts`) d'après ce qu'on y voit, à une longueur qui convient à une meta (≤ 155 caractères). Vérifier que le champ `nom` et les textes alternatifs ne répètent pas l'erreur. Corriger la phrase du hérisson dans les deux guides, d'après le dessin que chaque guide montre. Relire de la même façon les intros des autres fiches enrichies par T-040 et T-041 : corriger si c'est faux, sinon ne rien toucher.

## Critère de fin (vérifiable par le dev, seul)

- [ ] Tableau par fiche : image ouverte (chemin), phrase avant, phrase après, ce qui est vu.
- [ ] `grep` du rendu local : les 6 phrases ci-dessus absentes du texte, de la meta et du JSON-LD.
- [ ] 0 occurrence de « trait fermé » ou « fermé par son trait » à propos du hérisson dans les guides.
- [ ] Chaque nouvelle intro ≤ 155 caractères et différente des autres ; tests de similarité, `typecheck` et `build` verts.
- [ ] Les dates de mise à jour ne bougent que sur les pages modifiées.

## Hors périmètre

Redessiner une image, sections `dessin` et `colorier`, titres, autres thèmes que les animaux.

## Prérequis

Aucun.

## À consigner dans journal.md

- Date et commit de mise en production, vérifiés en ligne (curl de la page servie, pas supposés).
- Meta avant et après pour chaque URL.

Aucune valeur de secret dans le ticket, le journal ou un commit : seulement le nom de la variable.

---

## Retour dev

## Validation PM
