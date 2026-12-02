# Idée : album de coloriage imprimé — dossier du 2026-12-02

Séance d'idée produit (pm-lead) : pm-market, pm-finance, pm-seo, un expert de faisabilité sur le code et le Comptable,
chacun sans voir les autres avis. Ce dossier n'est ni une décision ni un ticket : le chef d'orchestre le fait trancher par `/conseil`.

## Résumé en 10 lignes

1. **Verdict : on le fait autrement.** Le PDF d'abord, l'imprimé seulement si le PDF se vend. Rien ne se construit avant le gel de mi-décembre.
2. **Le marché existe, mais il est déjà pris.** Cinq sites français vendent ce produit (Everfold, MemoryPencil, Linnia, Révéla, Colorie ma photo) : de 14,99 à 64,99 € l'imprimé, de 5,90 à 19,99 € le PDF.
3. **Ce qui tue l'idée, c'est le trafic, pas le produit.** Le site a fait 44 clics en 96 jours, presque tous sur des coloriages gratuits, et une seule vente. On ne sort sur aucune requête d'achat.
4. **Noël 2026 est perdu pour l'imprimé.** Les concurrents prennent leurs dernières commandes entre le 03 et le 08/12, et le site gèle ses déploiements mi-décembre.
5. **Notre seul angle à nous** : mélanger dans un même album les photos du client et les dessins de notre catalogue. Aucun des cinq ne le fait, d'après une vérification partielle.
6. **Premier pas** : un « album PDF » composable (couverture au prénom, 12 à 24 pages mêlant photos et catalogue) vendu 9,90 / 14,99 €. On ajoute un bouton « version imprimée : prévenez-moi » qui compte les clics, et une page `/livre-coloriage-personnalise`. Il faut **environ 5 tickets**, contre **environ 14** pour l'imprimé.
7. **L'imprimé, s'il vient** : un carnet souple A4 de 24 pages à **24,90 € livré**. Coût complet estimé à **environ 14 €**, soit une marge d'environ 6 à 9 € selon la TVA (20 % ou 5,5 %). En relié 32 pages : 44,90 €, coût d'environ 27 €, marge d'environ 10 à 15 €. **Aucun de ces coûts n'est un devis.**
8. **Seuil pour lancer l'imprimé** : 10 albums PDF vendus, ou 3 précommandes payées plus au moins 30 inscrits, en 28 jours, à juger avant le 15/02/2027. C'est la date qui permet de viser la fête des grands-mères (07/03/2027), sinon la fête des mères (30/05).
9. **Deux risques techniques à lever avant tout imprimé** :
   - la résolution réelle (environ 118 ppp utiles, agrandis 4 fois) ;
   - le volume de stockage des originaux, déclaré mais jamais vérifié.
10. **Ce qui revient à Romain** : les CGV de vente d'un bien physique, le régime de TVA, un compte et un devis chez un imprimeur, et la levée éventuelle de la clause de gel D-007.

---

## 1. L'idée telle que Romain l'a dite

> « Proposer la fabrication d'albums de coloriage. L'utilisateur choisit le coloriage de chaque page de l'album (ses
> photos détourées, ou des dessins de notre catalogue) ; on lui imprime et on lui livre l'album. » (02/12/2026)

Le contexte au 02/12 :
- **Stripe** est en ligne depuis le 30/11, avec une vente.
- **Les packs** coûtent 2,99, 6,99 et 14,99 € et donnent un PDF A4 (331 ppp affichés).
- **Le « livre PDF »** est déjà prévu en phase 3 de l'objectif business.
- **D-007** : si le site fait moins de 10 clics par semaine au 15/12, il gèle jusqu'à l'été 2027 (ROADMAP, « Décidé par le conseil »).

## 2. Le marché et la concurrence (pm-market, pm-seo)

**Concurrents relevés le 02/12/2026**, sur leurs pages publiques :

| Acteur | Imprimé | PDF | Détail |
|---|---|---|---|
| Everfold (everfold.fr) | 14,99 € (prix barré 22 €) pour 16 photos, +0,30 € par page, jusqu'à 80 pages | — | Imprimé dans l'UE. Premier sur Bing pour « livre de coloriage personnalisé ». C'est le plancher de prix. |
| MemoryPencil (memorypencil.com) | 29,99 € (6 photos, souple), 44,99 € (12, rigide), 64,99 € (24) ; livraison offerte | 6,99, 11,99, 19,99 € | Photo couleur en regard de chaque page |
| Linnia (linnia.fr) | 29,90 € (16 à 24 pages), 20 € le livre suivant ; port 7 € | 6,90 € | Délai de 9 à 13 jours ouvrés ; dernière commande pour Noël le 03/12 (le 08/12 en express à 15,90 €) |
| Révéla (revela-coloriages.fr) | 24,90, 34,90, 44,90 € (5, 10, 15 coloriages, agrafé) ; titre en option à 1,90 € | PDF offert | Première page dessinée avant paiement, « garantie ressemblance » |
| Colorie ma photo (coloriemaphoto.fr) | — | 7,90 € (5,90 € au Black Friday) | Mini-livre |

S'y ajoutent les convertisseurs gratuits (Fotor, mimi-panda, portraitart…), Etsy (qui a une page « marché » dédiée),
Amazon, Lulu et Pixartprinting. Photobox et myposter achètent déjà de la publicité sur ces requêtes.

**Ce que nous n'avons pas vérifié** :
- les acteurs étrangers et les offres Etsy en détail ;
- Cewe, Lunii, Hurrah et Wonderbly ;
- si ces cinq sites vendent vraiment (un prix affiché ne prouve pas un volume) ;
- les résultats Google (Bing seulement).

**Demande de recherche.** Aucun volume mesuré, faute d'outil. L'estimation de pm-seo, **non vérifiée**, est de quelques
centaines de recherches par mois en France, avec un pic en décembre.
- Les mots-clés qui portent une intention d'achat sont « livre de coloriage personnalisé » et « coloriage personnalisé photo ».
- « Album de coloriage personnalisé » ramène vers des livres photo : c'est le mauvais mot-clé.
- « Cahier de coloriage prénom » attire une intention gratuite.

**Notre GSC** (export du 30/11, 96 jours) : 98 % des impressions vont aux pages de coloriages gratuits (3 912
impressions, 44 clics). L'intention « photo vers coloriage » est presque absente (34 impressions sur `/`, 3 sur `/creer`).

**Clients et occasions.** Le client type est un parent qui offre l'album aux grands-parents, ou un grand-parent qui
l'offre à l'enfant. Les prochaines occasions :
- la fête des grands-mères, le 07/03/2027 ;
- la fête des mères, le 30/05/2027 ;
- la fête des pères, le 20/06/2027 ;
- Noël 2027.

## 3. Coût de revient et marge (pm-finance)

| Format | Impression | Port France | Réimpressions et SAV | **Coût complet** | Prix TTC | Marge nette (TVA 5,5 % / 20 %) |
|---|---|---|---|---|---|---|
| A4, 24 p, souple | ~6,5 € | ~6,5 € | ~1 € | **~14 €** | 24,90 € | ~9 € / ~6 € |
| A4, 32 p, souple | ~7,5 € | ~6,5 € | ~1 € | **~15 €** | 29,90 € | ~12,6 € / ~9,2 € |
| 32 p, relié | ~18–19 € | ~8 € | ~1,5 € | **~27 €** | 44,90 € | ~14,6 € / ~9,5 € |
| Album PDF | 0 | 0 | 0 | génération modèle par page (≈ 0 € facturé à ce jour) | 9,90 / 14,99 € | ≈ prix HT moins les frais Stripe |

**Chiffres vérifiés** (relevés le 02/12) :
- **Blurb** (blurb.fr/pricing) : livre noir et blanc 20×25 souple de 24 pages à 10,79 €, relié à 18,19 €.
- **Prodigi** : magazine à partir de £3.75 HT hors port, fabriqué dans l'UE, avec API.
- **La Poste** : lettre suivie de 250 g à 5,74 € (6,26 € en 2027).
- **Stripe** : 1,5 % + 0,25 €.
- **Droit de rétractation** : il **ne s'applique pas** à un bien « nettement personnalisé » (art. L221-28 3° du Code de la
  consommation). La garantie de conformité de 2 ans, elle, s'applique.

**Hypothèses** :
- le prix exact en A4 chez Prodigi, Lulu et Gelato, dont les calculateurs ne s'ouvrent pas sans compte ;
- le port facturé par l'imprimeur (5 à 9 €) ;
- le taux de TVA : 5,5 % si l'album est un livre à colorier (code douanier 4903), 20 % sinon ;
- le taux de réimpression.

**Seuil de rentabilité de l'imprimé.** Il faut environ 14 tickets. À 300 € la journée (chiffre d'illustration, **non
retenu par Romain**), cela représente 170 à 500 albums. **Le site a fait une vente en tout.**

## 4. Faisabilité dans le code (expert, lecture seule)

**Ce qui existe déjà** :
- **conversion** : `src/app/api/generate/route.ts`. Le « détourage » n'y est qu'un prompt (`removeBackground`) : il n'y a pas de masque, et un visage peut changer ;
- **catalogue** : `src/lib/coloriages/themes.ts`, 89 sujets ;
- **préparation à l'impression** : `src/lib/server/impression.ts` (A4, 3508 px, 16 gris) ;
- **PDF multi-pages** : `src/lib/pdf.ts` (`buildColoringPackPdf`, `buildColoringCardPdf`), **générés dans le navigateur** ;
- **paiement** : Stripe et crédits (`checkout`, `webhook`, `grantCredits`).

**Ce qui manque, en tickets d'un jour** :

| Brique | Album PDF | Album imprimé |
|---|---|---|
| Éditeur : choix et ordre des pages, œuvres payées et catalogue | 1 | 1 |
| Couverture au prénom | 1 | 1 |
| PDF généré côté serveur | 1 | 1 |
| Achat (produit Stripe ou crédits) et téléchargement sécurisé | 1–2 | — |
| Fichier pour l'imprimeur : fond perdu 3 mm, PDF/X, couverture avec dos | — | 2–3 |
| Stripe pour un bien physique : adresse, port, TVA | — | 2 |
| Table `commandes` et webhook de statut de l'imprimeur | — | 2 |
| API d'impression (Gelato, Lulu ou Prodigi) et URL signée du PDF | — | 2–3 |
| Suivi de commande et e-mails | — | 2 |
| Admin des commandes | — | 1 |
| **Total** | **≈ 5** | **≈ 14 (15 à 18 jours)** |

**Ce qui pourrait tuer l'imprimé côté technique** :
1. **La résolution réelle.** Le modèle sort environ 864×1248 px, soit environ 118 ppp utiles, agrandis 4 fois (lanczos). Ça
   suffit pour un trait de coloriage sur une imprimante maison, mais ce n'est pas prouvé en impression offset ou numérique
   pro. Il faut **une épreuve papier avant de vendre quoi que ce soit**.
2. **Le stockage** (`STOCKAGE_DIR`) : le volume est déclaré, jamais vérifié. Un album qu'on ne peut pas réimprimer après un redéploiement est un défaut grave.
3. **Le pied de page de marque** sur chaque page (`dessinerPage`) : il faudra pouvoir le retirer dans un album.
4. **Le coût modèle** : une génération par page, facturée avant le paiement.

## 5. L'avocat du « ne pas faire » (Comptable)

- On ne code rien de l'imprimé avant le gel.
- La demande n'est même pas prouvée pour le produit numérique : sur 28 jours au 30/11, 427 visites, 1 photo déposée,
  2 aperçus et 1 paiement.
- L'imprimé ajoute trois coûts que personne n'a chiffrés : les CGV d'un bien physique (toujours « [à compléter] »), un
  prestataire, et le SAV des colis.
- **Seuil** : on ne construit l'imprimé qu'avec 10 précommandes payées en 28 jours, servies à la main, à un prix dont la
  marge est positive sur un devis réel. Une liste d'attente seule ne compte pas : il faut au moins 30 inscrits **et** 3 paiements.
- **Pronostic** : `paiement-reussi` sera au plus de 3 sur 28 jours au 15/12/2026. Le goulot est le trafic.

## 6. Synthèse pm-lead

### Ce qui tue l'idée telle qu'elle est dite

1. **Pas de trafic acheteur.** Cinq spécialistes ont la requête exacte dans leur titre, nous n'avons aucune autorité, et
   on n'achète ni liens ni publicité (règle du 01/12). L'imprimé ne change rien à ce goulot.
2. **Le prix plancher d'Everfold** (14,99 € l'imprimé) écrase tout album à 29,90 € qui ne se distingue par rien de visible.
3. **14 tickets et un SAV physique** pour un site à une vente, alors que la clause D-007 peut le geler jusqu'à l'été 2027.
4. **La qualité d'impression n'est pas prouvée** (118 ppp natifs).

### Ce qui l'améliore

- **L'album PDF d'abord.** C'est le « livre PDF » de la phase 3, il réutilise crédits, PDF et catalogue, et ne demande ni logistique, ni TVA de bien, ni CGV physiques.
- **Les pages mixtes**, photos et catalogue : c'est notre seul angle propre.
- **La couverture au prénom.** Les concurrents la facturent de 1,90 à 3,90 € ; chez nous elle est incluse.
- **La carte ou le bon cadeau « album à composer »** (phase 3) : les grands-parents l'offrent, les parents le remplissent.
- **Le carnet souple avant le relié.** Le carnet coûte deux fois moins cher à fabriquer et colle au prix de 24,90 € livré.
- **Une épreuve papier avant la vente** : un exemplaire commandé en test, à la charge de Romain.
- **À écarter** : l'abonnement (personne n'a encore acheté deux fois) et Noël 2026.

### Le premier pas le moins cher qui prouve la demande

Après le gel, au premier déploiement de janvier 2027 :
1. **L'album PDF composable** à 9,90 € (12 pages) et 14,99 € (24 pages) : pages mixtes, couverture au prénom, environ 5 tickets.
2. **Sur la page de l'album**, un bouton « version imprimée à 24,90 € livrée : prévenez-moi » qui compte les clics et les
   e-mails, sans aucun code d'impression.
3. **Une page `/livre-coloriage-personnalise`** sur la requête d'achat, qui sert en même temps de test SEO.
4. **Le jugement, au 15/02/2027.** On lance l'imprimé avec **≥ 10 albums PDF vendus** en 28 jours, **ou ≥ 3 précommandes
   payées et ≥ 30 inscrits**. Les premières commandes imprimées sont alors **servies à la main** : commande passée chez
   l'imprimeur par l'interface web, sans API. On ne développe l'intégration qu'au-delà de 10 commandes par mois.

**Variante encore plus petite, sans aucun code** : vendre « l'album PDF » à la main, par un lien de paiement Stripe et un PDF
assemblé hors site. Elle ne se justifie que si le gel D-007 tombe le 15/12 et bloque tout ticket.

### Prix cible et marge

| | Prix | Coût estimé | Marge | Statut |
|---|---|---|---|---|
| Album PDF 12 p | 9,90 € | ≈ 0,40 € (Stripe) + génération | ≈ 7,8 € HT | coût modèle **non vérifié** |
| Album PDF 24 p | 14,99 € | ≈ 0,50 € + génération | ≈ 12 € HT | idem |
| Carnet imprimé A4 24 p, livré | 24,90 € | ≈ 14 € | ≈ 6 à 9 € | **hypothèse** : pas de devis, TVA inconnue |
| Relié 32 p, livré | 44,90 € | ≈ 27 € | ≈ 10 à 15 € | **hypothèse** |

## 7. Ce qui revient à Romain (engagements, aucun n'est pris)

- 💶 **Une épreuve papier** : un album test commandé chez un imprimeur (Prodigi, Gelato ou Lulu) avant toute vente imprimée. C'est une dépense, et il faut un compte.
- 🔑 **Un compte imprimeur et un devis réel** (A4, 24 pages, noir et blanc, port France compris).
- ⚖️ **Les CGV de vente d'un bien physique** : livraison, garantie de conformité, exclusion de la rétractation pour un bien
  personnalisé. Les CGV actuelles sont « [à compléter] ».
- ⚖️ **Le traitement de photos d'enfants par un imprimeur tiers** (RGPD) : à prévoir dans la politique de confidentialité.
- 💶 **Le régime de TVA** : franchise ou TVA facturée, et taux de 5,5 % ou 20 % pour un livre à colorier.
- **Si l'on veut viser la fête des grands-mères** alors que le site fait moins de 10 clics par semaine au 15/12 : il faut un
  veto ou une révision de la clause de gel de D-007, par `/conseil` puis Romain.
- 📒 **Finance** (demande de pm-finance) : inscrire la vente du 30/11 dans `_pilotage/finance/revenus.csv`, et fixer un tarif
  journalier pour valoriser le temps de dev.
