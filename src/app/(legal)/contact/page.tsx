import type { Metadata } from "next";
import { FAQ_ITEMS } from "@/components/marketing/Faq";
import { Accordion } from "@/components/ui/Accordion";
import { BoutonCreer } from "@/components/BoutonCreer";
import { LienContact } from "@/components/LienContact";

export const metadata: Metadata = {
  title: "Contact",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <h1 className="font-display text-3xl font-bold">Une question ?</h1>
      <p>
        Écris-nous à <LienContact />. On répond en général dans la journée, en
        semaine.
      </p>
      <p>
        Avant ça, la réponse est peut-être juste en dessous.
      </p>
      <div className="mt-6">
        <Accordion items={FAQ_ITEMS} />
      </div>
      <BoutonCreer origine="autre" className="mt-8">
        Créer mon coloriage
      </BoutonCreer>
    </>
  );
}
