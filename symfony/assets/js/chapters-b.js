/* =========================================================
   Cours — partie 2 : fiabilité, sécurité et fonctionnalités avancées
   ========================================================= */
(function () {
  const { C, note, table, widget } = Kit;
  const h = String.raw;
  const CH = (window.CHAPTERS = window.CHAPTERS || []);

  /* ------------------------------------------------------- 10 */
  CH.push({
    id: "tests", icon: "beaker", title: "Tests automatisés avec Codeception", short: "pyramide des tests, tests fonctionnels, base isolée, Cest",
    lead: "Pourquoi écrire du code qui teste le code, quels types de tests existent, et comment un test fonctionnel simule un vrai utilisateur.",
    question: "À quoi servent des tests si l'application marche déjà quand on clique dessus ?",
    sections: [
      { id: "pourquoi", title: "Le vrai rôle des tests : la non-régression", html: h`
<p>Tester à la main, c'est cliquer sur chaque page après chaque modification. Au chapitre 17, il y a des dizaines de pages, de rôles et d'états : personne ne refait tout à chaque commit. Résultat : une modification du chapitre 16 peut casser le chapitre 7 sans que personne ne s'en aperçoive.</p>
<p>Un test automatisé <strong>fige un comportement attendu</strong>. Il ne prouve pas que le code est juste ; il signale dès qu'un comportement qui marchait <strong>cesse</strong> de marcher. C'est un filet de sécurité qui permet de modifier le code sans peur.</p>
` },
      { id: "pyramide", title: "La pyramide des tests", html: h`
${table(["Type", "Ce qu'il teste", "Vitesse", "Dans le TP"], [
  ["Unitaire", "une classe isolée, sans base ni HTTP", "millisecondes", "peu utilisé"],
  ["Fonctionnel", "une requête traverse toute l'application (routeur, contrôleur, base, Twig)", "rapide", "<strong>la suite Application</strong>"],
  ["Acceptation (navigateur)", "un vrai navigateur, avec JavaScript", "lent", "non"]
])}
<p>Plus on monte, plus le test est réaliste mais lent et fragile. On écrit donc beaucoup de tests rapides et peu de tests lents. Le TP privilégie les tests <strong>fonctionnels</strong> : ils vérifient ce que voit l'utilisateur (« la page affiche 15 annonces », « le bouton Modifier est absent ») sans le coût d'un navigateur réel.</p>
<p>Le module <strong>Symfony</strong> de Codeception joue le rôle d'un navigateur <strong>interne</strong> : il fabrique une <code>Request</code>, la passe directement au <code>Kernel</code> et analyse la <code>Response</code>. Aucun serveur web, aucun réseau. C'est possible grâce aux objets Request/Response du chapitre 1. Ce navigateur n'exécute pas de JavaScript.</p>
` },
      { id: "isolation", title: "Une base de test isolée et remise à zéro", html: h`
<p>Un test ne doit dépendre ni de l'ordre d'exécution ni des tests précédents. Sinon un test qui échoue « au hasard » devient impossible à diagnostiquer.</p>
<ul>
  <li><strong>Base séparée</strong> : <code>APP_ENV=test</code> utilise sa propre base (SQLite dans le TP). Les tests ne détruisent jamais tes données de développement.</li>
  <li><strong>Schéma recréé</strong> à chaque lancement (<code>doctrine:schema:create</code>) : on part toujours d'un état connu.</li>
  <li><strong>Annulation après chaque test</strong> : avec <code>cleanup: true</code>, le module Doctrine ouvre une transaction au début du test et l'annule à la fin. Ce que le test a écrit disparaît, et le suivant repart d'une base propre.</li>
</ul>
${note("info", "Pourquoi SQLite en test et PostgreSQL en dev", h`<p>SQLite est un simple fichier, sans serveur : il se crée en un instant et marche aussi sur la machine de CI sans Docker. En contrepartie, il diffère parfois de PostgreSQL (fonctions, sensibilité à la casse). D'où l'usage de <code>LOWER()</code> dans la recherche du chapitre 12 : ce code fonctionne pareil sur les deux moteurs.</p>`)}
` },
      { id: "cest", title: "Anatomie d'un Cest", html: h`
${C("php", "tests/Application/Advertisement/ListCest.php")`
class ListCest
{
    public function listShowsFifteenAdvertisements(ApplicationTester $I): void
    {
        AdvertisementFactory::createMany(20);     // Arrange : préparer les données
        $I->amOnPage('/advertisement');            // Act : agir
        $I->seeResponseCodeIsSuccessful();         // Assert : vérifier
        $I->seeNumberOfElements('.list-group-item', 15);
    }
}
`}
<ul>
  <li>Chaque méthode publique est un test. <code>$I</code> est l'<strong>acteur</strong> : le test se lit comme un scénario (« je suis sur la page… je vois… »).</li>
  <li>Structure <strong>Arrange / Act / Assert</strong> : préparer, agir, vérifier.</li>
  <li>Chaque test crée <strong>ses propres données</strong> avec Foundry, sans dépendre des fixtures : ce qu'il vérifie est visible dans le test lui-même.</li>
  <li><code>#[DataProvider]</code> lance le même test avec plusieurs jeux de données ; <code>#[Group]</code> permet de n'en lancer qu'une partie.</li>
</ul>
${note("tip", "Les tests de disponibilité", h`<p>Un test qui visite chaque URL et vérifie qu'elle ne renvoie pas d'erreur 500 coûte très peu et attrape énormément d'erreurs : gabarit cassé, variable manquante, route renommée. C'est souvent le premier test à écrire.</p>`)}
` }
    ],
    retenir: [
      "Un test fige un comportement : il détecte les régressions et permet de modifier sans peur.",
      "Pyramide : beaucoup de tests rapides, peu de tests lents ; le TP utilise surtout des tests fonctionnels.",
      "Le module Symfony envoie des <code>Request</code> au Kernel sans serveur ni JavaScript.",
      "Base de test séparée, schéma recréé, transaction annulée après chaque test (<code>cleanup: true</code>).",
      "Un Cest : méthodes publiques = tests, <code>$I</code> = acteur, Arrange / Act / Assert."
    ]
  });

  /* ------------------------------------------------------- 11 */
  CH.push({
    id: "ci", icon: "rocket", title: "Intégration continue", short: "pipeline, runner, jobs, tags, artefacts",
    lead: "Pourquoi faire tourner les tests sur un serveur à chaque push, et comment GitLab, le runner et le fichier .gitlab-ci.yml s'articulent.",
    question: "Pourquoi relancer sur un serveur des tests qu'on peut lancer soi-même ?",
    sections: [
      { id: "principe", title: "Le principe de l'intégration continue", html: h`
<p>Lancer les tests en local repose sur la bonne volonté de chacun : on oublie, on est pressé, on fait <code>--no-verify</code>. L'<strong>intégration continue</strong> (CI) les lance <strong>automatiquement</strong>, sur une machine neutre, à chaque <code>push</code>.</p>
<ul>
  <li><strong>Machine neutre</strong> : elle part d'un dépôt fraîchement cloné. Un fichier oublié dans le commit ou une dépendance absente du <code>composer.json</code> font échouer la CI alors que « ça marchait chez moi ».</li>
  <li><strong>Visible par tous</strong> : chaque commit porte un statut vert ou rouge dans GitLab.</li>
  <li><strong>Non contournable</strong> : contrairement aux hooks locaux.</li>
</ul>
<p>« Continue » signifie qu'on intègre <strong>souvent</strong> de petites modifications : un problème est détecté quelques minutes après son introduction, quand on sait encore ce qu'on vient de changer.</p>
` },
      { id: "runner", title: "GitLab, le runner et les tags", html: h`
<p>GitLab <strong>orchestre</strong> mais n'exécute rien lui-même. Le travail est fait par un <strong>runner</strong> : un programme installé sur une machine (ta VM dans le TP) qui interroge GitLab, récupère les jobs, les exécute et renvoie le résultat.</p>
${table(["Notion", "Définition"], [
  ["Pipeline", "l'ensemble des jobs déclenchés par un push"],
  ["Stage", "une étape ; les stages s'exécutent l'un après l'autre"],
  ["Job", "une suite de commandes ; les jobs d'un même stage peuvent tourner en parallèle"],
  ["Exécuteur <code>shell</code>", "le runner lance les commandes directement sur sa machine : PHP et Composer doivent y être installés"],
  ["Tags", "étiquettes qui choisissent le runner ; un job ne va que sur un runner qui possède <strong>tous</strong> ses tags"]
])}
<p>Les tags <code>php8.4</code> et <code>composer</code> décrivent ce que la machine sait faire. Le TP désactive les runners partagés de l'instance pour que les jobs tournent sur <strong>ta</strong> VM, avec le bon environnement.</p>
` },
      { id: "yml", title: "Lire un .gitlab-ci.yml", html: h`
${C("yaml", ".gitlab-ci.yml (forme générale)")`
test:
  tags: [php8.4, composer]
  script:
    - composer install --no-interaction --no-progress   # personne pour répondre aux questions
    - bin/console sass:build      # sinon la feuille de style compilée manque
    - composer test               # le même script qu'en local
  artifacts:
    when: on_failure
    paths: [tests/_output/]
`}
<ul>
  <li>Un job échoue dès qu'une commande renvoie un <strong>code de sortie</strong> différent de 0. Toute la CI repose sur cette convention Unix : 0 = succès.</li>
  <li><strong>Les mêmes scripts Composer qu'en local</strong> (chapitre 3) : aucune divergence possible entre « mes tests » et « les tests de la CI ».</li>
  <li><code>sass:build</code> : la CI part de zéro, rien de ce qui est généré chez toi n'existe. Tout ce qui se compile doit être compilé dans le job.</li>
  <li><strong>Artefacts</strong> : des fichiers conservés après le job. En cas d'échec, <code>tests/_output/</code> contient la page HTML reçue par le test qui a échoué. Sans cela, on ne sait pas ce que le test a vu.</li>
</ul>
${widget("pipeline")}
` }
    ],
    retenir: [
      "La CI lance les tests sur une machine neutre à chaque push : non contournable, visible par tous.",
      "GitLab orchestre ; le runner exécute ; les tags choisissent le runner.",
      "Un job échoue si une commande renvoie un code de sortie non nul.",
      "La CI exécute les mêmes scripts Composer qu'en local et doit tout recompiler (<code>sass:build</code>).",
      "Artefacts <code>when: on_failure</code> : garder de quoi comprendre un échec."
    ]
  });

  /* ------------------------------------------------------- 12 */
  CH.push({
    id: "ui", icon: "palette", title: "Recherche, assets et thème", short: "requêtes paramétrées, GET, AssetMapper, Sass",
    lead: "Écrire une recherche sûre, comprendre comment le CSS et le JavaScript arrivent au navigateur, et pourquoi Sass pour personnaliser Bootstrap.",
    question: "Pourquoi setParameter() plutôt que de coller le texte recherché dans la requête ?",
    sections: [
      { id: "injection", title: "Recherche et injection SQL", html: h`
${C("php")`
// DANGEREUX : le texte saisi devient du code SQL
->where("a.title LIKE '%" . $search . "%'")

// CORRECT : requête paramétrée
->where('LOWER(a.title) LIKE LOWER(:search)')
->setParameter('search', '%' . $search . '%')
`}
<p>Si l'utilisateur tape <code>' OR '1'='1</code>, la première version modifie la <strong>structure</strong> de la requête : c'est une <strong>injection SQL</strong>. Elle peut lire, modifier ou supprimer n'importe quelle donnée.</p>
<p>Avec un paramètre, la requête et la valeur sont envoyées <strong>séparément</strong> à la base. La valeur ne peut jamais être interprétée comme du SQL, quoi qu'elle contienne. Règle absolue : <strong>jamais de concaténation</strong> de données utilisateur dans une requête.</p>
<p><code>LOWER()</code> des deux côtés rend la recherche insensible à la casse, de la même façon sous PostgreSQL et sous SQLite.</p>
` },
      { id: "get", title: "Pourquoi le formulaire de recherche est en GET", html: h`
<p>Une recherche <strong>lit</strong> sans rien modifier : c'est exactement le rôle de GET. Les critères apparaissent dans l'URL (<code>?search=vélo</code>), ce qui permet de :</p>
<ul>
  <li>partager ou mettre en favori un résultat de recherche ;</li>
  <li>revenir en arrière avec le navigateur sans message « renvoyer le formulaire ? » ;</li>
  <li>combiner recherche et pagination (<code>?search=vélo&amp;page=2</code>).</li>
</ul>
<p>Le champ est prérempli avec <code>app.request.query.get('search')</code> : l'utilisateur voit ce qu'il a cherché. Twig échappe cette valeur à l'affichage, ce qui protège aussi contre le XSS.</p>
` },
      { id: "assetmapper", title: "AssetMapper : servir CSS et JavaScript sans Node", html: h`
<p>Les navigateurs modernes savent charger des modules JavaScript (<code>import</code>) directement. <strong>AssetMapper</strong> en profite : pas de <code>npm</code>, pas de bundler comme Webpack.</p>
${table(["", "Webpack Encore", "AssetMapper (TP)"], [
  ["Outil requis", "Node.js + npm", "PHP seulement"],
  ["Étape de build JS", "obligatoire", "aucune"],
  ["Dépendances JS", "<code>package.json</code>", "<code>importmap.php</code> (<code>importmap:require bootstrap</code>)"]
])}
<p>Un <strong>importmap</strong> dit au navigateur où trouver chaque module (« <code>bootstrap</code> se trouve à telle URL »).</p>
<p>AssetMapper <strong>versionne</strong> aussi les fichiers : <code>app.css</code> devient <code>app-3f2a9c.css</code>, le suffixe étant calculé à partir du contenu. Le navigateur peut garder le fichier en cache indéfiniment ; dès que le contenu change, le nom change et le cache est contourné. C'est le même principe que le <code>?v=2</code> ajouté à la main sur un site statique.</p>
` },
      { id: "sass", title: "Sass : personnaliser Bootstrap à la source", html: h`
<p>On pourrait réécrire les couleurs de Bootstrap en CSS par-dessus ses règles. Mais Bootstrap calcule des dizaines de valeurs dérivées à partir de quelques <strong>variables</strong> : boutons, bordures, survols, contrastes.</p>
<p><strong>Sass</strong> est un langage qui se compile en CSS. Il permet de modifier ces variables <strong>avant</strong> que Bootstrap ne les utilise :</p>
${C("scss", "assets/styles/app.scss")`
$primary: #1f3a5f;                 // 1. redéfinir les variables AVANT Bootstrap
$badge-font-size: 1rem;

@import '../../vendor/twbs/bootstrap/scss/functions';
@import '../../vendor/twbs/bootstrap/scss/variables';   // 2. $theme-colors existe maintenant

$theme-colors: map-merge($theme-colors, ('accent1': #e07a5f));   // 3. on l'enrichit

@import '../../vendor/twbs/bootstrap/scss/bootstrap';   // 4. tout est généré avec nos valeurs
`}
<p><strong>Pourquoi cet ordre précis ?</strong> Bootstrap déclare ses variables avec <code>!default</code> : « utilise cette valeur seulement si la variable n'existe pas déjà ». Une variable définie <strong>avant</strong> l'import gagne donc. En revanche, <code>map-merge</code> a besoin que <code>$theme-colors</code> existe déjà : il faut l'appeler <strong>après</strong> l'import des variables, mais <strong>avant</strong> celui de Bootstrap complet, qui génère les classes.</p>
<p>Une seule ligne change toute la cohérence visuelle, et la nouvelle couleur de thème donne automatiquement <code>.btn-accent1</code>, <code>.text-bg-accent1</code>… Comme le Sass doit être compilé, <code>sass:build</code> (ou <code>--watch</code> en développement) est nécessaire partout, y compris en CI.</p>
${widget("theme")}
` }
    ],
    retenir: [
      "Requête paramétrée (<code>setParameter()</code>) : la valeur n'est jamais interprétée comme du SQL.",
      "Recherche en GET : URL partageable, retour arrière sans renvoi, combinable avec la pagination.",
      "AssetMapper : modules JS natifs + importmap, sans Node ni bundler ; fichiers versionnés par leur contenu.",
      "Sass : variables redéfinies avant l'import (<code>!default</code>), <code>map-merge</code> après les variables ; compilé partout, CI comprise."
    ]
  });

  /* ------------------------------------------------------- 13 */
  CH.push({
    id: "securite", icon: "lock", title: "Sécurité : authentification et autorisation", short: "hachage, pare-feu, rôles, IsGranted, Voters, Blameable",
    lead: "Distinguer « qui es-tu ? » de « as-tu le droit ? », comprendre le stockage des mots de passe et pourquoi les règles fines vont dans un Voter.",
    question: "Pourquoi un Voter plutôt qu'un simple if dans le contrôleur ?",
    sections: [
      { id: "authn", title: "Authentification ≠ autorisation", html: h`
${table(["", "Authentification", "Autorisation"], [
  ["Question", "<strong>qui</strong> es-tu ?", "as-tu le <strong>droit</strong> ?"],
  ["Échec", "401 → redirection vers la connexion", "403 Accès refusé"],
  ["Dans Symfony", "pare-feu (<code>firewall</code>), formulaire de connexion", "rôles, <code>access_control</code>, <code>IsGranted</code>, Voters"]
])}
<p>Le <strong>pare-feu</strong> s'exécute au début de chaque requête. Il retrouve l'utilisateur, en général grâce à la <strong>session</strong> : après la connexion, le serveur stocke l'identifiant de l'utilisateur et le navigateur garde un cookie de session. HTTP est sans état ; la session recrée la notion d'« utilisateur connecté » d'une requête à l'autre.</p>
` },
      { id: "hash", title: "Les mots de passe : hacher, jamais chiffrer", html: h`
<p>On ne stocke <strong>jamais</strong> un mot de passe, même chiffré : un mot de passe chiffré peut être déchiffré par quiconque vole la clé. On stocke une <strong>empreinte</strong> (<em>hash</em>), calculée par une fonction à sens unique. À la connexion, on recalcule l'empreinte du mot de passe saisi et on compare.</p>
<ul>
  <li><strong>Sel</strong> : une valeur aléatoire ajoutée à chaque mot de passe avant le hachage. Deux utilisateurs avec le même mot de passe ont des empreintes différentes, et les tables d'empreintes précalculées deviennent inutiles.</li>
  <li><strong>Lenteur volontaire</strong> : bcrypt et argon2 sont conçus pour être lents (quelques dizaines de millisecondes). C'est imperceptible pour une connexion, mais cela rend un essai de milliards de mots de passe beaucoup trop long. MD5 et SHA-1, très rapides, sont donc à proscrire.</li>
  <li><code>algorithm: auto</code> laisse Symfony choisir le meilleur algorithme disponible et faire évoluer les anciennes empreintes.</li>
</ul>
${note("info", "Pourquoi un hachage rapide en dev et en test", h`<p>Les fixtures créent des dizaines d'utilisateurs, les tests en créent à chaque méthode. Avec un algorithme lent, le jeu de tests prendrait plusieurs minutes. Le TP règle donc un coût minimal hors production. L'<strong>ancre YAML</strong> (<code>&amp;nom</code> puis <code>*nom</code>) évite de recopier le même bloc de configuration pour <code>dev</code> et <code>test</code>.</p>`)}
` },
      { id: "roles", title: "Rôles, IsGranted et is_granted()", html: h`
<p>Un <strong>rôle</strong> est un droit global : <code>ROLE_USER</code>, <code>ROLE_ADMIN</code>. <code>getRoles()</code> ajoute toujours <code>ROLE_USER</code>, si bien que tout utilisateur connecté l'a. La <strong>hiérarchie</strong> (<code>ROLE_ADMIN: ROLE_USER</code>) évite d'attribuer chaque rôle à la main.</p>
<p>Il faut protéger <strong>deux endroits</strong>, qui ont deux rôles différents :</p>
${table(["Où", "Outil", "Rôle"], [
  ["Contrôleur", "<code>#[IsGranted('ROLE_USER')]</code>", "<strong>sécurité</strong> : bloque l'accès même par URL tapée à la main"],
  ["Gabarit", "<code>{% if is_granted('ROLE_USER') %}</code>", "<strong>ergonomie</strong> : ne pas montrer un bouton inutilisable"]
])}
${note("warn", null, h`<p>Masquer un bouton n'est <strong>pas</strong> une protection : l'URL reste accessible. Inversement, protéger l'action sans masquer le bouton mène l'utilisateur vers une page d'erreur 403. Il faut les deux.</p>`)}
` },
      { id: "voter", title: "Les Voters : des règles qui dépendent de l'objet", html: h`
<p>« Seul l'auteur peut modifier son annonce » ne peut pas s'exprimer avec un rôle : la réponse dépend de <strong>l'annonce</strong>. On pourrait écrire un <code>if</code> dans le contrôleur, mais la même règle doit aussi être vérifiée dans le gabarit (afficher le bouton), dans l'action de suppression, et plus tard dans le workflow.</p>
<p>Un <strong>Voter</strong> centralise la règle :</p>
${C("php", "src/Security/Voter/AdvertisementVoter.php")`
protected function supports(string $attribute, mixed $subject): bool
{
    return in_array($attribute, [self::EDIT, self::DELETE])
        && $subject instanceof Advertisement;        // « est-ce une question pour moi ? »
}

protected function voteOnAttribute(string $attribute, mixed $subject, TokenInterface $token): bool
{
    $user = $token->getUser();
    return $user instanceof User && $subject->getOwner() === $user;  // la réponse
}
`}
<p>Partout ailleurs, on pose la même question : <code>#[IsGranted('EDIT', 'advertisement')]</code> dans le contrôleur, <code>is_granted('EDIT', advertisement)</code> dans Twig. Changer la règle (« les admins peuvent aussi modifier ») ne touche qu'un fichier. Le voter se teste aussi isolément.</p>
<p>Symfony interroge tous les voters ; ceux qui ne sont pas concernés s'abstiennent (<code>supports()</code> renvoie <code>false</code>).</p>
${widget("voter")}
` },
      { id: "blameable", title: "Blameable : le propriétaire ne vient pas du formulaire", html: h`
<p>Si le propriétaire d'une annonce était un champ du formulaire, n'importe qui pourrait créer une annonce au nom d'un autre. <strong>Blameable</strong> fonctionne comme Timestampable (chapitre 7) : à l'insertion, il renseigne le propriétaire avec l'<strong>utilisateur connecté</strong>, côté serveur.</p>
<p>Principe général : une donnée de sécurité (qui, quand, quels droits) est toujours déterminée par le serveur, jamais reçue du client.</p>
` }
    ],
    retenir: [
      "Authentification = qui es-tu (401) ; autorisation = as-tu le droit (403).",
      "Mot de passe : empreinte salée et volontairement lente (bcrypt/argon2), jamais stocké ni chiffré.",
      "<code>#[IsGranted]</code> protège ; <code>is_granted()</code> dans Twig ne fait que masquer : il faut les deux.",
      "Voter = règle qui dépend de l'objet, écrite une fois : <code>supports()</code> puis <code>voteOnAttribute()</code>.",
      "Blameable : le propriétaire vient de l'utilisateur connecté, jamais du formulaire."
    ]
  });

  /* ------------------------------------------------------- 14 */
  CH.push({
    id: "inscription", icon: "mail", title: "Inscription, e-mails et événements", short: "lien signé, Mailer, Messenger, écouteurs, flash",
    lead: "Pourquoi confirmer une adresse e-mail, comment un lien peut être infalsifiable, et à quoi servent les files de messages et les événements.",
    question: "Comment le site sait-il qu'un lien de confirmation n'a pas été fabriqué à la main ?",
    sections: [
      { id: "verif", title: "Pourquoi vérifier l'adresse", html: h`
<p>N'importe qui peut taper n'importe quelle adresse dans un formulaire d'inscription. Envoyer un lien et attendre le clic prouve que la personne <strong>possède</strong> cette boîte mail. Sans cela : comptes créés au nom d'autrui, adresses fausses impossibles à contacter, inscriptions automatisées en masse.</p>
<p>Le mot de passe est un champ <strong>non mappé</strong> (<code>mapped: false</code>) : il n'existe pas dans l'entité, qui ne stocke que l'empreinte. Le contrôleur lit le mot de passe en clair, le hache, puis le place dans l'entité. <code>RepeatedType</code> demande une confirmation, pour éviter une faute de frappe qui bloquerait le compte dès sa création.</p>
${widget("password")}
` },
      { id: "signature", title: "Les liens signés", html: h`
<p>Le lien de confirmation ressemble à <code>/verify?id=12&amp;expires=1735000000&amp;signature=a9f3…</code>. La <strong>signature</strong> est une empreinte (HMAC) calculée à partir de l'URL et d'une clé secrète connue du serveur seul (<code>APP_SECRET</code>).</p>
<ul>
  <li>Modifier <code>id=12</code> en <code>id=13</code> invalide la signature : impossible de confirmer le compte d'un autre.</li>
  <li><code>expires</code> fait partie de ce qui est signé : impossible de prolonger un lien expiré.</li>
  <li>Le serveur n'a <strong>rien à stocker</strong> : il recalcule la signature et compare.</li>
</ul>
<p>C'est le travail de <strong>VerifyEmailBundle</strong>. Au clic, <code>isVerified</code> passe à vrai.</p>
` },
      { id: "mailer", title: "Mailer, Mailpit et Messenger", html: h`
<p><strong>Mailer</strong> sépare le message de son moyen d'envoi : le <em>transport</em>, configuré par une URL (<code>MAILER_DSN</code>). Le code ne change pas, que l'on envoie via un serveur SMTP réel, un service externe ou un piège de développement.</p>
<p><strong>Mailpit</strong> est ce piège : un faux serveur SMTP dans Docker qui capture tous les e-mails et les affiche dans une interface web. En développement, aucun vrai e-mail ne part par erreur vers une vraie personne.</p>
<p><strong>Messenger</strong> rend l'envoi <strong>asynchrone</strong> : au lieu d'envoyer l'e-mail pendant la requête (une ou deux secondes d'attente), on dépose un message dans une file. Un processus séparé (le <em>worker</em>, <code>messenger:consume</code>) l'envoie plus tard. L'utilisateur reçoit sa page immédiatement, et un serveur mail indisponible ne fait pas planter l'inscription : le message sera réessayé.</p>
${note("warn", "Pourquoi le TP route les e-mails en synchrone en dev", h`<p>Sans worker qui tourne, les messages restent dans la file et aucun e-mail n'arrive jamais. En dev et en test, on les traite donc immédiatement (<code>sync</code>). Les tests peuvent alors vérifier qu'un e-mail a été envoyé et extraire le lien qu'il contient.</p>`)}
` },
      { id: "listener", title: "Écouteurs : agir sur toutes les requêtes", html: h`
<p>« Un utilisateur non vérifié ne peut rien faire d'autre que vérifier son adresse » est une règle qui concerne <strong>toutes</strong> les pages. La recopier dans chaque contrôleur serait fragile. On écoute plutôt l'événement <code>kernel.request</code>, émis au début de chaque requête :</p>
<ul>
  <li>on ne traite que la <strong>requête principale</strong> : une page peut déclencher des sous-requêtes internes (fragments), qui ne doivent pas être redirigées ;</li>
  <li>on <strong>exclut</strong> les routes nécessaires (vérification, renvoi du lien, déconnexion, barre de débogage), sinon la redirection tourne en boucle ;</li>
  <li>on génère l'URL de redirection par son nom de route, jamais en dur.</li>
</ul>
` },
      { id: "events", title: "Événements maison : découpler", html: h`
<p>Après l'inscription, il faut envoyer l'e-mail. Le même e-mail doit être renvoyé depuis la page « je n'ai rien reçu ». Plutôt que d'appeler le mailer à deux endroits, le contrôleur <strong>annonce</strong> ce qui s'est passé :</p>
${C("php")`
$dispatcher->dispatch(new UserRegisteredEvent($user));
// un écouteur, ailleurs, réagit : il envoie l'e-mail de confirmation
`}
<p><strong>Pourquoi ?</strong> Le contrôleur ne sait pas ce qui se passe après une inscription, et n'a pas à le savoir. Demain, on pourra ajouter un écouteur (prévenir un admin, journaliser) sans toucher au contrôleur. C'est le motif <strong>Observateur</strong>, et c'est ainsi que Symfony lui-même est construit (<code>kernel.request</code>, <code>kernel.response</code>…).</p>
<p>Les <strong>messages flash</strong> (« Inscription réussie ») sont stockés en session et <strong>effacés dès leur première lecture</strong>. C'est parfait pour un message qui doit survivre à la redirection du motif Post/Redirect/Get, puis disparaître.</p>
` }
    ],
    retenir: [
      "Le lien de confirmation prouve la possession de l'adresse ; sa signature HMAC le rend infalsifiable, sans rien stocker.",
      "Mot de passe : champ non mappé, haché dans le contrôleur ; <code>RepeatedType</code> évite les fautes de frappe.",
      "Mailer sépare message et transport ; Mailpit capture les e-mails en dev.",
      "Messenger rend l'envoi asynchrone ; sans worker, il faut router en <code>sync</code>.",
      "<code>kernel.request</code> applique une règle à toutes les pages ; un événement maison découple l'action de ses conséquences.",
      "Un message flash survit à une redirection puis disparaît."
    ]
  });

  /* ------------------------------------------------------- 15 */
  CH.push({
    id: "console", icon: "cog", title: "Commandes console", short: "tâches hors HTTP, options, codes de retour, DQL de masse",
    lead: "Pourquoi certaines actions n'ont rien à faire dans une page web, et comment écrire une commande sûre pour la maintenance.",
    question: "Pourquoi purger les comptes non vérifiés avec une commande plutôt qu'avec une page d'administration ?",
    sections: [
      { id: "pourquoi", title: "Ce qui n'a pas sa place dans une requête HTTP", html: h`
<p>Supprimer les inscriptions jamais confirmées est une tâche de <strong>maintenance</strong>. Personne ne doit avoir à cliquer pour la déclencher : elle doit tourner seule, par exemple chaque nuit grâce à <strong>cron</strong>, le planificateur de tâches Unix.</p>
<ul>
  <li>Pas de limite de temps : une requête HTTP est coupée au bout de quelques secondes, une commande peut traiter des milliers de lignes.</li>
  <li>Pas de surface d'attaque web : aucune URL à protéger.</li>
  <li>Le même code de l'application (entités, repositories, services) est réutilisé : une commande est un point d'entrée de plus, comme un contrôleur.</li>
</ul>
` },
      { id: "anatomie", title: "Arguments, options et entrées sûres", html: h`
${C("php")`
#[AsCommand(name: 'app:purge-registration', description: 'Supprime les inscriptions non vérifiées')]
class PurgeRegistrationCommand extends Command
{
    public function __construct(private UserRepository $users) { parent::__construct(); }
}
`}
${table(["Option du TP", "Type", "Pourquoi"], [
  ["<code>--days=N</code>", "<code>VALUE_REQUIRED</code> (attend une valeur)", "régler l'ancienneté sans modifier le code"],
  ["<code>--delete</code>", "<code>VALUE_NONE</code> (drapeau)", "par défaut, la commande <strong>affiche</strong> sans supprimer"],
  ["<code>--force</code>", "<code>VALUE_NONE</code>", "supprimer sans confirmation (usage dans cron, sans humain)"]
])}
<p><strong>Pourquoi ne pas supprimer par défaut ?</strong> Une commande destructrice doit d'abord montrer ce qu'elle va faire. On vérifie la liste, puis on relance avec <code>--delete</code>. La confirmation interactive protège l'humain ; <code>--force</code> existe parce qu'un cron ne peut pas répondre à une question.</p>
<p>Les entrées sont validées : <code>--days=-3</code> doit être refusé avec <code>Command::INVALID</code>. <strong>SymfonyStyle</strong> uniformise l'affichage (titres, tableaux, questions, messages de succès ou d'erreur).</p>
${widget("terminal")}
` },
      { id: "retour", title: "Codes de retour et suppression de masse", html: h`
<p>Une commande renvoie <code>Command::SUCCESS</code> (0), <code>FAILURE</code> (1) ou <code>INVALID</code> (2). Ce code est lu par la machine : cron, scripts, CI. Tout comme un job de CI échoue sur un code non nul, un script qui enchaîne des commandes peut s'arrêter à la première erreur.</p>
${C("php")`
return $this->createQueryBuilder('u')
    ->delete()
    ->where('u.isVerified = false')
    ->andWhere('u.registeredAt < :limit')
    ->setParameter('limit', $limit)
    ->getQuery()
    ->execute();        // renvoie le nombre de lignes supprimées
`}
<p>Charger chaque utilisateur, appeler <code>remove()</code> puis <code>flush()</code> ferait une requête par ligne et chargerait tout en mémoire. Une requête DQL <code>DELETE</code> agit <strong>en une seule requête</strong>. Contrepartie : elle contourne l'Unit of Work, donc aucun événement Doctrine n'est déclenché et les objets déjà en mémoire ne sont pas mis à jour.</p>
<p>Les méthodes <code>find…</code> (pour afficher) et <code>delete…</code> (pour supprimer) partagent la même construction de requête dans le repository. Ainsi, ce qui est affiché est exactement ce qui sera supprimé.</p>
` }
    ],
    retenir: [
      "Une commande est un point d'entrée pour les tâches sans utilisateur (cron), sans limite de temps.",
      "<code>VALUE_REQUIRED</code> attend une valeur, <code>VALUE_NONE</code> est un drapeau.",
      "Commande destructrice : afficher par défaut, confirmer, <code>--force</code> pour l'automatisation.",
      "Code de retour 0 = succès ; il est lu par cron et les scripts.",
      "Un <code>DELETE</code> DQL supprime en une requête mais contourne l'Unit of Work et ses événements."
    ]
  });

  /* ------------------------------------------------------- 16 */
  CH.push({
    id: "likes", icon: "heart", title: "ManyToMany et composants Twig / Live", short: "table de jointure, EXTRA_LAZY, Twig Component, Live Component",
    lead: "Modéliser « un utilisateur aime plusieurs annonces », puis comprendre comment un composant se met à jour sans écrire de JavaScript.",
    question: "Comment un bouton « J'aime » peut-il se mettre à jour sans recharger la page et sans JavaScript écrit à la main ?",
    sections: [
      { id: "m2m", title: "ManyToMany : une table de jointure", html: h`
<p>Un utilisateur aime plusieurs annonces, une annonce est aimée par plusieurs utilisateurs. Une simple colonne ne suffit plus : Doctrine crée une <strong>table de jointure</strong> à deux colonnes (<code>advertisement_id</code>, <code>user_id</code>). Chaque ligne veut dire « cet utilisateur aime cette annonce ».</p>
${note("info", "Quand faut-il une entité intermédiaire ?", h`<p>Si l'on voulait stocker <strong>la date</strong> du like, la table de jointure aurait une colonne en plus. Une relation ManyToMany ne peut pas porter de données : il faudrait alors une vraie entité <code>Like</code> avec deux ManyToOne. Le TP n'en a pas besoin.</p>`)}
<p><strong>EXTRA_LAZY</strong> : par défaut, appeler <code>count()</code> sur une collection charge tous les éléments en mémoire, puis les compte. Avec <code>fetch: 'EXTRA_LAZY'</code>, <code>count()</code> devient un <code>SELECT COUNT(*)</code> et <code>contains()</code> une requête ciblée. Pour afficher « 42 ❤ », inutile de charger 42 utilisateurs.</p>
<p>Les méthodes métier (<code>addLike()</code>, <code>removeLike()</code>, <code>isLikedBy($user)</code>) cachent la collection : le reste du code exprime une intention, pas une manipulation de tableau.</p>
` },
      { id: "twigc", title: "Twig Component : un morceau d'interface avec sa logique", html: h`
<p>Un fragment Twig (chapitre 8) ne reçoit que des variables. Un <strong>Twig Component</strong> associe un gabarit à une <strong>classe PHP</strong>, qui peut calculer des choses et recevoir des services :</p>
${C("php")`
#[AsTwigComponent]
final class AdvertisementLikes
{
    public Advertisement $advertisement;                       // reçu du gabarit

    public function __construct(private readonly Security $security) {}  // un service injecté

    public function getLikesCount(): int { return $this->advertisement->getLikes()->count(); }
    public function isLikedByUser(): bool { /* utilisateur connecté via $this->security */ }
}
`}
${C("twig")`
<twig:AdvertisementLikes :advertisement="advertisement" />
{# gabarit du composant : this.likesCount → getLikesCount(), this.likedByUser → isLikedByUser() #}
`}
<p>Le composant est <strong>autonome</strong> : la logique d'affichage d'un like (compteur, cœur plein ou vide, cas d'un visiteur anonyme) tient en un seul endroit, réutilisé sur la liste et sur la page de détail.</p>
` },
      { id: "live", title: "Live Component : le serveur redessine, le navigateur remplace", html: h`
<p>Un <strong>Live Component</strong> ajoute l'interactivité. Au clic sur le cœur :</p>
${C("text")`
1. le navigateur envoie une requête AJAX : l'état du composant (ses LiveProp) + l'action
2. Symfony reconstruit le composant avec cet état
3. il exécute la méthode #[LiveAction] toggleLike()
4. il redessine le gabarit du composant et renvoie le HTML
5. le navigateur remplace uniquement ce morceau de la page
`}
${table(["Attribut", "Rôle"], [
  ["<code>#[LiveProp]</code>", "l'<strong>état</strong> qui fait l'aller-retour entre navigateur et serveur"],
  ["<code>#[LiveAction]</code>", "une méthode que le navigateur peut <strong>déclencher</strong>"]
])}
<p><strong>Pourquoi cette approche ?</strong> Toute la logique reste en PHP, avec les mêmes entités, la même sécurité et le même rendu Twig. Pas de deuxième application JavaScript ni d'API JSON à maintenir, et pas de risque que le JavaScript et le PHP divergent.</p>
${note("warn", "Un état venu du navigateur n'est pas fiable", h`<p>L'état est renvoyé par le navigateur, donc modifiable. Une LiveProp n'est <strong>pas modifiable</strong> par le client sauf si on écrit <code>writable: true</code>. Et l'action <code>toggleLike()</code> doit <strong>revérifier</strong> le droit (voter <code>LIKE</code>) : masquer le bouton ne suffit pas, comme au chapitre 13.</p>`)}
${widget("likes")}
` },
      { id: "regles", title: "Règles métier et requêtes", html: h`
<ul>
  <li><strong>On n'aime pas sa propre annonce</strong> : règle qui dépend de l'objet et de l'utilisateur, donc un attribut <code>LIKE</code> dans le Voter, vérifié dans l'action et dans le gabarit.</li>
  <li><strong>Fixtures cohérentes</strong> : 50 à 100 likes par utilisateur, jamais sur ses propres annonces. Des données de test qui violent les règles métier masqueraient des bugs.</li>
  <li><strong>« Mes annonces préférées »</strong> : une jointure sur <code>a.likes</code> filtrée par l'utilisateur, plutôt que de charger toutes les annonces et de trier en PHP.</li>
</ul>
` }
    ],
    retenir: [
      "ManyToMany = table de jointure à deux colonnes ; une donnée sur le lien demande une vraie entité.",
      "<code>EXTRA_LAZY</code> : <code>count()</code> et <code>contains()</code> deviennent des requêtes ciblées.",
      "Twig Component = classe PHP + gabarit ; <code>this.x</code> appelle <code>getX()</code> ou <code>isX()</code> ; il peut recevoir des services.",
      "Live Component : <code>#[LiveProp]</code> = état, <code>#[LiveAction]</code> = action ; le serveur renvoie le HTML du composant.",
      "L'état vient du navigateur : LiveProp non modifiable par défaut, droits revérifiés dans l'action."
    ]
  });

  /* ------------------------------------------------------- 17 */
  CH.push({
    id: "workflow", icon: "flow", title: "Workflow : la machine à états", short: "places, transitions, can/apply, voter",
    lead: "Pourquoi modéliser le cycle de vie d'une annonce comme une machine à états plutôt qu'avec des booléens.",
    question: "Pourquoi pas simplement des booléens isPublished, isClosed, isArchived ?",
    sections: [
      { id: "probleme", title: "Le problème des booléens", html: h`
<p>Avec trois booléens, il existe 2 × 2 × 2 = <strong>8 combinaisons</strong>, dont plusieurs absurdes : publiée <em>et</em> archivée mais pas fermée ? Chaque contrôleur doit vérifier à la main que la combinaison est valide, et un oubli crée des données incohérentes.</p>
<p>Une <strong>machine à états</strong> renverse le problème : on liste les <strong>états possibles</strong> et les <strong>passages autorisés</strong> entre eux. Tout le reste est impossible par construction.</p>
${table(["Transition", "De", "Vers", "Sens métier"], [
  ["<code>publish</code>", "draft", "published", "l'annonce devient visible"],
  ["<code>close</code>", "published", "closed", "vendue : état final, plus de modification"],
  ["<code>archive</code>", "published", "archived", "retirée temporairement"],
  ["<code>republish</code>", "archived", "published", "remise en ligne"]
])}
<p>Quatre états, quatre passages : par exemple, il n'existe aucun moyen de rouvrir une annonce fermée ou d'archiver un brouillon. Manipule la machine à états :</p>
${widget("workflow")}
` },
      { id: "notions", title: "Places, transitions et marquage", html: h`
${table(["Notion", "Définition", "Dans le TP"], [
  ["Place", "un état possible", "<code>draft</code>, <code>published</code>, <code>closed</code>, <code>archived</code>"],
  ["Transition", "un passage nommé d'une ou plusieurs places vers une autre", "<code>publish</code>, <code>close</code>, <code>archive</code>, <code>republish</code>"],
  ["Marking store", "où l'état courant est stocké", "la propriété <code>state</code>, lue et écrite par <code>getState()</code> / <code>setState()</code>"]
])}
<p>Symfony propose deux types :</p>
<ul>
  <li><code>workflow</code> : l'objet peut être dans <strong>plusieurs</strong> places à la fois (par exemple « relu par le juriste » <em>et</em> « relu par le graphiste »).</li>
  <li><code>state_machine</code> : <strong>une seule</strong> place à la fois. C'est le cas d'une annonce, d'où ce choix dans le TP.</li>
</ul>
<p><code>!php/const App\Entity\Advertisement::STATE_DRAFT</code> dans le YAML fait référence aux <strong>constantes</strong> de l'entité. Le nom d'un état n'est écrit qu'à un endroit : une faute de frappe devient une erreur au lieu d'un état fantôme.</p>
` },
      { id: "can", title: "can() pour savoir, apply() pour faire", html: h`
${C("php")`
if ($workflow->can($advertisement, 'publish')) {    // la transition est-elle possible ?
    $workflow->apply($advertisement, 'publish');    // la faire : change state
    $em->flush();
}
`}
<ul>
  <li><code>can()</code> ne modifie rien : il sert à afficher ou non un bouton, ou à répondre dans un voter.</li>
  <li><code>apply()</code> lève une <strong>exception</strong> si la transition est impossible depuis l'état courant. Même un contrôleur mal écrit ne peut pas archiver un brouillon.</li>
  <li><code>apply()</code> change la propriété <code>state</code> en mémoire ; c'est toujours <code>flush()</code> qui écrit en base.</li>
</ul>
<p>Le workflow émet des <strong>événements</strong> à chaque étape, dans cet ordre : <code>guard</code> (peut-on ?) → <code>leave</code> → <code>transition</code> → <code>enter</code> → <code>entered</code> → <code>completed</code> → <code>announce</code>. On peut y brancher des écouteurs, par exemple pour prévenir l'auteur par e-mail quand son annonce est fermée, avec la même logique de découplage qu'au chapitre 14.</p>
<p>Quand plusieurs workflows existent, <code>#[Target('advertisement')]</code> indique lequel injecter : l'autowiring ne peut pas choisir seul entre plusieurs services du même type.</p>
` },
      { id: "voter", title: "Workflow + Voter : qui peut faire quoi, et quand", html: h`
<p>Le workflow répond à « <strong>est-ce possible</strong> dans cet état ? ». Le voter répond à « <strong>cet utilisateur</strong> a-t-il le droit ? ». Les droits finaux combinent les deux :</p>
${table(["Attribut du voter", "Règle"], [
  ["<code>VIEW</code>", "publiée : tout le monde ; sinon le propriétaire, tant qu'elle n'est pas fermée"],
  ["<code>PUBLISH</code>", "propriétaire <strong>et</strong> <code>can()</code> vrai pour <code>publish</code> ou <code>republish</code>"],
  ["<code>CLOSE</code>, <code>ARCHIVE</code>", "propriétaire <strong>et</strong> <code>can()</code> vrai pour la transition"],
  ["<code>DELETE</code>", "propriétaire <strong>et</strong> annonce encore en brouillon"],
  ["<code>EDIT</code>", "propriétaire <strong>et</strong> annonce pas encore fermée"]
])}
<p>Chaque contrôleur et chaque gabarit pose une seule question (<code>is_granted('PUBLISH', advertisement)</code>). Le voter centralise les droits, le workflow centralise les états : chaque règle a un seul endroit où vivre. C'est l'aboutissement de tout le TP.</p>
${note("exam", null, h`<p>« Pourquoi ne lister que les annonces publiées ? » → Un brouillon n'est pas encore destiné au public ; une annonce archivée est retirée, une annonce fermée est vendue. Le filtre est dans la <strong>requête</strong> du repository : si l'on filtrait dans Twig, les brouillons seraient chargés, comptés par la pagination, et un simple oubli dans un gabarit les exposerait.</p>`)}
` }
    ],
    retenir: [
      "Une machine à états liste les états et les passages autorisés : les combinaisons absurdes deviennent impossibles.",
      "<code>state_machine</code> = une seule place à la fois ; marking store sur la propriété <code>state</code>.",
      "<code>can()</code> pour savoir, <code>apply()</code> pour faire (exception si impossible), puis <code>flush()</code>.",
      "<code>!php/const</code> relie le YAML aux constantes de l'entité.",
      "Workflow = possible dans cet état ? Voter = permis pour cet utilisateur ? Les droits combinent les deux."
    ]
  });
})();
