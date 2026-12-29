import type { Metadata } from "next";
import { LienContact } from "@/components/LienContact";

export const metadata: Metadata = {
  title: "Mentions légales",
  alternates: { canonical: "/mentions-legales" },
};

export default function MentionsLegalesPage() {
  return (
    <>
      <h1 className="font-display text-3xl font-bold">Mentions légales</h1>

      <h2>Éditeur du site</h2>
      <ul>
        <li>Raison sociale : LM Phoenix</li>
        <li>
          Forme juridique et capital : société par actions simplifiée (SAS) au
          capital de 1&nbsp;000&nbsp;€
        </li>
        <li>Siège social : 4 rue de l&apos;Imprimerie, 05000 Gap, France</li>
        <li>SIREN : 892&nbsp;345&nbsp;604</li>
        <li>Directeur de la publication : Romain Le Mercier</li>
        <li>
          Contact : <LienContact />
        </li>
      </ul>

      <h2>Hébergement</h2>
      <p>
        Hébergeur du serveur : OVH SAS, 2 rue Kellermann, 59100 Roubaix, France
        (téléphone : 1007).
      </p>
      <p>
        Le site est servi au travers du réseau de Cloudflare, Inc., 101 Townsend
        St, San Francisco, CA 94107, États-Unis.
      </p>

      <h2>Propriété intellectuelle</h2>
      <p>
        Les textes, illustrations et éléments d&apos;interface de ce site sont
        protégés. Les coloriages générés depuis tes photos t&apos;appartiennent :
        tu peux les imprimer et les diffuser librement dans un cadre privé.
      </p>

      <h2>Photos que tu envoies</h2>
      <p>
        Tu déclares disposer des droits sur les photos que tu transformes, et de
        l&apos;autorisation des personnes qui y figurent.
      </p>
    </>
  );
}
