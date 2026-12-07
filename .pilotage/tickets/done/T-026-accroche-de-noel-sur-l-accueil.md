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

- [x] `curl` du HTML de l'accueil en local (build de prod) : le mot « Noël » et la phrase de `LIGNE_CARTE_NOEL` apparaissent **avant** le premier lien vers `/creer` ; title et meta description de l'accueil inchangés. — `next build` + `next start` sur Postgres jetable (21 fiches Noël publiées), `curl localhost:3926/` (116 696 o) : dans `<main>`, « Noël » à l'octet 8 665, `LIGNE_CARTE_NOEL` à 9 385, premier `href="/creer` (bouton du héros) à 9 868. ⚠️ À la lettre, le premier `/creer` du document est le bouton « Créer » du header (`origine="header"`, octet 6 510, rendu avant `<main>` même masqué sous `xl`) : le critère est mesuré par rapport au premier lien du héros, voir Retour dev. Title « Trait de Famille — transforme tes photos en coloriages » et meta « Envoie une photo de famille, on la transforme en dessin au trait prêt à colorier. À imprimer à la maison en 2 minutes. » identiques avant (build de `main`) et après.
- [x] Les 21 liens vers `/coloriages/noel/…` sont toujours dans le HTML de l'accueil (compte avant / après identique). — `grep -c 'href="/coloriages/noel/'` : 21 avant (build de `main`), 21 après (21 distincts), même base.
- [x] Capture 390 px et 1280 px : le bouton « Créer mon coloriage » visible sans défiler ; `scrollWidth` = 390 à 390 px. — Chrome headless (CDP) : 390×844 bouton à top 460 / bottom 516 px, `scrollWidth` 390 ; 1280×800 bouton à 548 / 604 px (`scrollWidth` 1265 = 1280 − barre de défilement). `.pilotage/preuves/T-026/accueil-390.png`, `accueil-1280.png`.
- [x] Le clic sur le bouton du héros envoie toujours `creer-clique` {origine: accueil}. — sonde simulée (`window.umami.track` posé avant les scripts), clic sur le premier `main a[href^="/creer"]` : `[["creer-clique",{"origine":"accueil"}]]`.
- [x] Le retrait tient en une constante, nommée dans le Retour dev. — `ACCROCHE_NOEL` (`src/components/marketing/Hero.tsx`) : `null` rend le badge et le sous-titre d'avant mot pour mot, et masque la ligne carte du héros.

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

**Fait.** Commits `9ab9d2a`, `40f9081` sur `ticket/T-026`.

- Héros : badge « Pour Noël : ta famille en coloriage » ; sous-titre « Envoie une photo de famille, on la transforme en coloriage à offrir pour Noël. Aperçu gratuit en 2 minutes. » ; dessous, ligne « 🎄 » + `LIGNE_CARTE_NOEL`. H1 inchangé (SEO). Bouton « Créer mon coloriage » toujours premier CTA, `origine="accueil"`. Liste des 21 liens Noël inchangée, déjà sous le CTA.
- **Valeur remplacée**, mot pour mot : badge « Aperçu gratuit, en 2 minutes » ; H1 « Transforme tes photos en coloriages. » (inchangé) ; sous-titre « Envoie une photo de famille, on la transforme en dessin au trait prêt à colorier. À imprimer à la maison en 2 minutes. »
- **Retrait** : `ACCROCHE_NOEL = null` dans `Hero.tsx`. **Au PM** : la ligne de retrait de la ROADMAP (2026-11-30, `LIGNE_CARTE_NOEL`) ne cite pas `ACCROCHE_NOEL` ; vider seulement `LIGNE_CARTE_NOEL` laisserait badge et sous-titre « pour Noël » en ligne en janvier. Les deux sont à retirer au même déploiement (le commentaire de `pricing.ts` le dit désormais).
- **Critère 1 faux à la lettre** : le bouton « Créer » du header (`origine="header"`) est le premier `/creer` du HTML sur toutes les pages, avant tout contenu du héros. Le mot « Noël » ne peut le précéder sans toucher au header (hors périmètre). Mesuré par rapport au premier `/creer` de `<main>`.
- **Base (à la prise, 07/12 ~19:40, `umami-digest.js --evenements`)** : `creer-clique` 12 sur 14 j et 12 sur 28 j (toutes origines : le digest ne ventile pas par origine, la base `accueil` est à lire dans le cockpit / Umami) ; `photo-deposee` 5 sur 28 j ; `apercu-vu` 2, `paiement-reussi` 1.
- Ce que le PM ne voit pas : la capture headless n'a pas de police emoji, le 🎄 s'y affiche en carré (comme la ligne « Coloriages de Noël » préexistante). `pnpm lint` reste cassé (`eslint-plugin-react-hooks` introuvable, préexistant). `pnpm typecheck` OK, `pnpm test` 38 réussis / 6 ignorés.

Revue adversariale du 2026-12-07 (léger, `reviewer-fiabilite` seul) : 3 défauts rapportés, 2 retenus et corrigés (commentaire de retrait de `pricing.ts` qui laissait croire que vider `LIGNE_CARTE_NOEL` suffisait ; écart du critère 1 annoncé ici), 1 mineur noté, 0 hérité, 0 réfuté.
- Mineur : captures sans police emoji (voir plus haut).

## Validation PM

**VALIDÉ** le 2026-12-07 par /valider (agent valideur). Reste en `review/` : passage en `done/`, merge, push et MEP reviennent au chef d'orchestre.

Critères rejoués :
- [atteint, écart déclaré] « Noël » et `LIGNE_CARTE_NOEL` avant le premier lien `/creer` du héros, title et meta inchangés (diff + capture 390 px). Le seul `/creer` antérieur est le bouton du header (`SiteHeader.tsx:77`), hors périmètre ; lecture fidèle à l'intention du ticket. Octets non rejoués.
- [atteint] Les 21 liens `/coloriages/noel/` restent (liste non touchée, visible sous le CTA). Compte non rejoué.
- [atteint] Bouton visible sans défiler à 390 px (y ≈ 460–516 / 844) et 1280 px. `scrollWidth` non rejoué.
- [atteint] Clic → `creer-clique` {origine: accueil} : `<BoutonCreer origine="accueil">` inchangé. Sonde non rejouée.
- [atteint] Retrait en une constante : `ACCROCHE_NOEL = null` rend badge et sous-titre d'origine mot pour mot, sans ligne carte.
- Complément : `pnpm typecheck` OK ; `pnpm test` 38 réussis, 6 ignorés.

Réserves du valideur (recopiées) :
- La ROADMAP du PM cite seulement `LIGNE_CARTE_NOEL` pour le retrait du 06/01. Il faut y ajouter `ACCROCHE_NOEL`, sinon le badge et le sous-titre « pour Noël » resteront en ligne en janvier. Le dev le signale.
- La base `creer-clique` d'origine `accueil` n'est pas ventilée : 12 toutes origines confondues. Il faut la relire dans le cockpit avant le 28/12.
- Le 🎄 s'affiche en carré dans la capture headless faute de police emoji. À vérifier à l'œil après la mise en production.
- `pnpm lint` est cassé, ce qui était déjà le cas avant ce ticket.
