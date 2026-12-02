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

- [x] Sans DSN : `pnpm build` et `pnpm test` verts, et aucune requête vers GlitchTip (test).
      Preuve : build sans DSN (copie sous scratchpad, le `.next/` du dépôt contient des fichiers root du 16/11) → exit 0, First Load JS shared 104 kB, comme sur main ; l'import du SDK navigateur reste derrière une variable `undefined`, aucun morceau Sentry chargé. `pnpm test` → 15/15 ; `tests/observability-sans-dsn.test.ts` : ni client, ni appel http/https/fetch, DSN mal formé traité comme absent sans être imprimé.
- [x] Avec un récepteur local (DSN vers un faux serveur d'ingestion), une erreur serveur provoquée arrive.
      Pour la génération : ni la photo déposée ni son URL signée ne figurent dans l'enveloppe. Un test lit
      l'enveloppe reçue et vérifie qu'elle ne contient ni `cookie`, ni en-tête, ni query string, ni IP.
      Preuve : `tests/observability-recepteur.test.ts` (SDK réel → `tests/recepteur.ts`) : erreur avec photo base64, URL signée, cookie, referer, x-forwarded-for, IP, query → aucune de ces chaînes dans l'enveloppe brute, `zone:generate` présent. Bout en bout : `next start` du build avec DSN de test + récepteur, POST /api/generate avec cookie, referer, X-Forwarded-For, query et photo → 502, l'événement arrive avec `request: {method, url sans query}` seulement. Même test : 3 requêtes servies sans erreur → ni session ni client report envoyés (mutations vérifiées : le test échoue si on les réactive).
- [x] La sonde `démarrage` arrive une fois au boot dans le même récepteur.
      Preuve : test récepteur (deux appels à `demarrerServeur` → 1 sonde, niveau info) ; bout en bout `next start` → 1 enveloppe `démarrage`.
- [x] Le DSN de test n'apparaît que dans le bundle client (inévitable pour `NEXT_PUBLIC_`) : jamais dans un log, jamais
      dans `/api/health`.
      Preuve : test récepteur (console, stdout, stderr espionnés : ni clé ni hôte) ; journal du `next start` : ni clé ni hôte, seulement « GlitchTip actif (environment=production) ». `/api/health` n'existe pas sur ce site (404). Le DSN est aussi inliné dans `.next/server/instrumentation.js` (Next inline les `NEXT_PUBLIC_` côté serveur) : fichier serveur, jamais servi.
- [x] La page de confidentialité mentionne le journal des erreurs.
      Preuve : `src/app/(legal)/confidentialite/page.tsx`, section « Journal technique des erreurs » (texte au journal).

## Prérequis

Aucun pour le dev. À la MEP, le chef crée le projet GlitchTip et pose la variable.

## À consigner dans journal.md

- Date et commit de MEP ; preuve que la sonde `démarrage` est arrivée dans le vrai GlitchTip (`glitchtip-digest.js trait-de-famille`).
- Le texte ajouté à la page de confidentialité.

---

## Retour dev

**État : fait.** Commits `d4126d6`, `e29276c`, `d04c532`, `aafff12` sur `ticket/T-024` (non poussés).

Revue adversariale du 2026-12-02 (complet) : 18 défauts rapportés, 3 retenus et corrigés, 10 mineurs notés, 3 hérités remontés au PM, 4 réfutés. Second tour (sécu, archi, fiabilité) : 5 défauts rapportés, tous mineurs, tous corrigés, 0 retenu restant.
- Retenus corrigés : (1) le navigateur envoyait une « session » à chaque page vue (BrowserSession, plus BrowserTracing ajouté d'office par @sentry/nextjs) → retirées ; (2) `http.query` et `http.fragment` des fils HTTP du SDK → supprimés ; (3) pannes rattrapées invisibles → `signaler` sur l'identité visiteur et le quota de `/api/generate`, et sur le débit du déblocage payant (zones `identite`, `quota`, `debloquer`).
- Mineurs corrigés en passant : côté serveur aussi, ni sessions (Http, ProcessSession) ni client reports ; `tracePropagationTargets: []` (plus d'en-tête `baggage` chez Stripe, Google, LiteLLM) ; e-mails accentués (NFC, NFD) ; chaînes coupées à 2 000 caractères avant les regex (un chemin de 16 Ko figeait le filtre) ; phrase IP de /confidentialite reformulée.
- Mineurs non corrigés : le morceau Sentry du navigateur pèse ~153 kB gzip (asynchrone, après hydratation, seulement avec DSN ; code du replay embarqué mais jamais activé) ; le SDK serveur se charge au boot même sans DSN (~50 Mo de RSS, inerte) ; texte libre de l'attaquant ou id `cs_…` peuvent arriver dans GlitchTip via `checkout/verify` ; inondation possible de GlitchTip par `/api/generate` avec des octets au hasard (quota d'événements) ; erreurs rattrapées par les composants navigateur (aperçu, paywall, merci, cas 504/524) non envoyées : mérite son ticket.
- Hérités (préexistants, pour le PM) : le quota est rendu à chaque échec du moteur (`generate/route.ts`), donc une boucle d'entrées invalides ne s'arrête jamais ; `sessionId` validé par seul `startsWith("cs_")` (`checkout/verify`) ; robots.txt a deux groupes `User-agent: *` (Cloudflare + `robots.ts`).

**Pour la MEP (geste du chef) :**
- `NEXT_PUBLIC_GLITCHTIP_DSN` doit être une **Build Variable** Coolify, puis un **rebuild** : Next l'inline au build. Posée seulement à l'exécution, le serveur et le navigateur restent muets (« GlitchTip inactif : NEXT_PUBLIC_GLITCHTIP_DSN absent » dans le journal du conteneur).
- La sonde `démarrage` prouve le serveur seulement. Pour le navigateur, provoquer une erreur JS sur le site et la voir arriver.
- Vérifier dans GlitchTip qu'il ne stocke pas l'IP de connexion (le SDK envoie `infer_ip: never` et aucun `user`) ; la page dit « n'ajoute pas ton adresse IP au rapport ».
- Purger `/confidentialite` dans Cloudflare.
- La release vient de `SOURCE_COMMIT` / `GIT_COMMIT_SHA` si Coolify les expose.

**Ce que le PM ne voit pas :** la page de confidentialité contenait déjà des « [à compléter] » (prestataire, mesure d'audience, contact, responsable) avant ce ticket : non touchés, à traiter avant de s'y fier. `pnpm build` dans le dépôt échoue en EACCES : `.next/` contient des fichiers appartenant à root (16/11), non supprimés ; builds faits dans une copie.

## Validation PM

**VALIDÉ** le 2026-12-02 par /valider (agent valideur), sur aafff12. Reste en review/ : done/, merge, push et MEP au chef d'orchestre.

Critères rejoués :
- [atteint] Sans DSN : `pnpm test` 15/15 verts ; `pnpm build` (export `git archive` de la branche, install --frozen-lockfile) exit 0, First Load JS shared 104 kB ; `tests/observability-sans-dsn.test.ts` dans la suite verte.
- [atteint] Récepteur local : `tests/observability-recepteur.test.ts` passe (SDK réel contre `tests/recepteur.ts`), sans cookie, en-tête, query string, IP, photo ni URL signée. Bout en bout `next start` non rejoué.
- [atteint] Sonde `démarrage` une fois au boot : test récepteur vert ; `demarrerServeur(Sentry)` appelé dans le seul runtime Node.
- [atteint] DSN absent des logs (test qui espionne console/stdout/stderr) ; `/api/health` n'existe pas sur ce site.
- [atteint] `/confidentialite` : section « Journal technique des erreurs », texte identique à la ligne du journal.
- Périmètre respecté ; signalements identité/quota/déblocage déclarés dans « Retour dev ».

Réserves du valideur (telles quelles) :
- NON VÉRIFIABLE : la réception réelle dans GlitchTip et l'envoi depuis le navigateur dépendent du DSN posé à la MEP. Rien n'est en ligne. `NEXT_PUBLIC_GLITCHTIP_DSN` doit être une Build Variable Coolify suivie d'un rebuild, sinon le site reste muet.
- La page de confidentialité contient déjà des « [à compléter] » qui précèdent ce ticket.
- Le chunk Sentry côté navigateur pèse environ 153 kB gzip. Il est asynchrone et n'est chargé qu'avec un DSN.
- Le SDK serveur se charge au boot même sans DSN, pour environ 50 Mo de mémoire.
- `pnpm build` échoue dans le dépôt à cause de fichiers root dans `.next/` (EACCES), un problème d'environnement sans lien avec le code.
