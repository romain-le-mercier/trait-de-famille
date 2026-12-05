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

- [ ] `grep -c "stockage local de ton navigateur" src/app/(legal)/confidentialite/page.tsx` → 0.
- [ ] La section cite la durée de 30 jours pour les essais non payés, et la durée réelle (ou l'absence de durée) pour les œuvres payées, avec fichier:ligne au Retour dev.
- [ ] Après MEP et purge Cloudflare de `/confidentialite` : `ssh obsidian 'curl -sk --resolve trait-de-famille.fr:443:127.0.0.1 https://trait-de-famille.fr/confidentialite | grep -c "stockage local de ton navigateur"'` → 0.

## Hors périmètre

- Les mentions `[à compléter]` (prestataire, audience, contact, responsable) : basse priorité assumée par Romain le 14/09, non rouverte ici.
- Changer une durée de conservation ou la purge (ce ticket décrit, il ne change pas le comportement).
- CGV, mentions légales, autres sections.

## Prérequis

Aucun.

## À consigner dans journal.md

- Date et commit de mise en production, vérifiés en ligne, purge Cloudflare faite.
- Texte de la section avant / après.
