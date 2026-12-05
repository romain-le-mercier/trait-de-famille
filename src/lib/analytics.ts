import { varianteDuVisiteur } from "@/lib/abEncart";

/**
 * Événements du tunnel, envoyés à Umami.
 *
 * Deux règles tiennent tout ce fichier :
 *
 * 1. **La mesure ne casse jamais le produit.** La sonde est absente en
 *    développement, et bloquée par une partie des navigateurs. Chaque appel
 *    est donc silencieusement sans effet si `window.umami` n'existe pas, et
 *    protégé par un `try`. Un tunnel de paiement ne tombe pas parce qu'une
 *    statistique n'est pas partie.
 * 2. **Rien de personnel ne sort d'ici.** Pas de nom de fichier, pas
 *    d'identifiant de dessin, pas d'adresse e-mail — seulement des libellés
 *    et des réglages choisis dans l'interface. Le slug d'un coloriage de la
 *    bibliothèque n'en est pas un : c'est une page publique, la même pour tous.
 */

type Evenement =
  /** Une photo a été acceptée dans le dépose-fichier. Haut du tunnel. */
  | "photo-deposee"
  /** Le modèle a rendu un dessin. C'est l'appel qui coûte de l'argent. */
  | "generation-reussie"
  /** Le modèle a échoué : coût engagé, aucune valeur livrée. */
  | "generation-echouee"
  /** Un aperçu s'affiche, qu'il vienne du modèle ou du cache local. */
  | "apercu-vu"
  /** Redirection vers Stripe. */
  | "paiement-ouvert"
  /** Paiement confirmé au retour de Stripe. */
  | "paiement-reussi"
  /** Un crédit a été dépensé : le coloriage sans filigrane est livré. */
  | "coloriage-debloque"
  /** Bibliothèque : un coloriage gratuit téléchargé (`format`, `slug`). */
  | "coloriage-telecharge"
  /** Bibliothèque : un bouton de partage cliqué (`canal`, `slug`). */
  | "coloriage-partage"
  /**
   * Un lien vers `/creer` cliqué (`origine`, et `theme` sur la bibliothèque).
   * Mesure ce qui fait entrer dans le tunnel, et depuis où.
   */
  | "creer-clique"
  /** Le coloriage acheté téléchargé en carte à plier (`origine`). */
  | "carte-perso-telechargee"
  /**
   * T-031 : l'encart « Créer » est entré à l'écran (`variante`, `origine`).
   * Une fois par page : c'est le dénominateur de l'A/B.
   */
  | "encart-vu";

/**
 * T-031 : l'entonnoir de l'A/B. Ces événements portent la cellule du
 * visiteur (`variante`), lue dans son cookie ; rien s'il n'en a pas.
 */
const ENTONNOIR_AB: ReadonlySet<Evenement> = new Set<Evenement>([
  "creer-clique",
  "photo-deposee",
  "generation-reussie",
  "paiement-reussi",
]);

/**
 * Seuls les clics partis de l'encart entrent au numérateur de l'A/B : un
 * clic du header ou du bas de fiche, même d'un visiteur qui a une cellule,
 * ne dit rien de l'encart (revue T-031).
 */
const ORIGINES_ENCART: ReadonlySet<unknown> = new Set<OrigineCreer>([
  "fiche-encart",
  "hub-encart",
  "apres-telechargement",
]);

/** D'où part une carte à plier perso. Ensemble fermé, comme `OrigineCreer`. */
export type OrigineCarte = "merci" | "mes-coloriages";

/** D'où part un clic vers `/creer`. Ensemble fermé : rien de libre ne sort. */
export type OrigineCreer =
  /** Encart sous les boutons de téléchargement d'une fiche. */
  | "fiche-encart"
  /** Le même encart, une fois le téléchargement lancé (fiche ou pack du hub). */
  | "apres-telechargement"
  /** Le bloc avant/après en bas d'une fiche. */
  | "fiche-bas"
  /** Le hub d'un thème ou l'index de la bibliothèque. */
  | "hub-coloriage"
  /** L'encart sous le pack d'un hub (T-021), distinct du bloc de bas de page. */
  | "hub-encart"
  | "guide"
  | "header"
  | "accueil"
  | "autre";

type Donnees = Record<string, string | number | boolean>;

declare global {
  interface Window {
    umami?: { track: (nom: string, donnees?: Donnees) => void };
  }
}

export function suivre(evenement: Evenement, donnees?: Donnees): void {
  if (typeof window === "undefined") return;
  try {
    if (!window.umami) return;
    if (
      ENTONNOIR_AB.has(evenement) &&
      (evenement !== "creer-clique" || ORIGINES_ENCART.has(donnees?.origine))
    ) {
      const variante = varianteDuVisiteur();
      if (variante) donnees = { ...donnees, variante };
    }
    window.umami.track(evenement, donnees);
  } catch {
    // Volontairement muet : voir la règle 1 ci-dessus.
  }
}

/**
 * Comme `suivre`, mais attend la sonde si elle n'est pas encore chargée : elle
 * arrive après l'hydratation (`afterInteractive`), et un événement émis au
 * premier affichage serait sinon perdu. Au bout de `essaisMax` essais, on
 * abandonne (bloqueur de publicité). Rend une fonction d'annulation.
 */
export function suivreDesQuePret(
  evenement: Evenement,
  donnees?: Donnees,
  { intervalle = 500, essaisMax = 20 } = {},
): () => void {
  if (typeof window === "undefined") return () => {};
  if (window.umami) {
    suivre(evenement, donnees);
    return () => {};
  }
  let essais = 0;
  const minuteur = setInterval(() => {
    essais += 1;
    if (window.umami) {
      clearInterval(minuteur);
      suivre(evenement, donnees);
    } else if (essais >= essaisMax) {
      clearInterval(minuteur);
    }
  }, intervalle);
  return () => clearInterval(minuteur);
}

/**
 * Vrai la première fois seulement, pour une clé donnée et ce navigateur.
 *
 * Certaines pages du tunnel sont rechargeables — `/merci` en particulier, dont
 * la vérification de paiement est idempotente. Sans garde, un rechargement
 * compterait un paiement de plus : c'est le chiffre qu'il faut le moins
 * gonfler. La clé ne sort jamais du navigateur.
 *
 * Si le stockage est indisponible (navigation privée stricte), on laisse
 * passer : compter deux fois vaut mieux que ne jamais compter.
 */
export function premiereFois(cle: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const stockee = `tdf:vu:${cle}`;
    if (window.localStorage.getItem(stockee)) return false;
    window.localStorage.setItem(stockee, "1");
    return true;
  } catch {
    return true;
  }
}
