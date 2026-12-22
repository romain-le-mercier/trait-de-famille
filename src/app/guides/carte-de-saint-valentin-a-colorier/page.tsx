import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { GuideArticle } from "@/components/guides/GuideArticle";
import { getSujet, nomFichierImage } from "@/lib/coloriages/themes";
import { getGuide } from "@/lib/guides";
import { formatPrice, PACKS } from "@/lib/pricing";
import { listerPublies } from "@/lib/server/coloriages";
import { absoluteUrl } from "@/lib/site";

const guide = getGuide("carte-de-saint-valentin-a-colorier")!;

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  alternates: { canonical: `/guides/${guide.slug}` },
};

// Les vignettes et les liens dépendent des dessins publiés, lus en base à
// l'exécution : un dessin dépublié ne doit pas devenir un lien mort.
export const dynamic = "force-dynamic";

/**
 * Des dessins déjà publiés (aucun dessin neuf, pari T-044), du plus simple au
 * plus exigeant. Chaque phrase ne décrit que l'image publiée, regardée avant
 * d'écrire ; ce qu'on propose d'ajouter est dit comme un ajout.
 */
const DESSINS: { theme: string; slug: string; phrase: string }[] = [
  {
    theme: "animaux",
    slug: "chien",
    phrase:
      "Un chiot assis, la tête penchée, la langue sortie sur le côté. Aucun décor autour de lui : il se découpe facilement, et « Je t'aime » s'écrit à l'intérieur.",
  },
  {
    theme: "animaux",
    slug: "chat",
    phrase:
      "Un chat assis bien de face sur son coussin rond, avec deux grands yeux vides. On peut y dessiner deux cœurs à la place des pupilles.",
  },
  {
    theme: "animaux",
    slug: "abeille",
    phrase:
      "Une abeille souriante, tout contre une grande fleur à pétales ronds. Un prénom tient dans le cœur de la fleur.",
  },
  {
    theme: "animaux",
    slug: "panda",
    phrase:
      "Un panda tout rond, assis, une tige de bambou serrée entre les pattes. Un cœur ajouté au bout de la tige, et c'est un bouquet.",
  },
  {
    theme: "dinosaures",
    slug: "famille-de-dinosaures",
    phrase:
      "Un grand dinosaure au long cou et deux petits qui marchent près de sa queue. Pour un papa ou une maman de deux enfants, il n'y a plus qu'à écrire les prénoms.",
  },
  {
    theme: "animaux",
    slug: "flamant-rose",
    phrase:
      "Un flamant debout sur une patte, le cou en S, deux feuilles à ses pieds. Le rose est tout trouvé.",
  },
  {
    theme: "animaux",
    slug: "papillon",
    phrase:
      "Un papillon vu de dessus, ailes ouvertes, découpées en dizaines de petites cases. Le plus long à colorier de la liste : pour un grand enfant, ou pour un adulte qui offre sa carte à son amoureux ou à son amoureuse.",
  },
];

const lienTexte =
  "font-semibold text-grape underline decoration-2 underline-offset-2";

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
    name: "Dessins à colorier pour une carte de Saint-Valentin",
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
        Pour le 14 février, une carte coloriée à la main dit plus qu&apos;une
        carte achetée la veille. Il y a deux façons de la faire : partir
        d&apos;une photo, transformée en dessin à colorier, ou d&apos;un dessin
        gratuit à coller sur une feuille pliée. La première montre les vrais
        visages, la seconde ne demande que des ciseaux et de la colle.
      </p>

      <h2>Des idées de cartes à partir d&apos;une photo</h2>
      <ul>
        <li>
          <strong>Pour maman ou papa, de la part d&apos;un enfant.</strong> Une
          photo d&apos;eux deux, serrés l&apos;un contre l&apos;autre.
          L&apos;enfant colorie son parent et choisit les couleurs :
          des cheveux verts font partie du cadeau. L&apos;autre parent prépare
          le dessin en cachette.
        </li>
        <li>
          <strong>Pour un couple.</strong> La photo de la rencontre, du premier
          voyage ou du mariage. Celui qui offre peut colorier la carte
          lui-même, ou la laisser en noir et blanc et glisser deux crayons dans
          l&apos;enveloppe, pour la colorier ensemble.
        </li>
        <li>
          <strong>Pour les grands-parents.</strong> Les petits-enfants côte à
          côte, ou une photo du mariage des grands-parents, scannée. Chaque
          enfant colorie un personnage et signe à l&apos;intérieur. Pour un
          dessin à encadrer plutôt qu&apos;une carte, on a écrit{" "}
          <Link href="/guides/cadeau-grands-parents" className={lienTexte}>
            un guide du coloriage à offrir aux grands-parents
          </Link>
          .
        </li>
      </ul>

      <h2>À quoi ça ressemble</h2>
      <p>
        Une mère, sa fille et leur chien assis dans l&apos;herbe : la photo,
        puis le dessin obtenu avec Trait de Famille, ici en pleine page. Pour
        une carte, on recadrerait en hauteur autour des visages.
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Image
          src="/exemples/jardin-chien-photo.jpg"
          alt="Photo d'une mère, de sa fille et de leur chien assis dans l'herbe"
          width={1400}
          height={933}
          sizes="(min-width: 640px) 336px, 100vw"
          className="h-auto w-full rounded-tile border-2 border-line"
        />
        <Image
          src="/exemples/jardin-chien-trait.jpg"
          alt="La même photo en dessin au trait à colorier"
          width={1264}
          height={843}
          sizes="(min-width: 640px) 336px, 100vw"
          className="h-auto w-full rounded-tile border-2 border-line bg-white"
        />
      </div>

      <h2>Choisir la photo</h2>
      <p>
        Une fois pliée, la carte fait la moitié d&apos;une feuille A4 : le
        dessin y est nettement plus petit qu&apos;en pleine page. Trois choses
        comptent donc plus que d&apos;habitude.
      </p>
      <ul>
        <li>
          <strong>Une ou deux personnes, de près.</strong> Plus on est
          nombreux, plus les visages sont petits à colorier.
        </li>
        <li>
          <strong>Une photo en hauteur.</strong> La face de la carte est plus
          haute que large. Une photo prise en largeur laisse du blanc en haut et
          en bas ; mieux vaut la recadrer autour des visages.
        </li>
        <li>
          <strong>Un fond simple.</strong> L&apos;option « Effacer le décor »
          pose les personnages sur du blanc, et il reste de la place pour
          dessiner des cœurs autour.
        </li>
      </ul>
      <p>
        Pour la netteté et la lumière, tout est dans{" "}
        <Link href="/guides/quelle-photo-choisir" className={lienTexte}>
          quelle photo choisir pour un beau coloriage
        </Link>
        .
      </p>

      <h2>Imprimer et plier la carte photo</h2>
      <p>
        L&apos;aperçu du dessin est gratuit, avec un filigrane. Le coloriage
        sans filigrane coûte {formatPrice(PACKS[0].amount)} et se télécharge
        aussi en carte à plier : une feuille A4 en paysage, le dessin sur la
        moitié droite, l&apos;intérieur blanc.
      </p>
      <ol>
        <li>
          <strong>Imprimer en A4, à 100 %</strong>, sans « ajuster à la page »,
          sur un papier de 160 g ou plus si l&apos;imprimante l&apos;accepte. En
          80 g, la carte reste molle et les feutres traversent.
        </li>
        <li>
          <strong>Plier sur les pointillés</strong>, le dessin à
          l&apos;extérieur, puis marquer le pli avec le dos d&apos;une cuillère.
        </li>
        <li>
          <strong>Colorier la face</strong>, la carte posée à plat, puis écrire
          à l&apos;intérieur une fois l&apos;encre sèche.
        </li>
      </ol>

      <h2>Avec un dessin gratuit, à coller</h2>
      <p>
        Les dessins ci-dessous se téléchargent sans compte, en PDF A4 pleine
        page. Pliés tels quels, ils auraient le pli au milieu du dessin. On les
        imprime donc à 70 %, on découpe le dessin, et on le colle sur la face
        d&apos;une feuille cartonnée pliée en deux. Aucun n&apos;a été dessiné
        pour la Saint-Valentin : les cœurs, c&apos;est l&apos;enfant qui les
        ajoute.
      </p>
      <ul className="!list-none !pl-0">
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
      </ul>

      <h2>Quoi écrire à l&apos;intérieur</h2>
      <ul>
        <li>
          <strong>Un enfant qui n&apos;écrit pas encore</strong> dicte sa
          phrase, un adulte la note mot pour mot, et l&apos;enfant signe
          d&apos;un cœur ou de l&apos;empreinte de son pouce.
        </li>
        <li>
          <strong>Un enfant qui commence à écrire</strong> recopie « Je
          t&apos;aime » et son prénom. Le reste de la page se remplit de cœurs.
        </li>
        <li>
          <strong>Entre adultes</strong>, la date et le lieu de la photo
          suffisent souvent, avec une phrase sur ce jour-là.
        </li>
      </ul>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }}
      />
    </GuideArticle>
  );
}
