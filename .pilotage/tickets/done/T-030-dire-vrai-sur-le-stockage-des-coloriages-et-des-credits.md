# T-030 — Dire vrai sur le stockage des coloriages et des crédits dans /confidentialite

| | |
|---|---|
| Type | **obligation** (légal, RGPD art. 13 : information exacte sur des données qui concernent des photos de familles et d'enfants) |
| Projet | `trait-de-famille` |
| Chantier roadmap | Vente de Noël (KPI nord réactivé le 30/11) : la page est liée depuis le tunnel d'achat |
| KPI visé | Phrases de /confidentialite contredites par le code : 1 section (« Tes coloriages et tes crédits ») → 0 |
| Créé le | 2026-12-05 par pm-lead |
| Estimation | < 2 h |
| Niveau de revue | léger |

## Pourquoi

`/confidentialite` (servie 200 à l'origine le 05/12) affirme : « Les coloriages débloqués et le solde de crédits sont enregistrés dans le stockage local de ton navigateur. Ils disparaissent si tu vides les données du site. » (`src/app/(legal)/confidentialite/page.tsx`, l. 32-37). Le code fait l'inverse depuis les comptes et le flux serveur des œuvres : le solde est dans `accounts.credits` (Postgres, `migrations/001_comptes_et_achats.sql`), les œuvres et leurs fichiers sont sur nos serveurs (`migrations/004_oeuvres.sql`, `STOCKAGE_DIR`), et les essais jamais payés sont effacés après 30 jours (`src/lib/server/oeuvres.ts:12`, `JOURS_AVANT_EXPIRATION = 30`, purge `purgerEssaisExpires`). Un acheteur qui vide son navigateur croit à tort que tout est effacé ; un texte légal faux est pire qu'un texte incomplet, maintenant que Stripe vend.

## Quoi

Réécrire la seule section « Tes coloriages et tes crédits » d'après le code : où sont le solde et les œuvres (compte, serveurs de l'hébergeur), ce qui est effacé et quand (essais non payés : 30 jours ; œuvres payées : ce que fait le code, à lire et à dire tel quel), comment demander l'effacement (renvoyer vers la section contact existante, même incomplète). Chaque phrase écrite est appuyée par un fichier:ligne cité au Retour dev.

## Critère de fin (vérifiable par le dev, seul)

- [x] `grep -c "stockage local de ton navigateur" src/app/(legal)/confidentialite/page.tsx` → 0. Preuve : sortie `0` (2026-12-07, commit cfaa064).
- [x] La section cite la durée de 30 jours pour les essais non payés, et la durée réelle (ou l'absence de durée) pour les œuvres payées, avec fichier:ligne au Retour dev. Preuve : « au moins 30 jours » et « sans limite de durée », sources au Retour dev.
- [ ] (à rejouer par le chef après MEP) Après MEP et purge Cloudflare de `/confidentialite` : `ssh obsidian 'curl -sk --resolve trait-de-famille.fr:443:127.0.0.1 https://trait-de-famille.fr/confidentialite | grep -c "stockage local de ton navigateur"'` → 0.

## Hors périmètre

- Les mentions `[à compléter]` (prestataire, audience, contact, responsable) : basse priorité assumée par Romain le 14/09, non rouverte ici.
- Changer une durée de conservation ou la purge (ce ticket décrit, il ne change pas le comportement).
- CGV, mentions légales, autres sections.

## Prérequis

Aucun.

## À consigner dans journal.md

- Date et commit de mise en production, vérifiés en ligne, purge Cloudflare faite.
- Texte de la section avant / après.

## Retour dev

**État : fait** (critères 1 et 2 ; le 3 attend MEP + purge Cloudflare). Commits `806e922`, `cfaa064` sur `ticket/T-030`. `tsc` OK ; `pnpm test` OK (38 passés) ; lint en échec sur main aussi (plugin react-hooks introuvable, hérité).

Sources, phrase par phrase :
- Solde dans le compte, sur nos serveurs : `migrations/001_comptes_et_achats.sql:11` (`accounts.credits`) ; plus en localStorage : `src/lib/store.ts:180`.
- Historique d'achats : `migrations/001_comptes_et_achats.sql:20-28` (`purchases`).
- Coloriages sur nos serveurs depuis le 13/09/2026 : `migrations/004_oeuvres.sql:11` ; fichier sur le volume `src/lib/server/stockage.ts:16-17,32-41` ; flux en ligne depuis la MEP T-001 du 13/09 (journal, commit 3461e05).
- Champs de la fiche : `migrations/004_oeuvres.sql:16-35`, écrits par `src/lib/server/oeuvres.ts:53-70`.
- Essai non payé, au moins 30 jours : `src/lib/server/oeuvres.ts:12,126-138` ; purge sans date fixe, 2 % des générations réussies : `oeuvres.ts:154-155`, seul appelant `src/app/api/generate/route.ts:139`.
- Payé, sans limite : purge filtrée sur `debloquee_le IS NULL`, aucun autre `DELETE FROM oeuvres` (grep) ; `migrations/004_oeuvres.sql:44-45`.
- Sauvegardes de l'hébergeur : `src/lib/server/stockage.ts:8-9` ; fichier non supprimé si `rm` échoue : `oeuvres.ts:141-145`.
- Copie navigateur (galerie) : `src/lib/storage.ts:1-13,56-59`, `src/lib/artworks.ts:44-46` ; dernière photo jusqu'au dépôt suivant : `storage.ts:15-21,31-34`, `src/app/creer/UploadFlow.tsx:74-75`.
- Dessins d'avant le 13/09 seulement en local : `src/lib/artworks.ts:122-131,242-264`.
- Effacement sur demande : renvoi vers « Tes droits », dont le contact reste `[à compléter]` (hors périmètre).

Texte avant : « Les coloriages débloqués et le solde de crédits sont enregistrés dans le stockage local de ton navigateur. Ils disparaissent si tu vides les données du site. Télécharge les PDF que tu veux conserver. »
Texte après : `src/app/(legal)/confidentialite/page.tsx`, section « Tes coloriages et tes crédits » (3 paragraphes).

Ce que le PM ne voit pas :
- « Écris-nous » mène à `[à compléter : adresse de contact]` : l'effacement sur demande n'est exerçable par personne. Le hors-périmètre du 14/09 devient gênant maintenant que Stripe vend.
- La purge des essais n'a aucune date : sans générations, un essai (nom du fichier photo et empreinte compris) reste indéfiniment. Candidat ticket : purge planifiée.
- Un fichier dont la suppression échoue reste orphelin sur le volume, sans balayage.

Revue adversariale du 2026-12-07 (niveau léger, reviewer-fiabilite seul, sans contre-expert) : 5 défauts rapportés, 5 retenus et corrigés, 0 mineur noté, 1 hérité remonté au PM (contact `[à compléter]`), 0 réfuté.

## Validation PM

**VALIDÉ** le 2026-12-07 par /valider (agent valideur, sur `ticket/T-030` à 6edd18a contre `main`). Le ticket reste en `review/` : passage en `done/`, merge, push et MEP reviennent au chef d'orchestre.

Critères rejoués :
- [atteint] `git show ticket/T-030:…/page.tsx | grep -c "stockage local de ton navigateur"` → `0`.
- [atteint] 30 jours pour les essais non payés, sans limite pour les œuvres payées : `oeuvres.ts:12` `JOURS_AVANT_EXPIRATION = 30` ; `purgerEssaisExpires` filtre `debloquee_le IS NULL`, seul `DELETE FROM oeuvres` du dépôt ; `purgerParfois` probabiliste à 2 % (« pas de date fixe »), appelé par `generate/route.ts:139`.
- [NON VÉRIFIABLE avant MEP] Page en ligne sans la phrase fausse après MEP + purge Cloudflare : à rejouer par le chef après MEP (curl direct → 403 Cloudflare depuis le poste, passer par le chemin SSH du ticket).

Périmètre respecté (4 fichiers : `page.tsx` section « Tes coloriages et tes crédits » seule, ticket, journal).

Réserves du valideur (telles quelles) :
- Le contact reste `[à compléter]`, donc la phrase « écris-nous » ne mène à aucune adresse. Le dev l'a remonté au PM, et c'est hors périmètre du ticket.
- Je n'ai pas relu chaque citation fichier:ligne des migrations ni de `stockage.ts`. J'ai contrôlé celles qui portent sur la durée de conservation, c'est-à-dire sur les critères 1 et 2.
