import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "@/lib/site";

/**
 * Mesure d'audience — Umami auto-hébergé, sans cookie ni donnée personnelle :
 * pas de bandeau de consentement à afficher.
 *
 * On ne charge la sonde que si le site tourne sur son vrai domaine. Le
 * développement local ne pollue donc pas les statistiques, et on évite le
 * filtrage par nom d'hôte côté Umami, qui échouerait en silence — or une
 * mesure qui ne mesure rien sans le dire est pire qu'une mesure absente.
 */
const MESURE_AUDIENCE = !SITE_URL.includes("localhost");

/**
 * Polices versionnées, et non chargées par la variante Google de `next/font` :
 * elle interroge Google à chaque build, et une réponse qu'elle ne sait pas lire
 * suffisait à bloquer une mise en ligne (T-054 : trois builds perdus sur quatre).
 *
 * Ce sont les sous-ensembles latins de Google Fonts, à l'octet près, sous
 * licence OFL (assets/polices/LICENCE-*.txt). Chaque fichier est variable : le
 * même sert toutes les graisses. On les déclare quand même une par une, car une
 * plage (« 500 700 ») rendrait des graisses intermédiaires jamais dessinées ici.
 */
const baloo = localFont({
  src: [
    { path: "../../assets/polices/Baloo2-latin.woff2", weight: "500" },
    { path: "../../assets/polices/Baloo2-latin.woff2", weight: "600" },
    { path: "../../assets/polices/Baloo2-latin.woff2", weight: "700" },
    { path: "../../assets/polices/Baloo2-latin.woff2", weight: "800" },
  ],
  variable: "--font-baloo",
  display: "swap",
});

const nunito = localFont({
  src: [
    { path: "../../assets/polices/NunitoSans-latin.woff2", weight: "400" },
    { path: "../../assets/polices/NunitoSans-latin.woff2", weight: "600" },
    { path: "../../assets/polices/NunitoSans-latin.woff2", weight: "700" },
  ],
  variable: "--font-nunito",
  display: "swap",
});

const caveat = localFont({
  src: [
    { path: "../../assets/polices/Caveat-latin.woff2", weight: "500" },
    { path: "../../assets/polices/Caveat-latin.woff2", weight: "700" },
  ],
  variable: "--font-caveat",
  display: "swap",
  // Deux annotations sur tout le site (accueil, /merci) : le navigateur la
  // demande quand il en a besoin, les autres pages ne paient pas ses 73 Ko.
  preload: false,
});

export const metadata: Metadata = {
  // Sans base, les URL canoniques et les images de partage resteraient
  // relatives : ni Google ni les messageries ne sauraient les résoudre.
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Trait de Famille — transforme tes photos en coloriages",
    template: "%s · Trait de Famille",
  },
  description:
    "Envoie une photo de famille, on la transforme en dessin au trait prêt à colorier. À imprimer à la maison en 2 minutes.",
  applicationName: SITE_NAME,
  openGraph: {
    title: "Trait de Famille",
    description:
      "Transforme tes photos en coloriages à imprimer. Aperçu gratuit, sans abonnement.",
    siteName: SITE_NAME,
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Trait de Famille",
    description:
      "Transforme tes photos en coloriages à imprimer. Aperçu gratuit, sans abonnement.",
  },
};

export const viewport: Viewport = {
  themeColor: "#7b61ff",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // Les variables de police vont sur <html>, pas sur <body> : `@theme`
    // (globals.css) les lit depuis `:root`, qui ne voit pas celles de ses
    // enfants. Sur <body>, tout le site sortait en police système (T-058).
    <html
      lang="fr"
      data-scroll-behavior="smooth"
      className={`${baloo.variable} ${nunito.variable} ${caveat.variable}`}
    >
      <body className="bg-canvas text-ink">
        {children}
        {MESURE_AUDIENCE && (
          <Script
            strategy="afterInteractive"
            src="https://analytics.lmphoenix.fr/script.js"
            data-website-id="e50f9753-1aa1-45db-9c5c-f51ee86239db"
          />
        )}
      </body>
    </html>
  );
}
