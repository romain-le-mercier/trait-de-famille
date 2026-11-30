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

- [x] `/guides/coloriages-d-hiver` répond **200**, **1** `<h1`, entre **10 et 12** liens fiches distincts
      (`grep -oE 'href="/coloriages/[a-z]+/[^"]*"' | sort -u | wc -l` ; le pied de page lie `/coloriages/noel` sans slug,
      ne pas le compter).
      → build de HEAD (`next start`, base locale peuplée des 79 fiches du sitemap de prod) : 200, `<h1` = 1, liens fiches distincts = **11**.
- [x] Les cibles répondent 200 (boucle `curl`), et aucune n'est renne, père Noël, cadeau, sapin, lutin, traîneau, bûche,
      couronne, boule ou chaussette.
      → 11/11 en 200 en local **et à l'origine 51.210.6.44** (prod actuelle) ; grep des 10 interdits sur les liens : vide.
- [x] Phrases toutes distinctes ; le mot « Noël » n'apparaît pas dans l'introduction (`grep`).
      → 11 phrases, `uniq -d` vide ; `grep -ci noël` sur l'introduction et « Comment s'en servir » : 0.
- [x] Sitemap : +1 URL exactement par rapport à main, `lastmod` = date de MEP ; `/guides` la liste.
      → main 97 → branche 98 `<loc>` (même base) ; lastmod 2026-11-30 (**= date de MEP seulement si MEP le 30/11**, sinon aligner `updated` dans `guides.ts`) ; `/guides` : 1 lien.
- [x] `/coloriages/animaux`, `/coloriages/noel/bonhomme-de-neige` et `/coloriages/noel` contiennent
      `href="/guides/coloriages-d-hiver"`.
      → les trois portent le lien **dans le texte** (ancres « coloriages d'hiver » / « les coloriages d'hiver »), en plus du lien du pied de page présent partout.
- [x] Title et meta servis relevés dans le Retour dev (caractères comptés) ; `tsc --noEmit`, `eslint .`, `next build` verts.
      → title 57 car., meta 153 (voir Retour dev) ; tsc 0, eslint 0, next build 0 (build dans une copie : `.next/` du dépôt appartient en partie à root).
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

**Fait.** Commit `4bf066d`, branche `ticket/T-020`, non poussée, non déployée. Reste à la MEP (chef d'orchestre) le
dernier critère : rejouer à l'origine 51.210.6.44, **avant le 2026-12-15**.

Revue adversariale du 2026-11-30 (niveau léger, reviewer-seo seul) : 3 défauts rapportés, 1 retenu et corrigé, 2 mineurs notés, 0 hérité, 0 réfuté.
- Corrigé : les premiers relevés venaient d'un build antérieur au dernier changement de meta ; rebuild de HEAD, tous les critères rejoués dessus.
- Mineur : `updated: "2026-11-30"` en dur (lastmod, datePublished, « Mis à jour le ») — **à aligner sur la date réelle de MEP** si elle glisse.
- Mineur : le pied de page lie les 3 guides les plus récents ; le nouveau en fait sortir « anniversaire-enfant-coloriage » (lien perdu sur ~90 pages). Même effet que T-016/T-017, non corrigé (hors périmètre) : au PM de trancher (top 4, ou guides épinglés).

Fiches retenues, dans l'ordre (du plus simple au plus exigeant) : bonhomme-de-neige, bonnet-de-noel, pingouin, lapin,
mouton, ours, renard, hibou, ecureuil, herisson, loup — **11**. Chacune avec vignette (`alt` = titre de la fiche, comme T-016) et une phrase propre, sans vocabulaire de fête.

Title servi : « Coloriages d'hiver gratuits à imprimer · Trait de Famille » (**57** car.).
Meta servie : « Coloriages d'hiver gratuits à imprimer en PDF A4 : bonhomme de neige, bonnet, manchot, ours, renard, loup, hibou. Pour les mercredis et vacances d'hiver. » (**153** car.).
H1 : « Des coloriages d'hiver pour janvier et février ». JSON-LD : `Article` (gabarit) + `ItemList` des fiches publiées.

Ce que le PM ne voit pas :
- Une fiche dépubliée sort simplement de la page (ni lien mort, ni titre orphelin) ; base muette → 5xx, comme le calendrier.
- Liens ajoutés : hub Noël = une 5e idée « Après les fêtes… » (liens d'idées existants) ; fiche bonhomme = une phrase ajoutée à son idée + `lienIdeeNoel` ; hub animaux (sans texte propre) = une phrase sous la grille, via une constante `GUIDE_DE_SAISON` dans `src/app/coloriages/[theme]/page.tsx`.
- Ces trois textes ayant changé, leur `reviseLe` passe à 2026-11-30T19:22:37+01:00 (heure du commit) : leur lastmod bouge aussi. Le hub animaux n'avait pas de `reviseLe` ; il en a un.
- Le slug « bonnet-de-noel » contient « noel » dans l'URL : retenu quand même (le ticket le prévoit).
- Vignettes non vérifiées en local (pas d'images en base) ; elles pointent vers les fichiers déjà servis en ligne.
- `.next/` du dépôt contient des dossiers appartenant à root (build Docker du 16/11) : `pnpm build` y échoue en EACCES. Build fait dans une copie. Un `sudo rm -rf .next` règle ça.
- Pari : indexée au 2026-12-31 (`gsc-inspect.js`), ≥ 100 impressions sur les 28 j finissant le 2027-01-31. Demander l'indexation dans GSC après MEP.

## Validation PM

*(rempli par pm-lead au passage en done/ ou au renvoi en todo/)*

**VALIDÉ** le 2026-11-30 par /valider (agent valideur). Reste en `review/` : passage en `done/`, merge, push et MEP au chef d'orchestre.

Critères rejoués :
- 200, 1 `<h1`, 10 à 12 liens fiches : atteint par lecture (11 entrées distinctes dans `DESSINS`, 1 `<h1` dans `GuideArticle.tsx`) ; rendu complet non rejoué faute de base locale.
- Cibles en 200, aucune fiche interdite : atteint. À l'origine (`--resolve` 51.210.6.44), pingouin, ours, renard, hibou en 200 ; via Cloudflare 7 en 200 d'emblée, renard et hibou 403 puis 200, pingouin et ours 403 deux fois (Cloudflare, pas l'origine). Aucun des 10 mots interdits dans les slugs.
- Phrases distinctes, pas de « Noël » dans l'intro : atteint (`grep -ci noël` = 0 sur intro et « Comment s'en servir »).
- Sitemap +1 : atteint par lecture (`sitemap.ts` dérive de `GUIDES`, lastmod 2026-11-30) ; décompte 97 → 98 non rejoué.
- Trois liens (hub animaux, fiche bonhomme, hub Noël) : atteint (diff).
- Title 57 car., meta 153 car. : atteint ; `tsc --noEmit` 0, `eslint .` 0 ; `next build` non rejoué.
- Rejeu à l'origine après MEP avant le 2026-12-15 : NON VÉRIFIABLE (MEP non faite).

Réserves du valideur (recopiées) :
- `updated: "2026-11-30"` est écrit en dur. Si la MEP glisse, il faut l'aligner dessus (lastmod, datePublished).
- Le pied de page lie les 3 guides les plus récents. Le nouveau en fait sortir `anniversaire-enfant-coloriage`, qui perd son lien depuis ~90 pages. C'est au PM de trancher.
- Les 403 intermittents de Cloudflare sur des fiches existantes sont à surveiller à la MEP, car ils gêneraient le crawl.
- Les vignettes ne sont pas vérifiées. Les noms de fichier suivent la convention déjà utilisée par T-016.
