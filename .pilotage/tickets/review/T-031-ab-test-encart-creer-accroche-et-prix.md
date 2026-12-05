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

- [x] Tests : sur 10 000 tirages simulés, chaque facteur est à 50 % ± 2 % et les deux sont indépendants ; le cookie
      existant est relu (même cellule à la visite suivante).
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

**Fait** (2026-12-05), branche `ticket/T-031` : aeb470f, b5c4945, 178bc2d. Niveau de revue : complet.

**Preuves des critères de fin**
- **Tirage.** `pnpm test` : 35/35 verts. Sur 10 000 tirages à graine fixe :
  - chaque facteur est à 50 % ± 2 % ;
  - chaque cellule est à 25 % ± 2 % ;
  - le χ² d'indépendance est < 3,84.
  
  Le cookie existant est relu à la visite suivante (`tests/ab-encart.test.ts`).
- **Rendu des 4 cellules** (`renderToStaticMarkup(EncartCreer)`) :
  - les textes sont ceux du ticket ;
  - aucun « € » en S, le prix est présent en P ;
  - la ligne Noël est gardée en B ;
  - la relance suit les deux facteurs.
- **Cache et SEO.** La cellule est choisie côté client après l'hydratation ; le HTML serveur est toujours A-P (testé).
  - J'ai comparé le HTML de main et de la branche sur 4 pages :
    - `/coloriages/noel/sapin-de-noel`,
    - `/coloriages/noel/pere-noel`,
    - `/coloriages/dinosaures/t-rex`,
    - le hub `/coloriages/noel`.
  - Après normalisation des hashes de chunks, seul le buildId diffère : title, meta, H1 et contenu sont identiques.
  - Chrome headless sur 6 profils neufs : les cellules varient (A-P, B-P, A-S…), et un même profil garde sa cellule à la 2e visite.
- **Événements.**
  - `encart-vu` part avec {variante, origine}, une fois par page, détecté par IntersectionObserver. Il attend la sonde Umami 10 s au plus.
  - `variante` est posée par `suivre` (`src/lib/analytics.ts`) sur creer-clique, photo-deposee, generation-reussie et paiement-reussi. Un test de `suivre` couvre chaque événement.
- **Typecheck et build.** `pnpm typecheck` est vert. `pnpm build` est vert sur 178bc2d (33 pages, avec seulement l'avertissement Sentry/OpenTelemetry déjà présent).

**Écarts et interprétations, pour le valideur**
- **creer-clique ne porte la variante que pour les origines de l'encart** (fiche-encart, hub-encart, apres-telechargement), même si le visiteur a un cookie.
  - C'est un écart à la lettre du Quoi §3 (« lue dans le cookie »), retenu par la revue du tour 1. Sans lui, les clics header d'un visiteur tiré gonflent le numérateur du taux clic / vu.
  - photo-deposee, generation-reussie et paiement-reussi restent à la lettre : ils portent la variante du visiteur, quelle que soit l'origine (intention de traiter).
  - Le script le dit à la lecture : comparer ces colonnes entre cellules, sans les diviser par creer-clique.
- **Le cookie est reposé à chaque visite.** Les 60 j deviennent glissants, parce que Safari ITP plafonne à 7 j les cookies posés en JS.
- **Si le cookie est refusé**, l'encart affiche la cellule tirée mais n'émet pas `encart-vu` : le clic ne pourrait pas lui être attribué.
- **`vitest.config.mts`** gagne `oxc: { jsx: { runtime: "automatic" } }`, nécessaire pour tester le composant.

**Pour le chef**
- Ajouter `encart-vu` à `conversions:` de trait-de-famille dans `_pilotage/sites.yml` (Quoi §4).
- **Lecture du résultat** : `node scripts/ab-encart.mjs --config <umami.json> [--depuis 2026-12-06] [--json]`, ou bien les variables UMAMI_URL, UMAMI_API_KEY et UMAMI_WEBSITE_ID.
  - Le script n'a **jamais tourné contre l'Umami réel** : je n'ai pas accès aux secrets.
  - Il contrôle la forme de la réponse et échoue franchement si elle diffère.
  - À rejouer une fois après la MEP.
- ⚖️ Le cookie `tdf_ab_encart` est posé sans consentement. Un cookie d'A/B test n'est pas exempté d'office par la CNIL : c'est à faire trancher dans `a-faire-romain.md`.
- Le commentaire de `src/app/layout.tsx:8-9` (« sans cookie ni donnée personnelle ») est devenu faux. Je ne l'ai pas touché : hors périmètre.

Revue adversariale du 2026-12-05 : 22 défauts rapportés, 3 retenus et corrigés, 11 mineurs notés, 1 hérité remonté au PM, 7 réfutés.

Les 3 retenus :
1. Tour 1 : la variante partait sur les clics header.
2. Tour 1 : `encart-vu` était perdu avant la sonde.
3. Tour 2 : la lecture du script mélangeait deux populations. C'est corrigé par une note de lecture ; le contre-expert a écarté le sessionStorage, contraire au Quoi §3.

- **Mineurs** :
  - En S, le prix s'affiche un instant après l'hydratation, avec un léger CLS.
  - Le cookie est posé sans consentement.
  - Le commentaire de layout.tsx est devenu faux.
  - Le script n'a pas été lancé contre l'API réelle.
  - creer-clique s'écarte de la lettre du ticket (voir plus haut).
  - Cookie refusé : corrigé.
  - Safari ITP : corrigé.
  - `encart-vu` est perdu si Umami met plus de 10 s à charger, alors que le clic est compté. Le gonflement est léger et identique dans toutes les cellules.
- **Hérité** : la section « Mesure d'audience » de `/confidentialite` est encore `[à compléter]` (`src/app/(legal)/confidentialite/page.tsx:46-50`), à lier à T-030.

**Ce que le PM ne voit pas**
- `pnpm lint` est aussi cassé sur main (eslint-plugin-react-hooks introuvable).
- `.next/server` appartient à root, ce qui fait échouer `pnpm build` en place. J'ai buildé dans un worktree.
