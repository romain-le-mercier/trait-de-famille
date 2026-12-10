# T-038 — Servir /api/kpi (contrat v1 de l'observatoire)

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **mesure** : rend lisible l'objectif « Clics Google 28 j ; vente Noël » et les chiffres métier du site dans l'observatoire du portefeuille ; décision débloquée : juger chaque semaine la trajectoire sans ouvrir la base à la main |
| Chantier roadmap | Observatoire du portefeuille (demande de Romain du 2026-12-10) |
| KPI visé | Clics Google 28 j ; vente Noël |
| Créé le | 2026-12-10 par le chef d'orchestre |
| Estimation | < 1 jour |
| Niveau de revue | complet (route publique, jeton) |

## Pourquoi

Romain, 2026-12-10 : « je veux un dashboard d'observabilité de tous mes projets avec les KPI qu'on suit. Chaque projet
doit donc servir des data via une api pour que le dashboard puisse l'afficher. Chaque site doit avoir ses kpi
pertinents. » L'observatoire (dépôt `romain-le-mercier/dashboard`, dashboard.lmphoenix.fr) reçoit déjà Search Console,
Umami, conversions et GlitchTip du poste ; il lui manque ce que seule la base du site connaît.

## Quoi

Une route `GET /api/kpi` (route handler Next.js, rendu dynamique, jamais en cache) qui répond le contrat v1 :

```json
{ "contrat": 1, "site": "trait-de-famille", "genere_le": "2026-12-10T14:00:00.000Z",
  "indicateurs": [
    { "id": "inscriptions", "libelle": "Inscriptions", "unite": "", "type": "compteur",
      "total": 412, "serie": [{ "jour": "2026-09-12", "valeur": 3 }] },
    { "id": "fiches_indexables", "libelle": "Fiches indexables", "unite": "", "type": "jauge", "valeur": 12016 }
  ],
  "sante": { "base": "ok", "commit": "<sha court si disponible>" } }
```

- **Accès** : en-tête `Authorization: Bearer <KPI_TOKEN>` (variable d'environnement, comparée à temps constant).
  `KPI_TOKEN` absent : 503. Jeton faux ou absent : 401. Jamais de 200 sans jeton.
- **Compteur** : `serie` quotidienne sur les **90 derniers jours**, jour en heure de Paris (`AAAA-MM-JJ`), **zéros
  compris**, et `total` (depuis l'origine). **Jauge** : `valeur` seule ; l'observatoire l'historise.
- `id` en `[a-z0-9_]{1,64}`, au plus 50 indicateurs, `libelle` en français.
- **Aucune donnée personnelle** : que des agrégats (pas d'e-mail, de nom, d'identifiant de compte).
- En-têtes `Cache-Control: no-store` et `X-Robots-Tag: noindex`. La route n'entre pas au sitemap.
- Requêtes agrégées (`GROUP BY` jour) : la réponse tient en moins de 2 s sur la base de production.
- `sante.base` : `ok` si la base a répondu.

Indicateurs à servir (ceux que le modèle permet ; un indicateur impossible se dit dans « Retour dev », sans l'inventer) :
- `generations_ok` (compteur) : dessins générés avec succès par jour
- `generations_echec` (compteur) : générations en échec par jour
- `paiements` (compteur) : paiements encaissés par jour
- `encaisse` (compteur, unité €) : montant encaissé par jour

Le contrat complet : `CONTRAT.md` du dépôt dashboard (`/home/romain/LM Phoenix/dashboard/CONTRAT.md`).

## Critère de fin (vérifiable par le dev, seul)

- [ ] En local avec `KPI_TOKEN=essai` : `curl -s -H 'Authorization: Bearer essai' localhost:<port>/api/kpi` renvoie un
      JSON valide au contrat (`contrat` = 1, chaque compteur a 90 points consécutifs, chaque id passe la regex).
- [ ] Sans en-tête : 401 ; avec `KPI_TOKEN` vide : 503 ; les deux sans aucun chiffre dans le corps.
- [ ] `curl -sI` montre `Cache-Control: no-store` et `X-Robots-Tag: noindex`.
- [ ] Les valeurs d'au moins deux indicateurs sont recoupées par une requête SQL directe consignée dans « Retour dev ».
- [ ] Aucun champ de la réponse ne contient d'e-mail, de nom ni d'identifiant de personne (le dire, avec la liste des champs).
- [ ] Build de production vert.

## Hors périmètre

- Toute page ou interface : la route sert du JSON, rien d'autre.
- Search Console, Umami, GlitchTip, conversions Umami : l'observatoire les reçoit déjà du poste.
- Poser `KPI_TOKEN` en production : le chef d'orchestre le fait à la MEP (`dashboard-jeton.js`).
- Migration de schéma : aucune. Un indicateur qui en demanderait une est hors ticket.

## Prérequis

Aucun.

## À consigner dans journal.md

- Date et commit de MEP, et la réponse de `/api/kpi` en ligne (codes 401 sans jeton) vérifiée après MEP.
- La liste des indicateurs servis et leur valeur au jour de la MEP.
