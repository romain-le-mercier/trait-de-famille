# T-025 — Faire rendre le mot du filigrane sans aucune police installée sur le serveur

| | |
|---|---|
| Type | **obligation** (sécurité du paywall : l'aperçu gratuit ne doit pas valoir le produit vendu) — ticket imposé par le chef d'orchestre le 03/12 |
| Projet | `trait-de-famille` |
| Chantier roadmap | H0 — paywall ; suite de T-003 (diagnostic du 02/12) ; vente de Noël (KPI nord réactivé le 30/11) |
| KPI visé | Ventes Stripe (KPI nord : 10 achats au 15/12) — protège la vente, ne la crée pas |
| Créé le | 2026-12-03 par pm-lead |
| Estimation | < 1 jour |
| Niveau de revue | complet (chemin de l'argent : l'aperçu est le pivot du paywall) |

## Pourquoi

Le 02/12, T-003 a établi la cause et le chef l'a confirmée **dans le conteneur en ligne** (`docker exec … node scripts/diagnostic-texte-svg.mjs` : polices 0, `/etc/fonts` absent, rsvg 2.61.2, **pixels du texte 0,00 %**). L'image Railpack n'a aucun fichier de police : le mot `APERÇU · TRAIT DE FAMILLE` de `src/lib/server/filigrane.ts` ne se dessine pas, seules les bandes protègent l'aperçu (**30,41 %** de couverture simulée sur l'image du plan, contre **41,72 %** quand le texte rend). Stripe vend depuis le 30/11 : un aperçu sans le mot est un coloriage imprimable gratuit, et un aperçu partagé ne porte pas la marque.

On attend : le mot rendu en production quelle que soit l'image, sans geste console (le jeton Coolify n'écrit pas, `RAILPACK_DEPLOY_APT_PACKAGES` est donc écarté).

## Quoi

Rendre le texte du filigrane **indépendant des polices du système**. Deux voies connues, au choix du dev :
- le mot converti en **tracés** (`<path>`) depuis un fichier de police versionné (conversion au build ou chaîne précalculée, la chaîne est fixe) ;
- un fichier de police versionné dans le dépôt et rendu visible de fontconfig/librsvg au démarrage (config fontconfig du dépôt).

Attention : librsvg n'est pas réputé lire `@font-face` ni une police en `data:` dans le SVG ; si le dev tente cette voie, il la prouve dans l'image sans police avant de la retenir.
Police sous licence libre (OFL, licence DejaVu ou équivalent), fichier de licence versionné à côté. Les bandes (`<rect>`) restent : elles ne dépendent de rien, la règle écrite dans `filigrane.ts` tient.

Ajouter un script de contrôle sans écriture ni appel payant (ex. `scripts/diagnostic-filigrane.mjs`) qui passe une page blanche 3508×2337 dans le vrai `construireApercu` et imprime la couverture et le nombre de polices système vues — c'est lui que le chef jouera dans le conteneur en ligne après MEP.

## Critère de fin (vérifiable par le dev, seul)

- [ ] Dans l'image du plan Railpack (même méthode que T-003 : `railpack-runtime` + `libatomic1`, **0 fichier de police**), le script de contrôle donne une couverture **≥ 40 %** (30,41 % aujourd'hui), à ± 1 pt de la même mesure en WSL.
- [ ] Une capture de l'aperçu produit dans cette image montre le mot lisible (recadrage joint au Retour dev, chemin versionné ou décrit).
- [ ] `scripts/diagnostic-texte-svg.mjs` reste tel quel (il décrit le système, pas le filigrane) ; le nouveau script le dit en tête.
- [ ] Taille ajoutée au dépôt par la police ≤ 1 Mo (sous-ensemble si besoin) ; aucun téléchargement réseau au runtime.
- [ ] Tests et build passent ; l'aperçu d'une vraie photo en local garde son allure (bandes + mot, même opacité qu'avant).

## Hors périmètre

- Changer le dessin du filigrane (opacité, angle, densité, couleur) : on restaure le mot, on ne redessine pas.
- Toute variable ou geste Coolify (`RAILPACK_*`, Dockerfile, paquets apt).
- Générer un aperçu en ligne pour mesurer (appel payant, quota) : la mesure en prod passe par `docker exec` du chef.
- La carte de Noël, les PDF, les vignettes : aucun n'utilise de `<text>` côté serveur aujourd'hui (grep du 03/12), rien à y faire.

## Prérequis

Aucun.

## À consigner dans journal.md

- Date et commit de MEP, vérifiés en ligne.
- Couverture avant / après dans l'image sans police (30,41 % → x %), et en WSL.
- La commande exacte du contrôle en prod pour le chef (`docker exec <conteneur> node scripts/…`) et la valeur attendue.
- Police retenue, licence, poids ajouté.

---

## Règle de rédaction — secrets

On ne recopie jamais la valeur d'un secret en clair : on nomme la variable, jamais sa valeur (voir `_pilotage/templates/ticket.md`).

---

## Retour dev

## Validation PM
