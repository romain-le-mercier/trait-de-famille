# T-021 — Mettre la création avec sa photo en avant sur les pages Noël

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **pari** : si l'offre « ton enfant sur le dessin » se voit au moment du téléchargement au lieu du bas de page, `photo-deposee` passe de 1 à ≥ 10 sur 28 j au 2026-12-27 |
| Chantier roadmap | H0 (offre payante) — première vente le 2026-11-30 (Romain), trafic Noël en hausse jusqu'au 24/12 |
| KPI visé | `photo-deposee` 28 j (Umami) ; `creer-clique` par origine (nouveau, absorbe T-019) ; `paiement-reussi` |
| Créé le | 2026-11-30 par le chef d'orchestre, à la demande de Romain (« revoir la page pour plus mettre en avant la génération de dessin et la vente ») |
| Estimation | < 1 jour |
| Niveau de revue | léger |
| Échéance | **MEP avant le 2026-12-12** (gel des déploiements mi-décembre, pic de trafic Noël jusqu'au 24/12) |

## Pourquoi

Première vente le 2026-11-30 (`paiement-reussi` 1, référent `checkout.stripe.com`). Le trafic Noël est là :
**427 visites sur 28 j, dont 301 venues de Google, et 258 `coloriage-telecharge`** (60 % des visites). Les dix pages les plus vues
sont le hub `/coloriages/noel` et ses fiches (`umami-digest.js trait-de-famille.fr`, 2026-11-30).
Mais le tunnel payant est presque vide : **1 `photo-deposee`, 2 `apercu-vu`, 1 `generation-reussie`** sur 28 j.

Sur une fiche Noël servie (curl du 30/11, `/coloriages/noel/traineau-du-pere-noel`), l'ordre est le suivant :
H1, boutons de téléchargement, partage, quatre sections de texte, huit liens Noël, quatre liens dinosaures.
**`EtSiCetaitToi` n'arrive qu'en dernier** (`src/app/coloriages/[theme]/[slug]/page.tsx:385`).
Sur le hub, il arrive après la grille et le texte par âge (`[theme]/page.tsx:271`).
La personne télécharge en haut de page, puis repart : elle ne voit jamais l'offre. Or c'est elle qui est visée,
puisqu'elle vient d'imprimer un coloriage pour un enfant, en décembre, et cherche une idée de cadeau.

## Quoi

Sur les fiches Noël et le hub Noël (les autres thèmes peuvent suivre le même composant, sans y être obligés) :

1. **Offre visible près du téléchargement.** Juste sous les boutons de téléchargement (fiche) ou juste sous le bouton
   « Télécharger les 12 coloriages » (hub), un encart compact vers `/creer`. Il contient :
   - le prix d'entrée (`formatPrice(PACKS[0].amount)`) ;
   - « aperçu gratuit » ;
   - un angle Noël, par exemple « Offre un coloriage de ta famille pour Noël » ou « Le même dessin, avec tes enfants dedans ».

   Il doit être visible sans scroller sur un mobile de 390 × 844, au moins le début de l'encart et son bouton.
   Le bloc complet `EtSiCetaitToi` (avant/après) reste plus bas, ou remonte : au choix du dev, à justifier.
2. **Relance après le téléchargement.** Au clic sur PDF, PNG, Carte ou Pack, un encart **non bloquant** apparaît
   près du bouton : « Ton coloriage se télécharge. Et si le prochain, c'était ta famille ? » avec un lien vers `/creer`.
   Contraintes :
   - **pas de modale**, ni de pop-up qui couvre le contenu, ni d'interstitiel (Google pénalise les interstitiels sur mobile) ;
   - aucun décalage de mise en page du contenu au-dessus, donc une place réservée ou un toast fixe en bas.
3. **Mesure (reprend le « Quoi » 1 et 2 de T-019, qui est absorbé).** Un événement `creer-clique` est ajouté au type
   `Evenement` de `src/lib/analytics.ts`. `suivre()` l'envoie au clic sur **tout** lien vers `/creer` du site.
   - Sa donnée `origine` prend une valeur d'un ensemble fixe : `fiche-encart` (point 1), `apres-telechargement` (point 2),
     `fiche-bas` (`EtSiCetaitToi`), `hub-coloriage`, `guide`, `header`, `accueil`, `autre`.
   - Sur les fiches et le hub, la donnée `theme` est ajoutée. **Pas de slug ni d'identifiant personnel** (règle 2 d'`analytics.ts`).
   - La navigation n'attend jamais l'envoi et n'en dépend pas (règle 1).
4. Les textes SEO ne bougent pas : title, meta, H1, JSON-LD et les sections de texte des fiches restent tels quels.

## Critère de fin (vérifiable par le dev, seul)

- [ ] En local, sur le HTML rendu de `/coloriages/noel/traineau-du-pere-noel`, le premier `href="/creer"` du `<main>`
      apparaît **avant** le H2 « Conseils d'impression ». Sur `/coloriages/noel`, il apparaît avant la grille des fiches.
      Commande et extrait dans le Retour dev.
- [ ] Capture mobile 390 × 844 (Playwright ou équivalent) des deux pages, sans scroll : l'encart et son bouton sont visibles.
      Chemins des captures dans le Retour dev.
- [ ] Un clic sur « Télécharger en PDF » déclenche le téléchargement **et** l'encart de relance. Aucun élément ne couvre
      le contenu, et la position du H1 ne bouge pas avant et après le clic (mesurée, valeurs dans le Retour dev).
- [ ] `git grep -n '"creer-clique"' src` : le nom est dans le type `Evenement` et à chaque appel. Le Retour dev liste
      chaque occurrence de `git grep -n '"/creer"' src` avec l'origine envoyée, ou la raison de ne pas l'instrumenter.
- [ ] Un clic avec `window.umami` absent mène à `/creer` comme avant (test ou rejeu décrit).
- [ ] `git diff main -- src/lib/themes.ts` : aucun title, meta ou texte de fiche modifié.
- [ ] Tests et build verts, avec le gestionnaire de paquets en place sur main (npm tant que T-018 n'est pas mergé).
- [ ] Après MEP (chef) : à l'origine, l'encart est présent sur 3 fiches Noël et sur le hub ; `creer-clique` remonte dans Umami
      dans les 48 h ; `creer-clique` est ajouté à `conversions:` de `_pilotage/sites.yml`.

## Le pari (ligne dans `_pilotage/tests.md`)

- Départ (`umami-digest.js`, 28 j au 2026-11-30) : `photo-deposee` 1, `apercu-vu` 2, `paiement-reussi` 1, 427 visites.
- Visé : `photo-deposee` ≥ 10 sur les 28 j finissant le 2026-12-27.
- Point d'arrêt : moins de 3 `photo-deposee` au 2026-12-20, malgré plus de 100 `creer-clique`. Dans ce cas, c'est `/creer` qui perd les gens, pas la fiche, et le ticket suivant porte sur `/creer`.

## Hors périmètre

- Prix, packs, paywall, Stripe, filigrane (T-003).
- Nouvel exemple avant/après « Noël » : il faudrait une photo dont on a les droits et une génération payante. On garde l'exemple existant.
- `/creer` lui-même, sauf si le dev y trouve un défaut bloquant : il le dit dans le Retour dev, sans le corriger ici.
- Les guides et l'accueil, au-delà de l'instrumentation du point 3.

## Ce que le dev doit consigner

Commit ; emplacement retenu pour l'encart et pourquoi ; textes exacts de l'encart et de la relance ; liste des `/creer`
instrumentés avec leur origine ; captures mobiles ; dans `journal.md`, la baseline du pari (ci-dessus).

## Retour dev

