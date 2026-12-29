import type { Metadata } from "next";
import Link from "next/link";
import { LienContact } from "@/components/LienContact";
import { formatPrice, PACKS } from "@/lib/pricing";
import { ACCORD_RETRACTATION } from "@/lib/retractation";

export const metadata: Metadata = {
  title: "CGV",
  alternates: { canonical: "/cgv" },
};

export default function CgvPage() {
  return (
    <>
      <h1 className="font-display text-3xl font-bold">
        Conditions générales de vente
      </h1>
      <p>
        Ces conditions s&apos;appliquent à toute commande passée sur Trait de
        Famille. Vendeur : LM Phoenix, SAS au capital de 1&nbsp;000&nbsp;€, SIREN
        892&nbsp;345&nbsp;604, 4 rue de l&apos;Imprimerie, 05000 Gap, France
        (voir les{" "}
        <Link href="/mentions-legales" className="underline hover:text-grape">
          mentions légales
        </Link>
        ).
      </p>

      <h2>Le service</h2>
      <p>
        Trait de Famille transforme une photo que tu fournis en dessin au trait à
        colorier. L&apos;aperçu est gratuit et filigrané. L&apos;achat débloque
        le fichier haute définition sans filigrane, au format PDF A4 et en PNG.
      </p>

      <h2>Prix et crédits</h2>
      <ul>
        {PACKS.map((pack) => (
          <li key={pack.id}>
            {pack.name} — {formatPrice(pack.amount)} ({pack.credits}{" "}
            {pack.credits > 1 ? "coloriages" : "coloriage"})
          </li>
        ))}
      </ul>
      <p>
        Les prix sont en euros, toutes taxes comprises. Un crédit débloque un
        coloriage. Les crédits n&apos;ont pas de date d&apos;expiration et sont
        rattachés au compte Google avec lequel tu es connecté lors de
        l&apos;achat : tu les retrouves sur n&apos;importe quel appareil en te
        connectant à ce compte.
      </p>

      <h2>Paiement</h2>
      <p>
        Le paiement est traité par Stripe (carte bancaire, Apple&nbsp;Pay,
        Google&nbsp;Pay selon ton appareil). La commande est validée dès la
        confirmation du paiement.
      </p>

      <h2>Livraison</h2>
      <p>
        La livraison est immédiate et numérique : le fichier est téléchargeable
        dès le retour sur le site après paiement, puis depuis « Mes coloriages ».
      </p>

      <h2>Droit de rétractation</h2>
      <p>
        Pour un achat à distance, la loi donne 14 jours pour se rétracter. Elle
        prévoit une exception pour un contenu numérique fourni tout de suite, aux
        conditions de l&apos;article L221-28, 13° du Code de la consommation :
        l&apos;acheteur doit notamment l&apos;avoir demandé et avoir reconnu
        qu&apos;il perd ce droit.
      </p>
      <p>
        C&apos;est pourquoi, avant le paiement, nous te demandons de cocher cette
        case : «&nbsp;{ACCORD_RETRACTATION}&nbsp;» Elle n&apos;est jamais cochée
        d&apos;avance, et le paiement ne s&apos;ouvre pas sans elle. La date de
        ton accord est enregistrée avec ton achat. L&apos;aperçu gratuit est là
        pour que tu voies le résultat avant de payer.
      </p>

      <h2>Réclamation</h2>
      <p>
        Un rendu qui ne convient pas ? Écris à <LienContact />, on
        regarde au cas par cas.
      </p>
      <p className="text-sm">Dernière mise à jour : 29 décembre 2026.</p>
    </>
  );
}
