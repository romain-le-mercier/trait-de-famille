# Trait de Famille

Web app qui transforme une photo en dessin au trait prêt à colorier, avec aperçu
gratuit filigrané, paywall et téléchargement PDF A4.

## Démarrer

```bash
nvm use            # Node 22 (voir .nvmrc)
corepack enable     # une fois ; pnpm 12 exige corepack ≥ 0.34.5 (sinon : npm i -g corepack@^0.34.5)
pnpm install
# pnpm : `packageManager` et `engines.pnpm` (package.json) se montent ensemble.

# Une base est nécessaire, même en local : c'est là que vivent les crédits.
docker run -d --name traitdefamille-pg --restart unless-stopped \
  -e POSTGRES_USER=traitdefamille \
  -e POSTGRES_PASSWORD=traitdefamille \
  -e POSTGRES_DB=traitdefamille \
  -p 55432:5432 -v traitdefamille-pgdata:/var/lib/postgresql/data \
  postgres:16-alpine

pnpm dev           # applique les migrations, puis http://localhost:3000
```

Scripts : `dev`, `build`, `start`, `migrate`, `lint`, `typecheck`.
`dev` et `start` appliquent les migrations avant de démarrer.

> Ne pas lancer `pnpm build` pendant que `pnpm dev` tourne : les deux
> écrivent dans `.next` et le serveur de dev renvoie alors des erreurs 500.

## Variables d'environnement

Copie `.env.example` en `.env.local` (ou `.env`) — il documente chaque variable
et ce qui casse quand elle manque. **Une clé de moteur de rendu est
indispensable**, le reste dépend de ce que tu veux tester.

| Variable | Rôle | Sans elle |
| --- | --- | --- |
| `DATABASE_URL` | Postgres : comptes, crédits, achats | Le serveur refuse de démarrer |
| `LITELLM_BASE_URL` + `LITELLM_API_KEY` + `LITELLM_MODEL` | Moteur de génération, via le proxy LiteLLM | Aucun dessin n'est produit |
| `NEXT_PUBLIC_SITE_URL` | Base des canoniques, du sitemap et de l'image de partage | Retombe sur `localhost` — à renseigner en production |
| `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET` | Connexion Google | Personne ne peut acheter |
| `AUTH_SECRET` | Signature des sessions **et du jeton de visiteur anonyme** (`openssl rand -base64 32`) | Plus aucun aperçu : la génération refuse en 501, faute de pouvoir dire à qui appartient le fichier |
| `AUTH_URL` | Force l'origine OAuth ; sinon dérivée de `NEXT_PUBLIC_SITE_URL` | Rien — c'est le cas normal |
| `ADMIN_EMAILS` | Adresses autorisées sur `/admin` | L'administration répond 404 pour tout le monde |
| `STRIPE_SECRET_KEY` | Active le Checkout Stripe | L'écran de déblocage annonce « Paiement indisponible » |
| `STRIPE_WEBHOOK_SECRET` | Signature du webhook | Aucun compte n'est crédité après paiement |
| `BREVO_API_KEY` | Envoi de la confirmation d'achat (Brevo) | L'achat est crédité, mais l'acheteur ne reçoit pas sa confirmation (obligatoire) ; elle repart au démarrage suivant la pose de la clé, dans les 14 jours |
| `EMAIL_EXPEDITEUR` | Expéditeur de la confirmation, `Nom <adresse>`, sur un domaine authentifié chez Brevo | `contact@trait-de-famille.fr` |

Aucune clé publiable Stripe (`pk_...`) n'est nécessaire : le paiement passe par
une redirection côté serveur.

Après toute modification d'un `.env`, **redémarrer le serveur** : les variables
ne sont lues qu'au démarrage.

Côté Google Cloud, les URI de redirection à autoriser sont
`http://localhost:3000/api/auth/callback/google` et
`https://TON-DOMAINE/api/auth/callback/google`.

Cette URI est construite à partir de `NEXT_PUBLIC_SITE_URL` : elle ne peut donc
pas diverger de l'adresse du site. Le serveur la journalise au démarrage
(`[auth] origine : … · rappel OAuth : …`) — en cas de `redirect_uri_mismatch`,
c'est la première chose à lire, avant de soupçonner la console Google.

⚠️ Une clé `sk_live_` déclenche de vrais débits. Pour la mise au point, utilise
une clé `sk_test_` : l'écran de paiement ne signale pas le mode réel,
`GET /api/checkout` le dit (`mode`).

Sans `STRIPE_SECRET_KEY`, il n'existe aucun moyen de débloquer un coloriage :
l'écran de déblocage annonce « Paiement indisponible ». C'est délibéré — un
mode démo qui accorde des crédits sans paiement donnerait le produit s'il
était mal configuré en production.

## Comptes et crédits

Connexion par compte Google (Auth.js, session JWT). Le solde de crédits vit
**côté serveur** — `src/lib/server/accounts.ts` — et c'est la seule source de
vérité :

- `/api/checkout` refuse de créer un paiement sans compte connecté et inscrit
  l'identifiant du compte dans les métadonnées Stripe ;
- le webhook et la vérification au retour de paiement créditent tous les deux,
  via la même fonction idempotente sur l'identifiant de session : celui qui
  arrive le premier crédite, l'autre constate que c'est fait. L'affichage est
  donc immédiat sans dépendre du délai du webhook ;
- un crédit n'est débité qu'**après** que le fichier est prêt, et rendu
  automatiquement si l'enregistrement échoue.

Les images, elles, restent dans le navigateur (IndexedDB) : un compte retrouve
ses crédits partout, mais sa galerie est locale à l'appareil.

### Essais et déblocage différé

Un dessin entre dans « Mes coloriages » **dès sa génération**, verrouillé : la
galerie contient les essais filigranés autant que les coloriages payés, et
`unlocked` les distingue.

C'est ce qui rend le paiement possible après coup. Un modèle génératif ne
produit pas deux fois la même image : si l'essai était jeté, payer plus tard
donnerait un autre dessin que celui qu'on a aimé. Le fichier est donc conservé
tel quel, et le déblocage ne fait que remplacer sa vignette filigranée — aucun
nouvel appel au modèle, aucun coût supplémentaire.

Deux conséquences dans le code (`src/lib/artworks.ts`) :

- **régénérer les mêmes réglages remplace l'essai précédent, jamais un
  coloriage payé.** Ce fichier-là a été vendu, il ne nous appartient plus ;
- **les essais sont plafonnés** (`MAX_TESTS`) et les plus anciens sont oubliés.
  Une image pèse près d'un mégaoctet : sans plafond, le quota du navigateur
  finirait par empêcher d'enregistrer ce qui vient d'être payé.

Quand l'utilisateur n'a pas de crédit, l'essai visé est mémorisé
(`pendingUnlockId`, persisté) avant la redirection vers Stripe : au retour,
`/merci` livre exactement ce dessin.

### Base de données et migrations

Deux tables seulement, dans `migrations/` : `accounts` et `purchases`. La
sûreté vient du schéma plutôt que du code applicatif :

- **le débit tient en une instruction** —
  `UPDATE … SET credits = credits - 1 WHERE id = $1 AND credits >= 1 RETURNING credits`.
  La condition et l'écriture sont évaluées sous le même verrou de ligne :
  aucune course possible, même avec plusieurs instances. Zéro ligne renvoyée
  signifie solde insuffisant ;
- **l'idempotence Stripe est une clé primaire.** `purchases.stripe_session_id`
  est unique : le second appel — webhook ou retour de paiement, dans n'importe
  quel ordre — n'insère rien et ne crédite rien ;
- une contrainte `CHECK (credits >= 0)` interdit un solde négatif même en cas
  de bug applicatif.

**Les migrations s'appliquent au démarrage**, dans `pnpm start`, avant
`next start` (`scripts/migrate.mjs`). C'est nécessaire parce que la base de
production n'est joignable que depuis le réseau interne de l'hébergeur : on ne
peut pas migrer depuis un poste de dev. Le script prend un verrou consultatif
Postgres — deux instances qui démarrent ensemble n'appliquent pas deux fois la
même migration —, exécute chaque fichier dans sa propre transaction, et **sort
en erreur si quoi que ce soit échoue**, pour que le déploiement s'arrête au
lieu de démarrer sur un schéma incomplet.

Pour ajouter une migration : un nouveau fichier `migrations/00N_*.sql`. Ils
sont appliqués par ordre alphabétique, une seule fois, et enregistrés dans
`schema_migrations`. Ne jamais modifier un fichier déjà déployé — il ne sera
pas rejoué.

### Quota d'aperçus gratuits

L'aperçu est la seule porte du site qui dépense de l'argent sans en gagner :
chaque appel est facturé par le fournisseur du modèle. `quotas_apercu` borne
la casse — **3 par jour et par IP** pour un visiteur anonyme, **30 par jour et
par compte** une fois connecté. La connexion Google fait office de second
palier : elle coûte assez d'efforts pour qu'on puisse être généreux derrière,
et un client qui a payé ne se heurte jamais au mur des anonymes.

Le décompte tient dans une seule instruction, sur le modèle du débit de
crédit :

```sql
INSERT INTO quotas_apercu (cle, jour, utilisees) VALUES ($1, CURRENT_DATE, 1)
ON CONFLICT (cle, jour) DO UPDATE
  SET utilisees = quotas_apercu.utilisees + 1
  WHERE quotas_apercu.utilisees < $2
RETURNING utilisees
```

Zéro ligne renvoyée signifie plafond atteint, et le compteur n'est pas gonflé
par les refus. Vérifié sur une base jetable : dix requêtes simultanées avec un
plafond de trois donnent exactement trois acceptations.

Trois choix à connaître :

- **le décompte passe avant l'appel au modèle**, après la validation de la
  photo : une requête malformée ne coûte rien, donc ne consomme rien ;
- **il est rendu si le modèle échoue** — personne ne perd son tour pour une
  panne qui n'est pas la sienne ;
- **base injoignable, on laisse passer.** Le garde protège un budget, pas une
  donnée : un client qui a payé ne doit pas être bloqué par une panne
  d'infrastructure. L'incident part dans les journaux.

`GET /api/generate` renvoie `restant` et `plafond`. `restant: null` signifie
qu'aucun garde n'est en place — développement local, ou base injoignable.
C'est délibérément visible de l'extérieur : un quota inactif doit se constater,
pas se supposer.

## Comment ça marche

Le coloriage est produit par un modèle de génération d'images
(`src/app/api/generate/route.ts`). Les réglages *épaisseur du trait* et *niveau
de détail* sont traduits en modificateurs de prompt (`PROMPTS`, dans ce même
fichier) — c'est le seul endroit à toucher pour ajuster le rendu ou ajouter des
styles.

L'appel passe par **LiteLLM**, un proxy devant le modèle d'images : les appels,
les jetons et le coût sont journalisés au même endroit. Le proxy est interrogé
au format OpenAI (`/v1/chat/completions`) et non par sa route de pass-through
Gemini : celle-ci attend un nom de modèle sans préfixe alors que les clés sont
autorisées sur `gemini/<modèle>`, et répond 403. L'image générée revient dans
`message.images[]`, sous forme d'URL `data:`.

**Le cache du proxy est explicitement désactivé** (`cache: {"no-cache", "no-store"}`).
LiteLLM indexe ses réponses sur le corps de la requête, et nos prompts sont
déterministes : deux générations de suite pour le même sujet, ou pour la même
photo avec les mêmes réglages, renvoyaient l'image précédente en quatre
dixièmes de seconde. « Générer une autre version » et « Régénérer » n'ont de
sens que s'ils redessinent — un cache les rend silencieusement inopérants et
donne l'impression que le bouton est cassé.

**Il n'y a aucun fournisseur de secours, et c'est voulu.** Un appel direct au
modèle en cas de panne du proxy échapperait à ces relevés, ce qui viderait le
dispositif de son intérêt. Si LiteLLM est absent ou muet, l'app le dit et ne
génère rien. `GET /api/generate` renvoie `{"available":true}` quand le moteur
est joignable.

**Une génération = une image livrée.** Un modèle génératif ne produit pas deux
fois la même chose : régénérer en « haute définition » après paiement
donnerait un autre dessin que celui validé. Donc :

1. l'aperçu appelle le modèle une seule fois et range le résultat dans la
   galerie (`art:hd:<id>`), verrouillé ;
2. cette image survit à l'aller-retour vers Stripe, et même à un changement de
   photo : elle reste dans « Mes coloriages » ;
3. le déblocage ne fait que l'empaqueter (PDF + vignette) — aucun second appel.

Conséquence : changer un réglage ne relance pas la génération automatiquement.
L'interface signale que le dessin n'est plus à jour et propose un bouton
explicite — chaque appel coûte, autant qu'il soit voulu.

**Chaque version générée est retrouvée par photo + signature de réglages.** La
photo est identifiée par l'empreinte SHA-256 de son contenu (`photoFingerprint`,
`Draft.photoKey`), pas par le dépôt : revenir sur une combinaison déjà essayée —
Enfant → Ado → Enfant — *et* redéposer un fichier déjà transformé réaffichent le
dessin instantanément, sans appel au modèle ni doublon dans la galerie. L'aperçu
le signale, sans quoi un résultat immédiat passerait pour un bug.

La comparaison est exacte, à l'octet près. Une photo réenregistrée ou
recompressée est une photo différente, et c'est voulu : mieux vaut redessiner
que risquer de servir le coloriage d'une autre image.

## Bibliothèque de coloriages gratuits

`/coloriages` est une section d'acquisition : des dessins gratuits à imprimer,
qui captent une demande de recherche massive et ancienne en français. Le
public qui la cherche — un parent, une imprimante, un enfant qui colorie — est
exactement l'acheteur du produit payant, d'où l'accroche « et si c'était ton
enfant ? » sur chaque page.

**L'essentiel du trafic vient de Google Images**, pas des résultats classiques.
D'où le nom de fichier descriptif (`coloriage-<sujet>-a-imprimer.<ext>`), le
`alt`, le `ImageObject` en JSON-LD et l'extension qui suit le format réellement
renvoyé par le modèle — une URL en `.png` qui sert du JPEG ment sur son
contenu, et c'est cette URL qui est indexée.

### Une séparation à tenir

- **Les sujets sont dans le dépôt** (`src/lib/coloriages/themes.ts`) : quoi
  dessiner, sous quel titre, avec quelle introduction. C'est de l'éditorial, ça
  se relit en revue de code et ça se versionne.
- **Les dessins sont en base**, produits depuis `/admin/coloriages`.

`intro` doit dire quelque chose de vrai et de particulier à chaque dessin.
Sans ça, mille pages ne se distinguent que par leur image, et Google les traite
pour ce qu'elles sont — du remplissage.

### Rien ne paraît sans relecture

Un dessin généré est un **brouillon**. Il n'existe pour le public qu'une fois
publié depuis l'administration, un par un, avec l'image sous les yeux. Ce n'est
pas une précaution de confort :

- un coloriage aux zones ouvertes, gris ou tramé est inutilisable, et pire que
  pas de page du tout ;
- Google sanctionne depuis 2024 le **contenu produit en masse** sans valeur
  ajoutée. Une bibliothèque générée sans regard humain en a exactement la
  forme, et une sanction toucherait aussi les pages de vente.

Régénérer un dessin déjà publié le **repasse en brouillon** : on ne remplace
pas sans le voir une image déjà en ligne.

### Administration

`/admin/coloriages`, réservée aux adresses de `ADMIN_EMAILS`. **Fermée par
défaut** : sans la variable, elle répond 404 pour tout le monde. Une porte qui
s'ouvre quand la configuration manque est une porte ouverte le jour où la
variable saute.

Le lot est enchaîné **côté client, un sujet à la fois**, avec un bouton
d'arrêt. Chaque appel coûte : une boucle côté serveur rendrait la dépense
invisible et impossible à interrompre. Un échec arrête tout — si le moteur est
en panne, continuer ne ferait qu'aligner trente erreurs.

Publier vide le cache des pages concernées (`revalidatePath`), sinon le dessin
n'apparaîtrait qu'au prochain déploiement.

### Ce qu'il faudra reprendre

- **Les images sont dans Postgres.** Tenable pour quelques centaines de
  dessins, et ça évite de monter du stockage objet pour un lot pilote. Au-delà,
  il faut les sortir vers S3/R2 : les sauvegardes deviendraient énormes.
- **Les pages sont rendues à la demande** (`force-dynamic`) parce que la base
  n'est pas joignable au build. Le poids réel — les images — est mis en cache
  une journée par sa propre route. Si le trafic grossit, passer en ISR.
- **Ne pas produire mille pages avant d'en avoir mesuré cinquante.** La seule
  métrique qui compte au départ est le taux de clic de ces pages vers `/creer`.
  Si beaucoup de visites ne donnent rien, le problème est l'accroche, pas le
  nombre de pages.

## Le paywall, et où vivent les fichiers

Pendant longtemps le filigrane n'a protégé que la vignette : le fichier propre
partait dans l'IndexedDB du visiteur **dès la génération**. Ce qu'on vendait
était déjà livré avant d'être payé, et une console de développeur suffisait à
le récupérer.

Aujourd'hui l'original ne quitte pas le serveur :

1. `POST /api/generate` appelle le modèle, écrit l'original sur le volume,
   enregistre une ligne dans `oeuvres`, et **ne renvoie que l'aperçu
   filigrané** — plus l'identifiant de l'œuvre, dans l'en-tête `X-Oeuvre` ;
2. `POST /api/oeuvres/<id>/debloquer` est le **seul** chemin par lequel un
   original sort.

L'ordre des opérations du déblocage est ce qui garantit qu'on ne paie jamais
sans recevoir : le fichier est lu **avant** le débit — s'il manque, personne
n'est débité —, puis le crédit est dépensé, puis l'œuvre marquée payée ; si ce
dernier enregistrement échoue, le crédit est rendu. Une œuvre déjà débloquée
est reservie sans second débit, parce que la route doit supporter un
rechargement ou un second téléchargement.

**Un aperçu se fait sans compte** — c'est tout l'entonnoir. L'œuvre appartient
alors à un jeton anonyme signé (`src/lib/server/visiteur.ts`), posé en cookie,
qui ne dit rien de la personne. À la connexion, le déblocage la rattache au
compte, à la condition stricte qu'elle ait appartenu au jeton du navigateur
courant : sans quoi n'importe qui réclamerait le dessin d'un autre.

Les fichiers vivent sur un **volume monté**, pas dans le conteneur — voir
`STOCKAGE_DIR`. Tout passe par `src/lib/server/stockage.ts` et rien d'autre ne
connaît de chemin : basculer vers un stockage objet ne touchera que ce
fichier. Les identifiants venant d'une URL y sont validés, sans quoi
`../../.env` serait un identifiant recevable.

**Un essai jamais payé est effacé au bout de 30 jours** ; un coloriage acheté
est gardé sans limite. La purge est opportuniste, une génération sur cinquante,
et s'appuie sur un index partiel qui ne porte que sur les essais.

Les dessins produits avant tout ceci gardent leur fichier en local et se
débloquent par l'ancien chemin : on avait promis de pouvoir payer plus tard
sans redessiner, ce n'est pas un déploiement qui reprend la promesse.

## Prêt à imprimer

Le produit fini n'est pas un fichier, c'est une feuille A4 sortie d'une
imprimante familiale. Le modèle, lui, renvoie du JPEG d'environ 864×1248 :
deux défauts s'y cumulent, et aucun ne se voit à l'écran.

- **La définition.** Posée dans la zone imprimable de l'A4, cette image tombe
  à **118 ppp** là où il en faudrait 300. Les bords sortent en escalier.
- **Le JPEG.** C'est le pire format pour du trait noir sur blanc : la
  compression entoure chaque ligne d'un halo gris, cuit dans les octets dès la
  réponse du modèle. D'où le traitement **au plus près de la source**, dans
  `src/lib/server/impression.ts`, et jamais côté navigateur où il serait déjà
  trop tard.

La chaîne a été retenue en comparant cinq variantes sur de vrais dessins :
agrandissement lanczos vers 3508 px de grand côté, passage en niveaux de gris,
étirement du contraste `v' = 2,2 v − 140`, sortie PNG en palette de 16 sans
tramage.

Trois arbitrages méritent d'être connus :

- **agrandir d'abord, nettoyer ensuite.** L'inverse crénelle les courbes ;
  lanczos travaille mieux sur les dégradés du JPEG que sur un trait déjà
  binarisé ;
- **étirer le contraste plutôt que seuiller.** Le seuillage franc donne un
  fichier quatre fois plus léger, mais il ronge le trait — exactement ce qu'on
  ne veut pas là où le prompt réclame un trait épais pour des mains de trois
  ans ;
- **palette sans tramage.** Seize niveaux suffisent pour de l'anticrénelage de
  bord et le fichier pèse trois fois moins qu'un PNG pleine profondeur. Le
  tramage est coupé : il réintroduirait la trame que le prompt interdit.

Résultat mesuré sur deux dessins publiés : le gris parasite passe de 2,3 % à
1,3 % des pixels, le fichier de 225 Ko en 864×1248 à 158 Ko en 2429×3508, et le
PDF livré de **118 à 331 ppp**.

La finition est posée dans `generateImage`, pas chez les appelants : aucune
image du modèle ne peut sortir sans être prête à imprimer, et deux appelants
seraient déjà une occasion de divergence. Si elle échoue, l'image brute est
livrée — elle améliore un rendu, elle ne conditionne pas la génération, et
personne ne doit perdre un dessin ni un crédit pour un redimensionnement raté.

Côté navigateur, l'aperçu est filigrané sur une copie réduite à 1400 px :
filigraner neuf mégapixels coûterait plusieurs secondes et une trentaine de
mégaoctets sur un téléphone, pour une image affichée sur moins de 800 px. Le
fichier livrable, lui, n'est jamais altéré.

## Mesure d'audience

Umami auto-hébergé, sans cookie ni donnée personnelle : pas de bandeau de
consentement à afficher. La sonde n'est chargée que si le site tourne sur son
vrai domaine (`NEXT_PUBLIC_SITE_URL`), pour que le développement local ne
pollue pas les statistiques.

Sept événements, dans `src/lib/analytics.ts` :

| Événement | Où | Ce qu'il répond |
| --- | --- | --- |
| `photo-deposee` | `UploadFlow` | combien de visiteurs se lancent |
| `generation-reussie` | `PreviewFlow` | combien d'appels au modèle sont facturés |
| `generation-echouee` | `PreviewFlow` | coût engagé sans valeur livrée |
| `apercu-vu` | `PreviewFlow` | valeur livrée ; `reprise: true` = servi sans rappeler le modèle |
| `paiement-ouvert` | `PaywallFlow` | qui va jusqu'à Stripe, et pour quel pack |
| `paiement-reussi` | `SuccessFlow` | la conversion |
| `coloriage-debloque` | `unlockArtwork` | crédit dépensé, fichier livré |

Deux règles tiennent le fichier : **la mesure ne casse jamais le produit** —
chaque appel est sans effet si la sonde est absente ou bloquée, et protégé par
un `try` ; **rien de personnel n'en sort** — pas de nom de fichier, pas
d'identifiant de dessin, pas d'adresse e-mail.

`coloriage-debloque` est posé dans `unlockArtwork` et non dans les écrans :
deux chemins y mènent (l'aperçu, et le retour de paiement), un seul point de
passage les couvre tous les deux. `paiement-reussi` est gardé par
`premiereFois()` : `/merci` est rechargeable et la vérification est
idempotente, donc sans garde un rechargement compterait un paiement de plus.

## Architecture

```
src/app/                 routes (landing, creer, apercu, debloquer, merci, mes-coloriages, légal)
src/app/api/generate/    prompts de conversion d'une photo
src/app/api/             checkout Stripe, vérification de session, webhook
src/app/coloriages/      bibliothèque gratuite (hub, thèmes, dessins, images)
src/app/admin/           génération et relecture de la bibliothèque
src/lib/coloriages/      sujets et prompts de la bibliothèque
src/lib/server/litellm.ts  le seul dialogue avec le moteur d'images
src/lib/server/impression.ts  finition A4 300 ppp, appliquée à la source
src/lib/server/filigrane.ts   l'aperçu filigrané, produit côté serveur
src/lib/server/stockage.ts    où vivent les fichiers (volume monté)
src/lib/server/oeuvres.ts     à qui ils appartiennent, lesquels sont payés
src/lib/server/visiteur.ts    jeton anonyme signé, pour les essais sans compte
src/lib/lineart/         appel du moteur côté client + types de réglages
src/lib/server/          comptes et crédits dans Postgres
src/lib/server/quotas.ts   quota d'aperçus gratuits
src/lib/analytics.ts     événements du tunnel envoyés à Umami
src/lib/artworks.ts      vie d'un dessin : essai, déblocage, oubli
src/lib/store.ts         état persisté (brouillon, galerie locale)
src/lib/storage.ts       images en IndexedDB (photo, dessins)
src/components/          design system, sections marketing, écrans du parcours
migrations/              schéma SQL, appliqué au démarrage
scripts/migrate.mjs      exécuteur de migrations
```

## À compléter avant mise en production

- **RGPD.** La photo part chez un tiers : compléter la politique de
  confidentialité (prestataire, localisation, conservation, non-réutilisation
  pour l'entraînement) et utiliser une offre payante du fournisseur, pas une
  offre gratuite qui réutilise les données.
- **La galerie reste locale à l'appareil.** Les fichiers sont désormais côté
  serveur et rattachés au compte, mais l'affichage de `/mes-coloriages` lit
  toujours l'état persisté du navigateur. Un client qui change d'appareil ne
  voit donc pas ses achats, alors que le serveur, lui, les connaît : c'est
  maintenant un écran à écrire, plus une donnée à déplacer.
- **Éprouver une restauration.** Les sauvegardes planifiées vers S3 sont en
  place, mais aucune n'a jamais été restaurée : c'est donc une intention, pas
  une sauvegarde. La rehearsal tient en quelques minutes — récupérer le dernier
  dump, le charger dans un Postgres jetable, et compter les lignes :

  ```bash
  docker run -d --name tdf-restore -e POSTGRES_PASSWORD=x -e POSTGRES_DB=tdf \
    postgres:16-alpine
  cat sauvegarde.sql | docker exec -i tdf-restore psql -U postgres -d tdf
  docker exec -i tdf-restore psql -U postgres -d tdf -c \
    "SELECT (SELECT count(*) FROM accounts)  AS comptes,
            (SELECT count(*) FROM purchases) AS achats,
            (SELECT sum(credits) FROM accounts) AS credits_en_circulation;"
  docker rm -f tdf-restore
  ```

  Les trois chiffres attendus sont connus : ce sont ceux de la production. S'ils
  concordent, la sauvegarde est bonne — et on sait combien de temps ça prend,
  ce qui est la seconde question qu'on se pose le jour où ça arrive.
- Mentions légales, CGV, politique de confidentialité : les pages existent, les
  champs `[à compléter]` attendent les infos de la société.
- Illustrations de la landing : ce sont des SVG de démonstration, pas de vraies
  photos clients.
- **Les dessins déjà publiés restent en basse définition.** La finition
  d'impression ne s'applique qu'à la génération : les 34 coloriages publiés
  avant elle gardent leur JPEG d'origine. Ils sont corrects à l'écran et
  passables à l'impression. À régénérer depuis l'administration quand
  l'occasion se présente — leurs URL en `.jpg` restent valides entre-temps,
  et les nouvelles sortent en `.png`.
- **Photos de démonstration.** L'avant/après de `EtSiCetaitToi` montre des
  personnes identifiables, dont un enfant, et il apparaît désormais sur chaque
  page de la bibliothèque : la question des droits de publication devient plus
  pressante qu'elle ne l'était sur la seule landing.
- La galerie est locale à l'appareil : si on veut qu'elle suive le compte, il
  faut un stockage d'objets (S3, R2…) pour les PNG.
