import type { Metadata } from "next";
import Link from "next/link";
import { GuideArticle } from "@/components/guides/GuideArticle";
import { getSujet, nomFichierImage } from "@/lib/coloriages/themes";
import { getGuide } from "@/lib/guides";
import { listerPublies } from "@/lib/server/coloriages";
import { absoluteUrl } from "@/lib/site";

const guide = getGuide("coloriages-de-paques")!;

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  alternates: { canonical: `/guides/${guide.slug}` },
};

// Les vignettes et les liens dépendent des dessins publiés, lus en base à
// l'exécution : un dessin dépublié ne doit pas devenir un lien mort.
export const dynamic = "force-dynamic";

/**
 * Les dessins de printemps déjà publiés (aucun dessin neuf, pari T-043), du
 * plus simple au plus exigeant. Chaque phrase ne dit que ce que montre l'image
 * publiée, regardée une à une avant d'écrire.
 */
const DESSINS: { theme: string; slug: string; phrase: string }[] = [
  {
    theme: "animaux",
    slug: "coccinelle",
    phrase:
      "La coccinelle vue de dessus, posée au milieu d'une grande feuille : ses deux élytres portent de gros points ronds bien détachés, du rouge et du noir pour les plus petits, et tout le vert de la feuille autour.",
  },
  {
    theme: "animaux",
    slug: "lapin",
    phrase:
      "Le lapin de Pâques par excellence : assis de profil, les deux grandes oreilles dressées, la queue en pompon, il regarde la carotte posée à côté de lui. De grandes surfaces, vite remplies.",
  },
  {
    theme: "animaux",
    slug: "mouton",
    phrase:
      "L'agneau de printemps en mouton tout rond : le corps dessiné comme un nuage aux bords ondulés, de petites pattes droites et un sourire. Une seule grande zone, à laisser blanche ou à colorier en crème.",
  },
  {
    theme: "animaux",
    slug: "escargot",
    phrase:
      "L'escargot qui sort après la pluie de printemps, ses deux yeux au bout des cornes : sa coquille s'enroule en spirale, découpée en tranches à colorier chacune d'une couleur, sur une feuille rayée de nervures.",
  },
  {
    theme: "animaux",
    slug: "poule",
    phrase:
      "La poule et ses trois poussins qui picorent à ses pieds, dans l'herbe et les cailloux : la crête et le bec pour le rouge et l'orange, les poussins d'un jaune de Pâques.",
  },
  {
    theme: "animaux",
    slug: "abeille",
    phrase:
      "L'abeille souriante qui vole vers une grande marguerite : ses rayures noires sont déjà tracées en larges bandes, il reste le jaune entre elles, les pétales de la fleur et ses deux feuilles.",
  },
  {
    theme: "animaux",
    slug: "canard",
    phrase:
      "Le canard qui nage, le bec ouvert comme s'il cancanait, entre deux touffes de roseaux : les vagues sous lui se colorient en bandes de bleu, et son collier se distingue du reste du cou.",
  },
  {
    theme: "animaux",
    slug: "grenouille",
    phrase:
      "La grenouille qui sourit, assise sur son nénuphar au milieu de la mare : des taches rondes sur les pattes et les joues, des bulles et des roseaux tout autour, une scène entière à colorier.",
  },
  {
    theme: "animaux",
    slug: "herisson",
    phrase:
      "Le hérisson qui trotte sur un chemin de jardin, entouré de fleurs, de baies et de deux champignons : le dessin le plus fourni de la page, ses piquants en mèches serrées demandent de la patience.",
  },
  {
    theme: "animaux",
    slug: "papillon",
    phrase:
      "Le papillon ailes grandes ouvertes, vu de dessus : chaque aile est découpée en dizaines de petites cases, de ronds et de gouttes, les mêmes à gauche et à droite. Pour les grands qui aiment colorier en symétrie.",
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
    name: "Coloriages de Pâques et de printemps à imprimer",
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
        Pâques tombe le dimanche 28 mars 2027, et le lundi de Pâques, le 29
        mars, est un jour férié. Entre la chasse aux œufs du dimanche matin, le
        déjeuner de famille et les vacances de printemps qui suivent, il y a
        des heures calmes à remplir. Voici des coloriages gratuits pour ce
        moment-là : le lapin, la poule et ses poussins, et les petites bêtes
        qui reviennent au jardin dès les premiers beaux jours.
      </p>

      <h2>Comment s&apos;en servir</h2>
      <ul>
        <li>
          <strong>Une carte de Pâques à plier.</strong> Chaque fiche donne un
          PDF A4 gratuit, sans compte, en pleine page : plié tel quel, il
          aurait le pli au milieu du dessin. On l&apos;imprime donc à 70 %, on
          découpe le dessin, et on le colle sur la face d&apos;une feuille
          cartonnée pliée en deux. L&apos;intérieur reste libre pour un mot
          aux grands-parents ou une invitation au déjeuner.
        </li>
        <li>
          <strong>Des étiquettes pour les paniers.</strong> Le lapin, le
          poussin ou la coccinelle, coloriés puis découpés, se collent sur un
          carton plié : chaque enfant reconnaît son panier avant de partir
          chercher les œufs. Pour cette taille, on choisit « 9 pages par
          feuille » dans la boîte d&apos;impression : le dessin sort à environ
          6 cm de large. Chaque PDF n&apos;a qu&apos;une page, la feuille ne
          porte donc qu&apos;un seul petit dessin.
        </li>
        <li>
          <strong>Un décor de table.</strong> Posé à côté de chaque assiette,
          un dessin colorié sert de marque-place, et ceux qui finissent de
          manger avant les autres en colorient un deuxième. Avec « 4 pages par
          feuille », la plupart des dessins font environ 9 cm de large et
          tiennent à côté du verre.
        </li>
      </ul>
      <p>
        Les dessins vont du plus simple au plus exigeant. Chaque fiche indique
        l&apos;âge à partir duquel son dessin se colorie seul ; les plus petits
        commencent par la coccinelle ou le lapin, les plus grands finissent
        par le papillon.
      </p>
      <p>
        Et pour un dessin que personne d&apos;autre n&apos;aura, une photo des
        enfants en habits du dimanche ou au milieu de la chasse aux œufs se
        transforme en coloriage, avec le bouton en bas de cette page :
        l&apos;aperçu est gratuit, le coloriage en PDF A4 coûte 2,99 €.
      </p>

      <h2>Les coloriages de printemps, du plus simple au plus long</h2>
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

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }}
      />
    </GuideArticle>
  );
}
