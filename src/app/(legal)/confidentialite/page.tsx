import type { Metadata } from "next";
import Link from "next/link";
import { LienContact } from "@/components/LienContact";

export const metadata: Metadata = {
  title: "Confidentialité",
  alternates: { canonical: "/confidentialite" },
};

export default function ConfidentialitePage() {
  return (
    <>
      <h1 className="font-display text-3xl font-bold">
        Politique de confidentialité
      </h1>
      <p>
        Trait de Famille traite des photos qui contiennent souvent des enfants.
        Cette page détaille ce qu&apos;il advient de ces images.
      </p>

      <h2>Tes photos</h2>
      <p>
        La photo que tu envoies sert uniquement à produire ton coloriage. La
        transformation est réalisée par un prestataire de génération
        d&apos;images.
      </p>
      <p>
        Ce prestataire est Google (API Gemini) : il reçoit ta photo et les
        réglages choisis. Ces données peuvent être traitées hors de l&apos;Union
        européenne, notamment aux États-Unis. Base légale : l&apos;exécution du
        service que tu demandes en envoyant ta photo.
      </p>
      <p>
        Le serveur et la base de données sont hébergés par OVH (France). Le site
        est servi au travers du réseau de Cloudflare, par lequel passe aussi ta
        photo quand tu l&apos;envoies.
      </p>

      <h2>Connexion avec Google</h2>
      <p>
        L&apos;aperçu se fait sans compte. Pour acheter, tu te connectes avec
        Google, qui nous transmet ton identifiant Google, ton adresse e-mail, ton
        nom et l&apos;adresse de ta photo de profil. Nous ne recevons pas ton mot
        de passe.
      </p>
      <p>
        L&apos;identifiant, l&apos;e-mail et le nom sont enregistrés dans notre
        base de données : ils servent à reconnaître ton compte pour y rattacher
        tes crédits, tes achats et tes coloriages. Après un achat, l&apos;e-mail
        et le nom peuvent être remplacés par ceux que tu as donnés à Stripe,
        jusqu&apos;à ta visite suivante. La photo de profil n&apos;est pas
        enregistrée dans notre base : son adresse reste dans le cookie de
        connexion, pour l&apos;afficher dans le menu. Ton compte est conservé
        sans limite de durée, jusqu&apos;à ce que tu demandes son effacement.
      </p>

      <h2>Cookies</h2>
      <p>
        Le site ne pose que des cookies techniques, nécessaires à son
        fonctionnement. Aucun ne sert à la publicité ni à la mesure
        d&apos;audience.
      </p>
      <ul>
        <li>
          La session de connexion (<code className="break-all">__Secure-authjs.session-token</code>) : te garde
          connecté. Elle dure 30 jours à partir de la connexion, ou jusqu&apos;à
          ta déconnexion.
        </li>
        <li>
          <code className="break-all">tdf_visiteur</code> : un numéro tiré au hasard, posé quand tu
          demandes un aperçu ou débloques un coloriage, pour retrouver tes essais
          faits sans compte. Il dure un an.
        </li>
        <li>
          Des cookies de sécurité de la connexion
          (<code className="break-all">__Host-authjs.csrf-token</code>,{" "}
          <code className="break-all">__Secure-authjs.callback-url</code>),
          effacés à la fermeture du navigateur, et d&apos;autres qui durent 15
          minutes au plus pendant l&apos;aller-retour vers Google.
        </li>
      </ul>

      <h2>Adresse IP</h2>
      <p>
        Quand tu demandes un aperçu sans être connecté, ton adresse IP est
        enregistrée telle quelle dans notre base de données, avec la date et le
        nombre d&apos;aperçus du jour. Elle sert uniquement à appliquer la limite
        quotidienne d&apos;aperçus gratuits. Elle est conservée au moins 7 jours,
        puis effacée lors d&apos;un nettoyage automatique. Ce nettoyage n&apos;a
        pas de date fixe : il se déclenche au hasard des demandes
        d&apos;aperçu, et peut n&apos;arriver que plusieurs mois plus tard, parfois plus d&apos;un an. Si tu es connecté, c&apos;est ton compte qui est compté, pas
        ton adresse IP. Base légale : notre intérêt légitime à éviter les abus.
      </p>

      <h2>Tes coloriages et tes crédits</h2>
      <p>
        Ton solde de crédits est enregistré dans ton compte, sur nos serveurs,
        avec ton historique d&apos;achats et, pour chaque achat fait depuis le 29 décembre 2026, la date de ton
        accord sur le droit de rétractation. Les coloriages créés depuis le 13
        septembre 2026 y sont aussi conservés : le fichier sur l&apos;espace de
        stockage de notre hébergeur, et sa fiche dans notre base de données (à
        qui il appartient, s&apos;il est débloqué, sa date, le nom du fichier
        photo envoyé, une empreinte de cette photo et les réglages choisis).
      </p>
      <p>
        Un essai jamais débloqué est conservé au moins 30 jours, puis effacé
        lors d&apos;un nettoyage automatique qui n&apos;a pas de date fixe. Un
        coloriage débloqué est conservé sans limite de durée : aucun effacement
        automatique n&apos;est prévu. Des copies peuvent subsister dans les
        sauvegardes de notre hébergeur pendant leur durée de conservation.
      </p>
      <p>
        Ton navigateur garde aussi une copie de tes coloriages pour afficher ta
        galerie, ainsi que la dernière photo que tu as déposée, jusqu&apos;au
        dépôt suivant. Vider les données du site efface ces copies, pas ce qui
        est sur nos serveurs. Les coloriages créés avant le 13 septembre 2026
        n&apos;existent que dans ton navigateur : les vider les efface
        définitivement. Pour faire effacer tes coloriages ou ton compte,
        écris-nous (voir «&nbsp;Tes droits&nbsp;» ci-dessous).
      </p>

      <h2>Paiement</h2>
      <p>
        Les paiements sont traités par Stripe. Quand tu cliques sur «&nbsp;Payer&nbsp;»,
        nous lui transmettons l&apos;adresse e-mail et l&apos;identifiant Google
        de ton compte, l&apos;offre choisie et la date de ton accord sur le droit
        de rétractation, pour rattacher l&apos;achat à ton compte. Nous ne voyons ni ne stockons tes
        données bancaires. Stripe conserve les informations nécessaires à la
        transaction selon sa propre politique.
      </p>

      <h2>E-mail de confirmation d&apos;achat</h2>
      <p>
        Après un paiement, nous t&apos;envoyons un e-mail de confirmation à
        l&apos;adresse de ton compte. Il part par Brevo (France), notre
        prestataire d&apos;envoi, qui reçoit ton adresse e-mail et le contenu du
        message : l&apos;offre achetée, le prix, la date et, s&apos;il y en a un,
        ton accord sur le droit de rétractation. La date d&apos;envoi est
        enregistrée avec ton achat. Base légale : notre obligation de te
        confirmer ta commande. Nous n&apos;utilisons pas cette adresse pour
        t&apos;envoyer de la publicité.
      </p>

      <h2>Mesure d&apos;audience</h2>
      <p>
        La mesure d&apos;audience (Umami, hébergé par nous) ne dépose aucun
        cookie et ne suit personne d&apos;un site à l&apos;autre.
      </p>

      <h2>Journal technique des erreurs</h2>
      <p>
        Quand une page ou un service du site plante (une génération qui
        échoue, un paiement qui ne démarre pas), un rapport technique est
        enregistré pour que nous puissions corriger : le message d&apos;erreur,
        la page concernée sans ses paramètres, le navigateur et l&apos;heure.
        Ce journal est hébergé par nous, sur nos propres serveurs (GlitchTip).
        Rien te concernant n&apos;est envoyé tant que rien ne plante. Le journal ne dépose
        aucun cookie, n&apos;ajoute pas ton adresse IP au rapport et ne
        contient jamais ta photo, ni ton adresse e-mail.
      </p>

      <h2>Tes droits</h2>
      <p>
        Tu peux demander l&apos;accès, la rectification ou l&apos;effacement des
        données te concernant à <LienContact />.
      </p>
      <p className="text-sm">
        Dernière mise à jour : 29 décembre 2026. Responsable de traitement : LM
        Phoenix, éditeur du site (voir les{" "}
        <Link href="/mentions-legales" className="underline hover:text-grape">
          mentions légales
        </Link>
        ).
      </p>
    </>
  );
}
