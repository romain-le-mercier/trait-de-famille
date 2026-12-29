# T-057 — Héberger les trois polices dans le dépôt

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | obligation (fiabilité) |
| Chantier roadmap | mise en production fiable |
| KPI visé | aucun directement : builds en échec sur Google Fonts, 3 sur 4 le 2026-12-29 → 0 |
| Créé le | 2026-12-29 par le chef d'orchestre |
| Estimation | < 1 jour |
| Niveau de revue | léger |

## Pourquoi

Le 2026-12-29, la MEP de T-054 a demandé quatre builds : les trois premiers sont tombés sur `next/font/google`, parce que Google renvoie par moments des adresses de police que Next 15 ne sait pas lire. Un correctif urgent sur un site qui vend peut donc rester bloqué. Polices dans le dépôt, le build ne dépend plus de Google.

## Quoi

`src/app/layout.tsx` charge Baloo 2, Caveat et Nunito Sans par `next/font/google`. Les servir par `next/font/local` depuis des fichiers woff2 versionnés, avec leurs licences, aux mêmes graisses, au même sous-ensemble latin et sous les mêmes variables CSS (`--font-baloo`, `--font-caveat`, `--font-nunito`).

Modèle déjà en production : `le-loustic/src/app/layout.tsx` (T-014 de le-loustic).

Attention : `next/font/google` ajuste seul la police de repli de chaque famille. Avec `next/font/local`, vérifier `adjustFontFallback` pour ne pas créer de décalage de mise en page.

## Critère de fin (vérifiable par le dev, seul)

- [ ] `grep -rn "next/font/google" src` ne renvoie rien.
- [ ] Le build de production passe alors que `fonts.googleapis.com` et `fonts.gstatic.com` sont injoignables (par exemple, conteneur avec `--add-host` vers 127.0.0.1).
- [ ] Sur `/`, `/creer`, `/apercu` et une fiche de `/coloriages`, à 390 px et 1280 px : les trois familles sont chargées depuis notre domaine partout où elles l'étaient, accents, « œ » et « € » compris. Captures avant et après comparées.
- [ ] Poids total des woff2 préchargés sur `/` : relevé avant et après, pas plus de 10 % au-dessus de l'avant.
- [ ] CLS de `/` à 390 px : relevé avant et après, pas de hausse au-delà de 0,01.
- [ ] La licence de chaque police est dans le dépôt, à côté des fichiers.

## Hors périmètre

- Changer de police, de graisse ou de taille.
- Mettre Next à jour.
- Les autres sites du portefeuille.

## Prérequis

Aucun.

## À consigner dans journal.md

- Date et commit de mise en production, vérifiés en ligne.
- Poids des polices et CLS, avant et après.
- Nombre de builds qu'il a fallu pour la MEP.

## Règle de rédaction — secrets

On nomme une variable, jamais sa valeur.

---

## Retour dev

*(rempli par le dev)*

## Validation PM

*(rempli au passage en done/ ou au renvoi en todo/)*
