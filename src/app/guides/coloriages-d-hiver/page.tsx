import type { Metadata } from "next";
import Link from "next/link";
import { GuideArticle } from "@/components/guides/GuideArticle";
import { getSujet, nomFichierImage } from "@/lib/coloriages/themes";
import { getGuide } from "@/lib/guides";
import { listerPublies } from "@/lib/server/coloriages";
import { absoluteUrl } from "@/lib/site";

const guide = getGuide("coloriages-d-hiver")!;

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  alternates: { canonical: `/guides/${guide.slug}` },
};

// Les vignettes et les liens dépendent des dessins publiés, lus en base à
// l'exécution : un dessin dépublié ne doit pas devenir un lien mort.
export const dynamic = "force-dynamic";

/**
 * Les dessins d'hiver déjà publiés (aucun dessin neuf, pari T-020), du plus
 * simple au plus exigeant. Chaque phrase ne dit que ce que montre le dessin
 * publié (relue contre `intro` et `dessin` de la fiche) ; rien qui renvoie aux
 * fêtes, la page doit valoir en janvier comme en février.
 */
const DESSINS: { theme: string; slug: string; phrase: string }[] = [
  {
    theme: "noel",
    slug: "bonhomme-de-neige",
    phrase:
      "Le bonhomme en trois boules salue de ses bras en branches : la neige reste blanche, il n'y a que le chapeau, l'écharpe et la carotte à colorier. Le dessin à faire le lendemain de la première neige.",
  },
  {
    theme: "noel",
    slug: "bonnet-de-noel",
    phrase:
      "Un bonnet à pompon, seul sur la feuille : trois zones à remplir, et libre à chacun de lui donner les couleurs de son propre bonnet d'hiver, uni ou à rayures.",
  },
  {
    theme: "animaux",
    slug: "pingouin",
    phrase:
      "Le manchot debout sur la banquise : le dos sombre et le ventre blanc sont nettement séparés, et un peu de bleu pâle autour suffit à faire la glace.",
  },
  {
    theme: "animaux",
    slug: "lapin",
    phrase:
      "Le lapin assis près de sa carotte, les oreilles dressées : on peut le laisser blanc comme un lapin des neiges et ne colorier que sa carotte.",
  },
  {
    theme: "animaux",
    slug: "mouton",
    phrase:
      "Le mouton et sa laine en nuage, celle dont on tricote les écharpes : le corps est une seule grande zone au contour ondulé, à laisser en blanc ou à colorier en crème au gros feutre.",
  },
  {
    theme: "animaux",
    slug: "ours",
    phrase:
      "L'ours dressé sur ses pattes arrière, l'animal qui dort tout l'hiver : de grandes surfaces brunes pour lui, et les herbes de la clairière pour ceux qui aiment les détails.",
  },
  {
    theme: "animaux",
    slug: "renard",
    phrase:
      "Le renard assis, la queue touffue ramenée devant lui comme pour se tenir chaud : deux tons de roux et le bout de la queue laissé blanc.",
  },
  {
    theme: "animaux",
    slug: "hibou",
    phrase:
      "Le hibou perché, les yeux grands ouverts : les rangées de plumes du poitrail se colorient une à une, un dessin pour un long après-midi au chaud.",
  },
  {
    theme: "animaux",
    slug: "ecureuil",
    phrase:
      "L'écureuil assis avec son gland entre les pattes, une des réserves qu'il a cachées à l'automne pour passer l'hiver : sa queue en panache prend la moitié de la feuille.",
  },
  {
    theme: "animaux",
    slug: "herisson",
    phrase:
      "Le hérisson de profil, qui hiberne roulé en boule sous les feuilles jusqu'au printemps : ici il trotte encore sur son chemin, parmi les fleurs et les champignons, ses piquants en petits traits serrés à passer d'un ou deux bruns.",
  },
  {
    theme: "animaux",
    slug: "loup",
    phrase:
      "Le loup qui hurle, la tête levée vers le ciel : son pelage découpé en motifs et en volutes se prête aux gris et aux bleus d'une nuit froide, pour les plus grands.",
  },
];

export default async function Page() {
  // Base muette : l'erreur remonte (5xx), comme pour le hub et les fiches,
  // plutôt qu'une page dégradée qui lierait des fiches non vérifiées.
  const publies = new Map(
    (await listerPublies()).map((d) => [`${d.theme}/${d.slug}`, d.mime]),
  );

  // Une fiche dépubliée sort de la page : pas de lien mort, pas de titre orphelin.
  const dessins = DESSINS.flatMap((dessin) => {
    const sujet = getSujet(dessin.theme, dessin.slug);
    const mime = publies.get(`${dessin.theme}/${dessin.slug}`);
    if (!sujet || !mime) return [];
    return [
      {
        ...dessin,
        titre: sujet.titre,
        href: `/coloriages/${dessin.theme}/${dessin.slug}`,
        image: `/coloriages/image/${nomFichierImage(dessin.slug, mime)}`,
      },
    ];
  });

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Coloriages d'hiver à imprimer",
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    numberOfItems: dessins.length,
    itemListElement: dessins.map((dessin, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: dessin.titre,
      url: absoluteUrl(dessin.href),
    })),
  };

  return (
    <GuideArticle guide={guide}>
      <p>
        Les guirlandes rangées, l&apos;hiver ne fait que commencer : il reste
        deux mois de froid, de nuits qui tombent tôt et de mercredis après-midi
        où l&apos;on ne sort pas longtemps. Voici des coloriages gratuits pour
        cette saison-là : le bonhomme de neige, un bonnet à pompon, et les
        animaux qui passent l&apos;hiver dehors, sur la banquise, dans la forêt
        ou au fond d&apos;un terrier.
      </p>

      <h2>Comment s&apos;en servir</h2>
      <ul>
        <li>
          <strong>Une réserve pour les jours gris.</strong> Chaque fiche donne
          un PDF A4 gratuit, sans compte. Imprimés d&apos;avance, à 100 %, sur
          un papier de 120 g si l&apos;on colorie aux feutres, ils attendent
          dans un tiroir le mercredi de pluie ou de neige fondue.
        </li>
        <li>
          <strong>Pour les vacances d&apos;hiver.</strong> Une pile de dessins
          tient dans un sac : chez les grands-parents, au chalet ou dans le
          train, une feuille et une trousse occupent une soirée.
        </li>
        <li>
          <strong>Un décor de fenêtre.</strong> Coloriés puis découpés, le
          bonhomme de neige et les animaux se collent sur une vitre, face à la
          rue, jusqu&apos;au retour du printemps.
        </li>
      </ul>
      <p>
        Les dessins vont du plus simple au plus exigeant. Chaque fiche indique
        l&apos;âge à partir duquel son dessin se colorie seul ; les plus petits
        commencent par le bonhomme de neige ou le bonnet, les plus grands
        finissent par le loup.
      </p>

      <h2>Les coloriages d&apos;hiver, du plus simple au plus long</h2>
      <ol className="!list-none !pl-0">
        {dessins.map((dessin) => (
          <li key={dessin.slug} className="mt-6">
            <Link
              href={dessin.href}
              className="flex items-center gap-4 hover:underline"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={dessin.image}
                alt={dessin.titre}
                loading="lazy"
                width={96}
                height={96}
                className="h-24 w-24 shrink-0 rounded-tile border-2 border-line bg-white object-contain"
              />
              <span className="font-display font-bold text-ink">
                {dessin.titre}
              </span>
            </Link>
            <p className="!mt-2">{dessin.phrase}</p>
          </li>
        ))}
      </ol>

      <p>
        Après l&apos;hiver, le lapin, la poule et ses poussins, le papillon et
        les petites bêtes du jardin prennent le relais dans nos{" "}
        <Link href="/guides/coloriages-de-paques">
          coloriages de Pâques et de printemps
        </Link>
        .
      </p>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }}
      />
    </GuideArticle>
  );
}
