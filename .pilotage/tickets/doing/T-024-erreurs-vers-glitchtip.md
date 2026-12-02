# T-024 — Envoyer les erreurs de trait-de-famille.fr à GlitchTip, sans donnée personnelle ni photo

type: **mesure** — objectif servi : ventes de Noël (paiement-reussi 1 → ≥ 10 au 15/12, T-022). Décision débloquée : « personne n'achète » ou « l'achat casse », et garder ou défaire une MEP pendant le lot de Noël.

| | |
|---|---|
| Projet | `trait-de-famille` |
| Chantier roadmap | Vente Noël (Romain, 30/11 : « plus mettre en avant la génération de dessin et la vente ») |
| KPI visé | erreurs de génération et de paiement lisibles (aujourd'hui : aucune source) |
| Créé le | 2026-12-02 par le chef d'orchestre |
| Estimation | < 1 jour |
| Niveau de revue | complet (données personnelles) |

## Pourquoi

Vérifié le 02/12 : aucun fichier du dépôt ne cite Sentry ni GlitchTip, et `sites.yml` n'a pas de ligne `glitchtip:` pour
trait-de-famille.fr. Le site a pourtant le parcours le plus fragile du portefeuille : génération par IA, dépôt de photo,
paiement Stripe et carte de Noël à plier. Il est en pleine vente de Noël (première vente le 30/11, quatre MEP le même
jour). Sur 28 j au 02/12 : 1 `generation-reussie` et 1 `paiement-reussi` pour 309 `coloriage-telecharge`. Une
génération ou un paiement qui échoue côté serveur ne laisse aujourd'hui aucune trace. On ne peut donc pas distinguer
« personne n'essaie » de « ça casse ».

## Quoi

1. SDK `@sentry/nextjs` pointé sur GlitchTip (auto-hébergé, protocole Sentry), côté serveur **et** côté navigateur.
   Modèle à reprendre, pas à importer : `garden/src/lib/observability.ts`. Sans la variable
   `NEXT_PUBLIC_GLITCHTIP_DSN`, le SDK ne s'initialise pas et le site marche à l'identique.
2. **Aucune donnée personnelle ni aucun secret ne part, dès la première version.** Garage-zen a eu besoin de sept tickets
   de fuite (T-025 à T-034) pour l'apprendre. Concrètement :
   - `sendDefaultPii: false` ;
   - un `beforeSend` qui retire les cookies, les en-têtes, le corps de requête, la query string (dans `request.url` et
     dans les breadcrumbs) et le referer ;
   - aucune IP ;
   - les traces restent à 0.
3. Sonde de démarrage : au boot, un message `démarrage` (niveau info, une fois par processus) part vers GlitchTip. Il
   prouve que le DSN est bon sans attendre une vraie erreur (modèle : garage-zen T-014).
4. Le DSN ne s'imprime jamais : ni dans un log, ni dans une page, ni dans `/api/health`.
5. La page de confidentialité nomme ce traitement : journal technique des erreurs, hébergé par nous, sans cookie ni IP.

## Hors périmètre

- Créer le projet GlitchTip et poser la variable dans Coolify : c'est le **geste du chef à la MEP** (projet, DSN,
  ligne `glitchtip:` dans `_pilotage/sites.yml`). Le dev livre un code inerte sans DSN.
- Les traces de performance et le session replay.
- Corriger les erreurs que GlitchTip révélera : chacune aura son ticket.

## Critère de fin (vérifiable par le dev, seul)

- [ ] Sans DSN : `pnpm build` et `pnpm test` verts, et aucune requête vers GlitchTip (test).
- [ ] Avec un récepteur local (DSN vers un faux serveur d'ingestion), une erreur serveur provoquée arrive.
      Pour la génération : ni la photo déposée ni son URL signée ne figurent dans l'enveloppe. Un test lit
      l'enveloppe reçue et vérifie qu'elle ne contient ni `cookie`, ni en-tête, ni query string, ni IP.
- [ ] La sonde `démarrage` arrive une fois au boot dans le même récepteur.
- [ ] Le DSN de test n'apparaît que dans le bundle client (inévitable pour `NEXT_PUBLIC_`) : jamais dans un log, jamais
      dans `/api/health`.
- [ ] La page de confidentialité mentionne le journal des erreurs.

## Prérequis

Aucun pour le dev. À la MEP, le chef crée le projet GlitchTip et pose la variable.

## À consigner dans journal.md

- Date et commit de MEP ; preuve que la sonde `démarrage` est arrivée dans le vrai GlitchTip (`glitchtip-digest.js trait-de-famille`).
- Le texte ajouté à la page de confidentialité.

---

## Retour dev

## Validation PM
