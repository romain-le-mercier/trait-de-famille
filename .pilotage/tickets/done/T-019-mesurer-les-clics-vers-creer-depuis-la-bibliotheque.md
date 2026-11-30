# T-019 — Mesurer les clics vers /creer depuis la bibliothèque, par origine

> **Absorbé par T-021 le 2026-11-30** (chef d'orchestre) : l'événement `creer-clique` par origine y est posé. Ne pas prendre ce ticket ; à clore à la validation de T-021.

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **mesure** : rend lisible le passage « coloriage gratuit → essai avec sa photo ». Décision débloquée : la règle « Ne pas faire » du 2026-09-12 (« pas de nouvelles pages coloriage hors thème Noël avant d'avoir mesuré le taux de clic des pages existantes vers `/creer` ») se lève ou se confirme à la revue du 2026-12-31, et le seuil de reprise de Stripe (pm-finance, ≥ 5 aperçus humains / semaine) se lit sur un entonnoir complet au lieu d'un trou |
| Chantier roadmap | H0 (offre payante repoussée) / « Ne pas faire » du 2026-09-12 ; chiffre objectif du site après Noël |
| KPI visé | Nouveau : taux de clic bibliothèque → `/creer` (événement `creer-clique` / visites des pages `/coloriages/*`, Umami, 28 j) |
| Créé le | 2026-11-23 par pm-lead |
| Estimation | < 1 jour |
| Niveau de revue | léger |

## Pourquoi

Le trafic est arrivé : **17 clics GSC sur 28 j, dont 13 la dernière semaine** (export API du 2026-11-23, données au
20/11 ; 1 269 impressions sur 7 j contre 108), 243 visites Umami et **141 `coloriage-telecharge`** sur 28 j
(`conversions.js`, 23/11 ; 4 au 04/11). Mais le haut du tunnel payant reste à **1 `photo-deposee`, 2 `apercu-vu`,
2 `generation-reussie`** sur 28 j (`umami-digest.js`, 23/11), et **aucun événement ne mesure le clic vers `/creer`** :
le bouton « Essayer avec ma photo » de `EtSiCetaitToi` (fiches coloriage), ceux du header, du hero, des guides
(`GuideArticle`) partent tous sans trace (`suivre(` n'est appelé dans aucun de ces composants, `git grep` du 23/11).
On ne sait donc pas si les 140 visiteurs qui impriment un coloriage ne voient pas l'offre, la voient et ne cliquent pas,
ou cliquent et abandonnent sur `/creer`. Les trois appellent trois suites différentes, et la règle du 12/09 attend
précisément ce chiffre.

## Quoi

1. Un événement `creer-clique` ajouté au type `Evenement` de `src/lib/analytics.ts`, envoyé par `suivre()` au clic sur
   chaque lien/bouton vers `/creer`, avec une donnée `origine` parmi un petit ensemble fixe, au minimum :
   `fiche-coloriage` (EtSiCetaitToi sur une fiche), `hub-coloriage` (si le bloc y est), `guide`, `header`, `accueil`,
   `autre`. Pour les fiches, ajouter `theme` (`noel`, `animaux`, `dinosaures`) ; **pas de slug ni d'identifiant
   personnel** (règle 2 en tête d'`analytics.ts`).
2. La navigation ne doit jamais attendre ni dépendre de l'envoi (règle 1 du même fichier) : un clic sans Umami ou avec
   un bloqueur mène à `/creer` exactement comme aujourd'hui.
3. Ajouter `creer-clique` à la ligne `conversions:` de trait-de-famille dans `_pilotage/sites.yml` **n'est pas au dev** :
   le dev l'indique dans « Retour dev », le chef d'orchestre l'ajoute.

## Critère de fin (vérifiable par le dev, seul)

- [ ] `git grep -n '"creer-clique"' src` : présent dans le type `Evenement` et à chaque appel ; `git grep -n 'href="/creer"' src`
      listé dans le Retour dev avec, pour chaque occurrence, l'origine envoyée (ou la raison de ne pas l'instrumenter, ex. `/merci`).
- [ ] En local (`pnpm build && pnpm start`, après T-018 pnpm ; `npm` sinon), avec un `window.umami` factice injecté par la
      console ou un test : un clic sur « Essayer avec ma photo » d'une fiche Noël appelle `track("creer-clique", { origine:
      "fiche-coloriage", theme: "noel" })` et la page `/creer` s'affiche.
- [ ] Sans `window.umami` (sonde absente), le même clic mène à `/creer` sans erreur console.
- [ ] `tsc --noEmit`, `eslint .` et `next build` verts.
- [ ] Après MEP (chef d'orchestre) : un clic réel depuis une fiche en ligne fait apparaître `creer-clique` dans
      `umami-digest.js trait-de-famille` dans l'heure.

## Hors périmètre

- Aucun changement de texte, de place ou de style du bouton : on mesure l'existant, on ne l'optimise pas (ce serait un pari
  à part, après lecture du chiffre).
- Pas d'événement sur `/creer` lui-même (`photo-deposee` existe déjà), pas d'outil d'analyse en plus d'Umami.
- Pas de touche au paywall, à Stripe, aux prix affichés.

## Prérequis

Aucun (T-018 pnpm est en file : si elle est passée, commandes en pnpm).

## À consigner dans journal.md

- Date et commit de MEP, vérifiés en ligne.
- La liste des origines instrumentées (fichier → origine).
- Baseline à la MEP : visites des pages `/coloriages/*` et `photo-deposee` sur les 28 j précédents (Umami), pour que la
  revue du 2026-12-31 lise le taux sur une fenêtre propre.

---

## Retour dev

*(rempli par le dev, en doing/ ou review/ — fait, partiellement fait, bloqué, abandonné ; ce qui s'est révélé faux dans le ticket ; ce que le PM ne peut pas voir)*

## Validation PM

*(rempli par pm-lead au passage en done/ ou au renvoi en todo/)*

## Clos par le chef (2026-11-30)

Absorbé par T-021 (événement creer-clique avec origines, en ligne le 30/11, 131a6b6). Aucun code propre à ce ticket.
