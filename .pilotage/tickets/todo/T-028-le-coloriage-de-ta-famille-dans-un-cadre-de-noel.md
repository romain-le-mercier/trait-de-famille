# T-028 — Proposer le coloriage de ta photo dans un cadre de Noël, à l'aperçu et au téléchargement

| | |
|---|---|
| Type | **vision** — la génération devient un objet de Noël : ta famille au trait, dans un cadre de houx, d'étoiles et de sapins, à colorier. Conviction : à Noël on n'achète pas « un coloriage », on achète un cadeau ou une activité de fêtes ; le cadre le montre dès l'aperçu. **À challenger par `/conseil` avant d'entrer en file.** |
| Projet | `trait-de-famille` |
| Chantier roadmap | Vente de Noël (KPI nord réactivé le 30/11 ; Romain le 30/11 : « plus mettre en avant la génération de dessin et la vente ») |
| KPI visé | Ventes Stripe (KPI nord : 10 achats au 15/12) ; usage du cadre parmi les coloriages débloqués |
| Créé le | 2026-12-03 par pm-lead |
| Estimation | 1 jour (si plus : livrer l'aperçu + le PDF A4, laisser la carte à plier) |
| Niveau de revue | complet (touche l'aperçu et le fichier livré après paiement) |

## Pourquoi

Aujourd'hui l'aperçu (`/apercu`) montre un dessin au trait neutre, toute l'année le même ; tout ce qui est « Noël » sur le site est soit gratuit (21 fiches de la bibliothèque), soit découvert après l'achat (carte à plier, T-022/T-023). Le produit payant lui-même n'a rien de Noël. Tunnel sur 28 j au 30/11 : 427 visites, `photo-deposee` 1, `apercu-vu` 2, `paiement-reussi` 1 (Umami, journal T-021) : nos volumes ne permettent pas de chiffrer l'effet d'avance, c'est un pari de conviction, d'où le type vision.

## Quoi

- Un **cadre de Noël statique en tracés** (SVG versionné, dessiné à la main ou sorti une fois de l'outil de génération admin puis figé ; **aucun `<text>` rendu côté serveur** — voir T-025 — et aucun appel au modèle par visiteur).
- Sur `/apercu` : un choix « Classique / Cadre de Noël » qui montre le cadre autour de l'aperçu filigrané (superposition côté navigateur : l'aperçu serveur et le paywall ne changent pas).
- Au téléchargement du coloriage débloqué (PDF A4, `src/lib/pdf.ts`, jsPDF côté navigateur) : la variante avec cadre, le dessin réduit pour y tenir sans être recadré.
- Un événement Umami compté une fois par œuvre et par navigateur, sur le modèle de `carte-perso-telechargee` (ex. `cadre-noel-telecharge`), ajouté à `conversions:` de `sites.yml` **par le chef** à la MEP (pas par le dev).
- Même règle de retrait que `LIGNE_CARTE_NOEL` : une constante, retirée au premier déploiement après le 06/01/2027.

## Critère de fin (vérifiable par le dev, seul)

- [ ] En local, aperçu de test : le choix « Cadre de Noël » affiche le cadre autour de l'aperçu, filigrane toujours visible (capture 390 px et 1280 px) ; l'image servie par `/api/generate` est octet pour octet la même avec ou sans cadre.
- [ ] Le PDF avec cadre d'un coloriage débloqué : 1 page A4, dessin entier (aucun bord coupé, contrôlé sur un dessin portrait et un paysage), PDF ouvert et capture jointe.
- [ ] Le cadre est un fichier versionné sans `<text>` (`grep -c "<text" <fichier>` = 0) et sans police.
- [ ] L'événement part une fois par œuvre et par navigateur (deux clics = 1 envoi), sans identifiant d'œuvre ni donnée personnelle.
- [ ] Le téléchargement « classique » est inchangé (même fichier qu'avant pour la même œuvre) ; build et tests passent.

## Hors périmètre

- Plusieurs cadres, cadres pour d'autres fêtes, cadre personnalisé (prénom, date) : un seul cadre cette saison.
- Toute génération par le modèle par visiteur ; tout changement du filigrane ou du paywall serveur.
- La carte à plier avec cadre (T-022/T-023) : seulement si le jour le permet, sinon ticket suivant.
- Album de coloriage : écarté par Romain le 02/12.

## Prérequis

Passage par `/conseil` (vision). MEP avant le 12/12 (gel mi-décembre), sinon le ticket attend Noël 2027.

## Vision

- **On espère voir** : au 2026-12-27, au moins 30 % des coloriages débloqués téléchargés avec le cadre (événement ÷ `coloriage-debloque`), et `paiement-reussi` ≥ 10 sur 28 j (KPI nord, partagé avec T-021/T-022/T-026/T-027).
- **Jugé le** : 2026-12-27.
- **Arrêt** : sous 15 % de téléchargements avec cadre au 27/12, le cadre est retiré le 06/01 et l'idée ne revient pas en 2027 sans autre signal.

## À consigner dans journal.md

- Date et commit de MEP, vérifiés en ligne.
- Nom exact de l'événement et de la constante de retrait (pour `sites.yml` et le retrait du 06/01).
- Base à la prise : `coloriage-debloque`, `paiement-reussi` 28 j ; poids du fichier cadre ; poids du PDF avec / sans cadre.

---

## Règle de rédaction — secrets

On ne recopie jamais la valeur d'un secret en clair (voir `_pilotage/templates/ticket.md`).

---

## Retour dev

## Validation PM
