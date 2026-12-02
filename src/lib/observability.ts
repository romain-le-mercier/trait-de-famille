/**
 * Journal technique des erreurs, envoyé à GlitchTip (auto-hébergé, protocole
 * Sentry : d'où `@sentry/nextjs`). T-024.
 *
 * Partagé par le serveur et le navigateur pour que les règles de
 * confidentialité ne s'écrivent qu'une fois. Ce site traite des photos
 * d'enfants : rien de ce qu'un visiteur envoie ne doit pouvoir sortir par un
 * rapport d'erreur — ni la photo, ni une URL qui y mène, ni un cookie, ni une
 * IP. Garage-zen a mis sept tickets de fuite à l'apprendre ; ici, tout est
 * retiré dès la première version, et ce qui n'est pas nommé est filtré par
 * défaut (`nettoyerChaine` sur toutes les chaînes de l'événement).
 *
 * Sans `NEXT_PUBLIC_GLITCHTIP_DSN` (ou avec une valeur mal formée), le SDK
 * n'est jamais initialisé : aucune requête, le site marche à l'identique.
 */

/**
 * Forme qu'accepte le SDK (dsnFromString/validateDsn de @sentry/core). Vérifiée
 * avant `Sentry.init` parce que le SDK répond à une valeur illisible en
 * l'imprimant en entier sur stderr — clé du projet comprise.
 */
const FORME_DSN = /^https?:\/\/\w+(?::\w*)?@(?:\[[:.%\w]+\]|[\w.-]+)(?::\d+)?\/(?:[^\s]+\/)?\d+$/;

/**
 * Lu à l'appel, et sous cette forme littérale : Next la remplace par sa valeur
 * au build, dans le bundle navigateur comme dans le serveur. La variable doit
 * donc être présente au moment du build (Coolify : « Build Variable »).
 */
export function lireDsn(): string | undefined {
  const brut = process.env.NEXT_PUBLIC_GLITCHTIP_DSN?.trim();
  return brut && FORME_DSN.test(brut) ? brut : undefined;
}

/** État lisible dans les journaux, sans jamais la valeur. */
export function etatDsn(): "absent" | "mal formé" | "valide" {
  const brut = process.env.NEXT_PUBLIC_GLITCHTIP_DSN?.trim();
  if (!brut) return "absent";
  return FORME_DSN.test(brut) ? "valide" : "mal formé";
}

const FILTRE = "[filtré]";

/** URL `data:` (la photo encodée, telle qu'envoyée au moteur) ou `blob:`. */
const URI_DONNEES = /\b(?:data:[\w.+-]+\/[\w.+-]+(?:;[\w=.+-]+)*,[^\s"'<>)]*|blob:[^\s"'<>)]+)/gi;
/** Longue suite base64 isolée : une image, une clé, rien qu'on veuille lire. */
const BASE64_LONG = /[A-Za-z0-9+/_-]{200,}={0,2}/g;
/**
 * Partie requête et fragment d'une URL écrite dans un texte. Une URL signée
 * porte sa signature là ; un lien de paiement Stripe (`session_id`) aussi.
 */
const REQUETE_DANS_URL = /((?:https?:\/\/|\/)[^\s"'<>?#]*)[?#][^\s"'<>]*/gi;

/** Une adresse e-mail (message d'erreur Stripe ou de la base). */
// Domaine fini par des lettres : `nextjs@10.78.0`, dans un chemin de pile,
// n'en est pas une.
const EMAIL = /[\p{L}\p{N}_.+-]+@[\p{L}\p{N}_-]+(?:\.[\p{L}\p{N}_-]+)*\.\p{L}{2,}\b/giu;

/** Tout ce qui ressemble à une donnée envoyée par le visiteur, retiré d'un texte. */
/**
 * Au-delà, une chaîne est coupée avant les expressions régulières : certaines
 * reparcourent le texte, et un chemin de 16 Ko figerait le serveur à chaque
 * erreur. Un message plus long ne se lit de toute façon pas.
 */
const LONGUEUR_MAX = 2000;

export function nettoyerChaine(texte: string): string {
  if (texte.length > LONGUEUR_MAX) texte = `${texte.slice(0, LONGUEUR_MAX)}…[tronqué]`;
  // NFC : un accent décomposé (é = e + ◌́) n'est pas une lettre pour \p{L}.
  return texte
    .normalize("NFC")
    .replace(URI_DONNEES, FILTRE)
    .replace(BASE64_LONG, FILTRE)
    .replace(EMAIL, FILTRE)
    .replace(REQUETE_DANS_URL, "$1");
}

/** Chemin seul : ni requête, ni fragment, ni identifiants dans l'URL. */
export function nettoyerUrl(brut: unknown): unknown {
  if (typeof brut !== "string") return brut;
  if (/^(?:data|blob):/i.test(brut)) return FILTRE;
  const coupe = brut.search(/[?#]/);
  const sansRequete = coupe === -1 ? brut : brut.slice(0, coupe);
  // https://user:motdepasse@hote/… : l'authentification n'a rien à faire là.
  return sansRequete.replace(/^(https?:\/\/)[^/@\s]*@/i, "$1");
}

/**
 * Clés que la promenade ne touche pas : l'état interne du SDK (jamais envoyé)
 * et le code source d'une ligne de pile, qui est le nôtre et non une donnée.
 */
const CLES_IGNOREES = new Set(["sdkProcessingMetadata", "context_line", "pre_context", "post_context"]);

/** Réécrit en place toutes les chaînes d'objets et tableaux simples. */
function nettoyerProfond(valeur: unknown, vus = new WeakSet<object>()): unknown {
  if (typeof valeur === "string") return nettoyerChaine(valeur);
  if (!valeur || typeof valeur !== "object" || vus.has(valeur)) return valeur;
  const proto = Object.getPrototypeOf(valeur);
  if (!Array.isArray(valeur) && proto !== Object.prototype && proto !== null) return valeur;
  vus.add(valeur);
  const objet = valeur as Record<string, unknown>;
  for (const cle of Object.keys(objet)) {
    if (CLES_IGNOREES.has(cle)) continue;
    const avant = objet[cle];
    const apres = nettoyerProfond(avant, vus);
    if (apres !== avant) objet[cle] = apres;
  }
  return valeur;
}

type Fil = { category?: string; message?: unknown; data?: Record<string, unknown> };
type Cadre = { vars?: unknown };
type EvenementMinimal = {
  request?: {
    url?: unknown;
    headers?: unknown;
    cookies?: unknown;
    query_string?: unknown;
    data?: unknown;
    env?: unknown;
  };
  user?: unknown;
  breadcrumbs?: Fil[];
  exception?: { values?: { stacktrace?: { frames?: Cadre[] } }[] };
};

/** Clés d'un fil d'Ariane qui portent une URL. */
const CLES_URL = ["url", "from", "to"];
/**
 * Requête et fragment qu'un fil HTTP du SDK range à part de son URL
 * (`add-outgoing-request-breadcrumb` de @sentry/core) : une signature d'URL
 * y passerait en clair.
 */
const CLES_REQUETE = ["http.query", "http.fragment"];

function nettoyerDonneesFil(fil: Fil): void {
  if (!fil.data) return;
  for (const cle of CLES_REQUETE) delete fil.data[cle];
  for (const cle of CLES_URL) {
    if (cle in fil.data) fil.data[cle] = nettoyerUrl(fil.data[cle]);
  }
}

/**
 * Dernier filtre avant l'envoi, sur le serveur comme dans le navigateur.
 * `sendDefaultPii: false` retire déjà IP, cookies et en-têtes ; ceci retire ce
 * que le SDK ne peut pas savoir sensible, et le refait par sûreté.
 */
export function nettoyerEvenement<T extends EvenementMinimal>(evenement: T): T {
  const requete = evenement.request;
  if (requete) {
    // Le referer, le cookie de visiteur, l'IP relayée par le proxy : tout
    // vit dans les en-têtes, qui partent donc en entier.
    delete requete.headers;
    delete requete.cookies;
    delete requete.query_string;
    // Le corps d'une requête de génération, c'est la photo.
    delete requete.data;
    delete requete.env;
    requete.url = nettoyerUrl(requete.url);
  }

  // Aucune identité, pas même une IP : on ne pose jamais d'utilisateur.
  delete evenement.user;

  if (evenement.breadcrumbs) {
    // Une ligne de console peut contenir n'importe quoi de ce qu'on a
    // journalisé (le corps d'erreur du proxy, par exemple) : elle ne part pas.
    evenement.breadcrumbs = evenement.breadcrumbs.filter((fil) => fil.category !== "console");
    for (const fil of evenement.breadcrumbs) nettoyerDonneesFil(fil);
  }

  // Les variables locales d'un cadre de pile, ce serait le tampon de la photo.
  for (const exception of evenement.exception?.values ?? []) {
    for (const cadre of exception.stacktrace?.frames ?? []) delete cadre.vars;
  }

  nettoyerProfond(evenement);
  return evenement;
}

/** Fils d'Ariane : même filtre, au moment où ils sont pris. */
export function nettoyerFil<T extends Fil>(fil: T): T | null {
  if (fil.category === "console") return null;
  nettoyerDonneesFil(fil);
  return nettoyerProfond(fil) as T;
}

/** Bruit de navigateur qui ne dit rien de notre code. */
const IGNOREES = [
  "ResizeObserver loop completed with undelivered notifications",
  "ResizeObserver loop limit exceeded",
  "Non-Error promise rejection captured",
  "AbortError",
  "The operation was aborted",
  "Failed to fetch",
  "NetworkError when attempting to fetch resource",
  "Load failed",
];

/** Extensions et scripts injectés : illisibles et hors de notre portée. */
const URLS_REFUSEES = [
  /extensions\//i,
  /^chrome:\/\//i,
  /^chrome-extension:\/\//i,
  /^moz-extension:\/\//i,
  /^safari-(web-)?extension:\/\//i,
];

/**
 * Intégrations du navigateur qui écrivent sans qu'une erreur ait eu lieu :
 * `BrowserSession` envoie une « session » à chaque page vue (le serveur
 * GlitchTip y verrait l'IP et le navigateur de chaque visiteur), et
 * `BrowserTracing`, que @sentry/nextjs ajoute d'office, mesure les
 * navigations. Le journal promis ne parle que d'erreurs : elles ne partent pas.
 */
export const INTEGRATIONS_REFUSEES = ["BrowserSession", "BrowserTracing"];

export function sansIntegrationsDeVisite<I extends { name: string }>(defaut: I[]): I[] {
  return defaut.filter((integration) => !INTEGRATIONS_REFUSEES.includes(integration.name));
}

/** Options communes. `dsn` n'est jamais undefined ici : on n'initialise pas sans. */
export function optionsCommunes(dsn: string) {
  return {
    dsn,
    environment: process.env.NODE_ENV,
    // Coolify expose le commit déployé sous l'un de ces noms.
    release: process.env.SOURCE_COMMIT ?? process.env.GIT_COMMIT_SHA,
    // Ni IP, ni cookies, ni en-têtes.
    sendDefaultPii: false,
    // Erreurs seulement : pas de traces de performance, pas de replay.
    tracesSampleRate: 0,
    // Les variables locales d'une pile contiendraient la photo en mémoire.
    includeLocalVariables: false,
    // Sans cible, le SDK ajoute `baggage` (clé publique, release) à tout appel
    // sortant : Stripe, Google, le moteur d'images n'ont pas à la recevoir.
    tracePropagationTargets: [],
    // Les « client reports » comptent ce que le SDK a jeté, à chaque appel
    // sortant : un envoi sans erreur, donc hors de ce que promet le journal.
    sendClientReports: false,
    ignoreErrors: IGNOREES,
    denyUrls: URLS_REFUSEES,
    beforeSend: <E extends EvenementMinimal>(evenement: E) => nettoyerEvenement(evenement),
    beforeBreadcrumb: <F extends Fil>(fil: F) => nettoyerFil(fil),
  };
}

/** Le message de la sonde, cherché tel quel dans GlitchTip. */
export const MESSAGE_DEMARRAGE = "démarrage";

type Integration = { name: string };
type SdkServeur = {
  init(
    options: ReturnType<typeof optionsCommunes> & {
      integrations: (defaut: Integration[]) => Integration[];
    },
  ): unknown;
  httpIntegration(options: {
    disableIncomingRequestSpans: boolean;
    trackIncomingRequestsAsSessions: boolean;
  }): Integration;
  captureMessage(message: string, contexte: { level: "info"; fingerprint: string[] }): string;
};

const DRAPEAU = Symbol.for("trait-de-famille.observability.demarre");

/**
 * Initialise le SDK côté serveur et envoie la sonde `démarrage`, une seule
 * fois par processus (Next peut appeler `register` plusieurs fois en dev).
 * Rend ce qui a été fait, pour les journaux et les tests — jamais le DSN.
 */
export function demarrerServeur(sdk: SdkServeur, sonde = true): "inactif" | "actif" | "déjà actif" {
  const dsn = lireDsn();
  if (!dsn) {
    console.log(`[observability] GlitchTip inactif : NEXT_PUBLIC_GLITCHTIP_DSN ${etatDsn()}`);
    return "inactif";
  }
  const global = globalThis as unknown as Record<symbol, boolean>;
  if (global[DRAPEAU]) return "déjà actif";
  global[DRAPEAU] = true;

  sdk.init({
    ...optionsCommunes(dsn),
    // @sentry/nextjs compte chaque requête entrante comme une « session » et
    // en envoie le décompte toutes les minutes (Http), plus une session pour
    // le processus lui-même (ProcessSession), erreur ou pas. Même règle que
    // dans le navigateur : hors la sonde, rien ne part tant que rien ne plante.
    integrations: (defaut: Integration[]) => [
      ...defaut.filter((integration) => !["Http", "ProcessSession"].includes(integration.name)),
      sdk.httpIntegration({ disableIncomingRequestSpans: true, trackIncomingRequestsAsSessions: false }),
    ],
  });
  console.log(
    `[observability] GlitchTip actif (environment=${process.env.NODE_ENV ?? "-"})`,
  );
  if (sonde) {
    sdk.captureMessage(MESSAGE_DEMARRAGE, { level: "info", fingerprint: ["demarrage"] });
  }
  return "actif";
}
