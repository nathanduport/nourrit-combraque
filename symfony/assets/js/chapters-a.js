/* =========================================================
   Cours — partie 1 : du projet vide aux performances
   ========================================================= */
(function () {
  const { C, note, todo, table, widget, DL } = Kit;
  const h = String.raw;
  const BT = "`";
  const CH = (window.CHAPTERS = window.CHAPTERS || []);

  /* ------------------------------------------------------- 1 */
  CH.push({
    id: "setup", icon: "terminal", title: "Mise en place de l'environnement", short: "Symfony CLI, Composer, symfony new",
    lead: "Avant la première ligne de code : vérifier la machine, créer le projet Symfony 7.4 et lancer le serveur local.",
    sections: [
      { id: "objectifs", title: "Ce que le TP fait construire", html: h`
<p>Le TP « Symfony For Sale » construit, séance après séance, un site de <strong>petites annonces</strong> : des annonces rangées par catégories, publiées par des utilisateurs inscrits, que d'autres peuvent aimer, avec un cycle de vie (brouillon, publiée, fermée, archivée).</p>
${table(["Brique", "Rôle dans le projet", "Chapitre"], [
  ["PHP 8.4 · Composer · Symfony CLI", "exécuter, installer les dépendances, servir le site", "1"],
  ["Git · GitLab · GrumPHP", "versionner, contrôler chaque commit", "2 · 3"],
  ["PostgreSQL dans Docker", "base de données de développement", "4"],
  ["Doctrine · Foundry", "entités, migrations, données de test", "5 · 8"],
  ["Contrôleurs · Twig · Formulaires", "pages, gabarits, saisie et validation", "6 · 7"],
  ["KnpPaginator", "pagination côté SQL", "9"],
  ["Codeception · GitLab CI", "tests automatisés et intégration continue", "10 · 11"],
  ["Security · Voters · VerifyEmail", "connexion, droits, inscription", "13 · 14"],
  ["UX Twig/Live Components · Workflow", "likes en direct, états d'une annonce", "16 · 17"]
])}
${note("info", "Convention du TP", h`<p>Le code (classes, méthodes, variables, routes) s'écrit <strong>en anglais</strong> ; l'interface affichée à l'utilisateur est en français.</p>`)}
` },
      { id: "iut", title: "Travailler sur les machines de l'IUT", html: h`
<p>Le répertoire personnel est monté en <strong>NFS</strong> : il est lent pour un projet Symfony qui contient des milliers de petits fichiers (<code>vendor/</code>, <code>var/cache/</code>). On travaille donc dans <code>/working/votre_login</code>, sur le disque local de la machine.</p>
<p>Conséquence : le dépôt distant devient ta sauvegarde. Chaque séance suit la même routine.</p>
${C("bash", "début de séance")`
cd /working/votre_login
git clone <url-du-depot> symfony-for-sale   # première fois sur cette machine
cd symfony-for-sale
git pull                                    # sinon : récupérer le travail
composer install                            # vendor/ n'est pas versionné
`}
${C("bash", "fin de séance")`
git status
git add .
git commit -m "feat(advertisement): add pagination"
git push
`}
${note("warn", null, h`<p>Oublier le <code>git push</code> en fin de séance, c'est perdre son travail si la machine change. <code>vendor/</code> et <code>var/</code> ne sont jamais versionnés : on les régénère avec <code>composer install</code>.</p>`)}
` },
      { id: "cli", title: "Symfony CLI et Composer", html: h`
<p>L'exécutable <code>symfony</code> (Symfony CLI) n'est pas le framework : c'est un outil qui crée des projets, vérifie la configuration PHP, lance un serveur web local en HTTPS et injecte les variables des conteneurs Docker.</p>
${C("bash")`
symfony check:requirements --verbose   # extensions PHP, php.ini…
mv ~/.symfony5 ~/.config/symfony-cli   # ancien dossier de configuration déplacé
composer about                          # Composer répond-il ?
composer self-update                    # dernière version de Composer
`}
<p><strong>Composer</strong> gère les dépendances PHP : il lit <code>composer.json</code> (ce que tu demandes), écrit <code>composer.lock</code> (les versions exactes installées) et remplit <code>vendor/</code>. Le fichier <code>.lock</code> est versionné pour que toute l'équipe et la CI installent exactement les mêmes versions.</p>
${table(["Commande", "Effet"], [
  ["<code>composer install</code>", "installe les versions du <code>composer.lock</code>"],
  ["<code>composer require vendor/pkg</code>", "ajoute une dépendance (et exécute sa recette Flex)"],
  ["<code>composer require --dev vendor/pkg</code>", "dépendance de développement seulement (outils, tests)"],
  ["<code>composer update</code>", "met à jour selon les contraintes et réécrit le <code>.lock</code>"],
  ["<code>composer update --lock</code>", "recalcule seulement l'empreinte du <code>.lock</code> après une modification de <code>composer.json</code>"]
])}
` },
      { id: "new", title: "Créer le projet", html: h`
${C("bash")`
symfony new --version=7.4 --webapp symfony-for-sale
cd symfony-for-sale
symfony serve        # https://127.0.0.1:8000
`}
<p><code>--webapp</code> installe le « pack » complet d'une application web : Twig, Doctrine, Form, Validator, Security, Mailer, Messenger, AssetMapper, Stimulus et Turbo, MakerBundle, la barre de débogage… <code>symfony new</code> initialise aussi un <strong>dépôt Git</strong> avec un premier commit.</p>
<p>Symfony Flex exécute une <strong>recette</strong> pour chaque paquet installé : elle ajoute des fichiers de configuration dans <code>config/packages/</code>, des variables dans <code>.env</code> et parfois des services Docker dans <code>compose.yaml</code>.</p>
${note("tip", null, h`<p><code>symfony serve -d</code> lance le serveur en arrière-plan, <code>symfony server:stop</code> l'arrête, <code>symfony server:log</code> affiche ses journaux. Plus loin, le script Composer <code>composer start</code> le lancera sans limite de durée.</p>`)}
` },
      { id: "arbo", title: "Arborescence d'un projet Symfony", html: h`
${table(["Dossier / fichier", "Contenu"], [
  ["<code>bin/console</code>", "la console Symfony (<code>make:*</code>, <code>doctrine:*</code>, <code>debug:*</code>…)"],
  ["<code>config/</code>", "configuration YAML des paquets, routes, services"],
  ["<code>public/index.php</code>", "le contrôleur frontal : unique point d'entrée HTTP"],
  ["<code>src/</code>", "ton code : <code>Controller/</code>, <code>Entity/</code>, <code>Repository/</code>, <code>Form/</code>…"],
  ["<code>templates/</code>", "gabarits Twig"],
  ["<code>migrations/</code>", "migrations Doctrine versionnées"],
  ["<code>tests/</code>", "tests automatisés"],
  ["<code>var/</code>", "cache et journaux (jamais versionné)"],
  ["<code>vendor/</code>", "dépendances installées par Composer (jamais versionné)"],
  ["<code>.env</code> / <code>.env.local</code>", "variables d'environnement ; <code>.env.local</code> n'est pas versionné"]
])}
<p>Essaie les commandes du chapitre dans ce terminal simulé : chaque mission réussie est cochée et mémorisée.</p>
${widget("terminal")}
` }
    ],
    todo: ["Vérifier les prérequis avec <code>symfony check:requirements</code>", "Mettre Composer à jour", "Créer le projet <code>symfony-for-sale</code> en 7.4 avec <code>--webapp</code>", "Lancer <code>symfony serve</code> et ouvrir https://127.0.0.1:8000"],
    retenir: [
      "On travaille dans <code>/working/login</code> (disque local) et on pousse sur le dépôt distant à chaque fin de séance.",
      "<code>symfony</code> est un outil (création, serveur, vérifications) ; le framework, lui, est dans <code>vendor/</code>.",
      "<code>composer.lock</code> est versionné, <code>vendor/</code> et <code>var/</code> ne le sont pas.",
      "<code>--webapp</code> installe le pack complet ; Flex applique une recette par paquet.",
      "<code>public/index.php</code> est l'unique point d'entrée : toutes les requêtes passent par lui."
    ]
  });

  /* ------------------------------------------------------- 2 */
  CH.push({
    id: "outils", icon: "git", title: "Git, GitLab, Copilot et PhpStorm", short: "dépôt distant, IDE, README",
    lead: "Brancher le projet sur un dépôt distant, configurer l'IDE et poser les conventions d'équipe.",
    sections: [
      { id: "gitlab", title: "Relier le dépôt local à GitLab", html: h`
<p><code>symfony new</code> a déjà fait <code>git init</code> et un premier commit. Il reste à créer un projet <strong>vide</strong> sur GitLab (sans README, sinon les historiques divergent) puis à le déclarer comme dépôt distant.</p>
${C("bash")`
git remote add origin git@<serveur-gitlab>:votre_login/symfony-for-sale.git
git branch -M main
git push -u origin main      # -u : main suit origin/main
git remote -v                # vérifier
`}
${note("info", "Le .gitignore de Symfony", h`<p>Les recettes Flex alimentent <code>.gitignore</code> : <code>/vendor/</code>, <code>/var/</code>, <code>/.env.local</code>, <code>/public/assets/</code>, les caches des outils… Ajoute <code>/.idea/</code> pour ne pas pousser la configuration de PhpStorm.</p>`)}
` },
      { id: "copilot", title: "GitHub Copilot", html: h`
<p>Le <strong>GitHub Student Developer Pack</strong> donne accès gratuitement à Copilot. Une fois le compte étudiant validé, on installe l'extension dans PhpStorm et on se connecte avec son compte GitHub.</p>
${note("warn", null, h`<p>Copilot propose du code plausible, pas forcément correct ni à jour pour Symfony 7.4. Tu dois pouvoir expliquer chaque ligne que tu acceptes : c'est exactement ce qu'on te demandera à l'oral ou à l'examen.</p>`)}
` },
      { id: "phpstorm", title: "PhpStorm", html: h`
${C("bash")`
cd /working/votre_login/symfony-for-sale
phpstorm . &     # ouvre le projet ; & rend la main au terminal
`}
<p>Le dossier <code>.idea/</code> contient la configuration locale de l'IDE : il est exclu du dépôt. Plugins utilisés dans le TP :</p>
${table(["Plugin", "Apport"], [
  ["Symfony Support", "autocomplétion des routes, services, gabarits Twig, navigation contrôleur ↔ template (à activer par projet)"],
  ["GitHub Copilot", "suggestions de code"],
  ["Conventional Commit", "aide à la rédaction des messages <code>type(scope): sujet</code>"]
])}
<p>Raccourci à connaître : <kbd>Maj</kbd>+<kbd>F6</kbd> renomme un symbole partout (méthode, classe, variable) sans casser les appels.</p>
` },
      { id: "readme", title: "README et nommage", html: h`
<p>Le <code>README.md</code> est la page d'accueil du dépôt. Le TP impose sa structure minimale :</p>
${C("md", "README.md")`
# Symfony For Sale

## Auteur(s)

- Prénom Nom (votre_login)

## Installation / Configuration

1. ${BT}composer install${BT}
2. ${BT}docker compose up -d${BT}
3. ${BT}composer db${BT}
4. ${BT}composer start${BT}
`}
<p>Le README évolue avec le projet : chaque nouveau script Composer, chaque service Docker y est documenté.</p>
` }
    ],
    todo: ["Créer le projet vide sur GitLab et pousser <code>main</code>", "Activer Copilot via le Student Pack", "Ouvrir le projet avec <code>phpstorm . &</code> et exclure <code>.idea/</code>", "Installer Symfony Support et Conventional Commit", "Rédiger le README (titre, Auteur(s), Installation / Configuration)"],
    retenir: [
      "Projet GitLab créé vide, puis <code>git remote add origin …</code> et <code>git push -u origin main</code>.",
      "<code>.idea/</code>, <code>vendor/</code>, <code>var/</code>, <code>.env.local</code> ne sont jamais poussés.",
      "Code en anglais, interface en français.",
      "README : un titre de niveau 1, une section « Auteur(s) », une section « Installation / Configuration »."
    ]
  });

  /* ------------------------------------------------------- 3 */
  CH.push({
    id: "qualite", icon: "shieldok", title: "Qualité de code automatisée", short: "PHP CS Fixer, PHPStan, scripts, GrumPHP",
    lead: "Des outils qui formatent, analysent et bloquent un commit fautif avant même qu'il n'existe.",
    sections: [
      { id: "csfixer", title: "PHP CS Fixer : le style", html: h`
<p>PHP CS Fixer vérifie et corrige la <strong>mise en forme</strong> du code PHP selon un jeu de règles (ici <code>@Symfony</code>).</p>
${C("bash")`
composer require --dev friendsofphp/php-cs-fixer
vendor/bin/php-cs-fixer check --diff     # signale sans modifier
vendor/bin/php-cs-fixer fix              # corrige
`}
${C("php", ".php-cs-fixer.dist.php")`
<?php

$finder = new PhpCsFixer\Finder()
    ->in(__DIR__)
    ->exclude(['var', 'tests/Support/_generated'])
;

return new PhpCsFixer\Config()
    ->setRules([
        '@Symfony' => true,
        'new_expression_parentheses' => ['use_parentheses' => false],
    ])
    ->setParallelConfig(new PhpCsFixer\Runner\Parallel\ParallelConfig(4))
    ->setCacheFile(__DIR__.'/var/.php-cs-fixer.cache')
    ->setFinder($finder)
;
`}
<p>Trois réglages du TP à savoir expliquer :</p>
<ul>
<li><code>setParallelConfig(new ParallelConfig(4))</code> : l'analyse est répartie sur 4 cœurs.</li>
<li><code>new_expression_parentheses</code> sans parenthèses : depuis PHP 8.4 on écrit <code>new Foo()->bar()</code> au lieu de <code>(new Foo())->bar()</code>. La règle impose la forme courte.</li>
<li>Le cache dans <code>var/</code>, déjà ignoré par Git.</li>
</ul>
${note("warn", "Déclarer PHP 8.4", h`<p>La syntaxe <code>new Foo()->bar()</code> n'existe qu'en PHP 8.4. Le projet doit donc l'exiger dans <code>composer.json</code> : <code>"php": "&gt;=8.4"</code> dans <code>require</code> (et, si besoin, <code>config.platform.php</code> à <code>8.4</code> pour que Composer résolve les dépendances pour cette version).</p>`)}
` },
      { id: "phpstan", title: "PHPStan : l'analyse statique", html: h`
<p>PHPStan lit le code <strong>sans l'exécuter</strong> et détecte les erreurs de types, les méthodes inexistantes, les <code>null</code> non gérés… Les extensions Symfony et Doctrine lui apprennent le conteneur de services et les entités.</p>
${C("bash")`
composer require --dev phpstan/phpstan phpstan/extension-installer \
    phpstan/phpstan-symfony phpstan/phpstan-doctrine
vendor/bin/phpstan analyse
`}
${C("neon", "phpstan.dist.neon")`
parameters:
    level: 6
    paths:
        - bin/
        - config/
        - public/
        - src/
        - tests/
    excludePaths:
        - tests/Support/_generated
    tmpDir: var/cache/phpstan
    ignoreErrors:
        -
            message: '#Call to function method_exists\(\) with .Symfony\\Component\\Dotenv\\Dotenv. and .bootEnv. will always evaluate to true#'
            path: tests/bootstrap.php
`}
<p><code>phpstan/extension-installer</code> active automatiquement les extensions installées : plus besoin de les lister dans <code>includes:</code>. L'erreur ignorée vient du <code>tests/bootstrap.php</code> généré par Symfony, que l'on ne modifie pas.</p>
${note("info", "Niveaux", h`<p>De 0 (vérifications de base) à 10 (le plus strict). Le niveau 6 impose notamment de typer les paramètres et retours, et de documenter le contenu des tableaux (<code>@return Advertisement[]</code>).</p>`)}
` },
      { id: "twigcs", title: "Twig CS Fixer", html: h`
${C("bash")`
composer require --dev vincentlanglet/twig-cs-fixer
vendor/bin/twig-cs-fixer lint templates   # vérifier
vendor/bin/twig-cs-fixer fix templates    # corriger
`}
<p>Même principe que PHP CS Fixer, appliqué aux gabarits : espaces dans <code>{{ variable }}</code>, indentation, guillemets…</p>
` },
      { id: "scripts", title: "Les scripts Composer", html: h`
<p>Plutôt que de retenir chaque commande, on les déclare dans <code>composer.json</code>. Dans un script, <code>vendor/bin</code> est automatiquement dans le <code>PATH</code> et <code>@nom</code> appelle un autre script.</p>
${C("json", "composer.json (extrait)")`
"scripts": {
    "start": [
        "Composer\\Config::disableProcessTimeout",
        "symfony serve"
    ],
    "test:phpcs": "php-cs-fixer check --diff --show-progress=none",
    "fix:phpcs": "php-cs-fixer fix",
    "test:phpstan": [
        "codecept build",
        "phpstan analyse"
    ],
    "test:twigcs": "twig-cs-fixer lint templates",
    "fix:twigcs": "twig-cs-fixer fix templates",
    "test:yaml": "@php bin/console lint:yaml config",
    "test": [
        "@test:phpcs",
        "@test:phpstan",
        "@test:twigcs",
        "@test:yaml",
        "@test:codeception"
    ],
    "fix": [
        "@fix:phpcs",
        "@fix:twigcs"
    ]
},
"scripts-descriptions": {
    "start": "Lance le serveur web de développement sans limite de durée",
    "test": "Lance toutes les vérifications de qualité et les tests",
    "fix": "Corrige automatiquement le style du PHP et du Twig"
}
`}
${note("exam", null, h`<p>Pourquoi <code>Composer\Config::disableProcessTimeout</code> ? Composer coupe un script au bout de 300 secondes ; un serveur web doit tourner indéfiniment. Et <code>composer test:co</code> fonctionne pour <code>test:codeception</code> car Composer accepte toute abréviation non ambiguë.</p>`)}
` },
      { id: "grumphp", title: "GrumPHP : le gardien des commits", html: h`
<p>GrumPHP installe des <strong>hooks Git</strong> (<code>pre-commit</code>, <code>commit-msg</code>) : à chaque <code>git commit</code>, il lance ses tâches sur les fichiers modifiés et <strong>refuse le commit</strong> si l'une échoue.</p>
${C("bash")`
composer require --dev phpro/grumphp
composer update --lock    # après avoir complété composer.json (authors…)
`}
${C("yaml", "grumphp.yml")`
grumphp:
    fixer:
        enabled: false            # GrumPHP signale, il ne corrige pas
    tasks:
        composer: ~               # composer.json valide et .lock à jour
        git_blacklist:
            keywords:
                - 'dump('
                - 'var_dump('
                - 'print_r('
                - 'die('
                - 'exit('
                - 'exit;'
            triggered_by: [php, twig]
        git_commit_message:
            enforce_capitalized_subject: false
            type_scope_conventions:
                types: [build, ci, chore, docs, feat, fix, perf, refactor, revert, style, test]
                scopes: []        # portée libre
        composer_script:
            script: test:yaml
            triggered_by: [yaml, yml]
        twigcsfixer:
            paths: [templates]
        phpcsfixer:
            config: .php-cs-fixer.dist.php
        phpstan: ~
`}
<p>Les messages suivent les <strong>Conventional Commits</strong> : <code>type(portée): sujet</code>. Teste tes messages et les tâches dans le simulateur :</p>
${widget("commit")}
${table(["Type", "Quand l'utiliser"], [
  ["<code>feat</code>", "nouvelle fonctionnalité"], ["<code>fix</code>", "correction de bogue"], ["<code>refactor</code>", "restructuration sans changement de comportement"],
  ["<code>test</code>", "ajout ou modification de tests"], ["<code>docs</code>", "documentation (README…)"], ["<code>style</code>", "mise en forme sans effet sur le code"],
  ["<code>build</code>", "dépendances, Composer"], ["<code>ci</code>", "intégration continue"], ["<code>chore</code>", "maintenance diverse"], ["<code>perf</code>", "performance"], ["<code>revert</code>", "annulation d'un commit"]
])}
` }
    ],
    todo: ["Installer et configurer PHP CS Fixer (parallèle 4 cœurs, <code>new_expression_parentheses</code>)", "Déclarer PHP 8.4 dans <code>composer.json</code>", "Installer PHPStan + extensions, ignorer l'erreur de <code>tests/bootstrap.php</code>", "Installer Twig CS Fixer", "Écrire les scripts <code>start</code>, <code>test:*</code>, <code>fix:*</code>, <code>test</code>, <code>fix</code> avec descriptions", "Configurer GrumPHP (blacklist, message, YAML, outils, fixer désactivé)"],
    retenir: [
      "PHP CS Fixer = style ; PHPStan = erreurs de types sans exécuter ; Twig CS Fixer = style des gabarits.",
      "<code>check</code> signale, <code>fix</code> corrige. Les caches vont dans <code>var/</code>.",
      "Scripts Composer : <code>vendor/bin</code> dans le PATH, <code>@script</code> pour enchaîner, <code>disableProcessTimeout</code> pour le serveur.",
      "GrumPHP s'accroche aux hooks Git et bloque le commit : blacklist de <code>dump(</code>, <code>die(</code>…, Conventional Commits, outils de qualité.",
      "Conventional Commits : <code>type(portée): sujet</code> ; ici la majuscule au sujet n'est pas imposée et la portée est libre."
    ]
  });

  /* ------------------------------------------------------- 4 */
  CH.push({
    id: "docker", icon: "container", title: "Base de données avec Docker", short: "compose.yaml, PostgreSQL, Adminer",
    lead: "Un PostgreSQL jetable et identique pour tous, décrit dans deux fichiers Compose.",
    sections: [
      { id: "compose", title: "compose.yaml : le service de base", html: h`
<p>La recette de DoctrineBundle a ajouté un service <code>database</code>. Le TP demande deux modifications : une image <strong>non alpine</strong> et un nom de volume préfixé par ton login, pour ne pas entrer en collision avec d'autres projets sur la machine.</p>
${C("yaml", "compose.yaml")`
services:
  database:
    image: postgres:${DL}POSTGRES_VERSION:-16}     # et non 16-alpine
    environment:
      POSTGRES_DB: ${DL}POSTGRES_DB:-app}
      POSTGRES_PASSWORD: ${DL}POSTGRES_PASSWORD:-!ChangeMe!}
      POSTGRES_USER: ${DL}POSTGRES_USER:-app}
    healthcheck:
      test: ["CMD", "pg_isready", "-d", "${DL}POSTGRES_DB:-app}", "-U", "${DL}POSTGRES_USER:-app}"]
      timeout: 5s
      retries: 5
      start_period: 60s
    volumes:
      - votre_login_database_data:/var/lib/postgresql/data:rw

volumes:
  votre_login_database_data:
`}
${note("info", "Pourquoi un volume ?", h`<p>Un conteneur est jetable : sans volume, les données disparaissent à chaque <code>docker compose down</code>. Le volume nommé conserve le dossier de données de PostgreSQL ; <code>docker compose down -v</code> le supprime aussi.</p>`)}
` },
      { id: "override", title: "compose.override.yaml : le confort du développeur", html: h`
<p>Docker Compose fusionne automatiquement <code>compose.override.yaml</code> avec <code>compose.yaml</code>. On y met ce qui ne sert qu'en développement : ports exposés, outils d'administration.</p>
${C("yaml", "compose.override.yaml")`
services:
  database:
    ports:
      - "5432:5432"          # port de l'hôte : port du conteneur

  adminer:
    image: butopea/adminer
    ports:
      - "7080:8080"          # interface web sur http://127.0.0.1:7080
    depends_on:
      - database
    # + variables d'environnement d'auto-connexion vers « database »
`}
<p>Adminer est un client web pour la base. L'image utilisée dans le TP accepte des variables d'environnement pour se connecter automatiquement au service <code>database</code> : on arrive directement sur les tables.</p>
` },
      { id: "connect", title: "Brancher Symfony sur la base", html: h`
${C("env", ".env.local")`
DATABASE_URL="postgresql://app:!ChangeMe!@127.0.0.1:5432/app?serverVersion=16&charset=utf8"
`}
${C("bash")`
docker compose up -d                        # démarrer en arrière-plan
docker compose ps                           # état des services
bin/console dbal:run-sql "SELECT 1"         # Symfony atteint-il la base ?
docker compose down                         # arrêter (les données restent)
`}
${note("tip", "Symfony CLI et Docker", h`<p><code>symfony serve</code> et <code>symfony console</code> détectent les conteneurs Compose et injectent eux-mêmes <code>DATABASE_URL</code> avec le bon port. <code>bin/console</code> appelé directement lit seulement <code>.env</code> / <code>.env.local</code> : d'où l'intérêt d'un port fixe.</p>`)}
` }
    ],
    todo: ["Passer l'image PostgreSQL en version non alpine", "Renommer le volume en <code>votre_login_database_data</code>", "Exposer le port de la base dans <code>compose.override.yaml</code>", "Ajouter le service Adminer sur le port 7080 avec auto-connexion", "Vérifier la connexion avec <code>bin/console dbal:run-sql \"SELECT 1\"</code>"],
    retenir: [
      "<code>compose.yaml</code> décrit les services ; <code>compose.override.yaml</code> est fusionné automatiquement et sert au développement.",
      "Un volume nommé conserve les données ; <code>down -v</code> le détruit.",
      "Adminer sur 7080 pour inspecter la base.",
      "<code>DATABASE_URL</code> se surcharge dans <code>.env.local</code>, non versionné.",
      "<code>dbal:run-sql \"SELECT 1\"</code> valide la connexion."
    ]
  });

  /* ------------------------------------------------------- 5 */
  CH.push({
    id: "entites", icon: "db", title: "Entités, migrations et fixtures", short: "make:entity, migrations, Foundry",
    lead: "Décrire une annonce en PHP, laisser Doctrine créer la table, puis remplir la base de 500 annonces crédibles.",
    sections: [
      { id: "entity", title: "L'entité Advertisement", html: h`
${C("bash")`
bin/console make:entity Advertisement
`}
<p>Le Maker pose les questions champ par champ. Réponses du TP :</p>
${table(["Champ", "Type Doctrine", "Particularité"], [
  ["<code>title</code>", "string, longueur 100", ""], ["<code>description</code>", "text", "texte long"], ["<code>price</code>", "integer", "prix en euros"],
  ["<code>createdAt</code>", "datetime_immutable", "date de création"], ["<code>updatedAt</code>", "datetime_immutable", "<strong>nullable</strong>"], ["<code>location</code>", "string, longueur 100", "ville"]
])}
${C("php", "src/Entity/Advertisement.php")`
#[ORM\Entity(repositoryClass: AdvertisementRepository::class)]
class Advertisement
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 100)]
    private ?string $title = null;

    #[ORM\Column(type: Types::TEXT)]
    private ?string $description = null;

    #[ORM\Column]
    private ?int $price = null;

    #[ORM\Column]
    private ?\DateTimeImmutable $createdAt = null;

    #[ORM\Column(nullable: true)]
    private ?\DateTimeImmutable $updatedAt = null;

    #[ORM\Column(length: 100)]
    private ?string $location = null;

    // getters et setters générés…
}
`}
${note("info", "Pourquoi immutable ?", h`<p>Un <code>DateTimeImmutable</code> n'est jamais modifié sur place : <code>modify()</code> renvoie un nouvel objet. Doctrine compare les références pour détecter un changement ; avec un <code>DateTime</code> mutable modifié sur place, la mise à jour pourrait passer inaperçue.</p>`)}
` },
      { id: "migrations", title: "Les migrations", html: h`
<p>Une migration est une classe PHP versionnée qui fait passer le schéma SQL d'un état au suivant (<code>up()</code>) et sait revenir en arrière (<code>down()</code>).</p>
${C("bash")`
bin/console make:migration                 # compare entités et base, écrit migrations/VersionXXXX.php
bin/console doctrine:migrations:migrate     # exécute les migrations non jouées
bin/console doctrine:migrations:status      # où en est-on ?
bin/console doctrine:schema:validate        # mapping et base cohérents ?
`}
${note("warn", null, h`<p>Ne modifie jamais une migration déjà jouée et poussée : crée-en une nouvelle. Relis toujours le SQL généré avant de l'exécuter.</p>`)}
` },
      { id: "foundry", title: "Fixtures avec Foundry", html: h`
<p>DoctrineFixturesBundle fournit la commande <code>doctrine:fixtures:load</code> ; <strong>Foundry</strong> ajoute des fabriques (<em>factories</em>) qui produisent des entités réalistes grâce à Faker.</p>
${C("bash")`
composer require --dev orm-fixtures zenstruck/foundry
bin/console make:factory Advertisement
`}
${C("php", "src/Factory/AdvertisementFactory.php")`
final class AdvertisementFactory extends PersistentProxyObjectFactory
{
    public static function class(): string
    {
        return Advertisement::class;
    }

    protected function defaults(): array|callable
    {
        return [
            'title' => self::faker()->text(100),
            'description' => self::faker()->text(500),
            'price' => self::faker()->numberBetween(0, 1500),
            'location' => self::faker()->city(),
            'createdAt' => \DateTimeImmutable::createFromMutable(
                self::faker()->dateTimeBetween('-2 months'),
            ),
            // pas d'updatedAt : l'annonce n'a jamais été modifiée
        ];
    }
}
`}
${C("yaml", "config/packages/zenstruck_foundry.yaml")`
when@dev: &dev
    zenstruck_foundry:
        faker:
            locale: fr_FR      # villes et textes français

when@test: *dev
`}
${C("php", "src/DataFixtures/AdvertisementFixtures.php")`
class AdvertisementFixtures extends Fixture
{
    public function load(ObjectManager $manager): void
    {
        AdvertisementFactory::createMany(500);
    }
}
`}
${note("info", "Proxy Foundry", h`<p>Une fabrique « proxy » renvoie un objet qui enveloppe l'entité. <code>$advertisement->_real()</code> donne l'entité Doctrine elle-même, utile dans les tests pour comparer avec ce que renvoie le dépôt.</p>`)}
` },
      { id: "db", title: "Le script composer db", html: h`
${C("json", "composer.json")`
"db": [
    "@php bin/console doctrine:database:drop --force --if-exists",
    "@php bin/console doctrine:database:create",
    "@php bin/console doctrine:migrations:migrate --no-interaction",
    "@php bin/console doctrine:fixtures:load --no-interaction"
]
`}
<p>Une commande pour repartir d'une base propre et peuplée : <code>composer db</code>. <code>--if-exists</code> évite l'erreur la première fois, <code>--no-interaction</code> supprime les questions de confirmation.</p>
` }
    ],
    todo: ["Créer l'entité <code>Advertisement</code> avec ses 6 champs", "Générer et exécuter la migration", "Installer DoctrineFixturesBundle et Foundry", "Écrire la fabrique (titre ≤ 100, description ≤ 500, prix 0–1500, ville française, date < 2 mois)", "Créer 500 annonces dans <code>AdvertisementFixtures</code>", "Ajouter le script <code>composer db</code>"],
    retenir: [
      "<code>make:entity</code> écrit l'entité et le dépôt ; <code>make:migration</code> écrit le SQL ; <code>doctrine:migrations:migrate</code> l'exécute.",
      "<code>updatedAt</code> est nullable : une annonce neuve n'a pas été modifiée.",
      "Foundry : <code>defaults()</code> + Faker ; <code>createMany(500)</code> ; locale <code>fr_FR</code> pour des villes françaises.",
      "<code>composer db</code> = drop (si existe) + create + migrate + fixtures."
    ]
  });

  /* ------------------------------------------------------- 6 */
  CH.push({
    id: "controleurs", icon: "route", title: "Contrôleurs, routes et Twig", short: "index, show, Bootstrap, Turbo",
    lead: "Afficher la liste des annonces et le détail d'une annonce : routes, dépôt, gabarits et mise en page Bootstrap.",
    sections: [
      { id: "repo", title: "Une requête triée dans le dépôt", html: h`
<p>Les requêtes vont dans le <strong>dépôt</strong> (<em>repository</em>), jamais dans le contrôleur. On veut les annonces de la plus récente à la plus ancienne.</p>
${C("php", "src/Repository/AdvertisementRepository.php")`
/**
 * @return Advertisement[]
 */
public function findAllOrderedByDate(): array
{
    return $this->createQueryBuilder('a')
        ->orderBy('a.createdAt', 'DESC')
        ->getQuery()
        ->getResult();
}
`}
` },
      { id: "controller", title: "Le contrôleur", html: h`
${C("php", "src/Controller/AdvertisementController.php")`
final class AdvertisementController extends AbstractController
{
    #[Route('/advertisement', name: 'app_advertisement_index', methods: ['GET'])]
    public function index(AdvertisementRepository $advertisementRepository): Response
    {
        return $this->render('advertisement/index.html.twig', [
            'advertisements' => $advertisementRepository->findAllOrderedByDate(),
        ]);
    }

    #[Route('/advertisement/{id}', name: 'app_advertisement_show', requirements: ['id' => '\d+'], methods: ['GET'])]
    public function show(Advertisement $advertisement): Response
    {
        return $this->render('advertisement/show.html.twig', [
            'advertisement' => $advertisement,
        ]);
    }
}
`}
<ul>
<li><code>requirements: ['id' => '\d+']</code> : <code>{id}</code> n'accepte que des chiffres, donc <code>/advertisement/new</code> ne sera jamais pris pour une annonce. On peut aussi écrire <code>Requirement::DIGITS</code>.</li>
<li><strong>EntityValueResolver</strong> : comme <code>show()</code> attend un <code>Advertisement</code> et que la route a un <code>{id}</code>, Symfony va le chercher avec <code>find($id)</code> et renvoie une <strong>404</strong> s'il n'existe pas.</li>
<li>L'injection du dépôt en argument est de l'<strong>autowiring</strong> : le conteneur fournit le service d'après le type.</li>
</ul>
${C("bash")`
bin/console debug:router            # toutes les routes
bin/console router:match /advertisement/12
`}
${widget("router")}
` },
      { id: "twig", title: "Les gabarits Twig", html: h`
${C("twig", "templates/advertisement/index.html.twig")`
{% extends 'base.html.twig' %}

{% block title %}Annonces{% endblock %}

{% block body %}
    <h1>Annonces</h1>
    <div class="list-group">
        {% for advertisement in advertisements %}
            <a href="{{ path('app_advertisement_show', {id: advertisement.id}) }}"
               class="list-group-item list-group-item-action">
                {{ advertisement.title }}
                <small class="text-body-secondary">{{ advertisement.createdAt|date('d/m/y') }}</small>
            </a>
        {% else %}
            <p>Aucune annonce.</p>
        {% endfor %}
    </div>
{% endblock %}
`}
${table(["Syntaxe", "Sens"], [
  ["<code>{{ … }}</code>", "afficher (échappé automatiquement contre le XSS)"], ["<code>{% … %}</code>", "instruction : <code>if</code>, <code>for</code>, <code>block</code>, <code>extends</code>…"],
  ["<code>{# … #}</code>", "commentaire"], ["<code>advertisement.title</code>", "appelle <code>getTitle()</code> (ou la propriété publique)"],
  ["<code>|date('d/m/y')</code>", "filtre : date au format jj/mm/aa"], ["<code>path('route', {…})</code>", "génère l'URL relative d'une route"]
])}
` },
      { id: "layout", title: "Mise en page : base, Bootstrap, Turbo", html: h`
<p>Le TP désactive d'abord <strong>Turbo</strong> (qui transforme la navigation en requêtes AJAX et complique le débogage au début) :</p>
${C("json", "assets/controllers.json")`
{
    "controllers": {
        "@symfony/ux-turbo": {
            "turbo-core": {
                "enabled": false,
                "fetch": "eager"
            }
        }
    },
    "entrypoints": []
}
`}
${C("twig", "templates/base.html.twig (extrait)")`
<!DOCTYPE html>
<html lang="fr">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>{% block title %}Symfony For Sale{% endblock %}</title>
        {% block stylesheets %}{% endblock %}
        {% block javascripts %}{% block importmap %}{{ importmap('app') }}{% endblock %}{% endblock %}
    </head>
    <body>
        <nav class="navbar navbar-expand-lg bg-body-tertiary">…</nav>
        <main class="container">
            {% block body %}{% endblock %}
        </main>
    </body>
</html>
`}
<ul>
<li>La balise <code>viewport</code> rend la page lisible sur mobile ; <code>lang="fr"</code> sert aux lecteurs d'écran et à la césure.</li>
<li>Bootstrap est d'abord chargé par CDN, puis par AssetMapper au chapitre 12.</li>
<li>Thème des formulaires Bootstrap : <code>form_themes: ['bootstrap_5_layout.html.twig']</code> dans <code>config/packages/twig.yaml</code>.</li>
</ul>
${C("php", "src/Controller/HomeController.php")`
final class HomeController extends AbstractController
{
    #[Route('/', name: 'app_home')]
    public function index(): Response
    {
        return $this->redirectToRoute('app_advertisement_index');
    }
}
`}
` }
    ],
    todo: ["Écrire <code>findAllOrderedByDate()</code>", "Créer <code>index</code> et <code>show</code> avec requirement sur <code>id</code>", "Relier liste et détail par des liens <code>path()</code>", "Désactiver Turbo dans <code>assets/controllers.json</code>", "Mettre en page avec Bootstrap (navbar, container, list-group, card)", "Ajouter la redirection de <code>/</code> vers la liste", "Activer le thème de formulaire Bootstrap"],
    retenir: [
      "Les requêtes vivent dans le dépôt ; le contrôleur orchestre et rend un gabarit.",
      "<code>requirements: ['id' => '\\d+']</code> limite <code>{id}</code> aux chiffres.",
      "L'EntityValueResolver charge l'entité depuis <code>{id}</code> et renvoie 404 si elle n'existe pas.",
      "Twig échappe <code>{{ }}</code> par défaut ; <code>path()</code> génère les URL à partir des noms de routes.",
      "<code>redirectToRoute()</code> renvoie une réponse 302 vers une autre route."
    ]
  });

  /* ------------------------------------------------------- 7 */
  CH.push({
    id: "formulaires", icon: "form", title: "Formulaires, validation et CRUD", short: "FormType, Assert, Timestampable, CSRF",
    lead: "Créer, modifier et supprimer une annonce proprement : formulaire, contraintes, dates automatiques et protection CSRF.",
    sections: [
      { id: "type", title: "Le type de formulaire", html: h`
${C("bash")`
bin/console make:form AdvertisementType Advertisement
`}
${C("php", "src/Form/AdvertisementType.php")`
class AdvertisementType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            ->add('title', null, ['attr' => ['minlength' => 10, 'maxlength' => 100]])
            ->add('description', null, ['attr' => ['minlength' => 20, 'maxlength' => 1000]])
            ->add('price', null, ['attr' => ['min' => 0]])
            ->add('location', null, ['attr' => ['minlength' => 2, 'maxlength' => 100]])
            // createdAt et updatedAt retirés : ils ne se saisissent pas
        ;
    }

    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver->setDefaults(['data_class' => Advertisement::class]);
    }
}
`}
` },
      { id: "assert", title: "Les contraintes de validation", html: h`
<p>La vraie validation est côté <strong>serveur</strong>, sur l'entité. Les attributs HTML (<code>minlength</code>, <code>min</code>…) ne sont qu'un confort : n'importe qui peut les retirer avec l'inspecteur du navigateur.</p>
${C("php", "src/Entity/Advertisement.php")`
use Symfony\Component\Validator\Constraints as Assert;

#[Assert\NotBlank]
#[Assert\Length(min: 10, max: 100)]
private ?string $title = null;

#[Assert\NotBlank]
#[Assert\Length(min: 20, max: 1000)]
private ?string $description = null;

#[Assert\NotNull]
#[Assert\PositiveOrZero]
private ?int $price = null;

#[Assert\NotBlank]
#[Assert\Length(min: 2, max: 100)]
private ?string $location = null;
`}
${widget("validator")}
` },
      { id: "timestampable", title: "Dates automatiques : Timestampable", html: h`
${C("bash")`
composer require stof/doctrine-extensions-bundle
`}
${C("yaml", "config/packages/stof_doctrine_extensions.yaml")`
stof_doctrine_extensions:
    default_locale: fr_FR
    orm:
        default:
            timestampable: true
`}
${C("php", "src/Entity/Advertisement.php")`
use Gedmo\Mapping\Annotation as Gedmo;

#[ORM\Column]
#[Gedmo\Timestampable(on: 'create')]
private ?\DateTimeImmutable $createdAt = null;

#[ORM\Column(nullable: true)]
#[Gedmo\Timestampable(on: 'change', field: ['title', 'description', 'price', 'location'])]
private ?\DateTimeImmutable $updatedAt = null;
`}
<p><code>on: 'change'</code> avec <code>field</code> : <code>updatedAt</code> n'est mis à jour que si l'un de ces champs change réellement. Pour <code>on: 'create'</code>, l'extension ne remplit le champ que s'il est vide : les dates données par les fixtures sont conservées.</p>
` },
      { id: "crud", title: "Créer et modifier", html: h`
${C("php", "src/Controller/AdvertisementController.php")`
#[Route('/advertisement/new', name: 'app_advertisement_new', methods: ['GET', 'POST'])]
public function new(Request $request, EntityManagerInterface $entityManager): Response
{
    $advertisement = new Advertisement();
    $form = $this->createForm(AdvertisementType::class, $advertisement);
    $form->handleRequest($request);

    if ($form->isSubmitted() && $form->isValid()) {
        $entityManager->persist($advertisement);
        $entityManager->flush();

        return $this->redirectToRoute('app_advertisement_show', ['id' => $advertisement->getId()], Response::HTTP_SEE_OTHER);
    }

    return $this->render('advertisement/new.html.twig', ['form' => $form]);
}

#[Route('/advertisement/{id}/edit', name: 'app_advertisement_edit', requirements: ['id' => '\d+'], methods: ['GET', 'POST'])]
public function edit(Request $request, Advertisement $advertisement, EntityManagerInterface $entityManager): Response
{
    $form = $this->createForm(AdvertisementType::class, $advertisement);
    $form->handleRequest($request);

    if ($form->isSubmitted() && $form->isValid()) {
        $entityManager->flush();          // pas de persist : l'entité est déjà suivie

        return $this->redirectToRoute('app_advertisement_show', ['id' => $advertisement->getId()], Response::HTTP_SEE_OTHER);
    }

    return $this->render('advertisement/edit.html.twig', ['advertisement' => $advertisement, 'form' => $form]);
}
`}
${C("twig", "templates/advertisement/_form.html.twig")`
{{ form_start(form) }}
    {{ form_widget(form) }}
    <button class="btn btn-primary">{{ button_label|default('Enregistrer') }}</button>
{{ form_end(form) }}
`}
${C("twig", "templates/advertisement/new.html.twig")`
{% block body %}
    <h1>Nouvelle annonce</h1>
    {{ include('advertisement/_form.html.twig', {button_label: 'Créer'}) }}
{% endblock %}
`}
${note("exam", "Post / Redirect / Get", h`<p>Après un POST réussi on <strong>redirige</strong> (303 See Other) au lieu d'afficher directement une page : un rechargement de page ne renverra pas le formulaire une deuxième fois. Si le formulaire est invalide, <code>render()</code> renvoie automatiquement le code <strong>422</strong>.</p>`)}
` },
      { id: "delete", title: "Supprimer en sécurité", html: h`
<p>La suppression se fait en <strong>POST</strong> sur la même URL que le détail : c'est la méthode HTTP qui distingue les deux routes. Une suppression en GET serait déclenchée par un simple lien, un préchargement du navigateur ou un robot.</p>
${C("php", "src/Controller/AdvertisementController.php")`
#[Route('/advertisement/{id}', name: 'app_advertisement_delete', requirements: ['id' => '\d+'], methods: ['POST'])]
public function delete(Request $request, Advertisement $advertisement, EntityManagerInterface $entityManager): Response
{
    if ($this->isCsrfTokenValid('delete'.$advertisement->getId(), $request->getPayload()->getString('_token'))) {
        $entityManager->remove($advertisement);
        $entityManager->flush();
    }

    return $this->redirectToRoute('app_advertisement_index', [], Response::HTTP_SEE_OTHER);
}
`}
${C("twig", "templates/advertisement/_delete_form.html.twig")`
<form method="post" action="{{ path('app_advertisement_delete', {id: advertisement.id}) }}"
      onsubmit="return confirm('Supprimer définitivement cette annonce ?');">
    <input type="hidden" name="_token" value="{{ csrf_token('delete' ~ advertisement.id) }}">
    <button class="btn btn-danger">Supprimer</button>
</form>
`}
${note("info", "CSRF en une phrase", h`<p>Un site malveillant peut faire envoyer à ton navigateur, connecté, un formulaire vers ton application. Le jeton CSRF, secret et lié à la session, prouve que le formulaire vient bien de tes pages. Les formulaires Symfony l'ajoutent tout seuls ; pour un formulaire écrit à la main, on le génère avec <code>csrf_token()</code> et on le vérifie avec <code>isCsrfTokenValid()</code>.</p>`)}
` }
    ],
    todo: ["Générer <code>AdvertisementType</code> et retirer les champs de date", "Ajouter les contraintes et les attributs HTML équivalents", "Installer StofDoctrineExtensionsBundle et configurer Timestampable", "Écrire <code>_form.html.twig</code>, <code>new</code> et <code>edit</code>", "Supprimer en POST avec <code>confirm()</code> et jeton CSRF vérifié"],
    retenir: [
      "Validation serveur avec <code>#[Assert\\…]</code> ; les attributs HTML ne sont qu'un confort.",
      "<code>handleRequest()</code> puis <code>isSubmitted() &amp;&amp; isValid()</code> ; formulaire invalide → 422.",
      "Nouvelle entité : <code>persist()</code> + <code>flush()</code> ; entité existante : <code>flush()</code> suffit.",
      "Après un POST réussi : redirection 303 (motif Post/Redirect/Get).",
      "Suppression en POST + jeton CSRF ; <code>Timestampable</code> gère <code>createdAt</code> et <code>updatedAt</code>."
    ]
  });

  /* ------------------------------------------------------- 8 */
  CH.push({
    id: "categories", icon: "tag", title: "Catégories et relations", short: "ManyToOne, fixtures ordonnées, Story",
    lead: "Ranger chaque annonce dans une catégorie : relation Doctrine, données de référence, fragments Twig réutilisables.",
    sections: [
      { id: "relation", title: "La relation ManyToOne", html: h`
${C("bash")`
bin/console make:entity Category          # name : string(50)
bin/console make:entity Advertisement     # ajout de category : relation ManyToOne
`}
${C("php", "src/Entity/Advertisement.php")`
#[ORM\ManyToOne(inversedBy: 'advertisements')]
#[ORM\JoinColumn(nullable: false)]
private ?Category $category = null;
`}
${C("php", "src/Entity/Category.php")`
/**
 * @var Collection<int, Advertisement>
 */
#[ORM\OneToMany(targetEntity: Advertisement::class, mappedBy: 'category')]
private Collection $advertisements;

public function __construct()
{
    $this->advertisements = new ArrayCollection();
}
`}
<p>Le côté <strong>propriétaire</strong> est <code>Advertisement::$category</code> : c'est lui qui porte la colonne <code>category_id</code> et que Doctrine lit pour écrire la clé étrangère. <code>Category::$advertisements</code> est le côté <strong>inverse</strong> (<code>mappedBy</code>), pratique pour naviguer mais ignoré à l'écriture.</p>
${note("warn", null, h`<p>La nouvelle colonne est <code>NOT NULL</code> : la migration échoue si la table contient déjà des annonces sans catégorie. Pendant le développement, on recrée tout avec <code>composer db</code>.</p>`)}
<div class="erd-wrap"><div data-erd></div><div class="erd-panel" data-erd-panel></div></div>
` },
      { id: "fixtures", title: "Des catégories depuis un fichier", html: h`
<p>La liste des catégories est une donnée de référence, rangée dans <code>data/category.txt</code> (une catégorie par ligne). Pour trouver ce fichier, la fixture reçoit le chemin du projet par <strong>injection</strong> :</p>
${C("php", "src/DataFixtures/CategoryFixtures.php")`
class CategoryFixtures extends Fixture
{
    public function __construct(
        #[Autowire('%kernel.project_dir%')]
        private readonly string $projectDir,
    ) {
    }

    public function load(ObjectManager $manager): void
    {
        $names = file($this->projectDir.'/data/category.txt', FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);

        foreach ($names as $name) {
            CategoryFactory::createOne(['name' => $name]);
        }
    }
}
`}
${C("php", "src/DataFixtures/AdvertisementFixtures.php")`
class AdvertisementFixtures extends Fixture implements DependentFixtureInterface
{
    public function load(ObjectManager $manager): void
    {
        AdvertisementFactory::createMany(500, fn () => [
            'category' => CategoryFactory::random(),
        ]);
    }

    public function getDependencies(): array
    {
        return [CategoryFixtures::class];   // les catégories d'abord
    }
}
`}
${note("exam", null, h`<p>Pourquoi <code>fn () =&gt; [...]</code> et pas directement un tableau ? La fonction est appelée <strong>pour chaque</strong> annonce : chacune tire sa propre catégorie au hasard. Avec un tableau simple, les 500 annonces auraient la même.</p>`)}
` },
      { id: "story", title: "Les Stories Foundry", html: h`
<p>Une <strong>Story</strong> regroupe un jeu de données nommé et réutilisable, dans les fixtures comme dans les tests. Elle expose des <em>états</em> (un objet précis) et des <em>pools</em> (des ensembles où piocher au hasard).</p>
${C("php", "src/Story/CategoryStory.php")`
final class CategoryStory extends Story
{
    public function __construct(
        #[Autowire('%kernel.project_dir%')]
        private readonly string $projectDir,
    ) {
    }

    public function build(): void
    {
        $this->addState('category_without_advertisement', CategoryFactory::createOne(['name' => 'Catégorie vide']));

        foreach (file($this->projectDir.'/data/category.txt', FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $name) {
            $this->addToPool('categories', CategoryFactory::createOne(['name' => $name]));
        }
    }
}
`}
${C("php", "utilisation")`
CategoryStory::load();
AdvertisementFactory::createMany(500, fn () => [
    'category' => CategoryStory::getRandom('categories'),
]);
$empty = CategoryStory::get('category_without_advertisement');
`}
${note("warn", "flush_after et les pools", h`<p>Foundry 2 propose <code>flush_after()</code> pour regrouper les insertions en un seul <code>flush</code> (beaucoup plus rapide). Le sujet signale une anomalie quand on l'utilise avec les pools d'une Story : applique le contournement donné dans le sujet plutôt que de le généraliser partout.</p>`)}
` },
      { id: "pages", title: "Pages catégories et fragments", html: h`
${C("php", "src/Controller/CategoryController.php")`
#[Route('/category', name: 'app_category_index', methods: ['GET'])]
public function index(CategoryRepository $categoryRepository): Response
{
    return $this->render('category/index.html.twig', [
        'categories' => $categoryRepository->findBy([], ['name' => 'ASC']),
    ]);
}
`}
<p>La liste des annonces d'une catégorie ressemble trait pour trait à la liste générale : on extrait un <strong>fragment</strong> (préfixé <code>_</code>) dont on personnalise le titre.</p>
${C("twig", "templates/advertisement/_list.html.twig")`
<h1>{{ title|default('Annonces') }}</h1>
<div class="list-group">
    {% for advertisement in advertisements %}
        <div class="list-group-item">
            <a href="{{ path('app_advertisement_show', {id: advertisement.id}) }}">{{ advertisement.title }}</a>
            <a class="badge text-bg-secondary" href="{{ path('app_category_show', {id: advertisement.category.id}) }}">
                {{ advertisement.category.name }}
            </a>
        </div>
    {% endfor %}
</div>
`}
${C("twig", "templates/category/show.html.twig")`
{{ include('advertisement/_list.html.twig', {
    advertisements: category.advertisements,
    title: 'Annonces de la catégorie ' ~ category.name,
}) }}
`}
${C("php", "src/Form/AdvertisementType.php")`
->add('category', EntityType::class, [
    'class' => Category::class,
    'choice_label' => 'name',
    'placeholder' => 'Choisir une catégorie',
    'query_builder' => fn (CategoryRepository $repository) => $repository->createQueryBuilder('c')->orderBy('c.name', 'ASC'),
])
`}
` }
    ],
    todo: ["Créer <code>Category</code> et la relation obligatoire, migrer", "Placer <code>category.txt</code> dans <code>data/</code> et écrire <code>CategoryFixtures</code> avec <code>#[Autowire]</code>", "Ordonner les fixtures avec <code>DependentFixtureInterface</code>", "Écrire la Story (état et pool)", "Pages catégories triées et fragment de liste au titre personnalisable", "Badges de catégorie, entrée de menu, <code>EntityType</code> avec placeholder"],
    retenir: [
      "ManyToOne = côté propriétaire, porte la clé étrangère ; OneToMany <code>mappedBy</code> = côté inverse.",
      "<code>#[Autowire('%kernel.project_dir%')]</code> injecte un paramètre du conteneur.",
      "<code>DependentFixtureInterface::getDependencies()</code> ordonne le chargement des fixtures.",
      "Story : <code>addState()</code> / <code>get()</code> pour un objet nommé, <code>addToPool()</code> / <code>getRandom()</code> pour piocher.",
      "Un fragment Twig se réutilise avec <code>include()</code> et des variables."
    ]
  });

  /* ------------------------------------------------------- 9 */
  CH.push({
    id: "performances", icon: "gauge", title: "Performances", short: "N+1, jointures, pagination, MapEntity",
    lead: "La page liste déclenche des dizaines de requêtes et charge 500 lignes pour en montrer 15. On corrige les deux.",
    sections: [
      { id: "n1", title: "Le problème N+1", html: h`
<p>La liste affiche le nom de la catégorie de chaque annonce. Doctrine charge les annonces en <strong>1</strong> requête, puis, à chaque <code>advertisement.category.name</code> encore inconnu, lance une requête pour cette catégorie : <strong>N</strong> requêtes de plus. La barre de débogage (onglet Doctrine) le montre immédiatement.</p>
${C("php", "src/Repository/AdvertisementRepository.php")`
public function findAllOrderedByDateWithCategory(): array
{
    return $this->createQueryBuilder('a')
        ->innerJoin('a.category', 'c')
        ->addSelect('c')                 // hydrate aussi la catégorie
        ->orderBy('a.createdAt', 'DESC')
        ->getQuery()
        ->getResult();
}
`}
${note("exam", null, h`<p>Sans <code>addSelect('c')</code>, la jointure sert à filtrer mais les catégories ne sont <strong>pas chargées</strong> : le N+1 reste. Et Doctrine garde chaque entité chargée dans son <em>identity map</em> : en pratique, il fait une requête par catégorie <em>distincte</em> rencontrée, pas forcément une par annonce.</p>`)}
` },
      { id: "knp", title: "Pagination avec KnpPaginator", html: h`
${C("bash")`
composer require knplabs/knp-paginator-bundle
bin/console cache:clear
`}
${C("yaml", "config/packages/knp_paginator.yaml")`
knp_paginator:
    page_range: 5
    default_options:
        page_name: page
    template:
        pagination: '@KnpPaginator/Pagination/bootstrap_v5_pagination.html.twig'
`}
${C("php", "src/Controller/AdvertisementController.php")`
#[Route('/advertisement', name: 'app_advertisement_index', methods: ['GET'])]
public function index(
    AdvertisementRepository $advertisementRepository,
    PaginatorInterface $paginator,
    #[MapQueryParameter] int $page = 1,
): Response {
    $pagination = $paginator->paginate(
        $advertisementRepository->queryAllOrderedByDateWithCategory(),
        $page,
        15,
    );

    return $this->render('advertisement/index.html.twig', ['pagination' => $pagination]);
}
`}
${C("twig", "templates/advertisement/index.html.twig")`
<p>{{ pagination.getTotalItemCount }} annonces</p>
{% for advertisement in pagination %}
    …
{% endfor %}
{{ knp_pagination_render(pagination) }}
`}
<p><code>#[MapQueryParameter]</code> lit <code>?page=3</code> dans l'URL, le convertit en <code>int</code> et utilise la valeur par défaut s'il est absent.</p>
` },
      { id: "query", title: "Paginer une requête, pas un résultat", html: h`
<p>Si le dépôt renvoie un <strong>tableau</strong> (<code>getResult()</code>), les 500 annonces sont chargées puis découpées en PHP. En lui passant une <strong>Query</strong>, KnpPaginator ajoute <code>LIMIT 15 OFFSET …</code> en SQL et une requête <code>COUNT</code> pour le nombre total.</p>
${C("php", "src/Repository/AdvertisementRepository.php")`
public function queryAllOrderedByDateWithCategory(): Query
{
    return $this->createQueryBuilder('a')
        ->innerJoin('a.category', 'c')
        ->addSelect('c')
        ->orderBy('a.createdAt', 'DESC')
        ->getQuery();                    // pas de getResult()
}
`}
<p>Le renommage <code>find…</code> → <code>query…</code> rend visible ce que renvoie la méthode. Joue avec les interrupteurs pour voir l'effet réel sur les requêtes :</p>
${widget("nplus1")}
` },
      { id: "mapentity", title: "Charger une entité avec sa jointure", html: h`
<p>Pour <code>show</code> et <code>edit</code>, l'EntityValueResolver fait un simple <code>find()</code>. Avec <code>#[MapEntity(expr: …)]</code>, on choisit la méthode du dépôt à appeler :</p>
${C("php", "src/Controller/AdvertisementController.php")`
#[Route('/advertisement/{id}', name: 'app_advertisement_show', requirements: ['id' => '\d+'], methods: ['GET'])]
public function show(
    #[MapEntity(expr: 'repository.findWithCategory(id)')]
    Advertisement $advertisement,
): Response {
    return $this->render('advertisement/show.html.twig', ['advertisement' => $advertisement]);
}
`}
${C("php", "src/Repository/AdvertisementRepository.php")`
public function findWithCategory(int $id): ?Advertisement
{
    return $this->createQueryBuilder('a')
        ->innerJoin('a.category', 'c')
        ->addSelect('c')
        ->where('a.id = :id')
        ->setParameter('id', $id)
        ->getQuery()
        ->getOneOrNullResult();
}
`}
<p>Si la méthode renvoie <code>null</code>, Symfony répond toujours 404. Les catégories se paginent de la même façon.</p>
` }
    ],
    todo: ["Constater le N+1 dans la barre de débogage", "Écrire <code>findAllOrderedByDateWithCategory()</code> (jointure + <code>addSelect</code>)", "Installer KnpPaginator, thème <code>bootstrap_v5</code>, vider le cache", "Lire la page avec <code>#[MapQueryParameter]</code>", "Paginer une <code>Query</code> (méthode <code>query…</code>), 15 par page", "Paginer les catégories", "Utiliser <code>#[MapEntity(expr: …)]</code> pour <code>show</code> et <code>edit</code>"],
    retenir: [
      "N+1 : 1 requête pour la liste, puis une par relation chargée à la demande.",
      "Remède : jointure <strong>et</strong> <code>addSelect()</code> pour hydrater la relation.",
      "On pagine une <code>Query</code> : <code>LIMIT/OFFSET</code> en SQL + un <code>COUNT</code>.",
      "<code>#[MapQueryParameter] int $page = 1</code> lit et type le paramètre d'URL.",
      "<code>#[MapEntity(expr: 'repository.methode(id)')]</code> choisit comment charger l'entité de la route."
    ]
  });
})();
