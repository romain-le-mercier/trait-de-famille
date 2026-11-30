"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { OffreCreer } from "@/components/coloriages/OffreCreer";
import { suivre } from "@/lib/analytics";
import { downloadBlob, loadBitmap } from "@/lib/image";
import { buildColoringPackPdf } from "@/lib/pdf";

/**
 * Tous les dessins publiés d'un thème en un seul PDF A4, une page par dessin,
 * dans l'ordre de la grille du hub.
 *
 * Fabriqué dans le navigateur à partir des images déjà servies, avec la mise
 * en page du PDF d'une fiche. Une image est décodée à la fois (le temps d'en
 * lire les dimensions) puis libérée ; le PDF, lui, garde les 12 fichiers
 * compressés jusqu'à la fin : quelques Mo pour ce thème.
 * Si une image manque, aucun PDF ne sort : un cahier troué sans prévenir
 * serait pire qu'un message d'erreur.
 */
export function TelechargerPack({
  theme,
  dessins,
  nomFichier,
  offre = false,
}: {
  /** Pour la mesure : quel thème est téléchargé en pack. */
  theme: string;
  /** Dans l'ordre de la grille. */
  dessins: { src: string; titre: string }[];
  nomFichier: string;
  /** Pose l'offre `/creer` sous le bouton. */
  offre?: boolean;
}) {
  const [enCours, setEnCours] = useState<number | null>(null);
  // La relance ne s'affiche qu'après un téléchargement réussi.
  const [telecharge, setTelecharge] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  const telecharger = async () => {
    // Compté au clic, comme le bouton d'une fiche : c'est l'intention qu'on mesure.
    suivre("coloriage-telecharge", { format: "pack", slug: theme });
    setEnCours(0);
    setErreur(null);
    // Renseigné seulement quand c'est une image qui manque : une panne de
    // jsPDF ou du téléchargement ne doit pas accuser un dessin sain.
    let dessinEnEchec: string | null = null;
    try {
      const pdf = await buildColoringPackPdf(dessins.length, async (index) => {
        const dessin = dessins[index];
        setEnCours(index + 1);
        try {
          const reponse = await fetch(dessin.src);
          if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`);
          const image = await reponse.blob();
          const bitmap = await loadBitmap(image);
          const { width, height } = bitmap;
          bitmap.close?.();
          return { image, width, height };
        } catch (cause) {
          dessinEnEchec = dessin.titre;
          throw cause;
        }
      });
      downloadBlob(pdf, `${nomFichier}.pdf`);
      setTelecharge(true);
    } catch (cause) {
      console.error("[pack PDF]", cause);
      setErreur(
        dessinEnEchec
          ? `Le dessin « ${dessinEnEchec} » n'a pas pu être chargé : aucun PDF n'a été créé. Réessaie dans un instant.`
          : "Le PDF n'a pas pu être fabriqué. Réessaie dans un instant.",
      );
    } finally {
      setEnCours(null);
    }
  };

  return (
    <div className="flex flex-col items-center">
      {/* Le libellé passe à la ligne sous 400 px : insécable, il faisait
          déborder le hub à 390 px de large. */}
      <Button
        size="lg"
        className="max-w-full text-center"
        onClick={() => void telecharger()}
        disabled={enCours !== null}
      >
        <Download className="h-5 w-5 shrink-0" strokeWidth={2.2} />
        <span className="whitespace-normal">
          {enCours !== null
            ? `Préparation… ${enCours} / ${dessins.length}`
            : `Télécharger les ${dessins.length} coloriages (PDF A4)`}
        </span>
      </Button>
      {erreur && (
        <p role="alert" className="mt-2 text-sm font-semibold text-error">
          {erreur}
        </p>
      )}
      {offre && (
        <div className="mt-3 w-full">
          <OffreCreer
            theme={theme}
            relance={telecharge}
            origine="hub-encart"
          />
        </div>
      )}
    </div>
  );
}
