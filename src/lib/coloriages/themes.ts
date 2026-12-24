import type { DetailLevel } from "@/lib/lineart/types";

/**
 * La bibliothèque de coloriages gratuits.
 *
 * Les **sujets** vivent ici, dans le dépôt : c'est de la stratégie éditoriale,
 * elle se relit en revue de code et se versionne. Les **dessins**, eux, sont
 * produits depuis l'administration et rangés en base — voir
 * `src/lib/server/coloriages.ts`.
 *
 * Un sujet n'est pas juste un mot : `intro` doit dire quelque chose de vrai et
 * de particulier à ce dessin. Sans ça, mille pages ne se distinguent que par
 * leur image, et Google les traite pour ce qu'elles sont — du remplissage.
 */

export interface Sujet {
  /** Dernier segment d'URL : /coloriages/<theme>/<slug>. */
  slug: string;
  /** Ce qu'on demande au modèle de dessiner. */
  nom: string;
  /** Titre de la page, tel qu'on le cherche. */
  titre: string;
  /** Deux phrases propres à ce dessin, affichées et servant de description. */
  intro: string;
  /**
   * Title servi tel quel dans le résultat de recherche, suffixe de marque
   * compris (ou retiré quand il ferait dépasser 65 caractères). Distinct de
   * `titre`, qui reste le H1, l'alt et le nom des données structurées.
   * Absent : le title est `titre` + le suffixe du layout.
   */
  titreRecherche?: string;
  /**
   * Meta description (et og/twitter), ≤ 155 caractères. Distincte du texte
   * visible et des données structurées. Absente : la description est le texte visible.
   */
  descriptionRecherche?: string;
  /** Pilote le niveau de détail demandé au modèle et l'âge annoncé. */
  difficulte: DetailLevel;
  /**
   * Ce que montre le dessin, écrit d'après l'image publiée et non d'après
   * `nom` : le modèle ne dessine pas toujours ce qu'on lui demande, et une
   * description fausse se voit au premier coup d'œil.
   */
  dessin?: string;
  /** Zones, âge annoncé et pourquoi, idées de couleurs. */
  colorier?: string;
  /** Un usage du dessin imprimé, pour Noël. */
  ideeNoel?: string;
  /** Un passage de `ideeNoel` rendu cliquable. */
  lienIdeeNoel?: LienDansTexte;
  /** Un usage du dessin imprimé hors saison (fiches hors Noël, T-034). */
  ideeActivite?: string;
  /** Un passage de `ideeActivite` rendu cliquable. */
  lienIdeeActivite?: LienDansTexte;
  /**
   * Date (ISO) de la dernière révision du texte de la fiche : celle du commit
   * qui l'a changé, jamais une date inventée. Le sitemap prend la plus récente
   * de celle-ci et de la publication de l'image.
   */
  reviseLe?: string;
}

/**
 * Un lien posé sur un passage d'un texte existant, plutôt qu'un texte
 * réécrit : `ancre` doit figurer tel quel dans le texte. S'il n'y est plus, le
 * texte s'affiche sans lien (voir `TexteAvecLien`).
 */
export interface LienDansTexte {
  ancre: string;
  href: string;
}

export interface Theme {
  slug: string;
  nom: string;
  titre: string;
  description: string;
  /**
   * Title servi tel quel dans le résultat de recherche, suffixe de marque
   * compris (ou retiré quand il ferait dépasser 65 caractères). Distinct de
   * `titre`, qui reste le H1 et le nom des données structurées.
   * Absent : le title est `titre` + le suffixe du layout.
   */
  titreRecherche?: string;
  /**
   * Meta description (et og/twitter), ≤ 155 caractères. Distincte du texte
   * visible et des données structurées. Absente : la description est `description`.
   */
  descriptionRecherche?: string;
  /** Accroche de la page d'index de la bibliothèque. */
  excerpt: string;
  sujets: Sujet[];
  /** Texte du hub sous la grille. Seuls les thèmes qui en ont un l'affichent. */
  guide?: GuideTheme;
  /** Date (ISO) de la dernière révision du texte du hub, comme `Sujet.reviseLe`. */
  reviseLe?: string;
}

export interface GuideTheme {
  /**
   * Texte d'entrée, sous le H1 (pari T-042). `{nombre}` y est remplacé par le
   * nombre de dessins réellement servis : aucun chiffre écrit à la main.
   */
  introduction?: string;
  /**
   * La grille rangée par familles, un `<h2>` chacune (pari T-042). Chaque
   * sujet du thème figure dans une famille et une seule (vérifié par
   * `tests/familles-animaux.test.ts`) ; un dessin publié qui n'en aurait pas
   * s'affiche quand même, dans une grille sans titre après les familles.
   */
  familles?: FamilleTheme[];
  /**
   * Ce qui place un dessin à cet âge. La liste des dessins qui suit est
   * calculée depuis `difficulte` et les publications, jamais écrite à la main.
   */
  parAge: Record<DetailLevel, string>;
  /** Ce que donne réellement le téléchargement : voir `TelechargerColoriage`. */
  imprimer?: string;
  /** Des usages concrets, tirés des fiches du thème. */
  idees?: { titre: string; idees: string[]; liens?: LienDansTexte[] };
}

export interface FamilleTheme {
  titre: string;
  /** Ce que les dessins ont en commun, pour quel âge. */
  texte: string;
  /** Slugs des sujets, dans l'ordre d'affichage. */
  sujets: string[];
}

const ANIMAUX: Sujet[] = [
  {
    slug: "chat",
    nom: "un chat assis, de face, sur un coussin rond",
    titre: "Coloriage chat à imprimer",
    intro:
      "Un chat assis bien de face sur son coussin rond, les pattes avant serrées. Les zones sont larges : un bon premier coloriage pour une main qui débute.",
    difficulte: "tout-petit",
    dessin:
      "Le chat est assis bien de face sur un coussin rond, les pattes avant serrées l'une contre l'autre. Ses grands yeux sont deux cercles vides, sans pupille, ses oreilles pointues ont des poils à l'intérieur, et trois moustaches partent de chaque côté de sa tête. Un petit nez en triangle et une bouche en W lui donnent l'air content. Sa queue, elle, ne se voit pas sur le dessin.",
    colorier:
      "Tout est grand et bien fermé : la tête, le corps, les pattes et le coussin. C'est un bon tout premier coloriage, dès trois ans. Les yeux vides laissent choisir leur couleur, vert, jaune ou bleu, avec une pupille noire à ajouter au feutre. Pour le pelage, roux, gris, noir, ou tigré en traçant quelques rayures ; un coussin d'une couleur qui tranche, rouge ou violet.",
    ideeActivite:
      "Le chat de la maison sert de modèle : on regarde la couleur de son pelage, de ses yeux et de son nez, et l'enfant essaie de les retrouver. Imprimé en plusieurs exemplaires, il fait aussi un jeu pour un après-midi entre cousins : chacun colorie le sien, sans le montrer, puis on devine à qui appartient chaque chat.",
    reviseLe: "2026-12-24T02:28:24+01:00", // T-047
  },
  {
    slug: "chien",
    nom: "un chien assis, oreilles tombantes, la langue sortie",
    titre: "Coloriage chien à imprimer",
    intro:
      "Un chien assis, la tête un peu penchée, les oreilles tombantes et la langue sortie. Corps, tête et oreilles sont de larges zones, sans traits de poil.",
    difficulte: "tout-petit",
    dessin:
      "Un chiot assis, la tête un peu penchée, qui tire la langue sur le côté. Ses grandes oreilles tombent de part et d'autre de sa tête, ses sourcils sont deux petits traits, et sa truffe est un gros ovale. Ses yeux brillent d'un reflet, sa queue se dresse en arc à gauche, et ses pattes avant, bien droites, montrent chacune leurs doigts. Pas de décor : le chiot seul au milieu de la page.",
    colorier:
      "Le corps, la tête et les oreilles sont de larges zones, de quoi colorier dès trois ans sans dépasser. On peut faire les oreilles d'un brun plus foncé que le corps, garder un ventre clair, la langue en rose et la truffe en noir. Pour un chien tacheté, à la manière d'un dalmatien, on trace quelques ronds au feutre avant de colorier.",
    ideeActivite:
      "Un enfant qui a un chien le colorie à ses couleurs, les taches à leur place, et écrit son nom sur le dessin : c'est un cadeau à accrocher près de sa panière. Pour celui qui en voudrait un, le chiot devient le sien le temps d'un après-midi : on lui choisit un nom et on lui dessine un collier.",
    reviseLe: "2026-12-24T02:28:24+01:00", // T-047
  },
  {
    slug: "lapin",
    nom: "un lapin assis de profil, grandes oreilles dressées, à côté d'une carotte",
    titre: "Coloriage lapin à imprimer",
    intro:
      "Un lapin aux grandes oreilles dressées, assis près d'une carotte. Les oreilles et le ventre forment de grandes surfaces faciles à remplir.",
    difficulte: "tout-petit",
    dessin:
      "Le lapin est assis de profil, tourné vers la droite, avec un sourire et un œil rond où brille un reflet. Une seule de ses deux longues oreilles montre son intérieur, tracé par une seconde ligne. Sa queue en pompon dépasse à gauche, ses pattes avant sont posées bien droites, et à côté de lui se dresse une carotte coiffée de fanes frisées. Une ligne de sol, et rien d'autre.",
    colorier:
      "Le corps, la tête et la carotte sont de grandes surfaces bien fermées : un coloriage pour les petites mains, dès trois ans. Gris, brun clair ou blanc cassé pour le lapin, rose pour l'intérieur de l'oreille et le bout du nez, orange vif pour la carotte et vert pour ses fanes. Le pompon peut rester blanc : il ressort mieux sur un corps coloré.",
    ideeActivite:
      "Au printemps, colorié puis découpé, il devient une carte de Pâques : on colle le lapin sur un carton plié en deux et l'enfant écrit son message à l'intérieur. La poule, le mouton et d'autres dessins de la saison l'attendent dans nos coloriages de Pâques et de printemps.",
    lienIdeeActivite: {
      ancre: "coloriages de Pâques et de printemps",
      href: "/guides/coloriages-de-paques",
    },
    reviseLe: "2026-12-17T15:49:43+01:00", // T-040
  },
  {
    slug: "cheval",
    nom: "un cheval au galop, crinière au vent, de profil",
    titre: "Coloriage cheval à imprimer",
    intro:
      "Un cheval au galop, crinière au vent. La crinière et la queue offrent des mèches séparées, agréables à colorier en plusieurs tons.",
    difficulte: "enfant",
    dessin:
      "Le cheval galope vers la droite, une jambe avant repliée sous lui, l'autre tendue. Le trait est plus réaliste que dans le reste du lot : des lignes fines dessinent les muscles de l'épaule, de la cuisse et des jambes. Sa longue crinière ondulée flotte en arrière en mèches qui s'enroulent, et sa queue, aussi fournie, ondule derrière lui. Aucun décor : le cheval occupe toute la feuille.",
    colorier:
      "Les mèches de la crinière et de la queue sont nombreuses et fines, et les lignes des muscles découpent le corps en zones moyennes : c'est pourquoi il est annoncé dès cinq ans. Un alezan se colorie en roux, crinière comprise ; un cheval bai en brun, avec la crinière, la queue et le bas des jambes en noir ; un gris en laissant parler le blanc du papier. Les sabots en gris foncé.",
    ideeActivite:
      "Pour un enfant qui monte à poney, ou qui en rêve, on le colorie aux couleurs d'un cheval qu'il connaît, celui du club ou celui d'un livre, et on écrit son nom en dessous. Pour une fête d'anniversaire sur le thème des chevaux, le déroulé est dans notre guide pour animer un anniversaire avec des coloriages.",
    lienIdeeActivite: {
      ancre: "animer un anniversaire avec des coloriages",
      href: "/guides/anniversaire-enfant-coloriage",
    },
    reviseLe: "2026-12-17T15:49:43+01:00", // T-040
  },
  {
    slug: "elephant",
    nom: "un éléphant de profil, trompe levée, une grande oreille visible",
    titre: "Coloriage éléphant à imprimer",
    intro:
      "Un éléphant de profil, trompe levée, une grande oreille bien visible. Sa silhouette massive laisse d'immenses zones, parfaites pour les feutres épais.",
    difficulte: "tout-petit",
    dessin:
      "Un éléphanteau tourné vers la gauche lève sa trompe en l'air, le bout recourbé comme pour saluer. Il a l'air ravi : un œil rond, un sourcil, un sourire. Une seule grande oreille se voit, posée sur le côté de sa tête. Ses quatre pattes, épaisses, montrent leurs ongles arrondis, et sa petite queue se termine par une touffe. Il n'a pas de défenses, et il n'y a aucun décor autour.",
    colorier:
      "C'est l'un des plus simples du lot : un grand corps, une tête, une oreille, quatre pattes, rien d'autre. Il se colorie dès trois ans, au gros feutre. Gris est le choix naturel, en deux tons pour séparer l'oreille du corps ; un éléphant bleu, rose ou à pois est tout aussi drôle. Les ongles restent blancs, l'intérieur de l'oreille rose.",
    ideeActivite:
      "La trompe de l'éléphant, c'est son nez : il s'en sert pour respirer, pour boire et pour attraper sa nourriture. Les grandes zones vides se prêtent au collage : des bouts de papier gris déchirés, collés en mosaïque, donnent un éléphant tout en relief, une activité qui occupe bien un jour de pluie.",
    reviseLe: "2026-12-24T02:28:24+01:00", // T-047
  },
  {
    slug: "lion",
    nom: "un lion assis de face, crinière fournie",
    titre: "Coloriage lion à imprimer",
    intro:
      "Un lion assis de face, à la crinière fournie. Ses mèches en forme de flammes se colorient d'un seul brun, ou en mêlant orange, brun et roux.",
    difficulte: "enfant",
    dessin:
      "Le lion est assis bien de face et nous regarde droit dans les yeux. Sa crinière, faite de mèches en forme de flammes, entoure toute sa tête et descend en pointe sur sa poitrine. On voit ses sourcils, ses moustaches qui partent de petits points, son menton barbu. Ses deux pattes avant sont posées devant lui, les griffes sorties, et sa queue, terminée par une touffe, se dresse à droite.",
    colorier:
      "Les mèches de la crinière demandent de la patience : il est annoncé dès cinq ans. On peut colorier la crinière d'un seul brun, ou alterner orange, brun et roux d'une mèche à l'autre pour lui donner du volume. Le corps en jaune doré ou en ocre, le museau plus clair, le nez en rose ou en brun. Les griffes restent blanches.",
    ideeActivite:
      "Chez le lion, seul le mâle porte une crinière. On peut le colorier en lisant une fable de La Fontaine, Le Lion et le Rat, puis demander à l'enfant de dessiner le rat à ses pieds. Avec le zèbre, la girafe et l'éléphant, il fait le roi d'une affiche de la savane.",
    reviseLe: "2026-12-24T02:28:24+01:00", // T-047
  },
  {
    slug: "girafe",
    nom: "une girafe debout de profil, long cou, taches bien dessinées",
    titre: "Coloriage girafe à imprimer",
    intro:
      "Une girafe debout, le cou tendu. Ses taches sont dessinées une à une : de quoi occuper un enfant longtemps, et travailler la précision.",
    difficulte: "enfant",
    dessin:
      "La girafe se tient debout, tournée vers la droite, son long cou tendu vers le haut de la page. Sur sa tête, deux petites cornes à bout rond, des oreilles et un œil en amande. Une courte crinière court le long de son cou. Ses taches, aux formes arrondies, sont toutes fermées, de la tête jusqu'aux pattes. Sa queue se termine par une touffe. Pas de décor, juste une ligne de sol.",
    colorier:
      "Les taches font des dizaines de cases fermées : un bon exercice de précision, annoncé dès cinq ans. Brun ou orange foncé pour les taches, jaune pâle ou crème pour le fond entre elles. Les sabots en gris, la crinière et la touffe de la queue en brun. On peut ajouter au feutre un acacia et un ciel pour faire la savane.",
    ideeActivite:
      "La girafe est le plus haut des animaux terrestres, et ses cornes sont recouvertes de peau et de poils. Pour mesurer l'enfant, on la colorie, on la colle en haut d'une toise en papier fixée au mur de sa chambre, et on marque sa taille à chaque anniversaire. Avec le zèbre, le lion et l'éléphant, elle complète l'affiche de la savane.",
    reviseLe: "2026-12-17T16:14:53+01:00", // T-041
  },
  {
    slug: "panda",
    nom: "un panda assis, tenant une tige de bambou entre ses pattes",
    titre: "Coloriage panda à imprimer",
    intro:
      "Un panda assis, une tige de bambou entre les pattes. Les taches noires sont délimitées, ce qui aide à comprendre où poser la couleur.",
    difficulte: "tout-petit",
    dessin:
      "Un panda tout rond, assis bien droit, tient entre ses pattes une tige de bambou qui porte trois feuilles en haut. Sa tête est un grand cercle, avec deux oreilles rondes doublées d'un second trait. Autour de ses yeux, deux taches en forme de goutte sont déjà tracées ; son nez est un petit triangle arrondi, sa bouche sourit. Ses pattes arrière, énormes, reposent sur une simple ligne de sol.",
    colorier:
      "Il y a très peu de zones, et toutes sont immenses : on le colorie dès trois ans, au gros feutre. Le noir va aux oreilles, aux taches des yeux, aux bras et aux pattes ; la tête et le ventre restent blancs, ou se passent d'un gris très léger. Le bambou en vert clair avec ses nœuds plus foncés, les feuilles en vert franc.",
    ideeActivite:
      "Le panda vit en Chine et passe presque toute sa journée à manger du bambou. Pour un exposé sur les animaux d'Asie, l'enfant le colorie, le découpe et le colle sur une carte du monde, à côté du tigre. Il fait aussi une belle étiquette de porte de chambre, avec le prénom écrit sur la tige.",
    reviseLe: "2026-12-17T16:14:53+01:00", // T-041
  },
  {
    slug: "dauphin",
    nom: "un dauphin bondissant au-dessus des vagues",
    titre: "Coloriage dauphin à imprimer",
    intro:
      "Un dauphin en plein saut au-dessus des vagues. Le corps lisse se colorie vite, les vagues offrent le détail pour ceux qui veulent continuer.",
    difficulte: "tout-petit",
    dessin:
      "Le dauphin bondit hors de l'eau, le corps courbé en arc, la tête tournée vers la droite. Son museau allongé sourit, son œil est grand et rond, et une ligne sépare son ventre de son dos. On voit sa nageoire sur le dos, ses deux nageoires de côté et sa queue en bas. Des gouttes giclent autour de lui, et des vagues aux crêtes enroulées remplissent le bas de la page.",
    colorier:
      "Le dauphin fait une grande zone, son ventre une autre, et les vagues de larges bandes : il se colorie dès trois ans, au gros feutre. Gris bleuté pour le dos, blanc ou gris clair pour le ventre. Les vagues en bleus différents, plus foncés vers le bas, et les gouttes laissées blanches ou passées d'un bleu très pâle.",
    ideeActivite:
      "Le dauphin est un mammifère : il respire à la surface, par un trou sur le dessus de la tête. Après une sortie en bateau ou des vacances à la mer, l'enfant le colorie et colle à côté une photo ou un coquillage ramassé sur la plage, pour faire une page de souvenirs.",
    reviseLe: "2026-12-17T16:14:53+01:00", // T-041
  },
  {
    slug: "tortue",
    nom: "une tortue de profil, carapace à motifs géométriques",
    titre: "Coloriage tortue à imprimer",
    intro:
      "Une tortue à la carapace découpée en écailles géométriques. Chaque écaille peut prendre sa propre couleur : le résultat est toujours réussi.",
    difficulte: "enfant",
    dessin:
      "Une tortue de terre avance vers la gauche, la tête tendue, un sourire au coin du bec. Sa carapace bombée est faite de grandes plaques à plusieurs côtés, chacune doublée d'un second trait à l'intérieur, et bordée de plaques plus petites. Ses pattes et son cou sont couverts d'écailles rondes, ses doigts ont des griffes, et une petite queue pointe à l'arrière. Au sol, des cailloux et des touffes d'herbe.",
    colorier:
      "Chaque plaque de la carapace forme deux zones, l'intérieur et le cadre : on les colorie de deux tons, plus clair au centre. Il est annoncé dès cinq ans, à cause des petites écailles des pattes. Brun, ocre et vert olive vont bien à une tortue de terre ; une carapace aux plaques de toutes les couleurs plaît aussi beaucoup.",
    ideeActivite:
      "La carapace de la tortue fait partie de son corps : elle ne peut pas en sortir. L'enfant qui en a une à la maison la colorie d'après son modèle. Pour un imagier, la tortue de terre se range avec le crocodile et le serpent parmi les reptiles, à côté des animaux de la mer.",
    reviseLe: "2026-12-17T16:14:53+01:00", // T-041
  },
  {
    slug: "hibou",
    nom: "un hibou de face perché sur une branche, grands yeux ronds",
    titre: "Coloriage hibou à imprimer",
    intro:
      "Un hibou perché, les yeux grands ouverts. Les plumes du poitrail forment des rangées régulières, très satisfaisantes à colorier.",
    difficulte: "enfant",
    dessin:
      "Le hibou est perché de face sur une branche de chêne, ses serres agrippées au bois. Ses deux aigrettes pointent au-dessus de sa tête, ses grands yeux sont faits de cercles emboîtés, et son petit bec crochu sourit. Sa poitrine est couverte de plumes en chevrons, son ventre de plumes en gouttes, ses ailes de rangées de plumes. Des feuilles et des glands poussent sur la branche, et sa queue tombe dessous.",
    colorier:
      "Les plumes de la poitrine et du ventre forment des dizaines de petites zones régulières : il est annoncé dès cinq ans et se fait bien au feutre fin, rangée par rangée. Brun et beige pour un hibou des bois, ou une couleur vive par plume pour un hibou de fantaisie. Les yeux en jaune ou en orange, la branche en brun, les feuilles et les glands en vert.",
    ideeActivite:
      "Le hibou chasse la nuit : on peut le colorier sur un fond bleu nuit, avec une lune et des étoiles dessinées au-dessus de la branche, et l'accrocher dans la chambre comme gardien du sommeil. Il est aussi l'un des animaux des bois de nos coloriages d'hiver.",
    lienIdeeActivite: {
      ancre: "coloriages d'hiver",
      href: "/guides/coloriages-d-hiver",
    },
    reviseLe: "2026-12-17T15:49:43+01:00", // T-040
  },
  {
    slug: "renard",
    nom: "un renard assis de profil, queue touffue ramenée devant lui",
    titre: "Coloriage renard à imprimer",
    intro:
      "Un renard assis, sa queue touffue ramenée devant lui. Une silhouette simple, avec juste ce qu'il faut de détail dans le pelage.",
    difficulte: "tout-petit",
    dessin:
      "Le renard est assis de trois quarts, la tête tournée vers la gauche, l'air malicieux avec son sourire en coin et son œil qui regarde de côté. Ses oreilles sont pointues, son museau fin finit par une truffe ronde, et un plastron touffu descend sur sa poitrine. Sa grosse queue passe devant ses pattes, avec un bout séparé par une ligne en zigzag. Il est posé sur un rond d'herbe, entre deux touffes.",
    colorier:
      "Le corps, la tête et la queue sont de grandes zones, faciles dès trois ans. Roux ou orangé pour le pelage, blanc pour le plastron et le bout de la queue, comme le renard roux de nos campagnes. La truffe en noir, l'herbe en vert. Un renard polaire, blanc ou gris argent sur un fond bleu, est une autre idée, pour les jours de neige.",
    ideeActivite:
      "Le renard vit à la lisière des bois et sort surtout au crépuscule : de quoi inventer une histoire du soir pendant qu'on colorie. Imprimé avec le hérisson, l'écureuil et le hibou, il forme une série d'animaux de la forêt, réunis aussi dans nos coloriages d'hiver.",
    lienIdeeActivite: {
      ancre: "coloriages d'hiver",
      href: "/guides/coloriages-d-hiver",
    },
    reviseLe: "2026-12-17T15:49:43+01:00", // T-040
  },
  {
    slug: "ours",
    nom: "un ours brun debout sur ses pattes arrière, dans une clairière",
    titre: "Coloriage ours à imprimer",
    intro:
      "Un ours dressé sur ses pattes arrière au milieu d'une clairière. Grandes surfaces pour l'animal, petits détails pour les herbes autour.",
    difficulte: "tout-petit",
    dessin:
      "L'ours se tient debout sur ses pattes arrière, bien de face, les bras le long du corps. Sa tête est ronde, ses oreilles aussi, et son museau forme un ovale autour d'un nez en triangle et d'une bouche souriante. Un trait marque son ventre. Le dessin est encadré : derrière lui, des arbres aux feuillages ronds, un nuage et un soleil à rayons ; à ses pieds, des herbes et des rochers.",
    colorier:
      "L'ours lui-même tient en quelques grandes zones : la tête, le corps, les bras, les pattes. Il se colorie dès trois ans. Brun pour le pelage, beige pour le museau et l'intérieur des oreilles, noir pour le nez. Le décor, plus chargé, se fait ensuite : les arbres en vert, les troncs en brun, le soleil en jaune, les rochers en gris.",
    ideeActivite:
      "L'ours passe l'hiver endormi dans sa tanière. On peut lui en fabriquer une : une boîte à chaussures couchée, garnie de coton, où l'on glisse le dessin colorié et découpé. Il fait partie de nos coloriages d'hiver, avec le loup et le manchot, pour les après-midi où l'on reste au chaud.",
    lienIdeeActivite: {
      ancre: "coloriages d'hiver",
      href: "/guides/coloriages-d-hiver",
    },
    reviseLe: "2026-12-17T16:14:53+01:00", // T-041
  },
  {
    slug: "loup",
    nom: "un loup hurlant, assis, de profil, la tête levée vers le ciel",
    titre: "Coloriage loup à imprimer",
    intro:
      "Un loup assis sur un rocher, la tête levée en plein hurlement. Son pelage est découpé en motifs et en volutes : un coloriage pour les plus grands.",
    difficulte: "ado",
    dessin:
      "Assis sur un rocher, le loup lève la tête vers un croissant de lune et hurle, la gueule grande ouverte. Son pelage n'est pas fait de simples poils : il est découpé en motifs, spirales, plumes et volutes, du museau jusqu'au bout de la queue qui s'étale sur la pierre. Derrière lui, des sapins, des collines et une falaise ; dans le ciel, des étoiles et des petits points.",
    colorier:
      "C'est le plus fin du lot : des centaines de petites cases dans le pelage, à faire au feutre fin ou au crayon taillé. Il est annoncé dès huit ans et plaît aussi aux adultes. Gris, bleu nuit et blanc pour un loup d'hiver, ou une couleur par motif comme un mandala. La lune en jaune pâle, le ciel en bleu foncé autour des étoiles laissées blanches.",
    ideeActivite:
      "Le loup hurle pour appeler sa meute, et ce dessin fait un bon compagnon pour une soirée de contes : on le colorie en écoutant Pierre et le loup, ou après avoir lu une histoire du Petit Chaperon rouge. Avec l'ours et le manchot, il fait partie de nos coloriages d'hiver, pour les longues soirées froides.",
    lienIdeeActivite: {
      ancre: "coloriages d'hiver",
      href: "/guides/coloriages-d-hiver",
    },
    reviseLe: "2026-12-24T02:28:24+01:00", // T-047
  },
  {
    slug: "ecureuil",
    nom: "un écureuil assis tenant un gland, queue en panache",
    titre: "Coloriage écureuil à imprimer",
    intro:
      "Un écureuil assis, un gland entre les pattes et la queue en panache. La queue occupe la moitié du dessin et se colorie d'un trait.",
    difficulte: "enfant",
    dessin:
      "Assis sur une branche de chêne, l'écureuil serre entre ses pattes avant un gros gland coiffé de sa cupule. Sa queue, plus grande que lui, se dresse en panache dans son dos et s'enroule au sommet, dessinée par de longues mèches. Il sourit, les oreilles pointues, les moustaches fines. Des feuilles de chêne lobées poussent sur la branche ; d'autres feuilles et quelques cailloux jonchent le sol.",
    colorier:
      "La queue et le corps sont de grandes zones, mais les mèches, les feuilles lobées et les doigts demandent de la précision : il est annoncé dès cinq ans. Le roux est la couleur de l'écureuil d'Europe, avec un ventre blanc crème. Le gland en deux bruns, plus foncé pour la cupule ; les feuilles en vert ou, pour un écureuil d'automne, en orange et en jaune.",
    ideeActivite:
      "L'écureuil fait des réserves de glands et de noisettes pour l'hiver. Après une promenade en forêt, on colle sur le dessin un vrai gland ou une feuille ramassés en chemin. Avec le hérisson, le hibou et le renard, il a sa place dans nos coloriages d'hiver.",
    lienIdeeActivite: {
      ancre: "coloriages d'hiver",
      href: "/guides/coloriages-d-hiver",
    },
    reviseLe: "2026-12-17T15:49:43+01:00", // T-040
  },
  {
    slug: "herisson",
    nom: "un hérisson de profil sur un chemin fleuri, piquants en petits traits serrés, museau pointu",
    titre: "Coloriage hérisson à imprimer",
    intro:
      "Un hérisson de profil sur un chemin bordé de fleurs et de champignons. Ses piquants, en petits traits serrés, se colorient ensemble, d'un ou deux bruns.",
    difficulte: "enfant",
    dessin:
      "Le hérisson trotte vers la droite sur un chemin de terre semé de cailloux, une patte avant levée. Ses piquants forment une masse hérissée de pointes, striée de petits traits, qui couvre tout son dos. Sa tête est ronde, avec une oreille, une joue marquée d'un rond, des moustaches et un nez en boule. Tout autour, des buissons, des feuilles, des fleurs, des baies et deux champignons.",
    colorier:
      "Le dessin compte beaucoup de petits éléments, fleurs, baies, cailloux et feuilles : il est annoncé dès cinq ans et se colorie en plusieurs fois. Les piquants prennent un brun foncé, ou deux bruns qui alternent d'un trait à l'autre, la face et le ventre un beige clair. Les champignons à chapeau rouge ou brun, les fleurs de toutes les couleurs, le chemin couleur sable.",
    ideeActivite:
      "Le hérisson hiberne : il passe l'hiver endormi dans un nid de feuilles mortes. On peut le colorier quand il fait froid et le garder jusqu'à son réveil au printemps. Il fait partie des animaux de saison réunis dans nos coloriages d'hiver, avec l'écureuil, le hibou et le renard.",
    lienIdeeActivite: {
      ancre: "coloriages d'hiver",
      href: "/guides/coloriages-d-hiver",
    },
    reviseLe: "2026-12-24T02:28:24+01:00", // T-047
  },
  {
    slug: "vache",
    nom: "une vache debout de profil dans un pré, taches sur le flanc, cloche au cou",
    titre: "Coloriage vache à imprimer",
    intro:
      "Une vache dans son pré, la cloche au cou et les taches bien marquées sur le flanc. Les taches se colorient en noir, le reste en blanc… ou pas.",
    difficulte: "tout-petit",
    dessin:
      "Une vache souriante, de trois quarts, tournée vers la gauche, avec deux petites cornes, des oreilles bien ouvertes et un large museau où l'on voit ses deux narines. Une cloche pend à son collier. De grandes taches aux bords arrondis marquent son flanc, et sa queue se termine par une houppe. Elle se tient sur un rond d'herbe, devant des collines ; quelques touffes et une fleur occupent le bas de la page.",
    colorier:
      "Annoncée dès trois ans : les taches, la tête et le corps sont de larges zones bien fermées. Le noir et blanc des vaches laitières reste le classique, mais des taches rousses sur fond crème rendent aussi bien. La cloche peut être dorée ou grise, les collines de deux verts différents pour qu'elles se détachent, le museau rose. Le ciel, laissé vide, attend un soleil ou des nuages.",
    ideeActivite:
      "La vache donne le lait : on la colorie au goûter, un verre de lait ou un yaourt sur la table, en cherchant ensemble tout ce qu'on fabrique avec. Imprimée avec le cochon, la poule et le mouton, elle ouvre aussi un cahier de la ferme à remplir page après page.",
    reviseLe: "2026-12-17T15:49:43+01:00", // T-040
  },
  {
    slug: "mouton",
    nom: "un mouton debout de profil, toison en nuage aux bords ondulés",
    titre: "Coloriage mouton à imprimer",
    intro:
      "Un mouton de profil, la laine en nuage : un contour ondulé, sans boucles à l'intérieur. Le corps est une seule grande zone, vite remplie au gros feutre.",
    difficulte: "tout-petit",
    dessin:
      "Le mouton est tourné vers la gauche, de profil. Son corps est un grand nuage aux bords ondulés, sans boucles dessinées à l'intérieur, et une houppe frisée coiffe sa tête, entre une oreille tombante et un œil rond. Il sourit. Ses quatre pattes droites et fines finissent par des sabots arrondis, et une petite touffe de laine fait office de queue.",
    colorier:
      "C'est l'un des plus simples du lot : le nuage du corps fait une immense zone vide, parfaite pour le gros feutre dès trois ans. Blanc cassé, crème ou gris très clair pour la laine, ou franchement rose ou bleu ciel pour un mouton de fantaisie ; la tête et les pattes en gris foncé ou en noir, comme chez beaucoup de races. On peut aussi dessiner des boucles dans le nuage avant de colorier.",
    ideeActivite:
      "Le nuage du corps se prête au collage : des boules de coton ou des brins de laine collés dessus donnent un mouton qu'on a envie de toucher. C'est une activité de printemps, la saison des agneaux, qui remplit sans peine un après-midi pluvieux. D'autres idées de ce genre sont dans nos activités pour les jours de pluie.",
    lienIdeeActivite: {
      ancre: "activités pour les jours de pluie",
      href: "/guides/activites-enfants-jour-de-pluie",
    },
    reviseLe: "2026-12-24T02:28:24+01:00", // T-047
  },
  {
    slug: "cochon",
    nom: "un cochon debout de profil, groin rond et queue en tire-bouchon",
    titre: "Coloriage cochon à imprimer",
    intro:
      "Un cochon au groin rond et à la queue en tire-bouchon. Trois ou quatre zones en tout : le coloriage se termine avant que l'attention ne parte.",
    difficulte: "tout-petit",
    dessin:
      "Un cochon tout rond, de profil, tourné vers la gauche. Son groin est un grand ovale percé de deux narines, ses oreilles retombent en pointe vers l'avant, et sa queue fait une vraie spirale en tire-bouchon à l'arrière. Il sourit, l'œil vif, et se tient sur ses quatre pattes aux sabots fendus, posé sur une simple ligne de sol, sans aucun décor.",
    colorier:
      "Le corps est une seule grande surface, la tête et le groin deux autres : on en vient à bout en quelques minutes, dès trois ans. Le rose est attendu, en deux tons si l'on veut, plus soutenu pour le groin et l'intérieur des oreilles ; un cochon brun, ou rose taché de noir, est tout aussi vrai. Faute de décor, on peut ajouter une flaque de boue au feutre marron sous ses sabots.",
    ideeActivite:
      "Pour un cahier de la ferme, on l'imprime avec la vache, le mouton, la poule et le canard : une page par animal, et l'enfant écrit ou dicte sous chacun le cri qu'il pousse. Le cochon grogne, et c'est souvent le cri qui fait le plus rire quand on le lit à voix haute.",
    reviseLe: "2026-12-17T15:49:43+01:00", // T-040
  },
  {
    slug: "poule",
    nom: "une poule debout de profil avec ses poussins",
    titre: "Coloriage poule à imprimer",
    intro:
      "Une poule entourée de ses trois poussins. Les poussins sont assez petits pour être coloriés d'un seul geste, la poule demande un peu plus.",
    difficulte: "tout-petit",
    dessin:
      "Une poule bien ronde, tournée vers la gauche, avec une crête festonnée, un bec pointu et un barbillon qui pend sous le bec. Son aile est dessinée par quelques traits souples, et les plumes de sa queue se relèvent à droite. Trois poussins l'entourent : un à gauche, un juste devant ses pattes, un autre à droite, au milieu de touffes d'herbe et de petits cailloux.",
    colorier:
      "La poule occupe presque toute la page, et son corps est une seule grande zone, facile à remplir dès trois ans. Les poussins, plus petits, se font d'un coup de feutre jaune. Pour la poule, du roux, du brun ou du blanc, avec la crête et le barbillon en rouge, le bec et les pattes en orange. L'herbe en vert et les cailloux en gris terminent la scène.",
    ideeActivite:
      "La poule pond des œufs, et c'est tout naturellement un dessin de Pâques. Imprimée en plusieurs exemplaires, elle sert de set de table pour le repas de fête, ou d'étiquette collée sur le panier de la chasse aux œufs, un poussin par enfant.",
    reviseLe: "2026-12-24T02:28:24+01:00", // T-047
  },
  {
    slug: "canard",
    nom: "un canard nageant sur l'eau, quelques roseaux autour",
    titre: "Coloriage canard à imprimer",
    intro:
      "Un canard sur l'eau, entre deux roseaux. Le reflet et les ondulations donnent un motif simple à remplir tout autour de l'animal.",
    difficulte: "tout-petit",
    dessin:
      "Le canard nage vers la gauche, le bec ouvert en un large sourire qui laisse voir sa langue. Un collier entoure son cou, et une grande aile arrondie se détache sur son flanc. De chaque côté se dressent des massettes, ces roseaux coiffés d'un épi en forme de cigare. Autour de lui l'eau fait des ronds, et deux lignes de vagues ferment le bas du dessin.",
    colorier:
      "Le corps et la tête forment deux grandes zones, l'aile une troisième : il se colorie dès trois ans. Jaune pour un caneton de livre d'images, ou tête verte et collier blanc comme le colvert, avec un bec orange. Les épis des massettes en brun, leurs feuilles en vert, l'eau en bleu clair entre les vagues. Les ronds dans l'eau peuvent rester blancs : ce sont les reflets.",
    ideeActivite:
      "Après une promenade au bord d'un étang ou d'une rivière, l'enfant le colorie en se rappelant les canards qu'il a vus, puis on note sous le dessin la date et le lieu. Au printemps, on peut y ajouter une file de canetons dessinés derrière lui, sur les vagues.",
    reviseLe: "2026-12-17T15:49:43+01:00", // T-040
  },
  {
    slug: "grenouille",
    nom: "une grenouille assise sur un nénuphar, pattes repliées",
    titre: "Coloriage grenouille à imprimer",
    intro:
      "Une grenouille posée sur son nénuphar, les pattes repliées. La feuille ronde en dessous fait une grande zone à colorier d'un seul vert.",
    difficulte: "tout-petit",
    dessin:
      "Une grenouille de face, assise sur un nénuphar, sourit de toute sa bouche. Ses yeux ronds dépassent du haut de sa tête, ses joues sont marquées de deux ronds, et des taches parsèment ses pattes. Son ventre est une zone bien délimitée, ses doigts s'étalent sur la feuille. Autour d'elle, l'eau de la mare fait des ronds, des bulles flottent, et de grands roseaux se dressent de chaque côté.",
    colorier:
      "La feuille de nénuphar fait une grande zone, la grenouille trois ou quatre de plus : elle se colorie dès trois ans. Vert pour le corps, avec des taches plus foncées et un ventre jaune pâle ; les joues peuvent rosir. L'eau en bleu, les bulles laissées blanches avec leur reflet, et les roseaux en vert sombre pour qu'ils ne se confondent pas avec la grenouille.",
    ideeActivite:
      "Au printemps, les mares se remplissent d'œufs puis de têtards. Après une sortie pour les observer, l'enfant colorie la grenouille et dessine sous le nénuphar les étapes qu'il a vues, de l'œuf au têtard puis à la petite grenouille : le coloriage devient une affiche à épingler dans sa chambre.",
    reviseLe: "2026-12-17T15:49:43+01:00", // T-040
  },
  {
    slug: "escargot",
    nom: "un escargot de profil, coquille en spirale, sur une feuille",
    titre: "Coloriage escargot à imprimer",
    intro:
      "Un escargot sur sa feuille, la coquille en spirale bien dessinée. La spirale se colorie en anneaux successifs : simple et joli.",
    difficulte: "tout-petit",
    dessin:
      "L'escargot avance vers la gauche sur une grande feuille nervurée. Ses deux yeux ronds sont perchés au bout de ses longues cornes. Sa coquille est une spirale qui part d'un petit enroulement au centre et s'élargit en deux anneaux découpés en tranches. Son corps s'allonge sous la coquille jusqu'à la pointe de sa queue, qui dépasse à droite, au bout de la feuille.",
    colorier:
      "Le corps et la feuille sont deux grandes zones, et la coquille se colorie tranche par tranche, en alternant deux couleurs ou en faisant tout l'arc-en-ciel : c'est à la portée d'un enfant de trois ans. Le brun et le beige donnent un escargot de jardin ; la feuille en vert, avec les bandes entre les nervures de tons différents. Les yeux restent blancs autour de leur pupille noire.",
    ideeActivite:
      "Après une averse, les escargots sortent : c'est le moment d'en chercher un au jardin, de le regarder avancer sur une feuille, puis de rentrer le colorier. Quand la pluie dure, d'autres idées pour occuper l'après-midi attendent dans nos activités pour les jours de pluie.",
    lienIdeeActivite: {
      ancre: "activités pour les jours de pluie",
      href: "/guides/activites-enfants-jour-de-pluie",
    },
    reviseLe: "2026-12-17T15:49:43+01:00", // T-040
  },
  {
    slug: "papillon",
    nom: "un papillon ailes déployées vu de dessus, motifs symétriques sur les ailes",
    titre: "Coloriage papillon à imprimer",
    intro:
      "Un papillon ailes déployées, aux motifs parfaitement symétriques. On peut colorier les deux ailes à l'identique — ou pas du tout.",
    difficulte: "enfant",
    dessin:
      "Vu de dessus, ailes grandes ouvertes, le papillon est parfaitement symétrique. Ses ailes du haut sont découpées en cases et bordées de petits croissants ; celles du bas, ondulées, finissent par deux longues queues et sont semées de ronds et de gouttes. Au centre, son corps est fait d'anneaux successifs, sous une petite tête aux yeux ronds et deux fines antennes. Pas de décor : les ailes remplissent la page.",
    colorier:
      "C'est le plus chargé de la série : des dizaines de petites cases, de ronds et de gouttes, à faire au feutre fin. Annoncé dès cinq ans, il plaît surtout aux enfants patients, et aux adultes. La règle du jeu est la symétrie : chaque couleur posée à gauche se reporte à la même place à droite. Le jaune et le noir rappellent le machaon, mais toutes les couleurs vont.",
    ideeActivite:
      "Imprimé en plusieurs exemplaires, colorié puis découpé, il devient une guirlande de papillons pour la fenêtre au printemps, ou un mobile suspendu par un fil. On peut aussi en faire un jeu à deux : l'enfant colorie une aile, et un adulte reproduit l'autre en miroir, sans regarder le modèle plus d'une fois.",
    reviseLe: "2026-12-17T15:49:43+01:00", // T-040
  },
  {
    slug: "coccinelle",
    nom: "une coccinelle vue de dessus sur une feuille, points bien marqués",
    titre: "Coloriage coccinelle à imprimer",
    intro:
      "Une coccinelle posée sur une feuille, les points bien détachés. Peu de zones, très contrastées : idéal pour les tout-petits.",
    difficulte: "tout-petit",
    dessin:
      "Vue de dessus, la coccinelle est posée au milieu d'une grande feuille dont on voit la tige et les nervures. Ses élytres, séparés par une fente qui s'ouvre en V vers le bas, portent huit gros points ronds. Sa tête a deux yeux faits de deux cercles, ses antennes finissent en boule, et six pattes coudées dépassent de part et d'autre de son corps.",
    colorier:
      "Peu de zones, mais grandes : les élytres, les points et la feuille se remplissent sans difficulté dès trois ans. Le rouge à points noirs est le classique ; une coccinelle jaune ou orange, à points noirs, existe aussi. La feuille, découpée en bandes par ses nervures, peut prendre plusieurs verts, du plus clair au plus foncé. La tête et les pattes en noir, les yeux en blanc.",
    ideeActivite:
      "Au printemps, on part chercher des coccinelles au jardin ou au parc, et au retour l'enfant colorie celle qu'il a trouvée, avec sa couleur et le bon nombre de points. La coccinelle mange les pucerons, ce qui en fait l'amie du jardinier : collée sur la porte de la cabane, elle veille sur les plantations.",
    reviseLe: "2026-12-17T15:49:43+01:00", // T-040
  },
  {
    slug: "abeille",
    nom: "une abeille en vol devant une fleur, rayures marquées",
    titre: "Coloriage abeille à imprimer",
    intro:
      "Une abeille en vol devant une fleur, les rayures bien séparées. Les ailes restent transparentes : on les laisse blanches, ou pas.",
    difficulte: "tout-petit",
    dessin:
      "Une abeille souriante vole vers une grande fleur, à droite de la page. Son corps est barré de larges rayures, ses deux ailes arrondies se chevauchent dans son dos, et un petit dard pointe à l'arrière. Ses antennes se terminent par des boules, ses yeux ont un reflet, et elle replie ses pattes sous elle. La fleur a un gros cœur rond, des pétales arrondis, une tige et deux feuilles.",
    colorier:
      "La fleur et l'abeille sont faites de grandes zones, faciles à remplir dès trois ans. Jaune et noir en alternance pour les rayures, les ailes laissées blanches ou passées d'un bleu très pâle pour qu'elles paraissent légères. Le cœur de la fleur en orange ou en jaune, chaque pétale d'une couleur différente pour une fleur arc-en-ciel, la tige et les feuilles en vert.",
    ideeActivite:
      "L'abeille butine les fleurs et fabrique le miel : on colorie le dessin au goûter, une tartine de miel à côté, en racontant le voyage du nectar jusqu'au pot. Découpée, elle décore aussi l'étiquette d'un pot de confiture maison, collée sur le couvercle, ou une carte pour la fête des mères.",
    reviseLe: "2026-12-17T15:49:43+01:00", // T-040
  },
  {
    slug: "poisson",
    nom: "un poisson tropical de profil, écailles dessinées, quelques bulles",
    titre: "Coloriage poisson à imprimer",
    intro:
      "Un poisson tropical aux écailles dessinées une à une, entouré de bulles. Chaque écaille peut prendre une couleur différente.",
    difficulte: "enfant",
    dessin:
      "Un poisson tropical nage vers la gauche, avec un gros œil rond et une bouche qui sourit. Son corps est couvert d'écailles en demi-cercles, rangées en lignes. Sa grande nageoire du dos se recourbe vers l'arrière, et sa queue comme ses autres nageoires sont rayées de fines lignes et découpées en petites cases. Des bulles de toutes les tailles montent autour de lui, chacune avec son reflet.",
    colorier:
      "Les écailles et les nageoires font beaucoup de petites cases : il est annoncé dès cinq ans. Chaque rangée d'écailles peut prendre sa couleur, du jaune au rouge en passant par l'orange, ou alterner deux tons pour un poisson rayé. Les nageoires en bleu ou en violet, et les bulles en bleu pâle avec leur reflet laissé blanc.",
    ideeActivite:
      "Le poisson respire dans l'eau grâce à ses branchies. Après une visite à l'aquarium, l'enfant colorie celui qui l'a le plus marqué. Imprimé en plusieurs exemplaires, colorié de couleurs différentes puis découpé, il remplit aussi un aquarium en papier, collé sur une grande feuille bleue avec des algues dessinées.",
    reviseLe: "2026-12-17T16:14:53+01:00", // T-041
  },
  {
    slug: "pingouin",
    nom: "un manchot debout de face sur la banquise",
    titre: "Coloriage pingouin à imprimer",
    intro:
      "Un manchot debout sur la banquise. Le ventre blanc et le dos noir sont nettement séparés : le dessin se lit tout de suite.",
    difficulte: "tout-petit",
    dessin:
      "L'oiseau se tient debout, bien de face, sur un bloc de glace qui flotte. Son visage clair dessine deux arrondis au-dessus de son petit bec souriant, ses yeux sont deux points noirs avec un reflet, et son grand ventre ovale occupe presque tout son corps. Ses ailes, courtes, pendent le long de ses flancs. Derrière lui, des montagnes de glace, l'eau, et un autre petit glaçon à droite.",
    colorier:
      "Très peu de zones, et grandes : il se colorie dès trois ans. Le dos, la tête et les ailes en noir ou en bleu très foncé, le visage et le ventre laissés blancs, le bec et les pattes en orange. La glace en bleu très pâle, l'eau en bleu plus franc, et les montagnes du fond en gris bleuté pour qu'elles restent loin.",
    ideeActivite:
      "En français, on dit souvent pingouin pour le manchot. Le manchot vit dans l'hémisphère Sud et ne vole pas ; le pingouin, lui, vit dans le Nord et vole. On peut en parler en coloriant, avant de chercher des photos des deux. Avec l'ours et le loup, il fait partie de nos coloriages d'hiver.",
    lienIdeeActivite: {
      ancre: "coloriages d'hiver",
      href: "/guides/coloriages-d-hiver",
    },
    reviseLe: "2026-12-17T16:14:53+01:00", // T-041
  },
  {
    slug: "singe",
    nom: "un singe suspendu par un bras à une branche, l'autre main tenant une banane",
    titre: "Coloriage singe à imprimer",
    intro:
      "Un singe suspendu à sa branche, une banane à la main. La pose amuse et le feuillage donne de quoi continuer une fois l'animal terminé.",
    difficulte: "enfant",
    dessin:
      "Le singe se balance, suspendu par un bras à une branche feuillue. De l'autre main, il tient une banane à moitié épluchée, et il sourit de toutes ses dents, les yeux brillants. Son visage, en forme de cœur, se détache du pelage, ses oreilles sont rondes, et son ventre forme une grande zone claire. Sa longue queue s'enroule en spirale derrière lui, et ses jambes pendent dans le vide.",
    colorier:
      "Le corps et la tête sont de belles zones, la branche et les feuilles donnent un peu de détail : il est annoncé dès cinq ans. Brun pour le pelage, beige clair pour le visage, les oreilles et le ventre ; la banane en jaune avec sa peau un peu plus foncée. Les feuilles en vert, la branche en brun plus sombre que le singe.",
    ideeActivite:
      "Un jour de pluie, on le colorie, on le découpe avec sa branche, et on le suspend au plafond par un fil : il se balance au-dessus du lit. Il fait aussi une affiche de la forêt tropicale avec le perroquet et le serpent, ou une carte d'invitation pour un anniversaire sur le thème de la jungle.",
    reviseLe: "2026-12-17T16:14:53+01:00", // T-041
  },
  {
    slug: "zebre",
    nom: "un zèbre debout de profil, rayures nettes et régulières",
    titre: "Coloriage zèbre à imprimer",
    intro:
      "Un zèbre de profil, rayures nettes. À colorier en noir et blanc comme il se doit, ou en n'importe quoi d'autre — c'est encore mieux.",
    difficulte: "enfant",
    dessin:
      "Le zèbre se tient debout sur une petite colline, tourné vers la gauche. Des rayures couvrent tout son corps : elles descendent le long de son cou, s'incurvent sur ses flancs et cerclent ses pattes jusqu'aux sabots. Sa crinière, courte et dressée, est rayée elle aussi, et sa queue finit par une touffe. Autour de lui, des touffes d'herbe, quelques cailloux et des nuages dans le ciel.",
    colorier:
      "Les rayures font de longues bandes étroites, à suivre sans dépasser : il est annoncé dès cinq ans. Le noir et blanc est le choix évident, et on peut ne colorier qu'une bande sur deux. Mais un zèbre rose et violet, ou aux rayures de toutes les couleurs, est tout aussi réussi. L'herbe en vert et jaune, comme celle de la savane.",
    ideeActivite:
      "Le zèbre vit dans la savane africaine, et ses rayures ne sont jamais les mêmes d'un zèbre à l'autre. Pour un exposé sur la savane, on l'imprime avec la girafe, le lion et l'éléphant, et l'enfant dessine autour d'eux un point d'eau. Pour un défi entre frères et sœurs, chacun invente les couleurs de ses rayures.",
    reviseLe: "2026-12-17T16:14:53+01:00", // T-041
  },
  {
    slug: "tigre",
    nom: "un tigre marchant de profil, rayures marquées, regard vers l'avant",
    titre: "Coloriage tigre à imprimer",
    intro:
      "Un tigre en marche, le regard droit devant. Les rayures suivent la courbe du corps : un beau travail de patience pour les plus grands.",
    difficulte: "ado",
    dessin:
      "Le tigre marche vers la gauche sur un chemin de forêt, une patte avant levée, la tête tournée vers nous. Ses rayures suivent la courbe de son corps, de son front à sa queue enroulée, et ses moustaches sont longues et fines. Autour de lui, tout un décor : un grand arbre à gauche, des feuillages ronds, des herbes, de larges feuilles au premier plan, des cailloux et des feuilles tombées sur le chemin.",
    colorier:
      "Entre les rayures, le décor et les cailloux, c'est l'un des plus détaillés du lot : il est annoncé dès huit ans, pour un enfant patient. L'orange vif pour le pelage, le blanc pour le museau et le ventre, et les rayures en noir, à faire en dernier pour ne pas baver. La forêt se colorie en plusieurs verts, le chemin en brun clair.",
    ideeActivite:
      "Le tigre vit en Asie, et chaque tigre a ses propres rayures, comme une empreinte. Après une visite au zoo, l'enfant le colorie en se souvenant de celui qu'il a vu. On peut aussi le garder pour un exposé sur les grands félins, avec le lion, en notant sous chacun le continent où il vit.",
    reviseLe: "2026-12-17T16:14:53+01:00", // T-041
  },
  {
    slug: "crocodile",
    nom: "un crocodile de profil, gueule entrouverte, écailles dorsales",
    titre: "Coloriage crocodile à imprimer",
    intro:
      "Un crocodile gueule entrouverte, la rangée d'écailles bien visible sur le dos. Les dents font toujours leur effet.",
    difficulte: "enfant",
    dessin:
      "Un crocodile marche vers la gauche, de profil, la gueule entrouverte sur un large sourire plein de dents pointues. Ses narines forment une bosse au bout du museau, son œil est posé sur le dessus de la tête. Tout son corps est couvert d'écailles en petites cases, et une crête dentelée court sur son dos jusqu'au bout de sa queue, qui se recourbe vers l'arrière. Une ligne de sol, et c'est tout.",
    colorier:
      "Les écailles font des dizaines de petites cases régulières : il est annoncé dès cinq ans et demande un feutre moyen. Plusieurs verts, du clair au foncé, ou un vert olive avec un ventre jaune pâle. Les dents restent blanches, la gueule en rose ou en rouge. La crête du dos peut prendre une couleur plus sombre pour bien se détacher du reste.",
    ideeActivite:
      "Le crocodile est un reptile qui vit dans les rivières et les marais des pays chauds. Pour un jour de pluie, on fabrique une marionnette : le dessin colorié est collé sur du carton, découpé, et la gueule s'ouvre grâce à une attache parisienne. Avec le serpent et la tortue, il ouvre un petit livre des reptiles.",
    reviseLe: "2026-12-17T16:14:53+01:00", // T-041
  },
  {
    slug: "serpent",
    nom: "un serpent enroulé en spirale, motifs sur le dos, langue sortie",
    titre: "Coloriage serpent à imprimer",
    intro:
      "Un serpent enroulé sur lui-même, le dos couvert de motifs. La spirale guide la main du centre vers l'extérieur.",
    difficulte: "enfant",
    dessin:
      "Le serpent est enroulé en une grande spirale qui remplit la page, la tête posée au centre. Il sourit, avec de grands yeux ronds et deux narines, et tire une langue fourchue. Son ventre, tourné vers nous près de la tête, est rayé de bandes. Son dos est couvert de motifs : des ronds, des losanges et des lignes ondulées. Le bout de sa queue s'échappe en bas, à droite.",
    colorier:
      "Le corps est une seule bande qui tourne, mais les motifs du dos font beaucoup de petites cases : il est annoncé dès cinq ans. On peut suivre la spirale du centre vers l'extérieur, une couleur pour le fond, une autre pour les ronds, une troisième pour les losanges. Vert et jaune pour une couleuvre, rouge, jaune et noir pour un serpent de fantaisie.",
    ideeActivite:
      "Le serpent n'a pas de pattes, et il sent les odeurs avec sa langue fourchue. Après une visite au vivarium d'un zoo, l'enfant invente les motifs du sien. Découpé en suivant la spirale, le dessin devient même un serpent qui se déroule : suspendu par la tête à un fil, il tourne au moindre courant d'air.",
    reviseLe: "2026-12-17T16:14:53+01:00", // T-041
  },
  {
    slug: "perroquet",
    nom: "un perroquet perché sur une branche, ailes repliées, longue queue",
    titre: "Coloriage perroquet à imprimer",
    intro:
      "Un perroquet perché, la longue queue tombant sous la branche. Les plumes sont séparées : c'est le dessin idéal pour sortir toutes les couleurs.",
    difficulte: "enfant",
    dessin:
      "Le perroquet est perché sur une branche, tourné vers la gauche, son gros bec crochu entrouvert. Son œil rond est cerclé d'un anneau, les petites plumes de sa poitrine se chevauchent comme des écailles, et son aile repliée montre ses rangées de plumes. Ses griffes serrent la branche. Sous elle tombe sa très longue queue. La branche porte des feuilles et deux petits fruits ronds.",
    colorier:
      "Les plumes sont nombreuses mais assez grandes, une case par plume : il est annoncé dès cinq ans. Rouge, bleu et jaune comme l'ara, vert comme beaucoup de perroquets, ou une couleur par rangée de plumes pour un oiseau arc-en-ciel. Le bec en gris ou en noir, la branche en brun, les feuilles en vert et les fruits en orange ou en rouge.",
    ideeActivite:
      "Le perroquet vit dans les forêts tropicales et certains savent répéter des mots. Le jeu du perroquet va avec : l'enfant colorie, et chaque fois qu'il change de couleur, il la nomme et tout le monde la répète. Pour un exposé sur la forêt tropicale, il rejoint le singe et le serpent sur une même affiche.",
    reviseLe: "2026-12-17T16:14:53+01:00", // T-041
  },
  {
    slug: "flamant-rose",
    nom: "un flamant rose debout sur une patte, cou recourbé",
    titre: "Coloriage flamant rose à imprimer",
    intro:
      "Un flamant sur une patte, le cou en S. Une silhouette élégante et peu de zones : le coloriage se termine vite et rend bien.",
    difficulte: "tout-petit",
    dessin:
      "Le flamant se tient sur une seule patte, l'autre repliée en arrière, le genou plié. Son long cou fait un S et porte une tête ronde, avec un grand œil et un sourire. Son bec, courbé vers le bas, a déjà la pointe noircie. Son aile se dessine en festons sur son corps, et sa queue pointe vers la gauche. Il est posé sur une petite butte d'où sortent deux grandes feuilles.",
    colorier:
      "Le corps, le cou et l'aile sont de grandes surfaces simples : un coloriage pour les tout-petits, dès trois ans. Le rose s'impose, en deux tons si l'on veut, plus soutenu pour l'aile ; le bec blanc ou rose pâle jusqu'à sa pointe noire, les pattes en rose plus vif. Les feuilles en vert, la butte en sable ou en brun clair.",
    ideeActivite:
      "Le flamant doit sa couleur rose à ce qu'il mange, des petites crevettes et des algues. On peut jouer à se tenir sur une patte comme lui, et compter jusqu'où on tient, puis colorier. Imprimé en plusieurs exemplaires et découpé, il décore aussi une fête d'anniversaire sur le thème de l'été ou des tropiques.",
    reviseLe: "2026-12-17T16:14:53+01:00", // T-041
  },
  {
    slug: "baleine",
    nom: "une baleine soufflant un jet d'eau, vue de profil sur les vagues",
    titre: "Coloriage baleine à imprimer",
    intro:
      "Une baleine qui souffle son jet d'eau au-dessus des vagues. L'animal occupe presque toute la page : parfait pour les gros feutres.",
    difficulte: "tout-petit",
    dessin:
      "Une grosse baleine souriante nage sur les vagues, tournée vers la gauche, et souffle par le dessus de sa tête un grand jet d'eau qui retombe en gouttes. Son œil rond brille d'un reflet, des plis rayent sa gorge sous la bouche, et sa nageoire de côté sort de l'eau. Sa queue se dresse à droite. Au-dessus, deux nuages et un soleil à rayons ; en bas, trois lignes de vagues.",
    colorier:
      "La baleine forme une seule grande zone, et les vagues de larges bandes : elle se colorie dès trois ans, au gros feutre. Bleu, gris ou violet pour la baleine, une couleur plus claire pour la gorge rayée. Les vagues en plusieurs bleus, du plus clair en haut au plus foncé en bas. Le soleil en jaune, et le jet d'eau peut rester blanc, ou bleu très pâle.",
    ideeActivite:
      "La baleine n'est pas un poisson : c'est un mammifère, qui remonte respirer à la surface, et son jet d'eau, c'est son souffle. Pour un imagier de la mer, on l'imprime avec le dauphin et le poisson, une page par animal, et l'enfant classe ensuite ceux qui respirent dans l'air et ceux qui respirent dans l'eau.",
    reviseLe: "2026-12-17T16:14:53+01:00", // T-041
  },
];

/**
 * Deuxième thème. Les dinosaures sont, après les animaux, ce qu'on cherche le
 * plus en coloriage à imprimer — et la demande ne dépend d'aucune saison.
 *
 * Deux principes de composition, appris sur le lot animaux : un sujet par
 * page, occupant vraiment la page ; et des noms savants toujours doublés du
 * nom que les enfants emploient, parce que c'est celui qu'on tape.
 *
 * « dessin », « colorier » et « ideeActivite » écrits d'après l'image publiée (T-034).
 */
const DINOSAURES: Sujet[] = [
  {
    slug: "dinosaure",
    nom: "un dinosaure sympathique debout sur deux pattes, gros yeux ronds, petite queue relevée",
    titre: "Coloriage dinosaure à imprimer",
    intro:
      "Un dinosaure debout sur deux pattes, avec de gros yeux ronds et une queue relevée. C'est le plus simple de la série : quelques grandes zones, rien de pointu, idéal pour commencer.",
    difficulte: "tout-petit",
    dessin:
      "Un petit dinosaure de dessin animé, debout sur ses pattes arrière, qui sourit de toute sa bouche. Ses grands yeux ronds ont chacun un reflet blanc, ses narines sont deux petits ronds, et une rangée de piques arrondies descend du haut de sa tête jusqu'au bout de sa queue, relevée sur la droite. Aucun décor autour de lui.",
    colorier:
      "Le ventre, la tête et la queue sont trois grandes surfaces : un enfant de trois ans les remplit au gros feutre sans s'arrêter. Les piques du dos sont plus petites, mais restent larges et bien fermées. Le vert est le choix classique ; un violet pour le corps et un jaune pour les piques, c'est tout aussi réussi, et les yeux restent blancs.",
    ideeActivite:
      "C'est un bon premier coloriage pour un tout-petit qui découvre les feutres. Une fois fini, on lui demande comment s'appelle son dinosaure et on écrit le prénom choisi en grand sous le dessin : il retrouvera son personnage sur la porte du frigo pendant des semaines.",
    reviseLe: "2026-12-16T16:32:13+01:00", // T-034
  },
  {
    slug: "t-rex",
    nom: "un tyrannosaure rex debout, gueule ouverte montrant les dents, petits bras, longue queue en équilibre",
    titre: "Coloriage T-Rex à imprimer",
    intro:
      "Le tyrannosaure en position d'attaque, gueule ouverte et queue tendue en équilibre. Les dents forment une rangée de petites zones : de quoi occuper les feutres fins après avoir rempli le corps.",
    difficulte: "enfant",
    dessin:
      "Le tyrannosaure se dresse de trois quarts, gueule grande ouverte sur deux rangées de dents pointues et une langue bien visible. Sa peau est semée de taches rondes, du crâne jusqu'à la queue qui remonte en courbe derrière lui. Ses deux petits bras portent des griffes, et à ses pieds poussent des fougères, des touffes d'herbe et quelques cailloux.",
    colorier:
      "Le corps et la queue font de grandes zones, mais les taches, les dents et les griffes demandent un feutre fin : c'est pour cela qu'il est annoncé dès cinq ans. On peut colorier les taches d'un ton plus foncé que le corps, un vert sombre sur un vert clair par exemple, garder les dents blanches et la langue rouge. Le tyrannosaure était un carnivore de la fin du Crétacé.",
    ideeActivite:
      "Pour un anniversaire sur le thème des dinosaures, ce T-Rex imprimé en plusieurs exemplaires fait un set de table qu'on colorie en attendant le gâteau. Tout le déroulé de l'après-midi est dans notre guide pour animer un anniversaire avec des coloriages.",
    lienIdeeActivite: {
      ancre: "animer un anniversaire avec des coloriages",
      href: "/guides/anniversaire-enfant-coloriage",
    },
    reviseLe: "2026-12-16T16:32:13+01:00", // T-034
  },
  {
    slug: "diplodocus",
    nom: "un diplodocus de profil, très long cou tendu vers un arbre, longue queue horizontale",
    titre: "Coloriage diplodocus à imprimer",
    intro:
      "Un diplodocus de profil, le cou tendu vers le feuillage d'un arbre. Le corps traverse toute la largeur de la feuille — c'est le dessin de la série qui se colorie le plus vite.",
    difficulte: "tout-petit",
    dessin:
      "Un diplodocus souriant, tout en rondeurs, qui lève son long cou en arc pour approcher la tête d'un arbre feuillu. L'arbre, à droite, a un tronc qui s'évase à la base et un feuillage en nuage où l'on distingue de grosses feuilles. La queue du diplodocus redescend en longue courbe jusqu'en bas de la feuille ; ses quatre pattes ont de petits ongles ronds.",
    colorier:
      "Il n'y a presque que de grandes zones : le corps, le cou, la queue, le tronc et la couronne de l'arbre. Un enfant de trois ans peut tout faire au gros feutre. Une ligne sépare le dessous du cou et du ventre, de quoi y poser un ton plus clair. Le diplodocus était un herbivore du Jurassique : l'arbre, c'est son repas.",
    ideeActivite:
      "Au retour d'une promenade, on colle sur la couronne de l'arbre de vraies feuilles ramassées en chemin, ou des morceaux de papier vert déchirés. Le diplodocus colorié au feutre et l'arbre en collage : une activité d'une demi-heure qui marche dès trois ans.",
    reviseLe: "2026-12-16T16:32:13+01:00", // T-034
  },
  {
    slug: "triceratops",
    nom: "un tricératops de trois quarts, sa collerette osseuse et ses trois cornes bien visibles",
    titre: "Coloriage tricératops à imprimer",
    intro:
      "Un tricératops de trois quarts, collerette déployée et trois cornes en avant. La collerette est découpée en plaques : elle appelle une couleur différente par plaque, et le dessin y gagne.",
    difficulte: "enfant",
    dessin:
      "Le tricératops avance de trois quarts en souriant, ses deux longues cornes au-dessus des yeux et la petite au bout du museau, juste au-dessus d'un bec recourbé. Sa collerette est bordée de pointes et ornée de taches, comme tout son corps. Autour de lui, des buissons, une pierre, des fougères et un chemin sinueux qui traverse le bas du dessin.",
    colorier:
      "Les taches de la peau et le bord de la collerette font beaucoup de petites zones fermées : un feutre fin aide, d'où l'âge annoncé de cinq ans. Le corps peut rester d'une seule couleur, un brun ou un vert, avec des taches plus foncées. Les cornes et le bec en beige, le chemin couleur sable, et le tricératops ressort tout seul. Il broutait des plantes, à la fin du Crétacé.",
    ideeActivite:
      "Un jour de pluie, on prolonge le chemin du dessin hors de la feuille : une deuxième feuille scotchée à côté, et l'enfant dessine où mène la promenade du tricératops. D'autres idées pour les après-midi à la maison sont réunies dans nos activités pour les jours de pluie.",
    lienIdeeActivite: {
      ancre: "activités pour les jours de pluie",
      href: "/guides/activites-enfants-jour-de-pluie",
    },
    reviseLe: "2026-12-16T16:32:13+01:00", // T-034
  },
  {
    slug: "stegosaure",
    nom: "un stégosaure de profil, double rangée de plaques dorsales et quatre pointes au bout de la queue",
    titre: "Coloriage stégosaure à imprimer",
    intro:
      "Un stégosaure de profil, avec sa double rangée de plaques sur le dos et les quatre pointes de sa queue. Les plaques sont des zones bien séparées : c'est le dessin parfait pour un dégradé.",
    difficulte: "enfant",
    dessin:
      "Le stégosaure marche vers la gauche, la tête basse et l'air content. Sur son dos se dressent de grandes plaques en forme de feuille, striées de lignes, plus hautes au milieu du dos qu'aux deux bouts. Sa peau est couverte de taches irrégulières et sa queue se termine par des pointes dressées. Au sol, quelques plantes et des cailloux.",
    colorier:
      "Les plaques sont la partie amusante : chacune est une zone bien fermée, partagée par ses stries. On peut passer du jaune à l'orange puis au rouge d'une plaque à l'autre, ou alterner deux couleurs. Le corps, plus grand, se colorie d'abord ; les taches ensuite, d'un ton plus foncé. Annoncé dès cinq ans. Le stégosaure, herbivore, vivait au Jurassique.",
    ideeActivite:
      "C'est le dessin idéal pour apprendre ce qu'est un dégradé avec trois crayons seulement. Imprimé deux fois, il permet aussi un petit jeu entre frères et sœurs : chacun choisit ses couleurs sans regarder l'autre, et on compare les deux stégosaures à la fin.",
    reviseLe: "2026-12-16T16:32:13+01:00", // T-034
  },
  {
    slug: "velociraptor",
    nom: "un vélociraptor en course, penché vers l'avant, la grande griffe recourbée levée",
    titre: "Coloriage vélociraptor à imprimer",
    intro:
      "Un vélociraptor en pleine course, le corps penché à l'horizontale et la grande griffe du pied relevée. Les pattes fines demandent une main déjà sûre.",
    difficulte: "ado",
    dessin:
      "Un vélociraptor lancé en pleine course vers la droite, gueule ouverte sur une rangée de dents. Son corps est zébré de rayures, ses bras tendus portent de longues griffes, et la grande griffe recourbée de ses pieds est bien visible. Derrière lui, tout un décor : des montagnes, des palmes, des fougères, des rochers et un sentier semé de cailloux.",
    colorier:
      "Les rayures découpent le corps en dizaines de bandes étroites, et le décor ajoute autant de petites zones : c'est pour cela qu'il est annoncé dès huit ans. Mieux vaut commencer par l'animal, dans deux tons de brun ou de vert, puis passer au décor avec des couleurs plus pâles pour qu'il ne s'y perde pas. Les scientifiques pensent qu'il portait des plumes ; ici, il est dessiné en écailles.",
    ideeActivite:
      "C'est un coloriage qui se fait en plusieurs fois : le vélociraptor un soir, les montagnes le lendemain, la végétation le week-end. Rangé dans une pochette avec ses feutres, il devient un projet au long cours pour un enfant de huit ou neuf ans qui aime les dinosaures.",
    reviseLe: "2026-12-16T16:32:13+01:00", // T-034
  },
  {
    slug: "brachiosaure",
    nom: "un brachiosaure vu de côté, pattes avant plus hautes que les pattes arrière, tête minuscule au bout d'un cou dressé",
    titre: "Coloriage brachiosaure à imprimer",
    intro:
      "Un brachiosaure dressé, pattes avant plus longues que les arrière et petite tête tout en haut du cou. Le dessin se lit à la verticale : il remplit la feuille dans le sens de la hauteur.",
    difficulte: "tout-petit",
    dessin:
      "Un brachiosaure souriant, la tête tout en haut de la feuille au bout d'un cou dressé presque droit. Son dos descend en pente douce des épaules vers la queue, qui s'enroule en bas à droite. Ses quatre pattes, épaisses comme des colonnes, ont de petits ongles ronds. Une ligne de sol, et c'est tout : rien d'autre n'encombre la feuille.",
    colorier:
      "Il n'y a que de grandes zones aux contours épais, faciles à remplir dès trois ans. Une ligne court le long du cou et sous le ventre : le dessous peut prendre un ton plus clair que le dos. Un bleu, un vert ou un gris pour le corps, un jaune pâle dessous. Comme le diplodocus, le brachiosaure était un grand herbivore du Jurassique.",
    ideeActivite:
      "Les longs cous de la série, brachiosaure, diplodocus et famille de dinosaures, sont tous annoncés dès trois ans. Imprimés ensemble, ils occupent une matinée de vacances sans changer de niveau, et finissent en frise au-dessus du lit, du plus grand au plus petit.",
    reviseLe: "2026-12-16T16:32:13+01:00", // T-034
  },
  {
    slug: "spinosaure",
    nom: "un spinosaure de profil, grande voile dorsale nervurée, museau allongé de crocodile",
    titre: "Coloriage spinosaure à imprimer",
    intro:
      "Un spinosaure de profil, avec sa grande voile dorsale nervurée et son museau allongé de crocodile. La voile est divisée par ses nervures en une dizaine de bandes à colorier séparément.",
    difficulte: "ado",
    dessin:
      "Le spinosaure se tient sur ses pattes arrière, son museau allongé garni de dents tourné vers la droite. Sa voile dorsale, tendue sur une dizaine de rayons, est remplie de petites écailles, comme tout son corps. Sa longue queue part à l'horizontale puis remonte en crochet. Au sol, un ruisseau serpente entre des rochers, des fougères et des cailloux.",
    colorier:
      "Les écailles couvrent tout : il y en a des centaines, chacune fermée. C'est un vrai coloriage de patience, annoncé dès huit ans. On peut se simplifier la tâche en coloriant par bandes : une couleur pour la voile, une autre pour le dos, une plus claire pour le ventre. Le spinosaure vivait au Crétacé et se nourrissait surtout de poissons.",
    ideeActivite:
      "Avec le dimétrodon de la même série, c'est un jeu des différences tout trouvé : tous deux ont une voile sur le dos, mais l'un est un dinosaure et l'autre a vécu bien avant eux. On imprime les deux, et l'enfant cherche ce qui les distingue en coloriant.",
    reviseLe: "2026-12-16T16:32:13+01:00", // T-034
  },
  {
    slug: "ankylosaure",
    nom: "un ankylosaure vu de trois quarts, dos couvert de plaques, massue osseuse au bout de la queue",
    titre: "Coloriage ankylosaure à imprimer",
    intro:
      "Un ankylosaure ramassé sur ses pattes, le dos couvert de plaques et la massue de sa queue posée au sol. La carapace forme une mosaïque de petites zones fermées.",
    difficulte: "enfant",
    dessin:
      "L'ankylosaure avance de trois quarts, le dos en dôme couvert de bandes de plaques, chacune hérissée d'une pointe. D'autres pointes dépassent sur ses flancs et deux petites cornes encadrent l'arrière de sa tête. Sa queue se relève derrière lui et porte en l'air sa massue osseuse, à deux bosses. Le sol est semé de touffes d'herbe et de pierres.",
    colorier:
      "La carapace se colorie bande par bande : chaque plaque, chaque pointe est une zone fermée, assez grande pour un enfant de cinq ans au feutre moyen. Les pointes en beige ou en blanc ressortent sur une carapace brune ou olive. Les pattes, plissées, se font en dernier. L'ankylosaure était un herbivore du Crétacé ; sa massue lui servait à se défendre.",
    ideeActivite:
      "En coloriant, on compte les pointes de la carapace avec l'enfant : un bon exercice de numération en grande section, qui donne une raison de finir chaque bande. Le total s'écrit ensuite en gros dans le coin vide en haut à gauche, en guise de signature.",
    reviseLe: "2026-12-16T16:32:13+01:00", // T-034
  },
  {
    slug: "parasaurolophus",
    nom: "un parasaurolophus debout, longue crête creuse recourbée vers l'arrière du crâne",
    titre: "Coloriage parasaurolophus à imprimer",
    intro:
      "Un parasaurolophus debout, reconnaissable à la longue crête creuse qui part de son crâne vers l'arrière. Le corps est tout en courbes, sans un seul angle vif.",
    difficulte: "enfant",
    dessin:
      "Le parasaurolophus se tient debout, sa longue crête striée partant du crâne en arc vers l'arrière. Il sourit, les bras repliés devant lui ; des bandes et des taches courent le long de son cou, de son dos et de sa queue. Derrière lui, un paysage complet : nuages, collines, fougères, buissons, rochers et un sentier au premier plan.",
    colorier:
      "Le corps est fait de grandes courbes, mais les bandes de la crête, du cou et de la queue ajoutent beaucoup de petites zones : il est annoncé dès cinq ans. Une idée : la crête d'une couleur vive, orange ou rouge, et le corps d'un ton plus calme. Le décor peut rester léger, quelques verts et un ciel bleu pâle. C'était un herbivore du Crétacé.",
    ideeActivite:
      "Un après-midi où l'on ne peut pas sortir, on invente le cri du parasaurolophus et toute une histoire autour du dessin : où va-t-il, qui croise-t-il sur le sentier ? Pour d'autres idées à la maison, voir nos activités pour un jour de pluie.",
    lienIdeeActivite: {
      ancre: "activités pour un jour de pluie",
      href: "/guides/activites-enfants-jour-de-pluie",
    },
    reviseLe: "2026-12-16T16:32:13+01:00", // T-034
  },
  {
    slug: "pteranodon",
    nom: "un ptéranodon en vol, ailes largement déployées, crête pointue à l'arrière de la tête",
    titre: "Coloriage ptéranodon à imprimer",
    intro:
      "Un ptéranodon en vol, les ailes déployées d'un bord à l'autre de la feuille. Les membranes des ailes sont deux grandes surfaces vides : parfaites pour essayer un ciel au feutre.",
    difficulte: "enfant",
    dessin:
      "Le ptéranodon traverse le ciel, une aile levée vers le haut à droite, l'autre abaissée vers le bas à gauche. Sa tête porte un long bec pointu et une crête dirigée vers l'arrière ; les os de ses ailes sont dessinés en fines lignes, avec de petites griffes au pli de l'aile. Ses pattes pendent sous lui, et des nuages flottent tout autour.",
    colorier:
      "Les membranes des ailes sont deux grandes surfaces : un feutre large ou des crayons de couleur couchés les remplissent vite. Le corps, la tête et les os des ailes demandent plus de précision, d'où l'âge annoncé de cinq ans. Un brun-orange pour l'animal, un ciel bleu autour des nuages laissés blancs. Ce n'était pas un dinosaure mais un reptile volant.",
    ideeActivite:
      "Une fois colorié, on le découpe en suivant le contour, on le colle sur un carton fin et on le suspend à un fil au plafond de la chambre : le ptéranodon vole pour de bon. Avec deux ou trois exemplaires de couleurs différentes, cela fait un mobile.",
    reviseLe: "2026-12-16T16:32:13+01:00", // T-034
  },
  {
    slug: "iguanodon",
    nom: "un iguanodon debout, la pointe caractéristique de son pouce dressée",
    titre: "Coloriage iguanodon à imprimer",
    intro:
      "Un iguanodon debout, avec la pointe de son pouce dressée comme un éperon — le détail qui l'a fait connaître. Le reste du dessin est volontairement sobre.",
    difficulte: "enfant",
    dessin:
      "L'iguanodon se tient debout, la bouche ouverte en un grand sourire, et lève une main en faisant un pouce en l'air : la pointe de son pouce se dresse comme un éperon. Des rayures et des taches courent sur son cou, son dos et ses pattes ; sa queue remonte en courbe derrière lui. Autour, de grandes feuilles et des rochers arrondis.",
    colorier:
      "Le ventre et le cou forment de larges zones claires, les rayures du dos de petites bandes : on colorie d'abord le corps d'une couleur moyenne, puis les rayures plus foncées. Annoncé dès cinq ans. Les feuilles du décor sont grandes et faciles, les rochers peuvent rester gris. L'iguanodon, herbivore du Crétacé, est l'un des premiers dinosaures décrits par les scientifiques.",
    ideeActivite:
      "Son pouce levé en fait une carte de félicitations toute trouvée : pour une dent tombée, un premier vélo sans roulettes ou une bonne note, on colorie l'iguanodon, on écrit « Bravo ! » dans le coin libre en haut à droite et on l'offre à l'enfant félicité.",
    reviseLe: "2026-12-16T16:32:13+01:00", // T-034
  },
  {
    slug: "allosaure",
    nom: "un allosaure en marche, gueule entrouverte, deux petites crêtes au-dessus des yeux",
    titre: "Coloriage allosaure à imprimer",
    intro:
      "Un allosaure en marche, la gueule entrouverte et deux petites crêtes au-dessus des yeux. Plus élancé que le tyrannosaure, avec des bras nettement plus longs.",
    difficulte: "enfant",
    dessin:
      "L'allosaure marche vers la gauche, gueule ouverte sur ses dents pointues, deux petites cornes sur le haut du crâne. Son corps est couvert d'un quadrillage d'écailles et de plis, ses bras sont tendus vers l'avant, griffes recourbées, et sa queue se relève en arc derrière lui. Une simple ligne de terrain caillouteux sert de sol : pas d'autre décor.",
    colorier:
      "Le quadrillage d'écailles découpe le corps en petites cases, plus nombreuses sur la queue et le dos. Sans décor, on peut tout donner à l'animal : un dos plus foncé que le ventre, des cornes rouges ou orangées. Annoncé dès cinq ans, il demande un feutre fin pour les dents et les griffes. L'allosaure était un carnivore du Jurassique.",
    ideeActivite:
      "Imprimé à côté du T-Rex de la série, il permet de comparer deux grands carnivores : la forme de la tête, la longueur des bras, la position de la queue. Deux enfants prennent chacun le leur, et la discussion se fait toute seule pendant qu'ils colorient.",
    reviseLe: "2026-12-16T16:32:13+01:00", // T-034
  },
  {
    slug: "mosasaure",
    nom: "un mosasaure nageant, corps allongé de lézard marin, quatre nageoires et queue puissante",
    titre: "Coloriage mosasaure à imprimer",
    intro:
      "Un mosasaure qui file dans l'eau, corps de lézard allongé, quatre nageoires et une queue large. Ce n'était pas un dinosaure mais un reptile marin — la page le dit, autant l'apprendre en coloriant.",
    difficulte: "enfant",
    dessin:
      "Le mosasaure s'enroule dans l'eau, gueule ouverte et dents en avant, le corps couvert de grosses écailles. Ses quatre nageoires sont striées, et sa queue se termine par une nageoire dressée, comme celle d'un poisson. Autour de lui montent des bulles et ondulent des vagues ; en bas, des algues et un corail. Un cadre fait le tour de la page.",
    colorier:
      "Les écailles forment des centaines de petites cases, mais elles sont régulières : on peut les colorier par rangées. Annoncé dès cinq ans, il convient mieux aux enfants patients. Un bleu-vert pour le dos, un blanc crème pour le ventre, et un fond d'eau bleu entre les bulles laissées blanches. Les algues et le corail appellent du vert et de l'orange.",
    ideeActivite:
      "Pour l'eau, on peut essayer l'aquarelle ou la peinture diluée : un lavis bleu passé sur tout le fond, puis le mosasaure au feutre une fois sec. Mieux vaut alors imprimer sur un papier épais pour qu'il ne gondole pas. Le mosasaure vivait au Crétacé, dans les mers.",
    reviseLe: "2026-12-16T16:32:13+01:00", // T-034
  },
  {
    slug: "plesiosaure",
    nom: "un plésiosaure émergeant de l'eau, long cou dressé, corps trapu à quatre nageoires",
    titre: "Coloriage plésiosaure à imprimer",
    intro:
      "Un plésiosaure qui sort la tête de l'eau au bout de son long cou, le corps porté par quatre nageoires. La ligne d'eau coupe le dessin en deux : deux ambiances à colorier différemment.",
    difficulte: "enfant",
    dessin:
      "Le plésiosaure sort de l'eau son long cou rayé, la tête souriante tournée vers la gauche. Ses nageoires, où l'on voit les os dessinés comme ceux d'une main, éclaboussent la surface. Derrière lui, une rive avec des arbres à gauche, des palmiers à droite, des collines, quelques nuages et un soleil qui rayonne en haut à droite.",
    colorier:
      "La surface de l'eau partage la feuille : au-dessus, le ciel et la rive ; en dessous, les vagues autour du corps. Le cou et le dos portent des rayures larges, faciles à suivre dès cinq ans. Deux bleus différents pour le ciel et la mer, un vert pour le plésiosaure et ses rayures en plus foncé. C'était un reptile marin, contemporain des dinosaures.",
    ideeActivite:
      "Avant des vacances au bord de la mer ou d'un lac, ce coloriage lance la conversation sur ce qui vit sous l'eau. On le glisse dans le sac de voyage avec quelques crayons : il occupe un enfant le soir de l'arrivée, pendant qu'on défait les valises.",
    reviseLe: "2026-12-16T16:32:13+01:00", // T-034
  },
  {
    slug: "dimetrodon",
    nom: "un dimétrodon de profil, grande voile dorsale tendue sur des épines, pattes écartées de reptile",
    titre: "Coloriage dimétrodon à imprimer",
    intro:
      "Un dimétrodon de profil, la voile de son dos tendue sur de longues épines. Il vivait bien avant les dinosaures : c'est le plus ancien de toute la série.",
    difficulte: "enfant",
    dessin:
      "Le dimétrodon avance à quatre pattes, écartées sur les côtés comme celles d'un lézard, la gueule ouverte sur des dents pointues. Sa voile se dresse sur son dos, tendue entre une douzaine de longues épines, le bord festonné entre chacune. Une rangée d'écailles court du dos à la queue. Il est posé sur un carré de terre avec quelques herbes et cailloux.",
    colorier:
      "La voile est la pièce maîtresse : chaque bande entre deux épines est une zone fermée, qu'on peut colorier en alternant deux couleurs ou en dégradé. Le corps est grand et sans détail, idéal pour un vert ou un brun uni. Annoncé dès cinq ans, pour les dents et les écailles du dos. Il vivait au Permien, bien avant les premiers dinosaures.",
    ideeActivite:
      "C'est le point de départ d'une frise du temps : le dimétrodon en premier, puis les dinosaures du Jurassique comme le stégosaure, puis ceux du Crétacé comme le T-Rex. On colle les coloriages dans l'ordre sur une longue bande de papier, et l'enfant voit que les dinosaures n'ont pas tous vécu ensemble.",
    reviseLe: "2026-12-16T16:32:13+01:00", // T-034
  },
  {
    slug: "archeopteryx",
    nom: "un archéoptéryx perché sur une branche, ailes emplumées et longue queue à plumes",
    titre: "Coloriage archéoptéryx à imprimer",
    intro:
      "Un archéoptéryx posé sur une branche, ailes emplumées et longue queue à plumes. Le plumage demande beaucoup de petits traits : c'est le dessin le plus exigeant de la série.",
    difficulte: "ado",
    dessin:
      "L'archéoptéryx est perché sur une branche feuillue où pendent de petites baies. Une aile est levée, l'autre ramenée devant lui, et l'on voit au bout de ses ailes de petites griffes. Son bec porte des dents, sa tête et son corps sont couverts de plumes, et sa très longue queue emplumée tombe jusqu'au bas de la feuille.",
    colorier:
      "Chaque plume est tracée : il y en a des centaines, longues sur les ailes et la queue, petites sur le corps. C'est pour cela qu'il est annoncé dès huit ans. On colorie de préférence aux crayons de couleur, en suivant le sens des plumes. Un brun, un roux, le bout des ailes plus sombre ; les feuilles en vert, les baies en rouge.",
    ideeActivite:
      "Il a des plumes comme un oiseau, mais des dents et des griffes comme un dinosaure ; il vivait au Jurassique. Après l'avoir colorié, on peut observer les oiseaux d'un parc ou d'une mangeoire et comparer leurs plumes avec celles du dessin, carnet en main.",
    reviseLe: "2026-12-16T16:32:13+01:00", // T-034
  },
  {
    slug: "bebe-dinosaure",
    nom: "un bébé dinosaure qui sort d'un œuf fendu, coquille brisée autour de lui",
    titre: "Coloriage bébé dinosaure à imprimer",
    intro:
      "Un bébé dinosaure qui sort d'un œuf fendu, entouré de morceaux de coquille. Les formes sont rondes et les zones larges : c'est le plus facile de la série avec le dinosaure sympathique.",
    difficulte: "tout-petit",
    dessin:
      "Un bébé dinosaure sort d'un gros œuf fendu, un morceau de coquille posé sur la tête comme un chapeau. Il sourit, ses yeux sont deux ronds noirs, une tache ronde orne sa joue et des taches ovales décorent son dos. Une de ses mains est posée sur le bord de la coquille. Des éclats de coquille sont tombés au sol tout autour de l'œuf.",
    colorier:
      "La coquille et le bébé sont faits de grandes formes rondes, tracées d'un trait épais : parfait dès trois ans, au gros feutre. Les fissures de la coquille ne ferment presque aucune zone, on peut colorier par-dessus sans s'en soucier. Une coquille blanche ou crème, un bébé vert ou bleu, la joue en rose : trois couleurs suffisent.",
    ideeActivite:
      "Pour un aîné qui attend un petit frère ou une petite sœur, ce coloriage donne une façon douce de parler de l'arrivée du bébé. Il peut aussi décorer une invitation d'anniversaire sur le thème des dinosaures : on écrit la date et l'heure dans l'espace libre au-dessus de l'œuf.",
    reviseLe: "2026-12-16T16:32:13+01:00", // T-034
  },
  {
    slug: "oeuf-de-dinosaure",
    nom: "trois œufs de dinosaure dans un nid de branchages, l'un d'eux commençant à se fendre",
    titre: "Coloriage œuf de dinosaure à imprimer",
    intro:
      "Trois œufs posés dans un nid de branchages, dont un qui commence à se fendre. Les branches du nid forment un entrelacs à colorier au feutre fin, autour de trois grandes formes simples.",
    difficulte: "tout-petit",
    dessin:
      "Trois œufs reposent dans un nid de branches entrelacées. Les deux du fond sont couverts de ronds de toutes tailles ; celui du milieu s'est fendu en haut, et une petite tête à bec en sort, qui ressemble plus à celle d'un poussin qu'à celle d'un dinosaure. Les branches du nid se croisent en tous sens au bas de la feuille.",
    colorier:
      "Les œufs sont trois grandes formes faciles à remplir dès trois ans ; les ronds qui les décorent font de petites zones à colorier d'une autre couleur. Le nid demande plus d'attention, ses branches formant un entrelacs serré : un marron et un beige en alternance. Des œufs vert pâle à pois foncés, ou chacun d'une couleur.",
    ideeActivite:
      "Au printemps, il trouve sa place à Pâques : imprimé en plusieurs exemplaires, il sert d'indice pour une chasse aux œufs ou de décor de table. Les plus grands peuvent dessiner, dans l'œuf fendu, le petit dinosaure qu'ils imaginent à la place de la tête à bec.",
    reviseLe: "2026-12-16T16:32:13+01:00", // T-034
  },
  {
    slug: "squelette-de-dinosaure",
    nom: "un squelette complet de tyrannosaure monté comme dans un musée, chaque os détouré",
    titre: "Coloriage squelette de dinosaure à imprimer",
    intro:
      "Un squelette de tyrannosaure monté comme au musée, chaque os détouré séparément. Des dizaines de petites zones : à réserver aux enfants qui aiment prendre leur temps.",
    difficulte: "ado",
    dessin:
      "Le squelette d'un tyrannosaure est monté comme au musée, la gueule grande ouverte sur ses dents. On reconnaît les côtes, les petits bras griffus, les os des pattes avec leurs articulations et les vertèbres de la queue. Deux tiges métalliques verticales le soutiennent, plantées dans un socle rectangulaire.",
    colorier:
      "Chaque os est une zone fermée, et il y en a des dizaines, souvent étroites : un coloriage annoncé dès huit ans, qui se fait au feutre fin ou au crayon bien taillé. On peut garder les os en beige ou en ivoire, et passer du gris sur les tiges et le socle. Pour un effet de musée, un fond foncé tout autour fait ressortir le squelette.",
    ideeActivite:
      "Avant une visite au muséum d'histoire naturelle, ce coloriage prépare l'œil : l'enfant reconnaîtra ensuite le crâne, les côtes et les vertèbres sur les vrais squelettes. Au retour, il peut en colorier un second de mémoire et le comparer avec les photos prises pendant la visite.",
    reviseLe: "2026-12-16T16:32:13+01:00", // T-034
  },
  {
    slug: "volcan-et-dinosaures",
    nom: "un paysage préhistorique avec deux dinosaures au premier plan, fougères géantes et un volcan qui fume au loin",
    titre: "Coloriage volcan et dinosaures à imprimer",
    intro:
      "Un paysage préhistorique complet : deux dinosaures au premier plan, des fougères géantes et un volcan qui fume à l'horizon. C'est le seul de la série qui raconte une scène entière.",
    difficulte: "enfant",
    dessin:
      "Au premier plan, un tricératops et un dinosaure au long cou se tiennent côte à côte au milieu des fougères. Derrière eux, une forêt de palmiers et de plantes géantes s'étage jusqu'à un volcan dont le panache de fumée monte en volutes dans le ciel. Des rochers, des nuages et des collines complètent la scène, qui occupe toute la feuille.",
    colorier:
      "Il y a beaucoup de zones, mais de taille moyenne : annoncé dès cinq ans, il se colorie en plusieurs fois. On commence par les deux dinosaures, puis le volcan en gris et brun, la fumée en gris clair, et toute la végétation dans plusieurs verts. Aucune lave n'est dessinée, mais rien n'empêche d'ajouter une coulée orange au sommet.",
    ideeActivite:
      "Pour un anniversaire, on l'imprime en plusieurs exemplaires et chaque invité prend une partie de la scène : l'un les dinosaures, l'autre le volcan, un troisième la forêt. Notre guide pour un anniversaire autour du coloriage donne la liste de ce qu'il faut préparer.",
    lienIdeeActivite: {
      ancre: "guide pour un anniversaire autour du coloriage",
      href: "/guides/anniversaire-enfant-coloriage",
    },
    reviseLe: "2026-12-16T16:32:13+01:00", // T-034
  },
  {
    slug: "famille-de-dinosaures",
    nom: "un grand dinosaure adulte accompagné de deux petits qui le suivent",
    titre: "Coloriage famille de dinosaures à imprimer",
    intro:
      "Un grand dinosaure suivi de ses deux petits, tous les trois de profil. Les trois tailles permettent de choisir un feutre par personnage sans jamais déborder.",
    difficulte: "tout-petit",
    dessin:
      "Un grand dinosaure au long cou, souriant, se tient de profil, la tête tournée vers la gauche. Près de sa queue, en bas à droite, marchent deux bébés qui lui ressemblent trait pour trait, chacun avec son long cou et son sourire. Une simple ligne de sol, et une grande page blanche autour pour ajouter ce qu'on veut.",
    colorier:
      "Le grand dinosaure est une seule grande surface, parfaite pour un tout-petit dès trois ans. Les deux bébés sont plus petits mais bien fermés, avec des traits fins. On peut donner la même couleur aux trois, en plus clair pour les petits, ou une couleur à chacun. Le ciel et le sol restent à inventer.",
    ideeActivite:
      "Avec un prénom écrit sous chaque dinosaure, papa ou maman sous le grand, les enfants sous les petits, la famille de dinosaures devient celle de la maison. C'est un dessin à offrir, par exemple en cadeau fait main pour des grands-parents.",
    lienIdeeActivite: {
      ancre: "cadeau fait main pour des grands-parents",
      href: "/guides/cadeau-grands-parents",
    },
    reviseLe: "2026-12-16T16:32:13+01:00", // T-034
  },
];

/**
 * Premier thème saisonnier. Il ne vaut que s'il est indexé avant les
 * recherches de décembre : sur ce site, une page met une à deux semaines à
 * entrer dans l'index.
 *
 * Le slug est la clé du dessin en base, tous thèmes confondus : d'où
 * « sapin-de-noel » plutôt que « sapin », qui prendrait la place d'un futur
 * sapin hors saison. « bonhomme-de-neige » fait exception : c'est l'expression
 * exacte qu'on tape, et un futur thème hiver prendrait le suffixe à sa place.
 */
const NOEL: Sujet[] = [
  {
    slug: "sapin-de-noel",
    nom: "un sapin de Noël décoré de boules et de guirlandes, une étoile au sommet, des paquets à son pied",
    titre: "Coloriage sapin de Noël à imprimer",
    titreRecherche: "Coloriage sapin de Noël gratuit à imprimer · Trait de Famille",
    descriptionRecherche:
      "Coloriage gratuit du sapin décoré, en PDF A4 : boules, guirlandes, étoile au sommet et paquets au pied. Chaque boule est un rond à colorier, dès 5 ans.",
    intro:
      "Un sapin décoré de boules et de guirlandes, l'étoile au sommet et les paquets à son pied. Chaque boule est un petit rond fermé : on peut n'en colorier aucune pareille à sa voisine.",
    difficulte: "enfant",
    reviseLe: "2026-11-15T21:45:03+01:00", // T-013
    dessin:
      "L'étoile du sommet est taillée en facettes, comme un cristal. Une guirlande lumineuse fait le tour du sapin en plusieurs rangs d'ampoules ; entre elles pendent des boules à étoiles, à spirales ou à zigzags, des bonbons emballés et des sucres d'orge. Au pied, le tronc dépasse entre des paquets à rayures, à pois ou à étoiles, dont certains portent une étiquette.",
    colorier:
      "Le feuillage est la plus grande zone : un vert franc suffit, ou deux verts pour séparer les étages de branches. Le travail est dans les détails : chaque ampoule, chaque boule, chaque bonbon est une petite zone fermée qui demande un feutre fin. C'est pour cela qu'il est annoncé dès cinq ans. Une idée simple : du jaune pour toutes les ampoules, et une couleur différente pour chaque boule.",
    ideeNoel:
      "Les étiquettes des paquets sont vides : on peut y écrire les prénoms de la famille avant de colorier. Affiché sur la porte de la chambre début décembre, le sapin peut aussi se remplir petit à petit, une boule coloriée chaque soir, comme un calendrier de l'Avent fait main.",
    lienIdeeNoel: {
      ancre: "comme un calendrier de l'Avent fait main",
      href: "/guides/calendrier-de-l-avent-coloriage",
    },
  },
  {
    slug: "pere-noel",
    nom: "le Père Noël debout de face, barbe jusqu'à la ceinture, long manteau serré par une large ceinture, bonnet à pompon, sa hotte pleine de jouets sur l'épaule",
    titre: "Coloriage Père Noël à imprimer",
    titreRecherche: "Coloriage Père Noël gratuit à imprimer · Trait de Famille",
    descriptionRecherche:
      "Coloriage gratuit du Père Noël en PDF A4 : de face, la barbe sur la poitrine et son sac de jouets sur l'épaule. Traits épais et grandes zones, dès 3 ans.",
    intro:
      "Le Père Noël de face, la barbe sur la poitrine et son sac de jouets sur l'épaule. Le manteau se remplit en deux coups de feutre rouge ; la barbe reste blanche.",
    difficulte: "tout-petit",
    reviseLe: "2026-11-15T21:45:03+01:00", // T-013
    dessin:
      "Le Père Noël se tient debout, souriant, sur une simple ligne de sol. Sa barbe frisée lui couvre la poitrine, son bonnet se termine par un gros pompon, et son manteau est bordé de fourrure aux manches, en bas et sur le devant. Il porte des moufles, des bottes, et sur l'épaule un sac d'où dépassent un ourson, un camion et des paquets.",
    colorier:
      "Les traits sont épais et les zones grandes : manteau, pantalon, bottes, sac. C'est ce qui le rend accessible dès trois ans, avec des feutres larges ou des craies grasses. Rouge pour le manteau et le bonnet, noir pour la ceinture et les bottes, jaune pour la boucle ; la barbe et la fourrure restent blanches. Le visage, la boucle et les jouets du sac sont les petites zones, à colorier avec un grand.",
    ideeNoel:
      "Découpé en suivant son contour, il se colle sur la face d'un carton plié en deux : l'intérieur reste libre pour un mot aux grands-parents ou pour la liste de cadeaux adressée au Père Noël.",
  },
  {
    slug: "renne-de-noel",
    nom: "un renne de profil, grands bois ramifiés, un grelot au collier",
    titre: "Coloriage renne de Noël à imprimer",
    titreRecherche: "Coloriage renne de Noël gratuit à imprimer · Trait de Famille",
    descriptionRecherche:
      "Coloriage gratuit d'un renne de Noël en PDF A4 : de profil, les bois ramifiés au-dessus de la tête et un grelot au collier. Dès 5 ans.",
    intro:
      "Un renne de profil, les bois ramifiés au-dessus de la tête et un grelot au collier. Les bois se divisent en branches fines : c'est la partie qui demande une main plus sûre.",
    difficulte: "enfant",
    reviseLe: "2026-11-15T21:45:03+01:00", // T-013
    dessin:
      "Le renne est debout, de profil, la tête tournée vers la gauche et le museau souriant. Ses bois s'ouvrent largement au-dessus de lui en branches recourbées. Un collier lui entoure le cou, avec un grelot pendu devant le poitrail, où le poil forme une touffe, et une sangle lui barre le flanc. Il se tient sur un peu d'herbe, la queue relevée.",
    colorier:
      "Le corps est une grande zone, coupée seulement par la sangle : un brun clair, plus foncé sur le dos, suffit. Les bois sont la partie délicate : longs et étroits, ils se divisent en pointes qu'il faut suivre sans déborder, d'où l'âge annoncé, dès cinq ans. Beige ou brun pour les bois, rouge pour le collier et la sangle, jaune pour le grelot, vert pour l'herbe. Et rien n'interdit de lui faire le nez rouge.",
    ideeNoel:
      "Plusieurs rennes coloriés chacun à sa façon, découpés et fixés sur une ficelle, font une guirlande pour la chambre ou la fenêtre. Au repas de Noël, une feuille posée sous l'assiette de chaque enfant devient un set de table à colorier en attendant le dessert.",
  },
  {
    slug: "bonhomme-de-neige",
    nom: "un bonhomme de neige en trois boules, écharpe, chapeau haut-de-forme, nez en carotte et bras en branches",
    titre: "Coloriage bonhomme de neige à imprimer",
    titreRecherche: "Coloriage bonhomme de neige gratuit à imprimer · Trait de Famille",
    descriptionRecherche:
      "Coloriage gratuit du bonhomme de neige en PDF A4 : trois boules, écharpe, chapeau haut-de-forme, nez en carotte. Contours épais, fini en 10 min, dès 3 ans.",
    intro:
      "Un bonhomme de neige en trois boules, avec son écharpe, son chapeau et sa carotte en guise de nez. Presque tout reste blanc : l'enfant ne colorie que les accessoires, et le dessin est fini en dix minutes.",
    difficulte: "tout-petit",
    reviseLe: "2026-11-30T19:22:37+01:00", // T-020
    dessin:
      "Le bonhomme est fait de trois boules posées dans la neige, la plus grosse en bas. Il porte un chapeau haut-de-forme cerclé d'un ruban, une écharpe dont un pan retombe sur le ventre, et deux gros boutons. Ses yeux et sa bouche sont des ronds de charbon, son nez une carotte striée, et ses bras deux branches levées, comme s'il saluait.",
    colorier:
      "Les contours sont épais et très espacés : il n'y a presque rien à manquer, d'où l'âge annoncé, dès trois ans. Noir ou bleu nuit pour le chapeau, une couleur vive pour l'écharpe et le ruban, orange pour la carotte, marron pour les bras. Les boules peuvent rester blanches ou prendre une ombre bleu pâle sur les bords ; le fond vide se prête à un ciel bleu semé de flocons.",
    ideeNoel:
      "Colorié puis découpé, il se colle sur une vitre et se voit depuis la rue. Les plus petits peuvent aussi coller du coton sur les boules au lieu de les colorier : une neige qu'on touche. Après les fêtes, il reste de saison tout l'hiver, avec nos autres coloriages d'hiver.",
    lienIdeeNoel: {
      ancre: "coloriages d'hiver",
      href: "/guides/coloriages-d-hiver",
    },
  },
  {
    slug: "cadeau-de-noel",
    nom: "trois paquets cadeaux empilés, du plus grand en bas au plus petit en haut, rubans et gros nœuds, un papier à rayures, un à pois, un à étoiles",
    titre: "Coloriage cadeau de Noël à imprimer",
    titreRecherche: "Coloriage cadeau de Noël gratuit à imprimer · Trait de Famille",
    descriptionRecherche:
      "Coloriage gratuit de cadeaux de Noël en PDF A4 : trois paquets empilés à rayures, à pois et à étoiles, et un grand nœud au sommet. Dès 3 ans.",
    intro:
      "Trois paquets empilés, du plus grand au plus petit, ceinturés de rubans, et un grand nœud au sommet. Rayures, pois, étoiles : une couleur par paquet suffit.",
    difficulte: "tout-petit",
    reviseLe: "2026-11-15T21:45:03+01:00", // T-013
    dessin:
      "Trois paquets empilés, du plus large en bas au plus petit en haut. Celui du bas est à rayures, celui du milieu à pois, celui du haut à étoiles. Chacun est ceinturé d'un ruban qui fait la croix sur le couvercle, mais seul le paquet du sommet porte un nœud, large, avec ses deux pans.",
    colorier:
      "Chaque paquet se lit tout seul : une couleur pour le papier, une autre pour le ruban, et le motif qui reste blanc ou prend une troisième teinte. Les pois et les étoiles sont assez grands pour être coloriés un à un par une petite main, d'où l'âge annoncé, dès trois ans ; les rayures du bas demandent un peu plus de soin. Pour un empilement qui se lit bien, alterner une couleur chaude et une froide : rouge, vert, rouge.",
    ideeNoel:
      "Le dessin se prête à une liste : on écrit sur chaque paquet le nom d'un cadeau rêvé, et la feuille part avec la lettre au Père Noël. Coloriée, elle sert aussi de papier d'emballage pour une petite boîte.",
  },
  {
    slug: "boule-de-noel",
    nom: "une grosse boule de Noël suspendue à une branche de sapin, couverte de bandes, de losanges et de flocons",
    titre: "Coloriage boule de Noël à imprimer",
    titreRecherche: "Coloriage boule de Noël gratuit à imprimer · Trait de Famille",
    descriptionRecherche:
      "Coloriage gratuit d'une boule de Noël en PDF A4 : bandes de losanges et de flocons, suspendue à une branche de sapin. Proche d'un mandala, dès 8 ans.",
    intro:
      "Une grosse boule suspendue à une branche de sapin, couverte de bandes, de losanges et de flocons. Chaque bande peut prendre sa couleur, et les flocons restent blancs pour trancher.",
    difficulte: "ado",
    reviseLe: "2026-11-15T21:45:03+01:00", // T-013
    dessin:
      "La boule est suspendue par un fil à une branche de sapin dont les aiguilles sont dessinées une à une, bourgeons compris. Son attache est striée en biais. Elle est découpée en bandes : des losanges en haut, des flocons et des points, une large frise de losanges ornés de feuillages, de nouveau des flocons, puis des arcs ; elle se termine en pointe par une petite clochette.",
    colorier:
      "C'est un coloriage de motifs, proche d'un mandala : beaucoup de petites zones fermées et régulières, qui se répètent d'une bande à l'autre. D'où l'âge annoncé, dès huit ans, avec des feutres fins ou des crayons bien taillés. Une méthode qui marche : choisir trois couleurs et les faire tourner d'une bande à l'autre, garder les flocons blancs, finir par la branche en deux verts. Les adultes s'y retrouvent aussi.",
    ideeNoel:
      "Coloriée et découpée selon son contour, la boule se suspend au sapin ou à une fenêtre par un fil passé dans l'anneau. Collée sur la face d'un carton plié, elle fait une carte de vœux.",
  },
  {
    slug: "bonnet-de-noel",
    nom: "un bonnet de Noël à pompon, bordure en fourrure, la pointe retombant sur le côté",
    titre: "Coloriage bonnet de Noël à imprimer",
    titreRecherche: "Coloriage bonnet de Noël gratuit à imprimer · Trait de Famille",
    descriptionRecherche:
      "Coloriage gratuit du bonnet de Noël en PDF A4 : pointe qui retombe, bordure en fourrure et gros pompon. Trois zones, le plus simple de la série, dès 3 ans.",
    intro:
      "Un bonnet à pompon, la pointe qui retombe et la bordure en fourrure. Deux grandes zones et une petite : c'est le plus simple de la série, fait pour les plus jeunes.",
    difficulte: "tout-petit",
    reviseLe: "2026-11-15T21:45:03+01:00", // T-013
    dessin:
      "Un bonnet seul, sans personnage : une grande pointe molle qui retombe sur le côté, une bordure de fourrure toute en bosses et un gros pompon au bout. Deux traits suggèrent le pli du tissu. Il n'y a ni fond ni décor.",
    colorier:
      "Trois zones et des contours épais : la pointe, la bordure, le pompon. C'est le dessin le plus simple de la série, fait pour une première prise de feutre, dès trois ans. Rouge pour le bonnet, et la fourrure laissée blanche ou passée en gris très clair ; ceux qui aiment changer peuvent tenter un bonnet vert, ou à rayures.",
    ideeNoel:
      "Découpé selon son contour, le bonnet coiffe qui on veut : une photo imprimée, un dessin, un portrait de famille. Collé sur une bande de papier ajustée au tour de tête, il devient un chapeau de lutin pour le soir du réveillon.",
  },
  {
    slug: "traineau-du-pere-noel",
    nom: "le traîneau du Père Noël chargé de paquets empilés, caisse ornée de volutes, patins recourbés, glissant sur la neige",
    titre: "Coloriage traîneau du Père Noël à imprimer",
    titreRecherche: "Coloriage traîneau du Père Noël gratuit à imprimer",
    descriptionRecherche:
      "Coloriage gratuit du traîneau du Père Noël en PDF A4 : chargé de cadeaux, il glisse la nuit sous la lune et les étoiles. Un dessin riche, dès 5 ans.",
    intro:
      "Le traîneau chargé de cadeaux, les patins recourbés glissant sur la neige. Les volutes de la caisse et les paquets empilés font un dessin riche, à colorier en plusieurs séances.",
    difficulte: "enfant",
    reviseLe: "2026-11-15T21:45:03+01:00", // T-013
    dessin:
      "Le traîneau glisse de nuit dans un paysage de neige : un croissant de lune, des étoiles, des sapins enneigés sur les collines. Sa caisse en bois est couverte de volutes et d'une branche de houx ; une lanterne pend à l'avant, une petite boule de Noël sur le côté, et deux coussins attendent sur la banquette. Derrière s'entassent des paquets à étoiles, à rayures ou à pois, une boîte ronde et un sac ficelé, plein lui aussi. Les patins s'enroulent en spirales.",
    colorier:
      "Le dessin est dense : la caisse et les patins alternent grandes surfaces et volutes serrées, et chaque paquet a son ruban et son motif. Annoncé dès cinq ans, il se colorie par morceaux, ou à plusieurs, chacun sa zone. Rouge et or pour le traîneau, une couleur par paquet ; le ciel peut se foncer en bleu nuit en laissant la lune et les étoiles blanches.",
    ideeNoel:
      "Le dessin raconte la nuit de Noël : on peut le colorier pendant l'Avent, un morceau par jour, et l'afficher le soir du réveillon. Imprimé une fois par enfant, il fait aussi un set de table pour patienter pendant le repas.",
  },
  {
    slug: "lutin-de-noel",
    nom: "un lutin de Noël souriant, oreilles pointues, bonnet à grelot, col, ceinture et chaussons pointus, tenant un marteau devant un cheval de bois",
    titre: "Coloriage lutin de Noël à imprimer",
    titreRecherche: "Coloriage lutin de Noël gratuit à imprimer · Trait de Famille",
    descriptionRecherche:
      "Coloriage gratuit d'un lutin de Noël en PDF A4 : oreilles pointues, marteau à la main, devant un cheval à bascule. Bonnet rayé et grelots, dès 5 ans.",
    intro:
      "Un lutin aux oreilles pointues, le marteau à la main devant un cheval de bois. Sa tenue est découpée en petites pièces — col, ceinture, chaussons — qui appellent chacune leur couleur.",
    difficulte: "enfant",
    reviseLe: "2026-11-15T21:45:03+01:00", // T-013
    dessin:
      "Un lutin souriant, aux oreilles pointues, tient un marteau à côté d'un cheval à bascule. Son bonnet est rayé, bordé de zigzags, et finit par un grelot. Il porte un col à pointes, une veste boutonnée, une large ceinture à boucle, un collant rayé et des chaussons pointus ornés de grelots. Le cheval a une selle, un étrier, une bride, une crinière et une robe à pois.",
    colorier:
      "Le lutin est découpé en petites pièces (bonnet, col, veste, ceinture, collant, chaussons) qui appellent chacune leur couleur : c'est ce qui le place dès cinq ans. Le vert et le rouge font la tenue classique ; le collant rayé peut alterner deux couleurs, bande par bande. Le cheval se colorie à part, en bois clair ou en blanc à pois, avec une selle rouge.",
    ideeNoel:
      "Le lutin et son cheval à bascule ouvrent sur l'atelier du Père Noël : de quoi raconter, en coloriant, comment les jouets se fabriquent avant Noël. Colorié, il peut accueillir les visiteurs sur la porte d'entrée pendant tout décembre.",
  },
  {
    slug: "buche-de-noel",
    nom: "une bûche de Noël sur un plat, écorce en crème striée, décorée de houx et de champignons en meringue",
    titre: "Coloriage bûche de Noël à imprimer",
    titreRecherche: "Coloriage bûche de Noël gratuit à imprimer · Trait de Famille",
    descriptionRecherche:
      "Coloriage gratuit d'une bûche de Noël en PDF A4 : écorce striée, houx et petits champignons sur son plat. En chocolat ou en framboise, dès 5 ans.",
    intro:
      "Une bûche sur son plat, l'écorce striée, garnie de houx et de petits champignons. À colorier en chocolat ou en framboise, selon celle qu'on mangera à Noël.",
    difficulte: "enfant",
    reviseLe: "2026-11-15T21:45:03+01:00", // T-013
    dessin:
      "Une bûche roulée, vue de biais sur un plat ovale. Sa tranche montre une spirale ; le dessus est strié comme une écorce, avec un nœud de bois. Elle est garnie de branches de houx aux baies rondes et de petits champignons. Le bord du plat est décoré de feuilles et de volutes.",
    colorier:
      "Les stries de l'écorce font de longues bandes étroites à suivre : c'est la partie qui demande de la précision, d'où l'âge annoncé, dès cinq ans. Le reste est plus large : la tranche, le plat, les feuilles de houx. Brun chocolat pour l'écorce, une teinte plus claire pour la spirale de la tranche, vert pour le houx, rouge pour les baies, blanc ou beige pour les champignons. Le plat peut prendre une couleur vive pour faire ressortir le gâteau.",
    ideeNoel:
      "Coloriée aux couleurs de la vraie bûche, elle annonce le dessert : posée sur la table, avec le nom du gâteau écrit au dos, elle sert de menu. Elle peut aussi faire la carte d'invitation d'un goûter de Noël.",
  },
  {
    slug: "couronne-de-noel",
    nom: "une couronne de Noël à suspendre à la porte, sans bougies, en branches de sapin aux aiguilles dessinées une à une, pommes de pin, baies de houx et un grand nœud en bas",
    titre: "Coloriage couronne de Noël à imprimer",
    titreRecherche: "Coloriage couronne de Noël gratuit à imprimer · Trait de Famille",
    descriptionRecherche:
      "Coloriage gratuit d'une couronne de Noël en PDF A4 : branches de sapin, pommes de pin, houx et grand nœud. Aiguilles une à une, pour les grands, dès 8 ans.",
    intro:
      "Une couronne de branches de sapin, garnie de pommes de pin, de baies de houx et d'un grand nœud. Les aiguilles sont dessinées une à une : c'est le coloriage le plus long de la série, pour les grands.",
    difficulte: "ado",
    reviseLe: "2026-11-15T21:45:03+01:00", // T-013
    dessin:
      "Une couronne de branches de sapin, ouverte au centre, sans bougies. Les aiguilles sont dessinées une à une sur tout le tour. Des pommes de pin aux écailles détaillées et des feuilles de houx avec leurs baies sont réparties dans les branches. En bas, un grand nœud laisse retomber deux longs rubans.",
    colorier:
      "Les branches sont faites d'innombrables traits d'aiguilles serrés, qui demandent des crayons bien taillés et du temps, d'où l'âge annoncé, dès huit ans. Les adultes y trouvent aussi leur compte. Deux ou trois verts, du plus sombre au plus clair, donnent du relief aux branches ; brun pour les pommes de pin, vert foncé pour le houx, rouge pour les baies et le nœud.",
    ideeNoel:
      "Coloriée puis découpée, la couronne se suspend à la porte de la chambre ou de l'entrée, comme une vraie. Le cercle vide du centre est fait pour un message : « Joyeux Noël », le nom de la famille, ou une photo collée derrière l'ouverture.",
  },
  {
    slug: "chaussette-de-noel",
    nom: "une chaussette de Noël suspendue à la cheminée, large revers blanc uni laissé vide, un sucre d'orge et un ourson qui dépassent",
    titre: "Coloriage chaussette de Noël à imprimer",
    titreRecherche: "Coloriage chaussette de Noël gratuit à imprimer",
    descriptionRecherche:
      "Coloriage gratuit d'une chaussette de Noël en PDF A4 : pendue à la cheminée, un ourson et un sucre d'orge en dépassent. Revers pour un prénom, dès 3 ans.",
    intro:
      "Une chaussette pendue à la cheminée, d'où dépassent un sucre d'orge et un ourson. Le revers est assez large pour y écrire son prénom avant de la colorier.",
    difficulte: "tout-petit",
    reviseLe: "2026-11-15T21:45:03+01:00", // T-013
    dessin:
      "La chaussette pend devant une cheminée en briques. Son revers est large, uni et laissé vide. Le reste est découpé en bandes : des étoiles et des points, puis des points seuls, avec la pointe et le talon à part. Un ourson et un sucre d'orge dépassent par le haut.",
    colorier:
      "Les traits sont épais, les zones grandes et bien fermées : un enfant de trois ans s'y retrouve. Rouge et blanc pour la chaussette, en alternant les bandes ; marron pour l'ourson, rouge et blanc en spirale pour le sucre d'orge ; les briques en orange ou en rouge brique. Le revers reste blanc pour y écrire.",
    ideeNoel:
      "Le revers vide attend un prénom : une chaussette par enfant, accrochée au manteau de la cheminée ou à la porte de la chambre, et chacun reconnaît la sienne le matin de Noël.",
  },
  // T-005 : deuxième série, sur la longue traîne (sujet rare, âge, usage précis).
  // « dessin », « colorier » et « ideeNoel » écrits d'après l'image publiée (T-033).
  {
    slug: "lutin-farceur-de-noel",
    nom: "un lutin farceur assis au bord d'une étagère, jambes pendantes, bonnet pointu, grand sourire malicieux, un rouleau de papier toilette déroulé à côté de lui",
    titre: "Coloriage lutin farceur à imprimer",
    titreRecherche: "Coloriage lutin farceur de Noël gratuit à imprimer",
    descriptionRecherche:
      "Coloriage gratuit du lutin farceur en PDF A4 : assis sur une étagère, sourire malicieux, un rouleau de papier toilette déroulé à côté. Dès 5 ans.",
    intro:
      "Le lutin farceur assis au bord d'une étagère, les jambes dans le vide, à côté du rouleau de papier toilette qu'il vient de dérouler. Le dessin qui va avec ses bêtises de décembre.",
    difficulte: "enfant",
    reviseLe: "2026-12-07T20:00:43+01:00", // T-033
    dessin:
      "Le lutin est assis sur une planche de bois, les mains sur les genoux et les jambes dans le vide. Il a les oreilles pointues, des cheveux bouclés, un grand sourire et un bonnet rayé terminé par un pompon. Sa veste est couverte de zigzags, avec un col à pointes, des boutons et une ceinture ; ses chaussures se recourbent au bout. Sur l'étagère, à côté de lui : une plante en pot, une pile de livres, une petite étoile, et le rouleau de papier toilette dont la bande pend jusqu'en bas.",
    colorier:
      "Le dessin compte beaucoup de petites zones : les zigzags de la veste, les rayures du bonnet, les côtes des chaussettes, les livres. D'où l'âge annoncé, dès cinq ans, avec des feutres fins. Rouge et vert pour la tenue, en alternant les rayures ; brun pour le bois de l'étagère, des couleurs vives pour les livres. Le papier toilette peut rester blanc : c'est lui qui raconte la bêtise.",
    ideeNoel:
      "Pour les familles qui font venir un lutin en décembre, le coloriage peut annoncer sa première bêtise : posé le matin sur la table du petit-déjeuner, à côté d'un vrai rouleau déroulé. Découpé en suivant son contour, le lutin se colle aussi sur la face d'une carte à plier, l'intérieur restant libre pour un mot.",
  },
  {
    slug: "lettre-au-pere-noel",
    nom: "une feuille de lettre encadrée d'une frise de houx, de sucres d'orge et d'étoiles, le Père Noël qui sourit dans le coin du haut, de grandes lignes horizontales vides au centre pour écrire",
    titre: "Lettre au Père Noël à colorier",
    titreRecherche: "Lettre au Père Noël à colorier, gratuite à imprimer",
    descriptionRecherche:
      "Lettre au Père Noël gratuite en PDF A4 : une frise de houx, de sucres d'orge et d'étoiles à colorier, et de grandes lignes pour écrire sa liste. Dès 3 ans.",
    intro:
      "Une feuille de lettre bordée d'une frise de houx, de sucres d'orge et d'étoiles, le Père Noël dans le coin du haut. Le centre est fait de grandes lignes vides : on colorie le cadre, on écrit sa liste au milieu.",
    difficulte: "tout-petit",
    reviseLe: "2026-12-07T20:00:43+01:00", // T-033
    dessin:
      "Le cadre fait tout le tour de la feuille : feuilles de houx avec leurs baies, sucres d'orge rayés et étoiles, en alternance. En haut à droite, le Père Noël passe la tête et les mains par-dessus le cadre, les yeux plissés de rire et la barbe bouclée. Au centre, dix lignes pour écrire, les deux premières plus courtes pour lui laisser la place.",
    colorier:
      "Les contours sont épais et les formes simples, d'où l'âge annoncé, dès trois ans. Vert pour le houx, rouge pour les baies, rayures rouges et blanches pour les sucres d'orge, jaune pour les étoiles, rouge encore pour le bonnet et le manteau du Père Noël. Mieux vaut colorier avant d'écrire, pour ne pas baver sur les lignes. Un enfant qui n'écrit pas encore peut dessiner ses envies sur les lignes, ou les dicter à un grand.",
    ideeNoel:
      "La lettre se plie en trois et se glisse dans une enveloppe, ou se pose au pied du sapin la veille de Noël. Une copie gardée chaque année et rangée avec les décorations devient une petite archive de famille : on y retrouve l'écriture et les envies de chaque âge.",
  },
  {
    slug: "mandala-de-noel",
    nom: "un mandala de Noël circulaire et symétrique, fait de flocons, de petits sapins, de boules et d'étoiles disposés en anneaux autour d'une étoile centrale",
    titre: "Coloriage mandala de Noël à imprimer",
    titreRecherche: "Coloriage mandala de Noël gratuit à imprimer · Trait de Famille",
    descriptionRecherche:
      "Coloriage gratuit d'un mandala de Noël en PDF A4 : flocons, sapins, boules et étoiles en anneaux autour d'une étoile. Pour les grands, dès 8 ans.",
    intro:
      "Un mandala rond où flocons, petits sapins, boules et étoiles tournent en anneaux autour d'une étoile centrale. Les motifs se répètent : on choisit une couleur par anneau, et le dessin se colorie en plusieurs soirées.",
    difficulte: "ado",
    reviseLe: "2026-12-07T20:00:43+01:00", // T-033
    dessin:
      "Au centre, une grande étoile faite de plusieurs étoiles emboîtées, aux branches fines et pointues. Autour, les anneaux se succèdent : de petites étoiles, puis des sapins et des boules décorées en alternance, des feuilles de houx, et sur le bord des flocons de neige de formes différentes, des branches de sapin avec leurs pommes de pin et quelques petits paquets. Le même motif revient tout autour du cercle.",
    colorier:
      "C'est le plus détaillé de la série : beaucoup de petites zones, des branches des flocons aux spirales des boules. Il est annoncé dès huit ans et convient aussi aux adultes, avec des feutres fins ou des crayons bien taillés. On le colorie du centre vers le bord, une couleur par anneau : or pour l'étoile, vert pour les sapins, rouge pour les boules, des bleus pour les flocons.",
    ideeNoel:
      "Posé sur la table début décembre, le mandala se colorie à plusieurs mains, chacun son anneau, jusqu'à Noël. Terminé, il se découpe en rond et devient un set de table pour le réveillon, ou s'encadre et ressort chaque année avec les décorations.",
  },
  {
    slug: "etoile-de-noel",
    nom: "une grande étoile de Noël à cinq branches, bordée d'un double contour, entourée de petites étoiles et de points brillants",
    titre: "Coloriage étoile de Noël à imprimer",
    titreRecherche: "Coloriage étoile de Noël gratuit à imprimer · Trait de Famille",
    descriptionRecherche:
      "Coloriage gratuit d'une étoile de Noël en PDF A4 : une grande étoile à cinq branches entourée de petites étoiles. Grandes zones, dès 3 ans.",
    intro:
      "Une grande étoile à cinq branches au double contour, entourée de petites étoiles et de points qui brillent. Une seule grande forme : un premier coloriage de Noël, et une étoile à découper pour le haut du sapin.",
    difficulte: "tout-petit",
    reviseLe: "2026-12-07T20:00:43+01:00", // T-033
    dessin:
      "Une grande étoile à cinq branches occupe le milieu de la page, tracée par deux contours : une large bordure tout autour, et le cœur de l'étoile au centre. Autour d'elle, huit petites étoiles et une vingtaine de petits ronds sont semés sur le fond blanc.",
    colorier:
      "Les traits sont très épais et les zones peu nombreuses : la grande étoile, sa bordure, les petites étoiles et les ronds. D'où l'âge annoncé, dès trois ans : un gros feutre suffit pour chaque zone. Jaune ou doré pour le cœur, une autre couleur pour la bordure, et un coup de feutre pour chaque petit rond. Le fond peut se faire en bleu nuit, pour une étoile dans le ciel.",
    ideeNoel:
      "Coloriée et découpée en suivant le contour extérieur, la grande étoile se colle sur un carton et se fixe en haut du sapin, ou se suspend à la fenêtre. Les petites étoiles, découpées à part, deviennent des étiquettes de cadeaux : un prénom au dos de chacune.",
  },
  {
    slug: "ange-de-noel",
    nom: "un ange de Noël debout, grandes ailes de plumes déployées, longue robe, auréole au-dessus de la tête, tenant une petite étoile entre ses mains",
    titre: "Coloriage ange de Noël à imprimer",
    titreRecherche: "Coloriage ange de Noël gratuit à imprimer · Trait de Famille",
    descriptionRecherche:
      "Coloriage gratuit d'un ange de Noël en PDF A4 : grandes ailes ouvertes, longue robe, auréole et une petite étoile entre les mains. Dès 5 ans.",
    intro:
      "Un ange debout, les ailes grandes ouvertes, l'auréole au-dessus de la tête et une petite étoile entre les mains. La robe est une grande zone, les plumes des ailes demandent un feutre plus fin.",
    difficulte: "enfant",
    reviseLe: "2026-12-07T20:00:43+01:00", // T-033
    dessin:
      "L'ange est une petite fille aux longs cheveux bouclés, couronnés de fleurs, l'auréole au-dessus de la tête. Elle sourit et tient contre elle une étoile qui brille. Ses ailes s'ouvrent de chaque côté en rangées de plumes. Sa robe aux manches larges est semée d'étoiles et de spirales et bordée de frises. Elle se tient pieds nus sur un nuage, d'où pendent deux petites boules de Noël.",
    colorier:
      "Le dessin mêle grandes zones et petits détails : la robe et les ailes sont larges, mais les frises, les étoiles de la robe et les plumes demandent un feutre fin. D'où l'âge annoncé, dès cinq ans. Une idée de couleurs : blanc et bleu ciel pour la robe, or pour l'auréole et les étoiles, et une couleur claire différente pour chaque rangée de plumes.",
    ideeNoel:
      "Collé sur un carton fin et découpé avec ses ailes, l'ange devient une suspension : un fil passé au-dessus de l'auréole, il se pend à une branche du sapin. Colorié par chaque enfant de la maison, un prénom écrit au dos, il sert aussi de marque-place sur la table de Noël.",
  },
  {
    slug: "pere-noel-maternelle",
    nom: "le Père Noël en gros plan, la tête et le haut du corps seulement, qui fait coucou de la main, bonnet à pompon, barbe ronde, contours très épais et très peu de détails",
    titre: "Coloriage Père Noël facile pour la maternelle",
    titreRecherche: "Coloriage Père Noël facile maternelle, gratuit à imprimer",
    descriptionRecherche:
      "Coloriage gratuit d'un Père Noël facile pour la maternelle, en PDF A4 : en gros plan, il fait coucou. Contours très épais, très peu de détails, dès 3 ans.",
    intro:
      "Le Père Noël en gros plan, qui fait coucou de la main sous son bonnet à pompon. Contours très épais, presque pas de détails : de quoi le colorier seul en petite ou moyenne section.",
    difficulte: "tout-petit",
    reviseLe: "2026-12-07T20:00:43+01:00", // T-033
    dessin:
      "Le Père Noël est dessiné de très près : la tête et le haut du corps remplissent la feuille. Il lève la main pour dire bonjour, sourit sous sa grosse moustache et sa barbe en nuage, et porte un bonnet à large bordure dont le pompon retombe sur le côté. En bas, on voit juste le haut de son manteau et un bouton.",
    colorier:
      "Les traits sont très épais et les zones très grandes : le bonnet, le visage, la barbe, la main. C'est ce qui le rend accessible dès trois ans, en petite section, avec des craies grasses ou de gros feutres. Rouge pour le bonnet et le manteau, rose pour les joues et le nez ; la barbe et le pompon restent blancs. Le bas du manteau n'est pas fermé par un trait : on le colorie jusqu'au bord de la feuille.",
    ideeNoel:
      "En classe ou à la maison, c'est un coloriage qu'un petit fait seul et qu'il aime offrir : collé sur un carton plié, il devient une carte, le Père Noël qui fait coucou en couverture. Plusieurs coloriés à la suite font aussi une frise pour le couloir de l'école.",
  },
  {
    slug: "sapin-de-noel-facile",
    nom: "un sapin de Noël très simple fait de trois triangles empilés, une grosse étoile au sommet, cinq grosses boules rondes, un tronc carré, contours très épais",
    titre: "Coloriage sapin de Noël facile pour 3 ans",
    titreRecherche: "Coloriage sapin de Noël facile 3 ans, gratuit à imprimer",
    descriptionRecherche:
      "Coloriage gratuit d'un sapin de Noël facile pour 3 ans, en PDF A4 : trois triangles, une grosse étoile, cinq grosses boules. Contours très épais.",
    intro:
      "Un sapin en trois triangles empilés, une grosse étoile au sommet et cinq grosses boules rondes. Les contours sont très épais : à trois ans, on le colorie seul, avec des craies grasses.",
    difficulte: "tout-petit",
    reviseLe: "2026-12-07T20:00:43+01:00", // T-033
    dessin:
      "Le sapin est fait de trois triangles posés l'un sur l'autre, du plus petit en haut au plus grand en bas, sur un tronc rectangulaire. Une grosse étoile le coiffe. Les boules ont chacune leur petit crochet : deux sur l'étage du milieu, trois sur l'étage du bas ; le triangle du haut reste vide.",
    colorier:
      "Les contours sont très épais et chaque zone est grande, une seule chose à colorier à la fois. D'où l'âge annoncé, dès trois ans ; les craies grasses couvrent vite les grands triangles. Vert pour les trois triangles, marron pour le tronc, jaune pour l'étoile, et une couleur différente par boule : une bonne façon de nommer les couleurs en coloriant.",
    ideeNoel:
      "Le triangle du haut, laissé vide, peut recevoir une gommette, des paillettes collées ou une boule dessinée par l'enfant. Découpé, le sapin se colle sur la porte de la chambre ou sur la vitre de la fenêtre, à hauteur d'enfant.",
  },
  {
    slug: "creche-de-noel",
    nom: "la crèche de Noël sous une étable en bois : Marie, Joseph, l'enfant Jésus couché dans la mangeoire, un bœuf et un âne, une étoile au-dessus du toit",
    titre: "Coloriage crèche de Noël à imprimer",
    titreRecherche: "Coloriage crèche de Noël gratuit à imprimer · Trait de Famille",
    descriptionRecherche:
      "Coloriage gratuit de la crèche de Noël en PDF A4 : Marie, Joseph, l'enfant Jésus dans la mangeoire, le bœuf et l'âne sous l'étable. Dès 5 ans.",
    intro:
      "La crèche sous son étable en bois : Marie, Joseph, l'enfant Jésus dans la mangeoire, le bœuf et l'âne, et l'étoile au-dessus du toit. Toute la scène tient sur une page, à colorier personnage par personnage.",
    difficulte: "enfant",
    reviseLe: "2026-12-07T20:00:43+01:00", // T-033
    dessin:
      "L'étable est faite de poutres de bois sous un toit de paille, avec des bottes de foin au fond. Marie est agenouillée, les mains jointes, la tête couverte d'un voile ; Joseph se tient debout, appuyé sur son bâton de berger, une main sur le cœur. Entre eux, l'enfant Jésus dort, emmailloté, dans une mangeoire pleine de paille. Le bœuf et l'âne sont couchés de chaque côté. Dans le ciel : une grande étoile, d'autres plus petites et un croissant de lune.",
    colorier:
      "La scène compte beaucoup de zones moyennes : personnages, animaux, poutres, paille. Elle est annoncée dès cinq ans et se colorie mieux en plusieurs fois, personnage par personnage. Bleu pour le voile de Marie, brun ou ocre pour la robe de Joseph, différents bruns pour le bois et les animaux, jaune paille pour le toit et la mangeoire. Le ciel peut se faire en bleu nuit, les étoiles laissées blanches ou dorées.",
    ideeNoel:
      "Coloriée pendant l'Avent, elle se pose à côté de la crèche de la maison, ou la remplace quand on n'en a pas. Les personnages et les animaux, découpés et collés sur du carton avec un pied plié derrière, deviennent une petite crèche à poser, que l'on installe à mesure qu'on les colorie.",
  },
  {
    slug: "pain-d-epices-de-noel",
    nom: "un bonhomme en pain d'épices souriant, bras écartés, glaçage en zigzags aux poignets et aux chevilles, trois boutons en bonbons, un nœud papillon",
    titre: "Coloriage bonhomme pain d'épices à imprimer",
    titreRecherche: "Coloriage bonhomme pain d'épices gratuit à imprimer",
    descriptionRecherche:
      "Coloriage gratuit d'un bonhomme pain d'épices en PDF A4 : bras écartés, glaçage en zigzags, boutons en bonbons et nœud papillon. Dès 3 ans.",
    intro:
      "Un bonhomme en pain d'épices, bras écartés, le glaçage en zigzags aux poignets et aux chevilles, trois bonbons pour boutons. Un seul brun pour le biscuit, et toutes les couleurs pour les bonbons.",
    difficulte: "tout-petit",
    reviseLe: "2026-12-07T20:00:43+01:00", // T-033
    dessin:
      "Le bonhomme est vu de face : une grande tête ronde, deux yeux ronds et un large sourire. Il a les bras écartés et les jambes ouvertes. Le glaçage dessine des zigzags aux deux mains et aux deux pieds. Il porte au cou un nœud papillon rayé, et trois boutons ronds descendent le long de son ventre.",
    colorier:
      "Une seule grande forme aux contours épais : c'est ce qui le rend accessible dès trois ans. Le biscuit se colorie d'un seul brun, clair ou foncé ; les zigzags du glaçage restent blancs. Les petites zones, nœud papillon et boutons, prennent les couleurs vives des bonbons : rouge, vert, jaune. Les rayures du nœud peuvent se colorier une sur deux.",
    ideeNoel:
      "Colorié puis découpé, le bonhomme décore la table du goûter de Noël, posé à côté de vrais biscuits faits ensemble. Plusieurs bonshommes alignés, collés main dans la main, font une guirlande de pain d'épices pour la cuisine.",
  },
];

export const THEMES: Theme[] = [
  {
    slug: "animaux",
    nom: "Animaux",
    titre: "Coloriages d'animaux à imprimer",
    description:
      "Des coloriages d'animaux gratuits à imprimer en A4 : chat, éléphant, papillon, tigre et une trentaine d'autres. Contours nets, zones fermées, prêts pour les feutres.",
    excerpt:
      "Du chat de salon à la baleine : des dessins au trait, à imprimer et à colorier tout de suite.",
    sujets: ANIMAUX,
    reviseLe: "2026-12-18T10:00:00+01:00", // T-042
    guide: {
      introduction:
        "Voici {nombre} animaux dessinés au trait, du chat de la maison à la baleine du large. Chaque dessin a des contours nets et des zones bien fermées, pour colorier sans déborder. Tout est gratuit et sans compte : on ouvre la fiche, on télécharge le PDF au format A4 et on imprime. Ci-dessous, les animaux sont rangés par familles, de la ferme à la savane, et chaque vignette indique l'âge à partir duquel le dessin se colorie. Plus bas, une sélection par âge aide à choisir le premier coloriage d'un tout-petit ou un défi pour un plus grand.",
      familles: [
        {
          titre: "À la maison et à la ferme",
          texte:
            "Les animaux qu'un enfant connaît en premier : le chat sur son coussin, le chiot qui tire la langue, le lapin et sa carotte, puis la vache, le mouton, le cochon et la poule entourée de ses poussins. Ils sont dessinés tout ronds, souriants, avec de grandes zones fermées : presque tous se colorient dès trois ans, au gros feutre. Seul le cheval au galop, au trait plus réaliste, avec ses muscles et sa crinière en mèches fines, attend les cinq ans.",
          sujets: ["chat", "chien", "lapin", "vache", "mouton", "cochon", "poule", "cheval"],
        },
        {
          titre: "Au jardin et dans la forêt",
          texte:
            "Le hérisson sur son chemin, l'écureuil et son gland, le renard roux de nos campagnes, le hibou perché sur une branche de chêne, l'ours devant ses arbres, une tortue de terre et le loup qui hurle à la lune. Le renard et l'ours tiennent en quelques grandes zones, dès trois ans. Les autres demandent un feutre fin pour les piquants, les plumes ou les écailles ; le loup, au pelage découpé en spirales et en volutes, est fait pour les grands et pour les adultes.",
          sujets: ["renard", "ours", "herisson", "ecureuil", "hibou", "tortue", "loup"],
        },
        {
          titre: "Les petites bêtes",
          texte:
            "L'escargot sur sa feuille, la coccinelle et ses huit points, l'abeille qui vole vers une fleur : trois dessins aux grandes zones, que l'on colorie dès trois ans, et qui prolongent bien une promenade au jardin. Le papillon, lui, est un coloriage de patience : ses ailes symétriques sont découpées en dizaines de petites cases, et chaque couleur posée d'un côté se répète de l'autre.",
          sujets: ["escargot", "coccinelle", "abeille", "papillon"],
        },
        {
          titre: "Savane, jungle et forêts lointaines",
          texte:
            "Les animaux que l'on va voir au zoo : l'éléphanteau qui lève la trompe, la girafe, le lion, le zèbre, le singe et sa banane, le perroquet, le crocodile, le serpent enroulé, le tigre, et le panda venu des forêts de bambous de Chine. L'éléphant et le panda sont parmi les plus simples de la page. Les autres jouent sur les motifs, taches, rayures, écailles ou crinière, qui obligent à suivre des contours étroits : dès cinq ans. Le tigre, avec tout son décor de forêt, est pour les plus grands.",
          sujets: ["elephant", "panda", "girafe", "lion", "zebre", "singe", "perroquet", "crocodile", "serpent", "tigre"],
        },
        {
          titre: "Dans l'eau et au bord de l'eau",
          texte:
            "Le canard parmi les roseaux, la grenouille sur son nénuphar, le flamant rose sur une patte, puis, plus loin, le dauphin qui bondit, la baleine qui souffle et l'oiseau de la banquise sur son bloc de glace. Vagues, bulles et glace se colorient en plusieurs bleus. Ce sont presque tous de grandes formes simples, dès trois ans ; le poisson tropical, couvert d'écailles en demi-cercles, demande un feutre fin et un peu plus de patience.",
          sujets: ["canard", "grenouille", "flamant-rose", "dauphin", "baleine", "pingouin", "poisson"],
        },
      ],
      parAge: {
        "tout-petit":
          "Traits épais, grandes zones bien fermées, peu de détails : ces animaux se colorient au gros feutre ou à la craie grasse. Un enfant de trois ans en vient à bout presque seul. C'est par eux qu'on commence.",
        enfant:
          "Ces dessins ajoutent des détails étroits à de grandes surfaces : taches, rayures, écailles, plumes, mèches de crinière. Il faut suivre un contour fin sans déborder, ce qui vient vers cinq ans, avec des feutres fins. Les plus chargés se colorient en plusieurs fois.",
        ado:
          "Beaucoup de petites cases et un décor complet autour de l'animal : ces dessins se font aux crayons bien taillés, en plusieurs séances. Ils conviennent aux enfants patients à partir de huit ans, et les adultes s'y mettent aussi.",
      },
    },
  },
  {
    slug: "dinosaures",
    nom: "Dinosaures",
    titre: "Coloriages de dinosaures à imprimer",
    description:
      "Des coloriages de dinosaures gratuits à imprimer en A4 : T-Rex, diplodocus, tricératops, stégosaure et une vingtaine d'autres. Du tout-petit au squelette de musée, contours nets et zones fermées.",
    excerpt:
      "Du T-Rex au bébé qui sort de l'œuf : vingt-deux dessins au trait, classés du plus simple au plus exigeant.",
    sujets: DINOSAURES,
  },
  {
    slug: "noel",
    nom: "Noël",
    titre: "Coloriages de Noël à imprimer",
    titreRecherche: "Coloriages de Noël gratuits à imprimer · Trait de Famille",
    descriptionRecherche:
      "Coloriages de Noël gratuits en PDF A4 : sapin, Père Noël, renne, bonhomme de neige, bûche, chaussette. Du bonnet des tout-petits à la couronne des grands.",
    description:
      "Des coloriages de Noël gratuits à imprimer en A4 : sapin, Père Noël, renne, bonhomme de neige, bûche et chaussette. Du bonnet pour les tout-petits à la couronne pour les grands, contours nets et zones fermées.",
    excerpt:
      "Du sapin décoré au traîneau chargé de cadeaux : des dessins au trait pour patienter jusqu'au 25.",
    sujets: NOEL,
    reviseLe: "2026-11-30T19:22:37+01:00", // T-020
    guide: {
      parAge: {
        "tout-petit":
          "Traits épais, grandes zones bien fermées, peu de détails : ces dessins se colorient avec des feutres larges ou des craies grasses. Un enfant de trois ans en vient à bout presque seul ; le visage du Père Noël ou les jouets de son sac se font avec l'aide d'un adulte.",
        enfant:
          "Ces dessins mêlent de grandes surfaces et des détails étroits : les ampoules du sapin, les bois du renne, les volutes du traîneau, les stries de la bûche. Il faut suivre un contour fin sans déborder, ce qui vient vers cinq ans, avec des feutres fins. Le traîneau se colorie volontiers en plusieurs fois.",
        ado:
          "Ce sont des coloriages de motifs : des dizaines de petites zones régulières sur la boule, des aiguilles dessinées une à une sur la couronne. Il faut des crayons bien taillés et plusieurs séances ; les adultes s'y mettent aussi.",
      },
      imprimer:
        "Chaque fiche propose trois téléchargements gratuits, sans compte. Le PDF est au format A4 : le dessin y est centré avec une marge d'un centimètre, en portrait ou en paysage selon sa forme, et une ligne discrète rappelle le nom du site en bas de page. Le deuxième bouton donne l'image seule, pour l'imprimer à une autre taille ou la glisser dans un document ; le troisième, une carte de vœux à plier en deux, le dessin sur la face. Pour garder les proportions, on imprime le PDF à 100 %, sans « ajuster à la page » ; un papier de 120 g ou plus évite que les feutres traversent.",
      idees: {
        titre: "Pendant l'Avent",
        idees: [
          "Un dessin par semaine, du plus simple au plus riche : le bonnet la première semaine, le bonhomme de neige la deuxième, le sapin la troisième et le traîneau la dernière, celle de la nuit de Noël.",
          "Le sapin à remplir : affiché sur la porte de la chambre début décembre, il reçoit une boule coloriée chaque soir, comme un calendrier de l'Avent fait main.",
          "Des cartes de vœux : chaque fiche donne aussi le dessin en carte de Noël à colorier, à imprimer et plier en deux, l'intérieur libre pour un mot aux grands-parents.",
          "La table du réveillon : une feuille sous l'assiette de chaque enfant pour patienter jusqu'au dessert, la bûche coloriée en guise de menu, une chaussette marquée au prénom de chacun.",
          "Après les fêtes : le bonhomme de neige, le bonnet et les animaux du froid restent de saison jusqu'en février, réunis dans les coloriages d'hiver.",
        ],
        liens: [
          {
            ancre: "comme un calendrier de l'Avent fait main",
            href: "/guides/calendrier-de-l-avent-coloriage",
          },
          {
            ancre: "carte de Noël à colorier",
            href: "/guides/carte-de-noel-a-colorier",
          },
          {
            ancre: "les coloriages d'hiver",
            href: "/guides/coloriages-d-hiver",
          },
        ],
      },
    },
  },
];

export function getTheme(slug: string): Theme | undefined {
  return THEMES.find((theme) => theme.slug === slug);
}

export function getSujet(themeSlug: string, slug: string): Sujet | undefined {
  return getTheme(themeSlug)?.sujets.find((sujet) => sujet.slug === slug);
}

/** Tous les sujets, thème compris — pour l'administration et le sitemap. */
export function tousLesSujets(): { theme: Theme; sujet: Sujet }[] {
  return THEMES.flatMap((theme) =>
    theme.sujets.map((sujet) => ({ theme, sujet })),
  );
}

/**
 * Extensions servies. Le modèle décide du format qu'il renvoie : on suit, on
 * ne le renomme pas. Une URL en `.png` qui sert du JPEG ment sur son contenu,
 * et c'est justement l'URL que Google Images indexe.
 */
const EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export function extensionPour(mime: string): string {
  return EXTENSIONS[mime] ?? "png";
}

/**
 * Nom de fichier de l'image. Il est descriptif à dessein : c'est un des
 * signaux que Google Images utilise, et c'est de là que vient l'essentiel du
 * trafic sur ce type de page.
 */
export function nomFichierImage(slug: string, mime: string): string {
  return `coloriage-${slug}-a-imprimer.${extensionPour(mime)}`;
}

/** L'inverse, pour la route qui sert les images. */
export function slugDepuisNomFichier(
  fichier: string,
): { slug: string; extension: string } | null {
  const match = /^coloriage-(.+)-a-imprimer\.([a-z]+)$/.exec(fichier);
  return match ? { slug: match[1], extension: match[2] } : null;
}

const AGES: Record<DetailLevel, string> = {
  "tout-petit": "Dès 3 ans",
  enfant: "Dès 5 ans",
  ado: "Dès 8 ans",
};

export function ageConseille(difficulte: DetailLevel): string {
  return AGES[difficulte];
}
