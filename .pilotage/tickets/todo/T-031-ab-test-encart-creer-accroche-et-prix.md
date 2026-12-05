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

- [ ] Tests : sur 10 000 tirages simulés, chaque facteur est à 50 % ± 2 % et les deux sont indépendants ; le cookie
      existant est relu (même cellule à la visite suivante).
- [ ] Rendu des 4 cellules (test de composant ou HTML) : les textes ci-dessus, aucun prix dans S, prix présent dans P.
- [ ] Aucune différence de rendu côté serveur qui casse le cache : la cellule est choisie côté client, ou bien la
      page reste identique pour Google (`<title>`, meta, H1, contenu hors encart inchangés, à comparer entre main et la
      branche sur 3 fiches).
- [ ] Événements : `encart-vu` et la propriété `variante` sur les 4 autres événements, vérifiés dans le code et par un
      test de `suivre`.
- [ ] Suite de tests, typecheck et build verts.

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
