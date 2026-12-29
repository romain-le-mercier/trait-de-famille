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

- [ ] `rattachés au navigateur` : 0 occurrence dans `src/`.
- [ ] La confidentialité nomme la connexion Google et ses trois données, les deux cookies et leur durée, l'adresse IP et sa durée. Chaque durée est citée avec sa ligne de code dans le Retour dev.
- [ ] Sans la case cochée, aucun paiement ne s'ouvre, y compris par un appel direct à la route : test automatisé.
- [ ] Case cochée : le paiement s'ouvre et l'accord (date) se retrouve avec l'achat : test automatisé, Stripe simulé.
- [ ] Types, lint, tests et build passent. La date « Dernière mise à jour » est celle de la livraison.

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

## Validation PM
