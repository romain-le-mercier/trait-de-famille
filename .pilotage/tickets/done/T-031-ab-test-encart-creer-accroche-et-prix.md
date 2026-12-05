# T-031 — A/B : tester l'accroche et le prix de l'encart « Créer » sous les téléchargements

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **pari** : si l'encart sous les téléchargements dit « Transforme ta photo de famille en dessin » (avec ou sans prix), la part des encarts vus suivis d'un clic `creer-clique` passe de ~1,3 % à ≥ 3 %, jugée au 2027-01-04 |
| Chantier roadmap | Vente Noël (Romain, 30/11 et 05/12) |
| KPI visé | Ventes Stripe 28 j (KPI nord) via l'entonnoir : creer-clique → photo-deposee → generation-reussie → paiement-reussi |
| Créé le | 2026-12-05 par le chef d'orchestre, demande de Romain |
| Estimation | < 1 jour |
| Niveau de revue | complet |
| Prérequis | aucun |

## Pourquoi

Romain, le 05/12 : « le call to action n'engage pas assez […] on a des téléchargements mais aucune génération, même
gratuite ». Les chiffres lui donnent raison : sur 28 j au 2026-12-05 (conversions.js), il y a eu **522
coloriage-telecharge** pour **7 creer-clique**, **4 photo-deposee**, **1 generation-reussie** et 1 paiement-reussi.
L'encart (`src/components/coloriages/OffreCreer.tsx`, origines fiche-encart, hub-encart et apres-telechargement) dit
« Le même dessin, avec tes enfants dedans » (ou « Pour Noël, offre un coloriage de ta famille ») et donne le prix
(« Aperçu gratuit, puis X € »), avec un bouton « Essayer avec ma photo ». GlitchTip ne montre aucune erreur depuis le
28/11 : les visiteurs ne cliquent pas, la génération ne plante pas.

**Pourquoi un plan 2×2 et pas une variante par idée** : 7 clics en 28 j, c'est très peu. Quatre variantes comparées
une à une ne donneraient rien avant Noël. Avec deux facteurs croisés, chaque facteur se juge sur **la moitié** du
trafic, pas sur un quart : l'accroche (actuelle contre « Transforme ta photo de famille en dessin ») et le prix
(affiché ou non).

## Quoi

1. **Deux facteurs tirés indépendamment** à la première visite (50/50 chacun), gardés dans un cookie first-party
   (durée 60 j, sans donnée personnelle), donc 4 cellules :
   - accroche **A** = textes actuels (bouton « Essayer avec ma photo ») ; accroche **B** = titre « Transforme ta photo de
     famille en dessin », sous-titre « Envoie une photo, on la dessine au trait. », bouton « Transformer ma photo ».
     Sur les fiches Noël, B garde la ligne de carte de Noël (`LIGNE_CARTE_NOEL`) ;
   - prix **P** = la phrase de prix actuelle ; prix **S** = sans prix (« Aperçu gratuit, en une minute. »). Le prix reste
     affiché sur `/creer` et avant tout paiement : ne rien changer au tunnel.
   - Le texte de relance après téléchargement (« Ton coloriage se télécharge. ») suit les mêmes deux facteurs.
2. **Dénominateur** : un nouvel événement Umami `encart-vu`, émis une fois par page quand l'encart entre à l'écran
   (IntersectionObserver), avec `variante` (« A-P », « A-S », « B-P », « B-S ») et `origine`.
3. **Suite de l'entonnoir** : `creer-clique`, `photo-deposee`, `generation-reussie` et `paiement-reussi` portent la
   propriété `variante` lue dans le cookie (absente si le visiteur n'en a pas).
4. Ajouter `encart-vu` à `conversions:` de trait-de-famille dans `_pilotage/sites.yml` est à faire par le chef, pas par le
   dev ; le signaler au Retour dev.
5. Un moyen de lire le résultat : une commande ou un script (par exemple `scripts/ab-encart.ts` qui interroge l'API
   Umami par la clé déjà en variable d'environnement du site, ou les instructions pour `umami-digest.js`) qui donne par
   facteur et par cellule : encart-vu, creer-clique, photo-deposee, generation-reussie, et le taux clic / vu.

## Critère de fin (vérifiable par le dev, seul)

- [x] Tests : sur 10 000 tirages simulés, chaque facteur est à 50 % ± 2 % et les deux sont indépendants ; ~~le cookie
      existant est relu (même cellule à la visite suivante)~~ **la variante suit l'URL** (consigne du chef d'orchestre,
      2026-12-05 : plus aucun stockage chez le visiteur, voir Retour dev).
- [x] Rendu des 4 cellules (test de composant ou HTML) : les textes ci-dessus, aucun prix dans S, prix présent dans P.
- [x] Aucune différence de rendu côté serveur qui casse le cache : la cellule est choisie côté client, ou bien la
      page reste identique pour Google (`<title>`, meta, H1, contenu hors encart inchangés, à comparer entre main et la
      branche sur 3 fiches).
- [x] Événements : `encart-vu` et la propriété `variante` sur les 4 autres événements, vérifiés dans le code et par un
      test de `suivre`.
- [x] Suite de tests, typecheck et build verts.

## Hors périmètre

- Le hero et le CTA final de l'accueil (`Hero.tsx`, `FinalCta.tsx`), le tunnel `/creer` et `/apercu`, le prix lui-même.
- Une librairie d'A/B ou un service tiers (aucune dépense).
- Changer les textes de la page `/creer`.

## À consigner dans journal.md

- Date et commit de MEP, vérifiés en ligne ; une cellule de chaque vue en ligne (cookie forcé).
- La commande de lecture du résultat.

## Jugement (chef d'orchestre)

Le 2027-01-04, ou plus tôt si chaque moitié a ≥ 400 `encart-vu`. Un facteur gagne si son taux clic / vu est ≥ 1,5 fois
celui de l'autre moitié avec ≥ 10 clics de son côté ; la version gagnante devient le texte unique. Sinon, garder A-P et
écrire « non concluant ». Lire aussi photo-deposee et generation-reussie par cellule : un texte qui fait cliquer sans
faire déposer de photo ne gagne pas. Umami ne prouve pas que le trafic est humain : comparer les cellules entre elles,
jamais en audience absolue.

## Retour dev

**Fait** (2026-12-05), branche `ticket/T-031` : aeb470f, b5c4945, 178bc2d, puis af5cd0f et a9bf824. Revue complète en
2 tours sur la version avec cookie, puis revue légère sur le delta « sans cookie ».

**Changement demandé par le chef d'orchestre après la 1re livraison (2026-12-05)**

Le cookie `tdf_ab_encart` est retiré plutôt que de faire trancher Romain. Plus aucun stockage chez le visiteur : ni
cookie, ni localStorage, ni sessionStorage, car ePrivacy les couvre tous. Concrètement :
- La cellule est tirée **à chaque affichage** de l'encart, côté client.
- Elle voyage dans l'URL (`?v=B-S`) le long du tunnel :
  1. le clic sur l'encart mène à `/creer?v=` ;
  2. `/creer` mène à `/apercu?v=`, et le lien retour « Changer de photo » la garde aussi ;
  3. `/apercu` mène à `/debloquer?v=` et à `/connexion?next=<encodé>` ;
  4. `/debloquer` envoie un POST `/api/checkout` avec `variante`. La valeur est contrôlée contre la liste fermée, puis renvoyée dans le `success_url` Stripe : `/merci?session_id=…&v=`.
- Les événements qui portent la cellule :
  - photo-deposee, generation-reussie et paiement-reussi la portent quand l'URL a `?v` ;
  - creer-clique la reçoit de `BoutonCreer`, c'est-à-dire seulement au clic sur l'encart.
- **Ce qui change**
  - Un visiteur qui revient peut voir un autre texte. C'est acceptable à notre volume, selon le chef.
  - Un parcours interrompu puis repris par une autre entrée perd sa cellule.
  - Les colonnes en aval se lisent désormais comme des étapes après un clic sur l'encart. Le script le dit.
  - Le commentaire `src/app/layout.tsx:8-9` (« sans cookie ») redevient vrai.
  - La question ⚖️ du consentement n'a plus d'objet.
- Le critère de fin n°1 est reformulé ainsi en conséquence (barré plus haut).

**Preuves des critères de fin**

- **Tirage.** `pnpm test` : 38/38 verts.
  - Sur 10 000 tirages à graine fixe : chaque facteur est à 50 % ± 2 %, chaque cellule à 25 % ± 2 %, et le χ² d'indépendance est < 3,84.
  - **La variante suit l'URL** : `lireVarianteUrl` et `avecVariante` sont testés (`?v` ou `&v`, ancre gardée, `{CHECKOUT_SESSION_ID}` intact, valeur trafiquée ignorée).
  - La suite de l'entonnoir porte la cellule de l'URL, et rien sans `?v`.
  - Un test échoue si le code de l'A/B touche `document.cookie`, `localStorage` ou `sessionStorage`. Le faux `document.cookie` lève à tout accès.
- **Rendu des 4 cellules** (`renderToStaticMarkup(EncartCreer)`) :
  - les textes du ticket s'affichent ;
  - aucun « € » en S, le prix est présent en P ;
  - la ligne Noël est gardée en B ;
  - la relance suit les deux facteurs.
- **Cache et SEO.**
  - La cellule est tirée côté client après hydratation. Le HTML serveur est toujours A-P, avec un lien `/creer` nu (testé), et le lien retour reste nu côté serveur (testé).
  - `/creer` a un canonical `/creer` ; `/apercu`, `/debloquer` et `/merci` sont en noindex.
  - Comparaison du HTML de main et de la branche (version cookie, même rendu serveur) sur `/coloriages/noel/sapin-de-noel`, `/coloriages/noel/pere-noel`, `/coloriages/dinosaures/t-rex` et le hub `/coloriages/noel` : seul le buildId diffère.
- **Événements.**
  - `encart-vu` part avec {variante, origine}, une fois par page (IntersectionObserver). Il attend la sonde Umami 10 s au plus.
  - `variante` est présente sur creer-clique (`BoutonCreer`, testé), photo-deposee, generation-reussie et paiement-reussi (`suivre`, testé).
- **Typecheck et build.** `pnpm typecheck` est vert. `pnpm build` est vert sur a9bf824 : 33 pages, seul l'avertissement Sentry/OpenTelemetry, qui existait déjà.

**Pour le chef**
- `encart-vu` dans `conversions:` de `sites.yml` : le chef s'en charge, selon son message.
- **Lecture** : `node scripts/ab-encart.mjs --config <umami.json> [--depuis 2026-12-06] [--json]`, ou bien UMAMI_URL, UMAMI_API_KEY et UMAMI_WEBSITE_ID.
  - Le script n'a **jamais été lancé contre l'Umami réel**, faute d'accès aux secrets. Il contrôle la forme de la réponse.
  - À rejouer une fois après la MEP.
- MEP : pour forcer une cellule en ligne, ouvrir `/creer?v=B-S` puis aller jusqu'à `/apercu` et vérifier `?v=B-S` (il n'y a plus de cookie à forcer). Le texte de l'encart, lui, se tire au hasard : recharger la fiche jusqu'à voir chaque cellule.
- Hérité, hors A/B : `premiereFois()` (`src/lib/analytics.ts`) écrit déjà `tdf:vu:paiement:<session>` en localStorage sur `/merci` pour ne pas compter deux fois un paiement. C'était là avant T-031. Si la règle « aucun stockage » vaut pour tout le site, il faut un ticket.

Revue adversariale du 2026-12-05 (complet, 2 tours, version cookie) : 22 défauts rapportés, 3 retenus et corrigés, 11 mineurs notés, 1 hérité remonté au PM, 7 réfutés.

Revue légère du 2026-12-05 (reviewer-fiabilite, delta « sans cookie ») : 3 défauts rapportés, 2 corrigés, 1 mineur noté.
- Corrigé : les liens retour du tunnel perdaient `?v`. Nouveau `LienRetour` client, qui ajoute la cellule après hydratation.
- Corrigé : le critère n°1 et le Retour dev décrivaient encore le cookie. Ils sont mis à jour ici.
- Mineur : une URL `?v=` rouverte depuis l'historique ou partagée compte une étape sans clic. Le bruit est faible et égal entre les cellules, et c'est écrit dans le script de lecture.

Plusieurs mineurs de la revue complète sont devenus sans objet avec la suppression du cookie : consentement, Safari ITP, cookie refusé, commentaire de layout.

Restent :
- en S, le prix s'affiche un instant après l'hydratation (léger CLS) ;
- le script n'a pas été lancé contre l'API réelle ;
- encart-vu est perdu si Umami met plus de 10 s à charger.

Hérité : la section « Mesure d'audience » de `/confidentialite` est toujours `[à compléter]` (`src/app/(legal)/confidentialite/page.tsx:46-50`). À lier à T-030.

**Ce que le PM ne voit pas**
- `pnpm lint` est cassé sur main aussi : eslint-plugin-react-hooks est introuvable.
- `.next/server` appartient à root, donc le build se fait dans un worktree.
- `vitest.config.mts` a gagné `oxc: { jsx: { runtime: "automatic" } }`.

## Validation PM

Validé le 2026-12-05 par /valider (agent valideur), branche `ticket/T-031` (436bb7c).

Critères rejoués :
- **Tirage et variante dans l'URL** : `pnpm test` donne 38 tests verts ; le code de l'A/B n'accède ni à `document.cookie`, ni à `localStorage`, ni à `sessionStorage`.
- **Rendu des 4 cellules** : couvert par les tests et par le diff de `textesEncart`.
- **Rendu serveur** : A-P avec un lien `/creer` nu ; la cellule est tirée dans un `useEffect`.
- **Événements** : `encart-vu` est émis ; `variante` est portée par creer-clique, photo-deposee, generation-reussie et paiement-reussi ; `/api/checkout` contrôle la variante sur une liste fermée.
- **Typecheck et build** : typecheck vert, build vert dans un worktree.

Réserves du valideur, telles quelles :
- **Journal périmé.** La ligne « livré » cite 178bc2d, « 35 tests verts » et la question cookie/consentement ⚖️, alors que ce cookie a été retiré. La version finale (436bb7c, 38 tests) n'a pas de ligne de livraison à jour. Le chef devra la corriger ou la compléter, et ne pas relayer la question ⚖️ à Romain. *(Ligne « relivré » ajoutée au journal par le dev à la validation.)*
- **`scripts/ab-encart.mjs` jamais lancé contre l'Umami réel.** Je ne peux pas le vérifier non plus : les secrets sont interdits. À rejouer après la MEP, comme le dit le dev.
- **Restent ouverts :** `encart-vu` est perdu si Umami met plus de 10 s à charger. En S, le prix s'affiche un instant après l'hydratation (léger CLS).
- **Hérité, hors ticket :** `premiereFois()` écrit déjà en localStorage sur `/merci`, et la section « Mesure d'audience » de `/confidentialite` est toujours `[à compléter]`. À traiter par un autre ticket.
- **Reste à faire par le chef :** ajouter `encart-vu` à `conversions:` dans `sites.yml`.
- **Reste à faire à la MEP :** vérifier en ligne qu'une cellule de chaque variante s'affiche, et que `?v=` traverse bien `/creer`, `/apercu` et `/debloquer` jusqu'à `/merci`.
