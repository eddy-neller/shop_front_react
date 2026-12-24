# Migration des features d'en_develop vers en_develop_v3

Inventaire pour porter les features communautaires du front
`en_develop_v2/front_react` (React-Bootstrap, SCSS) dans ce front (Tailwind,
shadcn), au rythme de leur migration côté back dans `service_community`.

Établi le 13/12/2026 à partir de `en_develop_v2/front_react` (`main` en
`7c6d22c`) et de ce dépôt (`main` en `47628b1`).

## Décisions bloquantes (back)

- [x] **Préfixe des routes community dans Kong.** `gateway/kong/kong.yml` route
      tout `/api/users` vers identity : les endpoints par utilisateur d'en_develop
      (`/users/me/messages_*`, `/users/me/contacts*`, `/users/me/other-users`)
      tomberaient sur identity. Retenu : `/api/community/...`, comme `/api/shop`.
      Tous les chemins ci-dessous en prennent le préfixe, et messagerie et
      contacts sortent de `/users/me`.
- [x] **Propriétaire du profil communautaire.** Le type `User` d'ici porte déjà
      `citation`, `signature`, `userbarUrl`, `nbForumMessage`, `nbMessage*`.
      Retenu (19/12/2026) : community les porte, dans un profil par `userId`.
- [ ] **Domaines de `service_community`.** Le service n'a que son socle (shared
      kernel, CQRS, JWT, pagination, cache), aucun domaine métier : une feature
      ne migre côté front que lorsque ses endpoints existent.

## Modifications back à déterminer

Relevées en portant Contact, Mailbox et Forum ; le front s'en passe pour
l'instant, avec les contournements notés dans le suivi.

- [x] **Annuaire des membres pour un membre.** `GET /community/members/others`
      (service_community !48) : l'ancien `other-users`, paginé, trié par
      pseudo, avec la recherche `q` sur le pseudo, ouvert à tout compte
      connecté, qui n'y figure pas. Branché sur la demande de contact ; le choix
      des destinataires d'un message ne l'utilise pas encore.
- [x] **Filtre multi-états de `GET /community/mailbox/received`**
      (`state[]=unread&state[]=read`), pour une boîte de réception triée par
      date comme sur en_develop, sans charger tous les non lus à part
      (service_community, branche `fix/mailbox-state-list`).
- [ ] **Avatar et rôle de l'auteur d'un message du forum.** en_develop les
      montrait sous le pseudo ; `service_community` ne les connaît pas, la
      carte montre les initiales et pas de rôle.
- [x] **Filtre multi-états de `GET /community/contacts/sent`** (`state[]=asked&state[]=ignored`),
      pour que l'onglet des demandes envoyées n'affiche plus celles acceptées
      (service_community, branche `fix/contact-state-list`).

## Prérequis front

Déjà présents ici : `Paginate`, `CategoryMenu`, `Spinner`, `LoadingButton`,
`ErrorLoadingCard`, contextes `Ability` et `Breadcrumb`, formulaire de contact
(`/community/send-mail`), composants shadcn.

- [x] `ModerationActions` en version shadcn (Mailbox, Forum) :
      `src/components/ModerationActions.tsx`.
- [x] `SubjectType` du forum et leurs règles dans `src/lib/utils/ability.ts` :
      `FORUM_TOPIC`, `FORUM_POST` (noms anglais de l'API).
- [ ] Routes chargées à la demande (`React.lazy` par feature), pour ne pas
      alourdir le bundle du shop.
- [x] Namespaces i18n dans le résolveur et dans `ns` : `forum`,
      `forum-sujet`, `forum-message`, `gallery`, `guestbook`, `jukebox`,
      `mailbox`, `news`, `news-comment`, `partner`, `portfolio`, `survey`,
      `contact`, plus les clés manquantes de `user`.
- [ ] Conventions d'ici à appliquer en portant : `lib/api/` dans la feature (au
      lieu de `services/`), schémas zod dans `schemas/`, `httpClient`, sonner
      (au lieu de react-toastify).

À ne pas reprendre : `react-player`, `react-router-bootstrap`,
`react-bootstrap-icons` (déclarés dans en_develop mais utilisés nulle part).

## Étape 1 : compléter User

À faire après Jukebox (décidé le 19/12/2026). Prérequis de Mailbox, Contact,
Forum et News. Manquant ici :

- [x] `EditProfileForm` — `PATCH /community/members/me`. Ville, passions,
      travail, citation, site web (http ou https) et signature, aux bornes du
      back ; un champ vidé efface la valeur. Sans le mot de passe actuel ni la
      date de naissance d'en_develop : le back ne les demande plus (date
      retirée du profil public le 14/12/2026). La fiche `/user/profile` les
      affiche, sous le courriel puis sous les connexions (citation,
      signature) ; sans profil communautaire, elle montre le compte seul.
      Différence voulue (21/12/2026) : pas de page de modification à part.
      « Modifier le profil » passe la fiche en mode édition
      (`/user/profile?edit`) : les champs prennent la place des valeurs, le
      reste de la fiche reste en lecture ; `/user/edit-profile` y redirige, et
      le menu utilisateur n'a plus qu'une entrée « Profil ». La fiche mène
      aussi aux pages de l'avatar et de la userbar (« Changer l'avatar »,
      « Changer la userbar »), masqués pendant l'édition.
- [x] `UserbarForm` + `UserUserbar` + `UserUserbarPage` —
      `POST /community/members/me/userbar`, sur `/user/userbar` (menu
      utilisateur). PNG, GIF ou JPEG, 200 Ko au plus, exactement 350×19 px :
      les dimensions sont lues dans le navigateur avant l'envoi, pour un
      message traduit sous le champ. La fiche `/user/profile` montre la
      userbar sous la signature. Le back n'a pas de route pour la retirer.
- [x] `UserPublicProfilePage` — `GET /community/members/{userAccountId}`,
      sur `/public-profile/:id`, ouvert à tous. Pseudo, ville, passions,
      travail, site web, citation, signature et userbar. Sans l'avatar ni le
      rôle d'en_develop : `GET /users/{id}` d'identity est réservé à
      l'administrateur et service_community ne les connaît pas ; l'avatar
      montre les initiales, comme sous les commentaires. Membre inconnu :
      « Ce membre n'existe pas ». La fiche privée et le profil public
      partagent leur cadre (`ProfileCardFrame`) et leurs sections
      (`MemberProfileSections`).
- [x] Liste des membres — `GET /users/me/other-users` (Mailbox, Contact),
      devenue `GET /community/members/others` : voir « Modifications back à
      déterminer ». Contact et Mailbox s'en servent, par le même sélecteur
      (`MemberDirectoryPicker`).

Ces endpoints sont ceux d'en_develop ; ceux du profil passent sous
`/community`, qui porte le profil.

## Features, dans l'ordre

Taille = fichiers source / fichiers de tests / lignes de code dans en_develop.
Toutes utilisent `ErrorLoadingCard`, `Spinner` et le fil d'Ariane. Chemins
d'en_develop, à préfixer de `/community` (`httpClient` part de `/api`).

| #   | Feature                     | Taille         | Endpoints                                                                                             | Briques et dépendances                                              | Points d'attention                                                                                                        |
| --- | --------------------------- | -------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Guestbook**               | 8 / 6 / 334    | `GET`, `POST /signatures`                                                                             | `Paginate`, `LoadingButton`                                         | Pose les patterns : liste paginée, formulaire zod, toast.                                                                 |
| 2   | **Portfolio**               | 8 / 7 / 371    | `GET /sites`, `/sites/{id}`, `PATCH …/increment`                                                      | `Paginate`                                                          | La liste renvoie des sites partiels (`PartialSite`).                                                                      |
| 3   | **Partner**                 | 12 / 10 / 717  | `GET`, `POST /partners`, `GET /partners/{id}`, `PATCH …/increment`                                    | `Paginate`, `AddItemButton`                                         | Premier `SubjectType` métier (`PARTNER`), route d'ajout protégée.                                                         |
| 4   | **Survey**                  | 14 / 9 / 530   | `GET /survey/questions[/{id}]`, `GET /survey/answers`, `PATCH /survey/answers/{id}/increment`         | shadcn Chart (recharts)                                             | Tranché : shadcn Chart remplace chart.js.                                                                                 |
| 5   | **Gallery**                 | 13 / 9 / 465   | `GET /gallery/categories[/{id}]`, `GET /gallery/images[/{id}]`, `PATCH …/increment`                   | `CategoryMenu`, lightGallery                                        | lightGallery (payante hors open source) écartée ; une visionneuse viendra plus tard.                                      |
| 6   | **Jukebox**                 | 12 / 9 / 440   | `GET /jukebox/categories[/{id}]`, `GET /jukebox/songs[/{id}]`, `PATCH …/increment`                    | `CategoryMenu`, react-audio-player                                  | Une balise `<audio>` native suffit.                                                                                       |
| 7   | **News**                    | 16 / 15 / 1011 | `GET /news/articles[/{id}]`, CRUD `/news/comments`                                                    | `Paginate`, `UserAvatar`, `<Can>`                                   | Commentaires modifiables par leur auteur (`NEWS_COMMENT`).                                                                |
| 8   | **Contact** (entre membres) | 12 / 12 / 865  | CRUD `/users/me/contacts`, `contacts_received`, `contacts_sent`, `contacts_received_count`            | `Paginate`                                                          | Données par utilisateur (clés sous `userKeys`), badge de compteur dans la navigation, `other-users`.                      |
| 9   | **Mailbox**                 | 17 / 16 / 1415 | `messages_received` (liste, détail, `PATCH`, `/moderate`), `messages_sent`, `messages_received_count` | `ModerationActions`, `Paginate`                                     | Données par utilisateur, compteur dans la navigation, `other-users`.                                                      |
| 10  | **Forum**                   | 36 / 29 / 2327 | `categories-full`, `themes`, `sujets` (CRUD, `move`, `moderate`, `increment`), `messages` (CRUD)      | `ModerationActions`, `Paginate`, `<Can>`, `UserUserbar`, `UserRole` | La plus grosse feature, trois `SubjectType`. Thèmes avec `lastMessage` partiel, aperçu d'un sujet avec un auteur partiel. |

Ordre : les petites features publiques d'abord pour figer les patterns, puis
celles à dépendance lourde, puis celles avec droits CASL, les données par
utilisateur, et le Forum en dernier.

### Suivi

- [x] Guestbook : liste paginée (`?page=`) et ajout, sans compte. Les limites
      du formulaire suivent le back (auteur 2 à 40, message 4 à 500 caractères).
      La modération (`PATCH`, `DELETE`) existe côté back, pas encore ici.
- [x] Portfolio : grille paginée (`?page=`) et fiche d'un site ; le lien
      « Visiter le site » compte le clic. La fiche montre la capture entière,
      sans l'agrandir ; la grille la recadre en 4/3. `role` et `description`
      suivent la langue de l'interface. L'administration des sites (création, modification,
      capture) existe côté back, pas encore ici.
- [x] Partner : liste paginée (`?page=`), fiche et proposition réservée aux
      membres, avec aperçu. Création JSON (description anglaise obligatoire,
      française facultative), puis envoi de l'image, que le membre peut fournir
      tant que sa proposition est en attente. Statut en attente et cache isolé
      par compte, purgé à la déconnexion. Les clics des partenaires publiés sont comptés.
      Publication et modification restent dans l’administration.
- [x] Survey : menu des sondages publiés et carte de la question choisie, gardée
      dans l'URL (`?question=`). Vote anonyme, retenu un an par le navigateur
      et seulement s'il a compté ; ensuite les résultats en camembert (shadcn
      Chart, recharts, à la place de chart.js), avec légende. La question lue
      porte ses réponses : `GET /survey/answers` n'est plus appelé. Le menu
      demande 100 questions, le maximum d'une page de l'API. Cache isolé par
      compte (l'administrateur voit les questions non publiées), purgé à la
      déconnexion. L'administration des questions existe côté back, pas ici.
- [x] Gallery : catégorie choisie gardée dans l'URL (`?cat=`), avec ses
      images, les plus vues d'abord, paginées par 30 (`?page=`), le défaut de
      l'API. Depuis la refonte visuelle du 2026-12-21, qui remplace le menu en
      arbre (`CategoryMenu`), la page s'ouvre sur les chiffres de la galerie
      et les catégories racines, en pastilles et en tuiles ; une catégorie
      montre ses parents (`ancestors`), sa description et ses chiffres, ses
      sous-catégories en tuiles (`?parent=`), puis ses images en grille
      « bento » (la plus vue en grand sur la première page). Pastilles et
      tuiles comptent les images de toute la branche (`nbImageTotal`) ; une
      tuile et l'en-tête d'une catégorie prennent pour couverture l'image la
      plus vue de la branche (`includeSubcategories=true`), si bien qu'une
      catégorie qui ne range ses images que dans ses sous-catégories a aussi
      la sienne. Les listes de catégories sont paginées par le back : le front
      en lit une page de 100. Sans lightGallery ni visionneuse pour
      l'instant : une image s'ouvre en taille réelle dans un nouvel onglet, ce
      qui compte une vue, ajoutée au compteur dans le cache sans relire la
      galerie. Le back expose `hasChildren` et `weight` dans ses listes
      (`service_community`, MR !28). Cache isolé par compte (l'administrateur
      reçoit l'auteur des images), purgé à la déconnexion. Le dépôt et la
      gestion des images existent côté back, pas ici.
- [x] Jukebox : même page que l'ancienne Gallery (menu, catégorie dans `?cat=`, morceaux
      les plus écoutés d'abord, paginés par 30 dans `?page=`), dont les cadres
      sont désormais partagés (`components/category/`). Une balise `<audio>`
      native remplace react-audio-player ; rien n'est chargé avant la lecture
      (`preload="none"`), la durée vient de l'API. Une écoute compte quand la
      lecture part du début ; le compteur s'incrémente dans le cache sans
      relire la page, qui se retrierait et pourrait arrêter le morceau en
      cours. Le back expose `hasChildren` dans la liste des catégories
      (`service_community`, branche `feat/jukebox-list-fields`). Cache isolé
      par compte (l'administrateur reçoit l'auteur des morceaux), purgé à la
      déconnexion. Le dépôt et la gestion des morceaux existent côté back, pas
      ici.
      Refonte visuelle demandée (2026-12-22), sur le modèle de la Gallery, qui
      remplace le menu en arbre : catégories en pochettes de disque (un
      dégradé propre à chaque catégorie, faute d'image, et un vinyle qui
      tourne au survol) et en pastilles ; une catégorie s'ouvre comme une
      playlist (pochette, parents, chiffres, bouton « Écouter »), puis ses
      sous-catégories et la liste de ses morceaux (rang, écoutes, durée).
      Un lecteur unique, collé au bas de l'écran sur tout le site (monté
      dans le layout, il continue quand on quitte le jukebox, jusqu'à ce
      qu'on le ferme), remplace une balise
      `<audio>` par morceau : précédent / suivant, progression, volume,
      enchaînement des morceaux de la page, lecture aléatoire (le morceau
      en cours en tête, la suite mélangée ; « Écouter » part alors d'un
      morceau au hasard), répétition (aucune, toute la liste, ou le
      morceau en cours, dont chaque relance compte une écoute), et la
      musique continue d'une
      catégorie à l'autre. Il passe par la Media Session du système (titre
      affiché par l'OS, touches multimédia, casque, écran de verrouillage).
      Une écoute compte toujours quand la lecture part du début ; le
      compteur s'incrémente sur toutes les pages en cache.
- [x] News : liste des articles publiés, les plus récents d'abord, paginée par
      6 (`?page=`), et détail avec ses commentaires, du plus ancien au plus
      récent, paginés par 6 (`?page=`) ; « N commentaires » mène à
      `#comments`. Un membre ajoute un commentaire avec aperçu, le corrige et
      le supprime ; un modérateur corrige et supprime tous les commentaires
      (`NEWS_COMMENT`, condition sur `member.userAccountId`). L'auteur d'un
      commentaire n'a ni avatar ni rôle, que service_community ne connaît pas :
      ses initiales, sa citation, sa signature et sa userbar ; son pseudo, comme
      celui de l'auteur d'un article, mène à son profil public. Compte
      supprimé : « ancien membre », sans lien ; pseudo pas encore arrivé par le bus :
      « membre ». L'aperçu lit le profil communautaire du membre
      (`GET /community/members/me`) sans l'attendre. Pas de commentaire sous
      un article en attente. L'accueil montre les trois derniers articles.
      Cache isolé par compte (auteur et administrateur voient les articles en
      attente), purgé à la déconnexion. L'écriture des articles existe côté
      back, pas ici.
- [x] Contact : carnet du membre sur `/user/contact`, en trois onglets gardés
      dans l'URL (`?tab=`) et paginés par 12 (`?page=`) : ses contacts
      (acceptés, qu'il ait envoyé ou reçu la demande), les demandes reçues en
      attente (accepter, ignorer) et ses demandes envoyées (annuler). Une
      demande ignorée reste « en attente » pour son auteur, comme sur
      en_develop. Compteur des demandes reçues dans la barre (relu toutes les
      30 s) et entrée « Contacts » dans le menu utilisateur. Cache isolé par
      compte (`contactKeys`), purgé à la déconnexion.
      Nouvelle demande sur `/user/contact/add`, ouverte par « Ajouter un
      contact » au-dessus des onglets : à la place de la liste déroulante
      d'en_develop, les membres de l'annuaire (`/community/members/others`),
      triés par pseudo et cherchés par pseudo, dix à la fois (au-delà, on
      affine la recherche). Le membre choisi passe dans l'URL
      (`?member=<id>`), où la demande se confirme ; le profil public d'un
      membre (« Ajouter en contact ») y mène directement.
      Différence imposée par le back : ni avatar ni dernière visite sur la
      carte, le service ne les connaît pas ; l'avatar montre les initiales.
- [x] Mailbox : boîte du membre sur `/user/mailbox`, en trois dossiers gardés
      dans l'URL (`?tab=`) : boîte de réception (non lus et lus), archivés et
      corbeille, paginés par 30 (`?page=`). Sélection en lot (tout cocher,
      décocher, inverser) et changement d'état d'un geste
      (`ModerationActions`, version shadcn). Lecture sur `/user/mailbox/:id`,
      qui marque le message lu à l'ouverture ; répondre, marquer non lu,
      archiver, mettre à la corbeille, remettre dans la boîte. Nouveau message
      et réponse (`/user/mailbox/add`, `/user/mailbox/answer/:id`, sujet
      « RE: » et destinataire figés) avec aperçu. Compteur des non lus dans la
      barre (relu toutes les 30 s), entrée « Messagerie » dans le menu
      utilisateur, « Envoyer un message » sur le profil public
      (`/user/mailbox/add?to=<id>`). Cache isolé par compte (`mailboxKeys`),
      purgé à la déconnexion.
      Les destinataires se cherchent dans l'annuaire, avec le sélecteur de
      Contact, à la place de la liste déroulante d'en_develop : chacun s'ajoute
      à la liste des destinataires choisis, d'où il se retire, jusqu'à 8 (la
      borne du back, 10 sur en_develop) ; le membre du lien est déjà choisi.
      Différence imposée par le back : sujet limité à 80 caractères (100 sur
      en_develop). Ajout : « Supprimer définitivement » dans la corbeille
      (`DELETE`), une boîte étant pleine à 2 000 messages. Pas d'onglet des
      messages envoyés, absent d'en_develop, bien que l'API les serve
      (`/mailbox/sent`).
- [x] Forum : accueil `/forum` (catégories racines et leurs
      sous-catégories, avec sujets, messages et dernier message), catégorie
      `/forum/category/:id` (ses sous-catégories, puis ses sujets paginés par
      6 dans `?page=`, épinglés d'abord), sujet `/forum/topic/:id` (messages
      paginés par 6 ; une vue comptée à l'ouverture ; réponse masquée quand il
      est fermé). Formulaires protégés du sujet (titre et message initial) et
      du message, avec aperçu. Modérateurs : sélection en lot pour ouvrir,
      fermer, épingler, désépingler (`ModerationActions`), déplacer un sujet
      (choix parmi les racines et sous-catégories), supprimer un sujet ou une
      réponse. Droits listés sous les pages et légende des sujets, comme sur
      en_develop ; entrée « Forum » dans le menu « Modules ».
      Différences imposées par le back : deux niveaux de catégories (racine et
      sous-catégories) au lieu des catégories et thèmes ; une racine sans
      sous-catégorie est son propre forum, et la page d'une catégorie liste
      aussi les sujets de ses sous-catégories. Routes en anglais
      (`category`, `topic` au lieu de `theme`, `sujet`). Ni avatar ni rôle sous
      l'auteur d'un message : le service ne les connaît pas (initiales).
      Ajout : les liens « dernier message » ouvrent la dernière page du sujet
      (`?page=last`) sur l'ancre du message. Gardé d'en_develop : seuls les
      modérateurs suppriment une réponse, bien que l'API le permette à son
      auteur ; le message initial ne se supprime pas (on supprime le sujet).
      Non porté dans cette étape : la partie Forum de l'accueil (carrousel).
- [x] Accueil et navigation : barre sombre et logo E.N Develop, menu
      « Modules », accueil repris d'en_develop (présentation, carte Boutique).
      Le site s'appelle E.N Develop, la boutique en est une section.

## Pour chaque feature

1. Endpoints disponibles dans `service_community` et routés par Kong.
2. Types, `lib/api/`, hooks TanStack Query et query keys repris d'en_develop,
   chemins adaptés.
3. Vues réécrites avec les composants shadcn ; formulaires en zod.
4. Traductions `en` et `fr` copiées, namespace déclaré.
5. Tests repris d'en_develop comme spec (sélecteurs par rôle et label), adaptés
   aux helpers d'ici.
6. Entrée ajoutée à `MODULE_NAV_ITEMS` (`components/layout/navItems.ts`) : le
   module apparaît dans le menu « Modules ». L'accueil n'a pas de carte par
   module ; News et Forum y ajoutent leur propre partie (dernières actualités ;
   carrousel, avec ses images converties en WebP).
