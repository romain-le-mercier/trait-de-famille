# T-020 — Publier un guide « coloriages d'hiver » avec les dessins déjà en ligne, avant le gel

| | |
|---|---|
| Projet | `trait-de-famille` |
| Type | **pari** : si une page `/guides/coloriages-d-hiver` réunit 10 à 12 dessins d'hiver déjà publiés (aucun dessin neuf), elle est indexée au 2026-12-31 et passe de 0 (404 servi le 2026-11-23, Cloudflare et origine) à ≥ 100 impressions GSC sur les 28 j finissant le 2027-01-31 |
| Chantier roadmap | Après Noël : garder le trafic quand les 13 pages Noël retombent (seuil de gel D-007 : < 10 clics/semaine au 2026-12-15 ⇒ gel jusqu'à l'été 2027) |
| KPI visé | Indexation de la page (`gsc-inspect.js`) ; impressions et clics 28 j de la page (GSC) |
| Créé le | 2026-11-23 par pm-lead |
| Estimation | < 1 jour |
| Niveau de revue | léger |

## Pourquoi

Tout le trafic du site est saisonnier : les 5 premières pages GSC sont des fiches Noël (bûche 397 impressions, traîneau
324, bonnet 200, couronne 149 ; 13 clics la semaine au 20/11, export API du 2026-11-23). Ce trafic tombe à zéro
le 25 décembre, et le **gel des déploiements de mi-décembre** interdit de publier quoi que ce soit en janvier. Ce qui
doit porter janvier-février doit donc être en ligne **avant le 15/12** (délai d'indexation mesuré : 8 à 14 jours).
« Coloriage hiver » est une demande scolaire et familiale de janvier-février (hypothèse, non chiffrée : aucune donnée
de volume accessible au poste), et aucune page du site n'y répond (`/guides/coloriages-d-hiver` et `/coloriages/hiver`
en 404 le 23/11). Le site a déjà les dessins, servis en 200 au sitemap du 23/11 : `/coloriages/noel/bonhomme-de-neige`,
`/coloriages/noel/bonnet-de-noel`, et les animaux `pingouin`, `ours`, `renard`, `hibou`, `loup`, `ecureuil`, `herisson`,
`mouton`, `lapin`. Un guide reste dans la règle « Ne pas faire » du 12/09 (aucune nouvelle page coloriage), comme T-016.

## Quoi

1. Un guide `/guides/coloriages-d-hiver` déclaré dans `src/lib/guides.ts` (il entre dans `/guides` et le sitemap,
   `updated` = date de MEP réelle), corps dans `src/app/guides/coloriages-d-hiver/page.tsx` sur le modèle de
   `calendrier-de-l-avent-coloriage` (`GuideArticle`).
2. Le corps : une courte introduction **qui vaut en janvier-février, pas un texte de Noël** (après les fêtes, les
   mercredis et vacances d'hiver, le froid dehors), puis 10 à 12 fiches choisies parmi la liste de « Pourquoi », chacune
   = un lien `<a href>` vers la fiche, sa vignette déjà servie (`alt` existant) et une phrase propre au dessin. Les fiches
   au vocabulaire trop Noël (renne, père Noël, cadeau, sapin…) n'y entrent pas ; bonnet et bonhomme de neige oui.
3. Liens vers ce guide depuis le hub `/coloriages/animaux`, la fiche `/coloriages/noel/bonhomme-de-neige` et le hub
   `/coloriages/noel` (une phrase « après les fêtes »).
4. Title ≤ 65 caractères servi, avec « coloriage » et « hiver » ; meta description qui dit « gratuits à imprimer » et
   « PDF A4 » (comme T-013). Un H1. Données structurées `Article` comme les autres guides, plus `ItemList` des fiches si
   le gabarit le permet (T-016 l'a fait).

## Critère de fin (vérifiable par le dev, seul)

- [ ] `/guides/coloriages-d-hiver` répond **200**, **1** `<h1`, entre **10 et 12** liens fiches distincts
      (`grep -oE 'href="/coloriages/[a-z]+/[^"]*"' | sort -u | wc -l` ; le pied de page lie `/coloriages/noel` sans slug,
      ne pas le compter).
- [ ] Les cibles répondent 200 (boucle `curl`), et aucune n'est renne, père Noël, cadeau, sapin, lutin, traîneau, bûche,
      couronne, boule ou chaussette.
- [ ] Phrases toutes distinctes ; le mot « Noël » n'apparaît pas dans l'introduction (`grep`).
- [ ] Sitemap : +1 URL exactement par rapport à main, `lastmod` = date de MEP ; `/guides` la liste.
- [ ] `/coloriages/animaux`, `/coloriages/noel/bonhomme-de-neige` et `/coloriages/noel` contiennent
      `href="/guides/coloriages-d-hiver"`.
- [ ] Title et meta servis relevés dans le Retour dev (caractères comptés) ; `tsc --noEmit`, `eslint .`, `next build` verts.
- [ ] À rejouer à l'origine `51.210.6.44` après MEP (chef d'orchestre), **MEP avant le 2026-12-15** (gel).

## Hors périmètre

- **Aucun nouveau dessin, aucune image générée, aucune nouvelle page coloriage** (règle « Ne pas faire » du 2026-09-12,
  qui attend T-019). Pas de galette des rois : il faudrait un dessin neuf.
- Pas de PDF groupé hiver (le pack Noël T-015 existe ; un pack hiver serait un autre pari).
- Pas de touche aux title/meta des fiches (T-013), aux blocs dinosaures (T-014), aux guides Noël (T-016, T-017).
- Pas de contenu qui change selon la date du jour.

## Prérequis

Aucun. Commandes en pnpm après T-018.

## À consigner dans journal.md

- Date et commit de MEP, vérifiés à l'origine (200, nombre de liens, sitemap +1).
- La liste des fiches retenues, dans l'ordre ; title et meta servis.
- Rappel du pari : indexée au 2026-12-31 (`gsc-inspect.js`), ≥ 100 impressions sur les 28 j finissant le 2027-01-31.

---

## Retour dev

*(rempli par le dev, en doing/ ou review/ — fait, partiellement fait, bloqué, abandonné ; ce qui s'est révélé faux dans le ticket ; ce que le PM ne peut pas voir)*

## Validation PM

*(rempli par pm-lead au passage en done/ ou au renvoi en todo/)*
