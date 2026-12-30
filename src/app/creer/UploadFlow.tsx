"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AlertTriangle, Lightbulb, Lock, Wand2 } from "lucide-react";
import { Dropzone } from "@/components/flow/Dropzone";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { avecVariante, varianteDeLaPage } from "@/lib/abEncart";
import { suivre } from "@/lib/analytics";
import { loadBitmap, photoFingerprint } from "@/lib/image";
import { LIGNE_CARTE_NOEL } from "@/lib/pricing";
import { makeId, newDraftSettings, useAppStore } from "@/lib/store";
import { clearDraft, saveDraftPhoto } from "@/lib/storage";

interface Picked {
  file: File;
  url: string;
  width: number;
  height: number;
}

const TIPS = [
  "Des visages nets et bien éclairés",
  "Une lumière du jour, sans contre-jour",
  "Un arrière-plan pas trop chargé",
];

/**
 * La preuve et la promesse, là où la décision se prend (T-035) : beaucoup de
 * visiteurs arrivent d'une fiche coloriage sans avoir vu l'accueil. Paire et
 * textes alternatifs repris de `marketing/Examples.tsx`.
 */
const EXEMPLE = [
  {
    src: "/exemples/jardin-chien-photo.jpg",
    alt: "Une mère, sa fille et leur colley assis dans l'herbe",
    legende: "La photo",
  },
  {
    src: "/exemples/jardin-chien-trait.jpg",
    alt: "Une mère, sa fille et leur colley assis dans l'herbe, en dessin au trait à colorier",
    legende: "Le coloriage",
  },
];

/** Mot pour mot la promesse de l'accueil (`marketing/FinalCta.tsx`). */
const PROMESSE = "L'aperçu est gratuit. Tu ne paies que si le dessin te plaît.";

export function UploadFlow() {
  const router = useRouter();
  const setDraft = useAppStore((s) => s.setDraft);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const urlRef = useRef<string | null>(null);

  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    [],
  );

  const handleFile = async (file: File) => {
    setBusy(true);
    setError(null);
    try {
      const bitmap = await loadBitmap(file);
      if (bitmap.width < 300 || bitmap.height < 300) {
        bitmap.close?.();
        setError(
          "Cette photo est trop petite pour un beau coloriage. Essaie une image d'au moins 300 px de côté.",
        );
        return;
      }
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const url = URL.createObjectURL(file);
      urlRef.current = url;
      setPicked({ file, url, width: bitmap.width, height: bitmap.height });
      bitmap.close?.();
      suivre("photo-deposee");
    } catch {
      setError("Cette image n'a pas fonctionné. Essaie une photo JPG ou PNG, plus nette.");
    } finally {
      setBusy(false);
    }
  };

  const submit = async () => {
    if (!picked) return;
    setSubmitting(true);
    try {
      await clearDraft();
      await saveDraftPhoto(picked.file);
      setDraft({
        id: makeId(),
        // Si cette photo a déjà été transformée, l'aperçu retrouvera ses
        // dessins grâce à cette empreinte, sans rappeler le modèle.
        photoKey: await photoFingerprint(picked.file),
        fileName: picked.file.name,
        width: picked.width,
        height: picked.height,
        settings: newDraftSettings(),
        createdAt: Date.now(),
      });
      router.push(avecVariante("/apercu", varianteDeLaPage()));
    } catch {
      setSubmitting(false);
      setError(
        "On n'a pas pu garder ta photo dans le navigateur. Vérifie que la navigation privée n'est pas trop restrictive.",
      );
    }
  };

  return (
    <div className="w-full max-w-xl">
      <Card className="p-6 md:p-8">
        <h1 className="font-display text-3xl font-bold">Ajoute ta photo</h1>
        <p className="mt-2 text-muted">
          Une photo nette et bien éclairée donne le plus beau résultat.
        </p>
        <p className="mt-1 text-sm font-semibold">{LIGNE_CARTE_NOEL}</p>

        {/* Une photo déposée, l'exemple a fait son travail : il s'efface pour ne
            pas pousser « Transformer ma photo » hors de l'écran d'un mobile. */}
        {!picked && (
          <>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {EXEMPLE.map((image) => (
                <figure key={image.src}>
                  <Image
                    src={image.src}
                    alt={image.alt}
                    width={1264}
                    height={843}
                    sizes="(min-width: 640px) 250px, 40vw"
                    priority
                    className="aspect-[3/2] w-full rounded-tile border-2 border-ink bg-white object-cover"
                  />
                  <figcaption className="mt-1 text-center text-xs font-semibold text-muted">
                    {image.legende}
                  </figcaption>
                </figure>
              ))}
            </div>
            <p className="mt-2 text-sm font-semibold">{PROMESSE}</p>
          </>
        )}

        <div className="mt-4">
          <Dropzone
            onFile={handleFile}
            onError={setError}
            busy={busy}
            current={
              picked
                ? { name: picked.file.name, size: picked.file.size, url: picked.url }
                : null
            }
          />
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-tile border-2 border-error bg-error/8 p-3 text-sm font-semibold text-ink"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-error" strokeWidth={2.2} />
            {error}
          </p>
        )}

        <Card tone="soft" className="mt-6 bg-paper p-4">
          <p className="flex items-center gap-2 text-sm font-bold">
            <Lightbulb className="h-4 w-4 text-tangerine" strokeWidth={2.2} />
            Pour un beau coloriage
          </p>
          <ul className="mt-2 grid gap-1 text-sm text-muted sm:grid-cols-1">
            {TIPS.map((tip) => (
              <li key={tip} className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-grape" />
                {tip}
              </li>
            ))}
          </ul>
        </Card>

        <Button
          full
          size="lg"
          className="mt-6"
          disabled={!picked || submitting}
          onClick={submit}
        >
          <Wand2 className="h-5 w-5" strokeWidth={2.2} />
          {submitting ? "On y va…" : "Transformer ma photo"}
        </Button>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-muted">
          <Lock className="h-3.5 w-3.5" strokeWidth={2.2} />
          Ta photo sert uniquement à produire ton coloriage.
        </p>
      </Card>
    </div>
  );
}
