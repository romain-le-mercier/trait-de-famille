# T-055 — Corriger ce que les CGV et la confidentialité disent de faux ou taisent

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | obligation (légal) |
| Chantier roadmap | pages légales, suite de T-037 |
| KPI visé | affirmations fausses ou manquantes sur les pages légales : 5 → 0 |
| Créé le | 2026-12-29 par le chef d'orchestre |
| Estimation | < 1 jour |
| Niveau de revue | léger |

## Pourquoi

T-037 a rempli les « [à compléter] ». Relecture du code de `ticket/T-037` le 29/12 : cinq points des textes ne correspondent pas à ce que fait le site, qui vend et traite des photos d'enfants.

## Quoi

Vérifier chaque point dans le code avant d'écrire, puis corriger le texte :

1. **CGV, crédits** : « rattachés au navigateur utilisé lors de l'achat » est faux. Ils sont enregistrés par compte Google (`src/lib/server/accounts.ts`), et la confidentialité dit déjà le contraire.
2. **Confidentialité, connexion Google** : rien n'en parle. Dire ce qui est reçu et gardé (identifiant Google, e-mail, nom : `accounts.ts:64`) et pourquoi.
3. **Confidentialité, cookies** : dire ceux que le site pose, avec leur durée : session de connexion (`src/auth.ts`) et `tdf_visiteur`, un an (`src/lib/server/visiteur.ts`). Tous deux techniques. La phrase sur Umami sans cookie reste vraie.
4. **Confidentialité, adresse IP** : pour un visiteur non connecté, le quota d'aperçus enregistre l'adresse IP en clair (`src/lib/server/quotas.ts`, clé `ip:…`). Le dire, avec la durée réelle lue dans la purge.
5. **CGV, rétractation** : le texte dit que le client renonce à son droit « dès le téléchargement ». Aucune mention de rétractation ni de renoncement n'existe dans le parcours d'achat (recherche du 29/12 hors pages légales). L'article L221-28, 13° demande un accord exprès préalable et la reconnaissance de la perte du droit. Faire accepter les deux avant le paiement, par une case non cochée d'avance, et garder la trace de l'accord avec l'achat. Aligner le texte des CGV.

## Critère de fin (vérifiable par le dev, seul)

- [x] `rattachés au navigateur` : 0 occurrence dans `src/`. Preuve : `grep -rn "rattachés au navigateur" src/` ne rend rien.
- [x] La confidentialité nomme la connexion Google et ses trois données, les deux cookies et leur durée, l'adresse IP et sa durée. Chaque durée est citée avec sa ligne de code dans le Retour dev. Preuve : `src/app/(legal)/confidentialite/page.tsx`, sections « Connexion avec Google », « Cookies », « Adresse IP », présentes dans le HTML du build ; durées sourcées plus bas.
- [x] Sans la case cochée, aucun paiement ne s'ouvre, y compris par un appel direct à la route : test automatisé. Preuve : `tests/accord-retractation.test.ts` (400, Stripe jamais appelé).
- [x] Case cochée : le paiement s'ouvre et l'accord (date) se retrouve avec l'achat : test automatisé, Stripe simulé. Preuve : même fichier, date relue dans `purchases.accord_retractation_le`. Cette partie demande `TEST_DATABASE_URL` (Postgres jetable) ; sans elle, elle est sautée.
- [x] Types, lint, tests et build passent. La date « Dernière mise à jour » est celle de la livraison. Preuve : code 0 pour les quatre, 79 tests sur 79 avec la base ; « 29 décembre 2026 » sur les deux pages.

## Hors périmètre

- Prix, packs, durée de conservation des coloriages, hachage des adresses IP.
- TVA intracommunautaire et RCS : aucune source, ne rien inventer.
- Aucun achat réel en production.

## Prérequis

T-037 en production.

## À consigner dans journal.md

- Date et commit de mise en production, vérifiés en ligne.
- Phrases remplacées (avant / après).
- Taux `paiement-ouvert` avant la MEP : la case ajoute une étape à l'achat.

Aucun secret en clair dans ce ticket ni dans le journal : nommer la variable, jamais sa valeur.

## Retour dev

**État : partiel.** Les cinq critères sont remplis. Restent deux défauts juridiques majeurs que le ticket ne permet pas de régler (D1 et D2).

**Fait**
- CGV : crédits rattachés au compte Google, section rétractation réécrite, date de mise à jour ajoutée (il n'y en avait pas).
- Confidentialité : connexion Google, cookies, adresse IP, données transmises à Stripe.
- Achat : case décochée au départ, bouton bloqué sans elle, refus 400 par la route, date posée par le serveur puis enregistrée avec l'achat. Parcours vu dans un vrai navigateur (écran mobile, appel à la route intercepté) : bouton bloqué, puis actif, puis bloqué de nouveau après rechargement.
- Migration `006_accord_retractation.sql` : une colonne, NULL pour les achats antérieurs. Appliquée au démarrage par `pnpm start`.

**Durées citées et leur source**
- Session, 30 jours à partir de la connexion : `@auth/core` 0.41.3, `lib/init.js:38` (`src/auth.ts` ne fixe pas de durée). Pas prolongée par les visites : rien dans `src/` ne réémet le cookie.
- `tdf_visiteur`, un an : `src/lib/server/visiteur.ts:19` et `:71`.
- Cookies de sécurité de la connexion, 15 minutes au plus : `@auth/core`, `lib/utils/cookie.js:84` et `:94`. `csrf-token` et `callback-url` : sans durée, constaté en ligne.
- Adresse IP, au moins 7 jours : `src/lib/server/quotas.ts:108`, purge tirée au sort une fois sur cent (`:105`), sur un aperçu accepté. Avec 24 `apercu-vu` en 28 jours (Umami), environ quatre mois entre deux purges en moyenne, d'où « plusieurs mois, parfois plus d'un an ».

**Revue**
Revue adversariale du 2026-12-29 : 9 défauts rapportés (5 distincts), 0 retenu à corriger dans le périmètre, 2 retenus bloqués par le périmètre, 2 mineurs corrigés, 2 hérités remontés au PM, 2 réfutés car déjà corrigés entre-temps (Stripe, noms des cookies).
Niveau complet au lieu de léger : le diff touche le paiement, le SQL et les données personnelles.

**Bloqués par le périmètre**
- **D1, majeur : aucune confirmation de l'accord n'est envoyée à l'acheteur.** La directive 2011/83/UE, art. 16 m) iii), l'exige en plus de l'accord et de la reconnaissance. Le ticket n'en cite que deux. Le site n'envoie aucun e-mail. Tant que cela manque, la perte du droit de rétractation reste contestable. Texte français non relu (Légifrance répond 403). Il faut un ticket « obligation ».
- **D2, majeur, à trancher (légal) : la case couvre aussi les crédits pas encore utilisés.** L'exception suppose une exécution commencée ; un pack non entamé est le cas le plus fragile. Question : rembourse-t-on sous 14 jours les crédits non utilisés ? Si oui, la case et les CGV changent ensemble (`src/lib/retractation.ts`).

**Hérités**
- Purge des IP tirée au sort : purger à chaque aperçu donnerait une vraie durée courte. Petit ticket possible.
- `contact@trait-de-famille.fr` refuse les messages (déjà chez Romain) : une rétractation ou une demande d'effacement envoyée là se perd.

**À savoir pour la MEP**
- Si elle glisse après le 29/12/2026, changer trois dates : `confidentialite/page.tsx:98` et `:156`, `cgv/page.tsx:87`.
- Un paiement Stripe ouvert avant la MEP et payé après sera crédité sans date d'accord.
- La case ajoute une étape : `paiement-ouvert` avant MEP = 0 sur 28 jours (Umami, 1 874 visites). Aucune comparaison avant/après n'aura de sens à ce volume.

## Validation PM

Validé le 2026-12-29 par /valider. Verdict : **VALIDÉ**. Le ticket reste en `review/` (passage en `done/`, merge, push et MEP au chef d'orchestre).

**Critères rejoués**
- [atteint] « rattachés au navigateur » absent de `src/` : `grep -rn "rattachés au navigateur" src/` ne rend rien (code 1). Le HTML du build dit « rattachés au compte Google ».
- [atteint] La confidentialité nomme la connexion Google, les cookies et l'adresse IP, avec leurs durées : les trois sections sont dans `confidentialite.html` après build.
  - Les sources citées concordent : `@auth/core` 0.41.3 (`init.js:38`, `cookie.js:84` et `:94`), `visiteur.ts` et `quotas.ts:105` et `:108`.
  - La session n'est pas prolongée par les visites : aucun `SessionProvider`, `useSession` ni middleware dans `src/`.
  - En ligne, `GET /api/auth/csrf` pose bien `csrf-token` et `callback-url` sans durée.
- [atteint] Aucun paiement sans la case, y compris par appel direct : le test passe (400, Stripe jamais appelé). `api/checkout/route.ts` est le seul endroit de `src/` qui crée une session de paiement.
- [atteint] Case cochée, le paiement s'ouvre et la date se retrouve avec l'achat : Postgres 16 jetable, migrations 001 à 006 appliquées, 79 tests sur 79, par le retour client comme par le webhook. Sans base : 69 passés, 10 sautés.
- [atteint] Types, lint, tests et build : code 0 pour les quatre. « Dernière mise à jour : 29 décembre 2026 » figure sur les deux pages.

**Périmètre** : Respecté. Les 4 commits ne touchent ni aux prix, ni à la durée des coloriages, ni au hachage des IP, ni à la TVA ou au RCS. Les passages ajoutés au-delà des cinq points (envoi à Stripe, date de l'accord dans le compte) découlent de la case demandée au point 5.

**Trace** : Retour dev : rempli (`partiel`) · Revue adversariale : datée le 2026-12-29 · Journal : lignes présentes (`pris`, `livré (partiel)`). `paiement-ouvert` à 0 sur 28 jours, pour 1 874 visites et 24 `apercu-vu` : retrouvé avec `umami-digest.js`.

**Réserves**
- Rien n'est en production, donc « 5 → 0 » n'est vrai que dans le build. La mise en production reste à vérifier en ligne.
- Les dates sont écrites en dur : si la mise en production n'a pas lieu le 29/12, les trois dates signalées dans le Retour dev sont à changer.
- D1 (aucune confirmation de l'accord envoyée à l'acheteur) et D2 (crédits non utilisés) restent ouverts. Ils touchent au légal et il leur faut une suite (ticket, conseil ou `a-faire-romain.md`). Je n'ai pas vérifié la directive citée.
- Le décompte de la revue dans le Retour dev ne tombe pas juste (« 0 retenu à corriger » mais « 2 mineurs corrigés », pour 5 défauts distincts). Sans effet sur le verdict.
- Je n'ai pas rejoué le parcours en navigateur mobile. Le test vérifie seulement le rendu initial : case décochée et bouton inactif.
