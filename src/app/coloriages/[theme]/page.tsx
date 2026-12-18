import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { Badge, Card } from "@/components/ui/Card";
import { SectionTitle } from "@/components/marketing/SectionTitle";
import { EtSiCetaitToi } from "@/components/coloriages/EtSiCetaitToi";
import { TelechargerPack } from "@/components/coloriages/TelechargerPack";
import { TexteAvecLien } from "@/components/coloriages/TexteAvecLien";
import {
  ageConseille,
  getTheme,
  nomFichierImage,
  type FamilleTheme,
  type LienDansTexte,
  type Sujet,
} from "@/lib/coloriages/themes";
import type { DetailLevel } from "@/lib/lineart/types";
import { listerPublies } from "@/lib/server/coloriages";
import { absoluteUrl, SITE_NAME } from "@/lib/site";

const NIVEAUX: DetailLevel[] = ["tout-petit", "enfant", "ado"];

/** Thèmes dont le hub propose tous ses dessins en un PDF (pari T-015 : Noël d'abord). */
const THEMES_EN_PACK = new Set(["noel"]);

/**
 * Les autres thèmes que lie un hub (pari T-014) : le hub Noël, que Google
 * recrawle, mène aux hubs dinosaures et animaux.
 */
const AUTRES_THEMES: Record<string, string[]> = {
  noel: ["dinosaures", "animaux"],
};

/**
 * Les phrases qui mènent d'un hub à ses guides de saison (pari T-020 : le
 * guide hiver ; pari T-043 : le guide de Pâques), liées depuis le hub animaux
 * qui n'a pas de texte propre.
 */
const GUIDES_DE_SAISON: Record<
  string,
  { texte: string; lien: LienDansTexte }[]
> = {
  animaux: [
    {
      texte:
        "En janvier et février, le manchot, l'ours, le renard, le loup, le hibou et les autres animaux du froid sont réunis avec le bonhomme de neige dans nos coloriages d'hiver.",
      lien: { ancre: "coloriages d'hiver", href: "/guides/coloriages-d-hiver" },
    },
    {
      texte:
        "Au printemps, le lapin, la poule et ses poussins, le papillon, la coccinelle et les autres petites bêtes du jardin sont réunis pour le week-end de Pâques dans nos coloriages de Pâques.",
      lien: {
        ancre: "coloriages de Pâques",
        href: "/guides/coloriages-de-paques",
      },
    },
  ],
};

export const dynamic = "force-dynamic";

interface Params {
  params: Promise<{ theme: string }>;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const theme = getTheme((await params).theme);
  if (!theme) return {};

  // Partagée, la page montre un de ses propres dessins plutôt que l'avant/après
  // générique du site : le premier sujet publié, dans l'ordre éditorial.
  const publies = new Map(
    (await listerPublies(theme.slug)).map((dessin) => [dessin.slug, dessin]),
  );
  const vitrine = theme.sujets.find((sujet) => publies.has(sujet.slug));
  const dessin = vitrine && publies.get(vitrine.slug)!;
  const images =
    vitrine && dessin
      ? [
          {
            url: absoluteUrl(
              `/coloriages/image/${nomFichierImage(vitrine.slug, dessin.mime)}`,
            ),
            width: dessin.largeur,
            height: dessin.hauteur,
            alt: `${vitrine.titre} — dessin au trait à colorier`,
          },
        ]
      : undefined;

  // Ce que montre le résultat de recherche : distinct du H1 et du texte
  // visible quand la fiche le précise, inchangé sinon.
  const titre = theme.titreRecherche ?? theme.titre;
  const description = theme.descriptionRecherche ?? theme.description;

  return {
    title: theme.titreRecherche ? { absolute: theme.titreRecherche } : theme.titre,
    description,
    alternates: { canonical: `/coloriages/${theme.slug}` },
    // Ces deux blocs remplacent ceux du layout racine au lieu de s'y fondre :
    // ce qu'ils doivent garder de lui est donc répété ici.
    openGraph: {
      title: titre,
      description,
      images,
      siteName: SITE_NAME,
      locale: "fr_FR",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: titre,
      description,
      images,
    },
  };
}

export default async function ThemePage({ params }: Params) {
  const theme = getTheme((await params).theme);
  if (!theme) notFound();

  const publies = new Map(
    (await listerPublies(theme.slug)).map((dessin) => [dessin.slug, dessin.mime]),
  );
  const sujets = theme.sujets
    .filter((sujet) => publies.has(sujet.slug))
    .map((sujet) => ({
      ...sujet,
      fichier: nomFichierImage(sujet.slug, publies.get(sujet.slug)!),
    }));
  if (sujets.length === 0) notFound();

  const autresThemes = (AUTRES_THEMES[theme.slug] ?? [])
    .map((slug) => getTheme(slug))
    .filter((autre): autre is NonNullable<typeof autre> => !!autre);

  const saisons = GUIDES_DE_SAISON[theme.slug] ?? [];
  const guide = theme.guide;
  const familles = guide?.familles && rangerParFamilles(sujets, guide.familles);
  // Le JSON-LD suit l'ordre de la page.
  const sujetsAffiches = familles
    ? [...familles.groupes.flatMap((groupe) => groupe.sujets), ...familles.reste]
    : sujets;
  const parAge = guide
    ? NIVEAUX.map((niveau) => ({
        niveau,
        texte: guide.parAge[niveau],
        sujets: sujets.filter((sujet) => sujet.difficulte === niveau),
      })).filter((groupe) => groupe.sujets.length > 0)
    : [];

  // Même liste que la grille : Google lit dans le JSON-LD exactement les
  // dessins que la page montre. Il va avec le texte du hub : les thèmes sans
  // guide restent tels quels tant que le gabarit n'a pas fait ses preuves.
  const jsonLd = guide && {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: theme.titre,
    description: theme.description,
    url: absoluteUrl(`/coloriages/${theme.slug}`),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: sujetsAffiches.length,
      itemListElement: sujetsAffiches.map((sujet, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: sujet.titre,
        url: absoluteUrl(`/coloriages/${theme.slug}/${sujet.slug}`),
        image: absoluteUrl(`/coloriages/image/${sujet.fichier}`),
      })),
    },
  };

  return (
    <div className="mx-auto max-w-6xl">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}

      <nav aria-label="Fil d'Ariane" className="mb-6 flex items-center gap-1 text-sm text-muted">
        <Link href="/coloriages" className="font-semibold hover:text-grape">
          Coloriages
        </Link>
        <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
        <span className="font-semibold text-ink">{theme.nom}</span>
      </nav>

      <SectionTitle
        as="h1"
        eyebrow="Gratuit"
        title={theme.titre}
        subtitle={theme.description}
      />

      {guide?.introduction && (
        <p className="mx-auto mb-12 max-w-2xl text-center text-muted">
          {guide.introduction.replaceAll("{nombre}", String(sujets.length))}
        </p>
      )}

      {THEMES_EN_PACK.has(theme.slug) && (
        <div className="mx-auto mb-8 max-w-xl">
          <TelechargerPack
            theme={theme.slug}
            nomFichier={`coloriages-${theme.slug}-a-imprimer`}
            offre={theme.slug === "noel"}
            dessins={sujets.map((sujet) => ({
              src: `/coloriages/image/${sujet.fichier}`,
              titre: sujet.titre,
            }))}
          />
        </div>
      )}

      {familles ? (
        <>
          {familles.groupes.map(({ famille, sujets: groupe }) => (
            <section key={famille.titre} className="mt-12 first:mt-0">
              <h2 className="font-display text-2xl font-bold">{famille.titre}</h2>
              <p className="mt-2 mb-5 max-w-3xl text-muted">{famille.texte}</p>
              <Vignettes theme={theme.slug} sujets={groupe} titre="h3" />
            </section>
          ))}
          {familles.reste.length > 0 && (
            <div className="mt-12">
              <Vignettes theme={theme.slug} sujets={familles.reste} titre="h3" />
            </div>
          )}
        </>
      ) : (
        <Vignettes theme={theme.slug} sujets={sujets} titre="h2" />
      )}

      {saisons.map((saison, i) => (
        <p
          key={saison.lien.href}
          className={`mx-auto max-w-2xl text-center text-muted ${i === 0 ? "mt-10" : "mt-3"}`}
        >
          <TexteAvecLien texte={saison.texte} lien={saison.lien} />
        </p>
      ))}

      {guide && (
        <div className="mt-14 grid gap-10 md:grid-cols-2">
          <section className="md:col-span-2">
            <h2 className="font-display text-2xl font-bold">
              Quel coloriage pour quel âge ?
            </h2>
            <div className="mt-5 grid gap-8 md:grid-cols-3">
              {parAge.map(({ niveau, texte, sujets: groupe }) => (
                <div key={niveau}>
                  <h3 className="font-display text-xl font-bold">
                    {ageConseille(niveau)}
                  </h3>
                  <p className="mt-2 text-muted">{texte}</p>
                  <ul className="mt-3 space-y-1">
                    {groupe.map((sujet) => (
                      <li key={sujet.slug}>
                        <Link
                          href={`/coloriages/${theme.slug}/${sujet.slug}`}
                          className="font-semibold text-grape hover:underline"
                        >
                          {sujet.titre}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {guide.imprimer && (
            <section>
              <h2 className="font-display text-2xl font-bold">Imprimer</h2>
              <p className="mt-2 text-muted">{guide.imprimer}</p>
            </section>
          )}

          {guide.idees && (
            <section>
              <h2 className="font-display text-2xl font-bold">{guide.idees.titre}</h2>
              <ul className="mt-2 space-y-2 text-muted">
                {guide.idees.idees.map((idee) => (
                  <li key={idee}>
                    · <TexteAvecLien
                      texte={idee}
                      lien={guide.idees?.liens?.find((l) => idee.includes(l.ancre))}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {autresThemes.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold">D&apos;autres coloriages</h2>
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
            {autresThemes.map((autre) => (
              <li key={autre.slug}>
                <Link
                  href={`/coloriages/${autre.slug}`}
                  className="font-semibold text-grape hover:underline"
                >
                  {autre.titre}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-12">
        <EtSiCetaitToi origine="hub-coloriage" theme={theme.slug} />
      </div>
    </div>
  );
}

type SujetServi = Sujet & { fichier: string };

/**
 * Range les dessins servis dans les familles du guide, dans l'ordre des
 * familles. Une famille sans dessin publié disparaît ; un dessin publié qu'aucune
 * famille ne nomme va dans `reste`, pour ne jamais sortir de la page.
 */
function rangerParFamilles(
  sujets: SujetServi[],
  familles: FamilleTheme[],
): { groupes: { famille: FamilleTheme; sujets: SujetServi[] }[]; reste: SujetServi[] } {
  const parSlug = new Map(sujets.map((sujet) => [sujet.slug, sujet]));
  const ranges = new Set<string>();
  const groupes = familles
    .map((famille) => ({
      famille,
      sujets: famille.sujets.flatMap((slug) => {
        const sujet = parSlug.get(slug);
        if (!sujet || ranges.has(slug)) return [];
        ranges.add(slug);
        return [sujet];
      }),
    }))
    .filter((groupe) => groupe.sujets.length > 0);
  const reste = sujets.filter((sujet) => !ranges.has(sujet.slug));
  return { groupes, reste };
}

function Vignettes({
  theme,
  sujets,
  titre: Titre,
}: {
  theme: string;
  sujets: SujetServi[];
  titre: "h2" | "h3";
}) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {sujets.map((sujet) => (
        <Card as="li" key={sujet.slug} className="p-0">
          <Link
            href={`/coloriages/${theme}/${sujet.slug}`}
            className="flex h-full flex-col p-4 transition-colors hover:bg-paper"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/coloriages/image/${sujet.fichier}`}
              alt={sujet.titre}
              loading="lazy"
              className="aspect-square w-full rounded-tile border-2 border-line bg-white object-contain"
            />
            <Titre className="mt-3 font-display font-bold">{sujet.titre}</Titre>
            <div className="mt-2">
              <Badge tone="ink">{ageConseille(sujet.difficulte)}</Badge>
            </div>
          </Link>
        </Card>
      ))}
    </ul>
  );
}
