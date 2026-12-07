import type { Metadata } from "next";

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
        [à compléter avant mise en ligne : nom du prestataire, base légale,
        localisation du traitement, durée de conservation, engagement de
        non-réutilisation pour l&apos;entraînement de modèles, et sous-traitants
        éventuels.]
      </p>

      <h2>Tes coloriages et tes crédits</h2>
      <p>
        Ton solde de crédits est enregistré dans ton compte, sur nos serveurs,
        avec ton historique d&apos;achats. Les coloriages créés depuis le 13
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
        Les paiements sont traités par Stripe. Nous ne voyons ni ne stockons tes
        données bancaires. Stripe conserve les informations nécessaires à la
        transaction selon sa propre politique.
      </p>

      <h2>Mesure d&apos;audience</h2>
      <p>
        [à compléter : indiquer ici l&apos;outil de mesure utilisé, ou préciser
        qu&apos;aucun traceur n&apos;est déposé.]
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
        données te concernant à [à compléter : adresse de contact].
      </p>
      <p className="text-sm">
        Dernière mise à jour : [à compléter]. Responsable de traitement : [à
        compléter].
      </p>
    </>
  );
}
