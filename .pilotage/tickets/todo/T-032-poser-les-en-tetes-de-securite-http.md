# T-032 — Poser les en-têtes de sécurité HTTP sur tout le site

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **obligation** (sécurité) : le site vend depuis le 30/11 (Stripe live) et sert ses pages de compte, de paiement et de déblocage sans aucun en-tête de sécurité. Elles peuvent être encadrées par un site tiers (clickjacking sur « Débloquer » ou « Payer ») |
| Chantier roadmap | H0 — paywall en production ; ventes de Noël (KPI nord réactivé le 30/11) |
| KPI visé | aucun : obligation. Protège le KPI nord (ventes Stripe, 10 achats au 15/12) et les crédits des comptes |
| Créé le | 2026-12-07 par pm-lead |
| Estimation | < ½ jour |
| Niveau de revue | complet (touche toutes les réponses, dont la connexion Google et le retour de Stripe) |

## Pourquoi

Mesuré le 2026-12-07 à l'origine (`curl -sk -D - --resolve trait-de-famille.fr:443:127.0.0.1`, depuis le serveur) :
`/`, `/creer`, `/mes-coloriages` et `/coloriages/noel` répondent 200 avec **0 des 6 en-têtes** `Strict-Transport-Security`,
`X-Frame-Options`, `Content-Security-Policy: frame-ancestors`, `X-Content-Type-Options`, `Referrer-Policy` et
`Permissions-Policy`. On voit en revanche `X-Powered-By: Next.js`. `next.config.ts` (`origin/main`) ne déclare pas de
`headers()`. Ce que Cloudflare ajoute devant les vraies pages ne se voit pas depuis le poste (défi 403). Les en-têtes de la
page de défi sont ceux de Cloudflare, pas les nôtres : ils ne prouvent rien.

Conséquence : une page tierce peut encadrer `/debloquer`, `/apercu` ou le bouton de paiement sous un leurre et faire
cliquer un visiteur connecté, qui dépense alors un crédit ou ouvre un paiement. Le même manque sur garage-zen a été corrigé
par T-027 (en ligne, 6/6). Ce ticket reprend la même liste, avec les leçons de ce ticket-là.

## Quoi

Toutes les réponses de l'application (HTML, API, fichiers servis) portent :
- `Strict-Transport-Security: max-age=31536000` (sans `preload` ni `includeSubDomains`) ;
- `X-Content-Type-Options: nosniff` ;
- `X-Frame-Options: SAMEORIGIN` **et** `Content-Security-Policy: frame-ancestors 'self'`. C'est la seule directive CSP
  autorisée dans ce ticket ;
- `Referrer-Policy: strict-origin-when-cross-origin` ;
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`. Vérifier d'abord si le dépôt de photo
  (`src/components/flow/Dropzone.tsx`) ou une autre page se sert de la caméra. Si oui, `camera=(self)`, et le dire dans
  le Retour dev ;
- `poweredByHeader: false`.

Lieu probable : `headers()` de `next.config.ts` (source `/:path*`). Une route qui pose déjà sa propre
`Content-Security-Policy` (image servie, PDF) ne doit pas la perdre : sur garage-zen, la CSP de la configuration
**écrasait** celle d'un handler (Retour dev de T-027). Recenser ces routes avant de choisir la source.

## Critère de fin (vérifiable par le dev, seul)

- [ ] Build local puis `curl -sI` sur `/`, `/creer`, `/connexion`, `/mes-coloriages`, une fiche `/coloriages/noel/<slug>`
      et une route `/api/…` en GET : chacune porte les six en-têtes. Sortie collée dans le Retour dev.
- [ ] Aucune route du dépôt ne perd une `Content-Security-Policy` qu'elle posait avant. Liste des routes qui en posaient
      une (ou « aucune », avec le `grep` qui le prouve) dans le Retour dev.
- [ ] Parcours rejoué en local, sans erreur console liée au cadrage, à la CSP ou aux permissions : connexion Google
      (redirection aller-retour), dépôt d'une photo, aperçu, ouverture du paiement Stripe (mode test, jusqu'à la page
      Stripe), retour sur `/merci`. Événements Umami toujours émis (`window.umami` défini, script en 200).
- [ ] Un test (vitest) lit la configuration des en-têtes et échoue si l'un des six manque.
- [ ] Après MEP (chef) : à l'origine, `curl -sk -D - --resolve trait-de-famille.fr:443:127.0.0.1 https://trait-de-famille.fr/`
      montre les six en-têtes.

## Hors périmètre

- Toute CSP `script-src` / `default-src` : elle casserait Umami, Stripe, Google et GlitchTip, et mérite son propre ticket.
- `preload`, `includeSubDomains`, et tout réglage Cloudflare (geste de console).
- L'encart « Créer » sous les téléchargements : un A/B y tourne jusqu'au 2027-01-04 (T-031). Ne rien y toucher.
- Les pages légales (`[à compléter]`) : elles attendent Romain (`a-faire-romain.md`, 07/12).

## Prérequis

Aucun. **Gel des déploiements à la mi-décembre** (ROADMAP, « Ne pas faire ») : MEP avant le 12/12. Sinon elle attend le
06/01/2027, après le retrait de la ligne carte de Noël.

## À consigner dans journal.md

- Date et commit de MEP, vérifiés à l'origine (en-têtes avant / après).
- Valeur avant : « 0 en-tête de sécurité sur `/`, `/creer`, `/mes-coloriages`, `/coloriages/noel` au 07/12 ; `X-Powered-By: Next.js` ».
- Toute route exemptée ou toute permission ouverte (`camera=(self)`), et pourquoi.

---

## Règle de rédaction — secrets

On ne recopie jamais la valeur d'un secret en clair ; on nomme la variable. Voir `_pilotage/templates/ticket.md`.

---

## Retour dev

*(rempli par le dev, en doing/ ou review/ — fait, partiellement fait, bloqué, abandonné ; ce qui s'est révélé faux dans le ticket ; ce que le PM ne peut pas voir)*

## Validation PM

*(rempli par pm-lead au passage en done/ ou au renvoi en todo/)*
