"use client";

import { useState, type ComponentProps } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { premiereFois, suivre, type OrigineCarte } from "@/lib/analytics";
import { reprendreOriginal } from "@/lib/artworks";
import { downloadBlob, loadBitmap, slugDate } from "@/lib/image";
import { buildColoringCardPdf } from "@/lib/pdf";
import { useAppStore } from "@/lib/store";
import { getArtworkHd } from "@/lib/storage";

/**
 * La carte à plier sert toute l'année (anniversaire, fête des grands-mères) :
 * le bouton reste, seul son nom change. « de Noël » du 1er novembre au
 * 6 janvier, la fenêtre où l'offre le promet.
 */
export function libelleCarte(date = new Date()): string {
  const mois = date.getMonth();
  const saison = mois >= 10 || (mois === 0 && date.getDate() <= 6);
  return saison ? "Carte de Noël à plier (PDF)" : "Carte à plier (PDF)";
}

type Props = {
  /** L'identifiant local du coloriage (celui du store). */
  id: string;
  /** D'où part la carte : seule donnée envoyée avec l'événement. */
  origine: OrigineCarte;
  /** Le libellé pendant la préparation. */
  libelleOccupe?: string;
  /** Prévient la page, qui peut griser ses autres boutons. */
  onOccupe?: (occupe: boolean) => void;
  /** Le message à afficher si la carte n'a pas pu être produite. */
  onErreur?: (message: string) => void;
} & Omit<ComponentProps<typeof Button>, "onClick" | "children">;

/**
 * Le coloriage acheté en carte à plier, sur /merci et dans « Mes coloriages ».
 * Rien pour un essai non payé : son fichier local est l'aperçu filigrané, et
 * `reprendreOriginal` refuse de le demander au serveur.
 */
export function BoutonCarte({
  id,
  origine,
  libelleOccupe = "Préparation…",
  onOccupe,
  onErreur,
  disabled,
  ...rest
}: Props) {
  const debloque = useAppStore(
    (state) => !!state.items.find((i) => i.id === id)?.unlocked,
  );
  const [occupe, setOccupe] = useState(false);

  if (!debloque) return null;

  const telecharger = async () => {
    // Relu au clic : l'œuvre a pu être supprimée entre-temps.
    const item = useAppStore.getState().items.find((i) => i.id === id);
    if (!item?.unlocked) return;
    setOccupe(true);
    onOccupe?.(true);
    try {
      // Un coloriage payé se reprend sur le serveur si la copie locale a disparu.
      const hd = (await getArtworkHd(id)) ?? (await reprendreOriginal(id));
      if (!hd) {
        // Supprimée pendant la préparation : rien à dire.
        if (!useAppStore.getState().items.some((i) => i.id === id)) return;
        // Réessayer ne changera rien ici : le dire, comme le bouton PDF.
        onErreur?.(
          "Ce coloriage n'a pas pu être retrouvé sur cet appareil. " +
            "Reconnecte-toi et réessaie : il est payé, il ne se perd pas.",
        );
        return;
      }
      const bitmap = await loadBitmap(hd);
      const dimensions = { width: bitmap.width, height: bitmap.height };
      bitmap.close?.();
      // Même mise en page que la carte de la bibliothèque : même fonction.
      const pdf = await buildColoringCardPdf(hd, dimensions);
      downloadBlob(pdf, `trait-de-famille-${slugDate()}-carte-a-plier.pdf`);
      // Une fois la carte produite, pas au clic : le pari se juge sur
      // quelques cartes, un échec répété ne doit pas le valider. Rien qui
      // identifie l'œuvre ni la personne. Une carte par œuvre et par
      // navigateur : un acheteur qui clique cinq fois ne vaut pas cinq cartes.
      // La clé ne se pose que si la sonde est là : sinon le prochain
      // téléchargement, une fois Umami chargé, ne serait jamais compté.
      if (window.umami && premiereFois(`carte:${id}`)) suivre("carte-perso-telechargee", { origine });
    } catch {
      onErreur?.("La carte n'a pas pu être préparée. Réessaie dans un instant.");
    } finally {
      setOccupe(false);
      onOccupe?.(false);
    }
  };

  return (
    <Button
      variant="ink"
      onClick={telecharger}
      disabled={disabled || occupe}
      {...rest}
    >
      <Mail className="h-4 w-4 shrink-0" strokeWidth={2.2} />
      {occupe ? libelleOccupe : libelleCarte()}
    </Button>
  );
}
