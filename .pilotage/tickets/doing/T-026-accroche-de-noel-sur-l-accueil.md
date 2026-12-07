# T-026 — Mettre la création « ta famille en coloriage pour Noël » en tête de l'accueil jusqu'au 6 janvier

| | |
|---|---|
| Type | **pari** — si l'accroche de l'accueil vend la création pour Noël (photo → coloriage, aussi en carte à plier) au lieu d'un énoncé générique, alors `creer-clique` d'origine `accueil` double, et `photo-deposee` suit |
| Projet | `trait-de-famille` |
| Chantier roadmap | Vente de Noël (Décidé le 30/11 : KPI nord réactivé ; Romain : « plus mettre en avant la génération de dessin et la vente ») |
| KPI visé | Ventes Stripe (KPI nord : 10 achats au 15/12) ; étape mesurée : `creer-clique` {origine: accueil} puis `photo-deposee` |
| Créé le | 2026-12-03 par pm-lead |
| Estimation | < 1 jour |
| Niveau de revue | léger |

## Pourquoi

Accueil servi le 03/12 (curl, 118 Ko) : le H1 est « Transforme tes photos en coloriages. », le badge « Aperçu gratuit, en 2 minutes » ; **ni Noël, ni cadeau, ni carte à plier au-dessus de la ligne de flottaison**. La seule chose de Noël en tête est la liste de 21 liens vers les coloriages **gratuits** (posée par T-006 pour l'indexation) : l'accueil pousse le gratuit avant le payant. `/creer` porte déjà « Aussi en carte de Noël à plier » (T-022), l'accueil non.
Tunnel sur 28 j au 30/11 (Umami, journal T-021) : 427 visites, `photo-deposee` 1, `apercu-vu` 2, `paiement-reussi` 1. Umami est indisponible le 03/12 : la base d'origine `accueil` est à relire à la prise.

## Quoi

Pendant la saison (jusqu'au premier déploiement après le 06/01/2027, même règle de retrait que `LIGNE_CARTE_NOEL`) :
- l'accroche du héros (badge, H1 ou sous-titre, au choix du dev) parle de la photo de famille transformée en coloriage **pour Noël**, et reprend la carte à plier (réutiliser `LIGNE_CARTE_NOEL` plutôt qu'un texte de plus) ;
- le bouton « Créer mon coloriage » reste le premier appel à l'action, `origine="accueil"` inchangée ;
- la liste des 21 liens Noël **reste dans le HTML de l'accueil** (maillage de T-006, indexation), elle peut descendre sous l'appel à l'action.

Tout ce qui est daté se retire par une seule constante (comme `LIGNE_CARTE_NOEL`), commentée avec sa date de retrait.

## Critère de fin (vérifiable par le dev, seul)

- [ ] `curl` du HTML de l'accueil en local (build de prod) : le mot « Noël » et la phrase de `LIGNE_CARTE_NOEL` apparaissent **avant** le premier lien vers `/creer` ; title et meta description de l'accueil inchangés (pas de retitrage dans ce ticket).
- [ ] Les 21 liens vers `/coloriages/noel/…` sont toujours dans le HTML de l'accueil (compte avant / après identique).
- [ ] Capture 390 px et 1280 px : le bouton « Créer mon coloriage » visible sans défiler ; `scrollWidth` = 390 à 390 px.
- [ ] Le clic sur le bouton du héros envoie toujours `creer-clique` {origine: accueil} (vérifié dans le navigateur, sonde simulée ou réseau).
- [ ] Le retrait tient en une constante, nommée dans le Retour dev.

## Hors périmètre

- Title, meta, H1 SEO d'autres pages ; la liste des coloriages gratuits elle-même ; les prix et les packs.
- Bannière, compte à rebours, promotion, code promo : aucune remise sans décision.
- Toute nouvelle valeur d'`OrigineCreer` (`accueil` suffit ; le héros et le bas de page partagent déjà cette origine, accepté).

## Prérequis

Aucun. MEP avant le 12/12 (gel mi-décembre).

## Pari

- **On espère voir** : `creer-clique` {origine: accueil} sur les 14 jours après MEP ≥ 2 × les 14 jours avant ; `photo-deposee` 28 j ≥ 10 au 2026-12-27 (cible partagée avec T-021, on lit les deux ensemble).
- **Jugé le** : 2026-12-28.
- **Arrêt** : moins de 1,5 × la base au 28/12 ⇒ l'accroche n'est pas reconduite à Noël 2027 ; retrait de toute façon après le 06/01.

## À consigner dans journal.md

- Date et commit de MEP, vérifiés en ligne (curl de l'accueil servi).
- **Valeur remplacée** : badge, H1 et sous-titre du héros avant le changement, mot pour mot.
- Base : `creer-clique` {origine: accueil} sur 14 j et 28 j à la prise (`umami-digest.js` ou cockpit), `photo-deposee` 28 j.

---

## Règle de rédaction — secrets

On ne recopie jamais la valeur d'un secret en clair (voir `_pilotage/templates/ticket.md`).

---

## Retour dev

## Validation PM
