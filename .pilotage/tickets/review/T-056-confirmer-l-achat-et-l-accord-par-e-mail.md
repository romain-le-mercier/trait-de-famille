# T-056 — Confirmer l'achat et l'accord de rétractation par e-mail

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | obligation (légal) |
| Chantier roadmap | Vente en ligne : conformité |
| KPI visé | achats suivis d'une confirmation sur support durable : 0 % → 100 % |
| Créé le | 2026-12-29 par le chef d'orchestre |
| Estimation | < 1 jour |
| Niveau de revue | complet (paiement, données personnelles) |

## Pourquoi

T-055 fait cocher à l'acheteur sa demande de livraison immédiate et la perte de son droit de rétractation. La directive
2011/83/UE, art. 16 m) iii), demande en plus que le vendeur lui en **confirme** l'accord sur un support durable (e-mail, PDF).
Le site n'envoie aucun e-mail (constat du dev de T-055, 2026-12-29) : l'exception reste contestable, et l'acheteur n'a pas de
trace de son contrat. Volume : un seul achat à ce jour (2026-11-29).

## Quoi

Après un paiement confirmé par Stripe, l'acheteur reçoit à l'adresse de son compte un message avec : ce qu'il a acheté, le prix
payé, la date, le vendeur et son contact, la phrase d'accord qu'il a cochée (`src/lib/retractation.ts`, sans la recopier) et la
date de cet accord, le lien vers les CGV.

- Relire d'abord le texte français en vigueur (L221-13 et L221-28, 13° du Code de la consommation) et citer la source lue. Si
  Légifrance reste fermé, le dire et citer une source officielle de remplacement (DGCCRF, service-public).
- Choisir le moyen d'envoi le plus simple. Regarder d'abord si un reçu Stripe peut porter tout ce contenu ; sinon, l'envoi
  déjà utilisé par un autre site du portefeuille (Brevo). Nommer la variable attendue, jamais sa valeur.
- L'envoi part une fois par achat, même si Stripe rappelle le webhook. Un échec d'envoi ne bloque ni le crédit ni le dessin ; il
  est journalisé et peut être rejoué.
- La confidentialité nomme le prestataire d'envoi s'il est nouveau.

## Critère de fin (vérifiable par le dev, seul)

- [x] Test : un paiement confirmé déclenche un seul message, deux appels du webhook aussi.
  Preuve : `tests/confirmation-achat.test.ts`, « un paiement confirmé, un message », « webhook rappelé après coup », « webhooks et retour simultanés ». Avec une base Postgres jetable : 93 tests verts sur 93.
- [x] Test : envoi en échec → crédits accordés, erreur journalisée sans adresse e-mail en clair, rejeu possible.
  Preuve : même fichier, trois pannes testées (Brevo refuse, ne répond pas, clé absente), puis renvoi réussi. Rejeu au démarrage constaté sur un vrai `next start` : « [confirmation] 1 en attente : BREVO_API_KEY est absente. »
- [x] Rendu du message joint aux preuves, avec chacun des éléments listés.
  Preuve : `.pilotage/preuves/T-056/rendu-message.txt` (généré par le code, avec et sans accord).
- [x] Achat sans date d'accord (ouvert avant T-055) : message envoyé sans phrase d'accord inventée.
  Preuve : tests « achat ouvert avant la case » et « sans date d'accord, ne parle pas de rétractation ».

## Hors périmètre

- Le sort des crédits non utilisés sous 14 jours : question posée à Romain (a-faire-romain.md).
- Tout e-mail commercial. La refonte du parcours d'achat.

## Prérequis

T-055 en production. Si une clé d'envoi manque, livrer le code et la nommer dans le Retour dev : le chef s'en occupe.

## À consigner dans journal.md

- Date et commit de mise en production, vérifiés en ligne ; premier envoi réel constaté.

**Secrets** : ne jamais recopier la valeur d'un secret ; nommer la variable.

## Retour dev

**Fait** (2026-12-29, commit `949f1e9`). Aucun e-mail réel n'est parti : Brevo est simulé dans les tests.

**Avant la mise en production (chef)**
1. Poser dans Coolify `BREVO_API_KEY` et `EMAIL_EXPEDITEUR` (`Nom <adresse>`). Je n'ai pas vérifié si elles y sont déjà.
2. Authentifier `trait-de-famille.fr` chez Brevo et y autoriser l'IP du serveur (`brevo-domaine.js`). Non vérifié non plus.
3. Faire un envoi d'essai et le voir « delivered » chez Brevo : le site ne sait que si Brevo a accepté le message, pas s'il est arrivé.
4. Rétablir `contact@trait-de-famille.fr` (déjà demandé à Romain) : c'est le contact et l'adresse de réponse du message, et OVH refusait le courrier au test du 29/12.

Sans clé, rien ne casse : l'achat est crédité, l'échec est signalé, et la confirmation part au démarrage suivant la pose de la clé, pour les achats de moins de 14 jours.

**Texte lu**
- Légifrance refuse la lecture automatique (403), economie.gouv.fr aussi. Lu sur codes.droit.org, copie non officielle du Code à jour du 2026-12-19 (L221-13 : LEGIARTI000044563210 ; L221-28 : LEGIARTI000044563170), et sur service-public.gouv.fr, fiche F10485, vérifiée le 01/01/2026.
- L221-28, 13°, c renvoie au 2e alinéa de L221-13 : confirmer l'accord et la perte du droit, avant la fin du délai de rétractation. Le message le fait.
- **Le ticket demande moins que la loi.** L'alinéa 1 de L221-13 veut aussi, sur support durable, toutes les informations de L221-5 (dont garanties légales et médiateur) et le formulaire type de rétractation. Un lien vers les CGV n'y suffit sans doute pas, et les CGV ne contiennent pas ces éléments. Hors de ce ticket : à compléter quand le médiateur sera connu.

**Moyen d'envoi** : le reçu Stripe seul ne porte pas la phrase d'accord datée. Une facture Stripe accepte un pied de page et des champs libres, mais elle est fixée à l'ouverture du paiement, son envoi se règle dans la console, et je n'ai pas vu dans la doc comment le site saurait qu'il a échoué. D'où Brevo, en texte seul.

**Fonctionnement** : le webhook et le retour de paiement tentent l'envoi, une réservation en base n'en laisse passer qu'un. Rejeu au démarrage, toutes les 6 h et à chaque rappel du webhook. La migration 007 ajoute deux dates à `purchases`. Confidentialité, README et `.env.example` à jour. L'identité du vendeur est désormais une constante partagée avec les CGV, texte inchangé.

Revue adversariale du 2026-12-29 (complet) : 15 défauts rapportés, soit 6 distincts : 0 retenu, 5 mineurs notés, 1 hérité remonté au PM, 0 réfuté. Le contre-expert a ajouté un second hérité, `contact@` en panne (point 4).

Mineurs, non corrigés :
- Un doublon reste possible si Brevo accepte le message et que le serveur ou la base tombe avant de l'enregistrer, ou si Brevo met deux fois plus de 10 s à répondre.
- Un échec définitif (compte sans adresse, par exemple) est retenté et signalé toutes les 6 h pendant 14 jours, environ 56 alertes.
- Un acheteur d'avant T-056 qui rouvre sa page `/merci` reçoit sa confirmation, exacte mais tardive.
- Passé 14 jours d'échec, l'achat n'est plus retenté ni signalé. Il reste visible en base (`confirmation_envoyee_le` vide).
- L'identifiant de message rendu par Brevo n'est pas conservé.

Hérité : les informations de L221-5 manquantes, décrites plus haut.

## Validation PM

Validé le 2026-12-29 par /valider : **VALIDÉ** (code de `ticket/T-056`, commit `949f1e9`). Le ticket reste en `review/` :
passage en `done/`, merge, push et MEP reviennent au chef d'orchestre. Rien n'est déployé, aucun e-mail réel n'est parti.

Critères rejoués par le valideur (copie de la branche, Postgres jetable, 7 migrations) :
- [atteint] Un seul message par paiement, même avec deux appels du webhook : `vitest run` 93 sur 93, dont les 14 de `confirmation-achat.test.ts`.
- [atteint] Envoi en échec : trois pannes (Brevo refuse, ne répond pas, clé absente), crédits accordés, adresse ni au journal ni dans la trace d'erreur, renvoi réussi.
- [atteint] Rejeu au démarrage : sur un vrai `next start` sans clé, `[confirmation] 1 en attente : BREVO_API_KEY est absente.`
- [atteint] Rendu du message : régénéré depuis le code, identique à `.pilotage/preuves/T-056/rendu-message.txt` aux espaces insécables près ; tous les éléments listés y sont.
- [atteint] Achat sans date d'accord : les deux tests passent, le message ne parle pas de rétractation.
- [atteint] Confidentialité : la page servie en local nomme « Brevo (France) » ; la production pas encore.
- [atteint] Typecheck, lint et build : code 0.
- [NON VÉRIFIABLE] Envoi réel, réception, variables dans Coolify, domaine authentifié chez Brevo : console ou envoi réel requis.
- [NON VÉRIFIABLE] Texte de loi lu par le dev : Légifrance répond 403 ; sources de remplacement non relues.

Périmètre : respecté.

Réserves du valideur :
- **Avant la mise en production** : poser `BREVO_API_KEY` et `EMAIL_EXPEDITEUR`, authentifier le domaine, autoriser l'IP du serveur, puis constater un envoi d'essai « delivered ».
- **Adresse de contact** : le dev signale que `contact@trait-de-famille.fr` refusait le courrier le 29/12. C'est le contact et l'adresse de réponse du message.
- **Conformité encore incomplète** : selon le dev, L221-13 exige aussi les informations de L221-5 et le formulaire type de rétractation, absents du message et des CGV. Le PM doit le reprendre ; l'obligation n'est pas soldée par ce ticket.
- **Achat du 29/11** : il a plus de 14 jours, le rejeu automatique ne lui enverra donc rien.
- **Clé d'idempotence Brevo** : la réponse `duplicate_parameter` n'est testée que contre une simulation.
- **Date de la page confidentialité** : à vérifier si la mise en production a lieu après le 29/12.
