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

- [x] `grep -rn "next/font/google" src` ne renvoie rien.
  → Rien, rejoué le 2026-12-30.
- [x] Le build de production passe alors que `fonts.googleapis.com` et `fonts.gstatic.com` sont injoignables (par exemple, conteneur avec `--add-host` vers 127.0.0.1).
  → DNS des deux domaines détourné vers 127.0.0.1 : exit 0, 0 résolution demandée. Témoin `main`, même détournement : exit 1, 12 résolutions.
- [x] Sur `/`, `/creer`, `/apercu` et une fiche de `/coloriages`, à 390 px et 1280 px : les trois familles sont chargées depuis notre domaine partout où elles l'étaient, accents, « œ » et « € » compris. Captures avant et après comparées.
  → Les trois fichiers viennent de `/_next/static/media/`. Captures identiques sur les 4 pages aux 2 largeurs, `/apercu` avec une photo déposée. Sonde « éèêëàâäçîïôöùûüœŒæÉÀÇ€«»’–…° » : 28 glyphes sur 28 dans la bonne police, aux 9 graisses. **Mais « partout où elles l'étaient » veut dire nulle part : voir le bug ci-dessous.** Comparaison refaite avec les polices réellement appliquées (simulation) : identique aussi.
- [x] Poids total des woff2 préchargés sur `/` : relevé avant et après, pas plus de 10 % au-dessus de l'avant.
  → 138 576 octets avant, 138 576 après (mêmes fichiers, même empreinte).
- [x] CLS de `/` à 390 px : relevé avant et après, pas de hausse au-delà de 0,01.
  → 0,00195 avant et après, polices retardées de 1,2 s ou non. Polices appliquées en simulation et retardées : 0,00369 à 0,00383 des deux côtés.
- [x] La licence de chaque police est dans le dépôt, à côté des fichiers.
  → `assets/polices/LICENCE-Baloo2.txt`, `LICENCE-NunitoSans.txt`, `LICENCE-Caveat.txt`.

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

**État : fait** (2026-12-30, `ticket/T-057`). MEP non faite.

**Fait** : `src/app/layout.tsx` passe à `next/font/local`. Les trois woff2 latins de Google sont dans `assets/polices/`, où vivait
déjà DejaVu, avec leurs licences. Mêmes variables, mêmes graisses, déclarées une par une pour garder le même rendu.

**🔴 À décider par le PM : les trois polices ne s'affichent nulle part, sur `main` comme en ligne.** Tout le texte
sort dans la police système ; le visiteur précharge 138 Ko pour rien. Cause : `globals.css` déclare `--font-sans: var(--font-nunito)…`
sur `:root`, alors que `--font-nunito` n'est posée que sur `<body>` ; la variable est donc invalide. En ligne, j'ai lu
le HTML et le CSS servis (même structure), sans y ouvrir de navigateur. Correctif probable : poser les trois
`.variable` sur `<html>`, une ligne. Pas fait : cela change l'allure de tout le site (« changer de police » est hors périmètre).
Simulé en local, il fonctionne : Baloo 2 et Nunito Sans apparaissent sur les pages testées, Caveat sur l'accueil.

**Reproduit** : le build de `main` est tombé dès le premier essai sur l'erreur du ticket (`Cannot read properties of null`),
puis est passé au suivant.

**À savoir**
- Lettres hors latin (ł, ş, cyrillique…) : Google les servait en plus, à la demande. Elles passeront en police système.
- `/apercu` a été vu en local sans modèle de génération, donc sans dessin réel. Mesures dans Chromium seul ; base jetable avec deux fiches fictives.

Revue adversariale du 2026-12-30 (niveau léger, `reviewer-fiabilite`) : 1 défaut rapporté, 0 retenu, 1 mineur noté, 0 hérité, 0 réfuté.
- Mineur : Next recalcule les polices de repli (Nunito : `size-adjust` 98,13 % au lieu de 101,39 %). Sans effet aujourd'hui ; polices
  appliquées en simulation, le CLS de l'accueil ne monte pas. Non corrigé.

## Validation PM

**VALIDÉ** — Validé le 2026-12-30 par /valider (agent `valideur`). Reste en `review/` : passage en `done/`, merge, push et MEP au chef d'orchestre.

**Critères rejoués**
- [atteint] Plus de `next/font/google` dans `src` : `grep -rn "next/font/google" src` ne renvoie rien (code 1).
- [atteint] Build sans Google : build de production dans un conteneur `node:22.14.0`, les deux domaines Google pointés vers 127.0.0.1.
  - La branche sort en 0, et elle passe aussi sans aucun réseau (`--network none`).
  - Le témoin `main`, avec le même détournement, sort en 1 (`Failed to fetch` sur les trois familles).
  - Je n'ai pas recompté les « 12 résolutions » annoncées.
- [atteint] Polices et captures sur `/`, `/creer`, `/apercu` et `/coloriages/animaux/chat`, à 390 et 1280 px :
  - Les woff2 viennent du serveur du site.
  - Les captures pleine page de `main` et de la branche sont identiques à l'octet, polices telles quelles comme appliquées en simulation.
  - La sonde accents, « œ » et « € » donne 28 glyphes sur 28 en police web, aux 9 graisses.
  - « Partout où elles l'étaient » veut bien dire nulle part, sur `main` comme sur la branche (voir Réserves).
  - `/apercu` a été rejoué sans photo déposée.
- [atteint] Poids préchargé sur `/` : 138 576 octets avant et après. Les trois fichiers du dépôt ont la même empreinte SHA-256 que ceux que le build de `main` télécharge chez Google.
- [atteint] CLS de `/` à 390 px : 0,00172 avant et après. Le dev annonce 0,00195, et l'absence de hausse est confirmée. Je n'ai pas rejoué le cas des polices retardées de 1,2 s.
- [atteint] Licences : les trois fichiers `LICENCE-*.txt` (OFL) sont à côté des woff2 dans `assets/polices/`.

**Périmètre** : respecté. Les deux commits de la branche touchent `src/app/layout.tsx`, `assets/polices/`, le ticket et deux lignes du journal. Ni police, ni graisse, ni taille, ni version de Next ne changent.

**Réserves du valideur**
- **Les trois polices ne s'affichent pas en production.** Je l'ai vérifié dans un navigateur sur `https://trait-de-famille.fr` (`/`, `/creer`, `/apercu`, aux deux largeurs). Le texte sort en police système et 138 576 octets sont téléchargés pour rien. Le défaut existait avant ce ticket et le dev le déclare : il mérite son propre ticket.
- **Ce ticket de correction devra mesurer le CLS.** Les polices de repli changent avec la branche (Nunito : `size-adjust` 101,39 % devient 98,13 %).
  - En simulation, j'ai relevé jusqu'à 0,024 à 390 px et 0,145 à 1280 px sur `/`, à l'identique sur `main` et sur la branche.
  - Ma simulation applique les polices après le chargement, ce qui provoque lui-même un décalage. Ces chiffres ne prédisent donc pas le CLS réel après correction.
- **La mise en production reste à faire.** La date, le commit vérifié en ligne et le nombre de builds sont à consigner au journal à ce moment-là.
