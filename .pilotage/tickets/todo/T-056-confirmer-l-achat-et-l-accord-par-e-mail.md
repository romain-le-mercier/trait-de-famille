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

- [ ] Test : un paiement confirmé déclenche un seul message, deux appels du webhook aussi.
- [ ] Test : envoi en échec → crédits accordés, erreur journalisée sans adresse e-mail en clair, rejeu possible.
- [ ] Rendu du message joint aux preuves, avec chacun des éléments listés.
- [ ] Achat sans date d'accord (ouvert avant T-055) : message envoyé sans phrase d'accord inventée.

## Hors périmètre

- Le sort des crédits non utilisés sous 14 jours : question posée à Romain (a-faire-romain.md).
- Tout e-mail commercial. La refonte du parcours d'achat.

## Prérequis

T-055 en production. Si une clé d'envoi manque, livrer le code et la nommer dans le Retour dev : le chef s'en occupe.

## À consigner dans journal.md

- Date et commit de mise en production, vérifiés en ligne ; premier envoi réel constaté.

**Secrets** : ne jamais recopier la valeur d'un secret ; nommer la variable.

## Retour dev

*(rempli par le dev)*

## Validation PM

*(rempli au passage en done/)*
