/**
 * Les guides : le seul contenu du site qui vise la recherche organique.
 *
 * Les métadonnées vivent ici pour que la page d'index, le sitemap et chaque
 * article restent d'accord entre eux. Le corps de l'article, lui, reste dans
 * son fichier `page.tsx`.
 */
export interface Guide {
  slug: string;
  /** Balise <title>, sans le suffixe de marque ajouté par le template. */
  title: string;
  /** Titre affiché en haut de l'article. */
  heading: string;
  description: string;
  /** Accroche de la page d'index. */
  excerpt: string;
  /**
   * Date de première mise en ligne, au format ISO : celle du premier commit de
   * la page. Elle ne bouge plus ensuite, contrairement à `updated`.
   */
  published: string;
  /** Date de dernière révision, au format ISO. */
  updated: string;
  readingMinutes: number;
}

export const GUIDES: Guide[] = [
  {
    slug: "transformer-une-photo-en-coloriage",
    title: "Transformer une photo en coloriage à imprimer",
    heading: "Transformer une photo en coloriage à imprimer",
    description:
      "Les trois méthodes pour convertir une photo en dessin au trait à colorier : filtres gratuits, logiciels de retouche, génération automatique. Ce que chacune donne vraiment.",
    excerpt:
      "Filtre gratuit, Photoshop ou génération automatique : ce que donne vraiment chaque méthode, et laquelle choisir selon la photo.",
    published: "2026-08-25",
    updated: "2026-08-25",
    readingMinutes: 6,
  },
  {
    slug: "quelle-photo-choisir",
    title: "Quelle photo choisir pour un beau coloriage",
    heading: "Quelle photo choisir pour un beau coloriage",
    description:
      "Lumière, cadrage, netteté, arrière-plan : les critères qui font la différence entre un coloriage réussi et un dessin illisible, avec les cas qui ne marchent pas.",
    excerpt:
      "Lumière, cadrage, arrière-plan : les critères qui séparent un coloriage réussi d'un dessin illisible.",
    published: "2026-08-25",
    updated: "2026-08-25",
    readingMinutes: 5,
  },
  {
    slug: "cadeau-grands-parents",
    title: "Offrir un coloriage aux grands-parents : l'idée cadeau",
    heading: "Offrir un coloriage aux grands-parents",
    description:
      "Un cadeau fait main qui ne coûte presque rien et qui touche : le portrait des petits-enfants en dessin au trait, à colorier ensemble puis à encadrer.",
    excerpt:
      "Un cadeau qui ne coûte presque rien, se prépare en une soirée, et se garde des années.",
    published: "2026-08-25",
    updated: "2026-08-25",
    readingMinutes: 4,
  },
  {
    slug: "activites-enfants-jour-de-pluie",
    title: "Activités pour les enfants un jour de pluie",
    heading: "Que faire avec les enfants un jour de pluie",
    description:
      "Neuf activités calmes qui tiennent vraiment une après-midi, avec ce qu'elles demandent de préparation et l'âge auquel elles fonctionnent.",
    excerpt:
      "Neuf activités calmes qui tiennent une après-midi, classées par temps de préparation.",
    published: "2026-08-25",
    updated: "2026-08-25",
    readingMinutes: 7,
  },
  {
    slug: "anniversaire-enfant-coloriage",
    title: "Animer un anniversaire d'enfant avec des coloriages",
    heading: "Animer un anniversaire d'enfant avec des coloriages",
    description:
      "L'atelier coloriage comme temps calme au milieu d'un goûter d'anniversaire : quand le placer, comment le préparer, et ce qu'il faut prévoir par enfant.",
    excerpt:
      "Le temps calme qui sauve un goûter d'anniversaire : quand le placer et quoi prévoir.",
    published: "2026-08-25",
    updated: "2026-08-25",
    readingMinutes: 5,
  },
  {
    slug: "calendrier-de-l-avent-coloriage",
    title: "Coloriage calendrier de l'Avent : 24 dessins",
    heading: "Un calendrier de l'Avent à colorier, un dessin par jour",
    description:
      "24 coloriages gratuits à imprimer, un par jour du 1er au 24 décembre : du chat du premier soir au traîneau de la nuit de Noël, un calendrier de l'Avent fait main.",
    excerpt:
      "Vingt-quatre dessins à imprimer d'avance, un par soir de décembre, du plus simple au traîneau de la nuit de Noël.",
    published: "2026-11-15",
    // Date de mise en ligne : à aligner sur la MEP réelle (ticket T-047).
    updated: "2026-12-24",
    readingMinutes: 6,
  },
  {
    slug: "carte-de-noel-a-colorier",
    title: "Carte de Noël à colorier à imprimer et plier",
    heading: "Une carte de Noël à colorier, à imprimer et plier",
    description:
      "Une carte de Noël à colorier gratuite à imprimer : {nombre} dessins en PDF A4 à plier en deux, le dessin sur la face, l'intérieur libre pour un mot écrit à la main.",
    excerpt:
      "Les dessins de Noël en carte à plier : on imprime, on plie, on colorie la face et on écrit dedans.",
    published: "2026-11-16",
    updated: "2026-11-30",
    readingMinutes: 4,
  },
  {
    slug: "coloriages-d-hiver",
    title: "Coloriages d'hiver gratuits à imprimer",
    heading: "Des coloriages d'hiver pour janvier et février",
    description:
      "Coloriages d'hiver gratuits à imprimer en PDF A4 : bonhomme de neige, bonnet, manchot, ours, renard, loup, hibou. Pour les mercredis et vacances d'hiver.",
    excerpt:
      "Le bonhomme de neige, le bonnet et les animaux du froid : de quoi colorier au chaud pendant les mercredis et les vacances d'hiver.",
    published: "2026-11-30",
    // Date de mise en ligne : à aligner sur la MEP réelle (ticket T-047).
    updated: "2026-12-24",
    readingMinutes: 4,
  },
  {
    slug: "coloriages-de-paques",
    title: "Coloriages de Pâques gratuits à imprimer",
    heading: "Des coloriages de Pâques et de printemps",
    description:
      "Coloriages de Pâques gratuits à imprimer en PDF A4 : lapin, poule et poussins, papillon, coccinelle, abeille, canard. Pour Pâques et le printemps.",
    excerpt:
      "Le lapin, la poule et ses poussins, les petites bêtes du jardin : de quoi colorier pendant le week-end de Pâques et les vacances de printemps.",
    published: "2026-12-17",
    // Date de mise en ligne : à aligner sur la MEP réelle (ticket T-045).
    updated: "2026-12-22",
    readingMinutes: 4,
  },
  {
    slug: "carte-de-saint-valentin-a-colorier",
    title: "Carte de Saint-Valentin à colorier et à imprimer",
    heading: "Une carte de Saint-Valentin à colorier, faite à la maison",
    description:
      "Carte de Saint-Valentin à colorier et à imprimer, depuis une photo ou un dessin gratuit : idées pour maman, papa, un couple, les grands-parents, et pliage.",
    excerpt:
      "Une photo ou un dessin gratuit, une feuille pliée en deux et un mot à l'intérieur : des idées pour maman, papa, son amoureux ou les grands-parents.",
    published: "2026-12-22",
    // Date de mise en ligne : à aligner sur la MEP réelle (ticket T-044).
    updated: "2026-12-22",
    readingMinutes: 5,
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}

/** Les guides du plus récent au plus ancien, pour l'affichage. */
export function guidesByDate(): Guide[] {
  return [...GUIDES].sort((a, b) => b.updated.localeCompare(a.updated));
}

export const dateFormat = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});
