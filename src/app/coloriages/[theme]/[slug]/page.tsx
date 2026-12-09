import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Printer } from "lucide-react";
import { Badge, Card } from "@/components/ui/Card";
import { EtSiCetaitToi } from "@/components/coloriages/EtSiCetaitToi";
import { PartagerColoriage } from "@/components/coloriages/PartagerColoriage";
import { TelechargerColoriage } from "@/components/coloriages/TelechargerColoriage";
import { TexteAvecLien } from "@/components/coloriages/TexteAvecLien";
import {
  ageConseille,
  getSujet,
  getTheme,
  nomFichierImage,
  type LienDansTexte,
} from "@/lib/coloriages/themes";
import {
  getColoriage,
  listerFichesNoel,
  listerFichesTheme,
  listerPublies,
  type FicheNoel,
  type FicheTheme,
} from "@/lib/server/coloriages";
import { cx } from "@/lib/cx";
import { absoluteUrl, SITE_NAME } from "@/lib/site";

export const dynamic = "force-dynamic";

const FICHES_NOEL_PAR_PAGE = 6;

/**
 * Six fiches Noël consécutives, à partir d'un décalage tiré du slug : chaque
 * page en lie toujours les mêmes, et toutes les fiches Noël reçoivent des liens.
 */
function choisirFichesNoel(fiches: FicheNoel[], slug: string): FicheNoel[] {
  if (fiches.length <= FICHES_NOEL_PAR_PAGE) return fiches;
  let decalage = 0;
  for (const car of slug) decalage = (decalage * 31 + car.charCodeAt(0)) % fiches.length;
  return Array.from(
    { length: FICHES_NOEL_PAR_PAGE },
    (_, i) => fiches[(decalage + i) % fiches.length],
  );
}

/**
 * Les fiches dinosaures liées depuis une fiche Noël (pari T-014). La fiche
 * Noël de rang i (ordre éditorial du thème, dans le dépôt : stable d'un crawl
 * à l'autre, même si la base tarde ou qu'une fiche est dépubliée) prend une
 * tranche consécutive de la liste des dinosaures publiés, à partir de i × n :
 * les tranches se suivent et font le tour de la liste, si bien que, avec n tel
 * que (fiches Noël × n) ≥ 2 × dinosaures, chaque fiche dinosaure reçoit au
 * moins deux liens. n reste entre 4 et 6.
 */
function choisirFichesDinosaures(
  dinosaures: FicheTheme[],
  slugsNoel: string[],
  slug: string,
): FicheTheme[] {
  const rang = slugsNoel.indexOf(slug);
  if (rang < 0 || dinosaures.length === 0) return [];
  const parPage = Math.min(
    dinosaures.length,
    6,
    Math.max(4, Math.ceil((2 * dinosaures.length) / slugsNoel.length)),
  );
  return Array.from(
    { length: parPage },
    (_, i) => dinosaures[(rang * parPage + i) % dinosaures.length],
  );
}

interface Params {
  params: Promise<{ theme: string; slug: string }>;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { theme: themeSlug, slug } = await params;
  const sujet = getSujet(themeSlug, slug);
  if (!sujet) return {};

  const dessin = await getColoriage(slug);
  const image =
    dessin?.statut === "publie"
      ? [
          {
            url: absoluteUrl(`/coloriages/image/${nomFichierImage(slug, dessin.mime)}`),
            width: dessin.largeur,
            height: dessin.hauteur,
            alt: `${sujet.titre} — dessin au trait à colorier`,
          },
        ]
      : undefined;

  // Ce que montre le résultat de recherche : distinct du H1 et du texte
  // visible quand la fiche le précise, inchangé sinon.
  const titre = sujet.titreRecherche ?? sujet.titre;
  const description = sujet.descriptionRecherche ?? sujet.intro;

  return {
    title: sujet.titreRecherche ? { absolute: sujet.titreRecherche } : sujet.titre,
    description,
    alternates: { canonical: `/coloriages/${themeSlug}/${slug}` },
    // Remplace l'openGraph du layout racine au lieu de s'y fondre : ce qu'il
    // doit en garder est répété ici.
    openGraph: {
      title: titre,
      description,
      images: image,
      siteName: SITE_NAME,
      locale: "fr_FR",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: titre,
      description,
      images: image,
    },
  };
}

export default async function ColoriagePage({ params }: Params) {
  const { theme: themeSlug, slug } = await params;
  const theme = getTheme(themeSlug);
  const sujet = getSujet(themeSlug, slug);
  if (!theme || !sujet) notFound();

  // Le sujet existe dans le dépôt, mais son dessin peut ne pas être publié :
  // une page sans image n'a aucune raison d'exister.
  const dessin = await getColoriage(slug);
  if (!dessin || dessin.statut !== "publie") notFound();

  const fichier = nomFichierImage(slug, dessin.mime);
  const src = `/coloriages/image/${fichier}`;

  const autres = (await listerPublies(theme.slug))
    .filter((row) => row.slug !== slug)
    .slice(0, 8)
    .map((row) => {
      const sujetLie = getSujet(theme.slug, row.slug);
      return sujetLie
        ? { ...sujetLie, fichier: nomFichierImage(row.slug, row.mime) }
        : null;
    })
    .filter((autre): autre is NonNullable<typeof autre> => autre !== null);

  const sections = [
    { titre: "Ce que montre le dessin", texte: sujet.dessin },
    { titre: "Pour le colorier", texte: sujet.colorier },
    { titre: "Une idée pour Noël", texte: sujet.ideeNoel, lien: sujet.lienIdeeNoel },
    { titre: "Une idée d'activité", texte: sujet.ideeActivite, lien: sujet.lienIdeeActivite },
  ].filter(
    (section): section is { titre: string; texte: string; lien?: LienDansTexte } =>
      !!section.texte,
  );

  const noel =
    theme.slug === "noel"
      ? []
      : choisirFichesNoel(await listerFichesNoel(), slug);
  const dinosaures =
    theme.slug === "noel"
      ? choisirFichesDinosaures(
          await listerFichesTheme("dinosaures"),
          theme.sujets.map((sujet) => sujet.slug),
          slug,
        )
      : [];

  // ImageObject : c'est l'image qui est le contenu de cette page, et c'est par
  // Google Images que passe l'essentiel du trafic sur ces requêtes.
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ImageObject",
        name: sujet.titre,
        description: sujet.intro,
        contentUrl: absoluteUrl(src),
        width: dessin.largeur,
        height: dessin.hauteur,
        encodingFormat: dessin.mime,
        isFamilyFriendly: true,
        creditText: SITE_NAME,
        license: absoluteUrl("/cgv"),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Coloriages",
            item: absoluteUrl("/coloriages"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: theme.nom,
            item: absoluteUrl(`/coloriages/${theme.slug}`),
          },
          { "@type": "ListItem", position: 3, name: sujet.titre },
        ],
      },
    ],
  };

  // L'offre `/creer` sous les téléchargements : thème Noël seulement (T-021).
  const offre = theme.slug === "noel";

  return (
    <div className="mx-auto max-w-5xl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav aria-label="Fil d'Ariane" className="mb-6 flex flex-wrap items-center gap-1 text-sm text-muted">
        <Link href="/coloriages" className="font-semibold hover:text-grape">
          Coloriages
        </Link>
        <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
        <Link
          href={`/coloriages/${theme.slug}`}
          className="font-semibold hover:text-grape"
        >
          {theme.nom}
        </Link>
        <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
        <span className="font-semibold text-ink">{sujet.titre}</span>
      </nav>

      {/* Avec l'offre, sur mobile, la colonne de droite se dissout (`contents`)
          pour que le titre, les téléchargements et l'offre passent avant le
          dessin : en A4 portrait, il ferait à lui seul plus d'un écran et
          l'offre ne serait jamais vue. L'ordre du HTML ne change pas. */}
      <div
        className={cx(
          "grid md:grid-cols-[1.2fr_1fr]",
          offre ? "gap-6 md:gap-8" : "gap-8",
        )}
      >
        <div className="overflow-hidden rounded-card border-2 border-ink bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={`${sujet.titre} — dessin au trait à colorier`}
            width={dessin.largeur}
            height={dessin.hauteur}
            className="h-auto w-full"
          />
        </div>

        <div className={offre ? "contents md:block" : undefined}>
          <div className={offre ? "order-first md:order-none" : undefined}>
            <h1 className="font-display text-3xl font-bold sm:text-4xl">
              {sujet.titre}
            </h1>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone="ink">{ageConseille(sujet.difficulte)}</Badge>
              <Badge tone="success">Gratuit</Badge>
              <Badge tone="grape">Format A4</Badge>
            </div>

            <p className="mt-4 text-muted">{sujet.intro}</p>

            <div className="mt-6">
              <TelechargerColoriage
                slug={slug}
                src={src}
                nomFichier={fichier.replace(/\.[a-z]+$/, "")}
                extension={fichier.replace(/^.*\./, "")}
                carte={theme.slug === "noel"}
                offre={offre ? { theme: theme.slug } : undefined}
              />
            </div>
          </div>

          <div className={offre ? "md:mt-4" : "mt-4"}>
            <PartagerColoriage
              slug={slug}
              titre={sujet.titre}
              url={absoluteUrl(`/coloriages/${theme.slug}/${slug}`)}
              image={absoluteUrl(src)}
            />
          </div>

          <Card
            tone="soft"
            className={cx("bg-paper p-4", offre ? "md:mt-6" : "mt-6")}
          >
            <h2 className="flex items-center gap-2 font-display font-bold">
              <Printer className="h-4 w-4 text-grape" strokeWidth={2} />
              Conseils d&apos;impression
            </h2>
            <ul className="mt-2 space-y-1 text-sm text-muted">
              <li>· En A4, à 100 % (sans « ajuster à la page »)</li>
              <li>· Papier 120 g+ si tu utilises des feutres</li>
            </ul>
          </Card>
        </div>
      </div>

      {sections.length > 0 && (
        <section className="mt-14 grid gap-8 md:grid-cols-3">
          {sections.map(({ titre, texte, lien }) => (
            <div key={titre}>
              <h2 className="font-display text-xl font-bold">{titre}</h2>
              <p className="mt-2 text-muted">
                <TexteAvecLien texte={texte} lien={lien} />
              </p>
            </div>
          ))}
        </section>
      )}

      {autres.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold">
            D&apos;autres coloriages {theme.nom.toLowerCase()}
          </h2>
          <ul className="mt-5 grid gap-4 grid-cols-2 lg:grid-cols-4">
            {autres.map((autre) => (
              <Card as="li" key={autre.slug} className="p-0">
                <Link
                  href={`/coloriages/${theme.slug}/${autre.slug}`}
                  className="flex h-full flex-col p-3 transition-colors hover:bg-paper"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/coloriages/image/${autre.fichier}`}
                    alt={autre.titre}
                    loading="lazy"
                    className="aspect-square w-full rounded-tile border-2 border-line bg-white object-contain"
                  />
                  <span className="mt-2 text-sm font-bold">{autre.titre}</span>
                </Link>
              </Card>
            ))}
          </ul>
        </section>
      )}

      {noel.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold">
            <Link href="/coloriages/noel" className="hover:text-grape">
              Coloriages de Noël
            </Link>
          </h2>
          <ul className="mt-5 grid gap-4 grid-cols-2 lg:grid-cols-6">
            {noel.map((fiche) => (
              <Card as="li" key={fiche.slug} className="p-0">
                <Link
                  href={fiche.href}
                  className="flex h-full flex-col p-3 transition-colors hover:bg-paper"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/coloriages/image/${fiche.fichier}`}
                    alt={fiche.titre}
                    loading="lazy"
                    className="aspect-square w-full rounded-tile border-2 border-line bg-white object-contain"
                  />
                  <span className="mt-2 text-sm font-bold">{fiche.titre}</span>
                </Link>
              </Card>
            ))}
          </ul>
        </section>
      )}

      {dinosaures.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold">
            D&apos;autres coloriages :{" "}
            <Link href="/coloriages/dinosaures" className="hover:text-grape">
              les dinosaures
            </Link>
          </h2>
          <ul className="mt-5 grid gap-4 grid-cols-2 lg:grid-cols-6">
            {dinosaures.map((fiche) => (
              <Card as="li" key={fiche.slug} className="p-0">
                <Link
                  href={fiche.href}
                  className="flex h-full flex-col p-3 transition-colors hover:bg-paper"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/coloriages/image/${fiche.fichier}`}
                    alt=""
                    loading="lazy"
                    className="aspect-square w-full rounded-tile border-2 border-line bg-white object-contain"
                  />
                  <span className="mt-2 text-sm font-bold">{fiche.titre}</span>
                </Link>
              </Card>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-14">
        <EtSiCetaitToi origine="fiche-bas" theme={theme.slug} />
      </div>
    </div>
  );
}
