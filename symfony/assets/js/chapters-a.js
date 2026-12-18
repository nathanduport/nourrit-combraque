/* =========================================================
   Cours — partie 1 : comprendre les fondations
   Chaque chapitre explique POURQUOI le TP utilise un outil,
   à quoi il sert et comment il fonctionne à l'intérieur.
   ========================================================= */
(function () {
  const { C, note, table, widget, DL } = Kit;
  const h = String.raw;
  const CH = (window.CHAPTERS = window.CHAPTERS || []);

  /* ------------------------------------------------------- 1 */
  CH.push({
    id: "setup", icon: "terminal", title: "PHP, Composer et Symfony : les fondations", short: "requête PHP, contrôleur frontal, Composer, Flex, environnements",
    lead: "Avant d'écrire du Symfony, il faut comprendre ce que fait PHP quand une requête arrive, et pourquoi un framework change tout.",
    question: "Pourquoi utiliser un framework comme Symfony plutôt que des fichiers PHP écrits à la main ?",
    sections: [
      { id: "requete", title: "Ce qui se passe quand PHP reçoit une requête", html: h`
<p>PHP fonctionne en mode <strong>« partage de rien »</strong> (<em>share nothing</em>) : à chaque requête HTTP, le serveur démarre un script, construit toutes ses variables, répond, puis <strong>oublie tout</strong>. Aucune variable ne survit d'une requête à l'autre.</p>
<p>Avec des fichiers PHP isolés (<code>liste.php</code>, <code>annonce.php?id=3</code>…), chaque page refait tout elle-même : connexion à la base, vérification de l'utilisateur, en-têtes, gestion d'erreur. Le code se duplique, et un oubli (une vérification de droit absente sur une seule page) devient une faille.</p>
<p>Un framework résout ce problème en imposant <strong>un seul chemin</strong> pour toutes les requêtes. Les règles communes (sécurité, erreurs, journalisation) sont écrites une seule fois et s'appliquent partout.</p>
${note("info", "Pourquoi Symfony est rapide malgré tout", h`<p>Puisque PHP oublie tout entre deux requêtes, relire et analyser toute la configuration YAML à chaque fois serait très lent. Symfony <strong>compile</strong> donc sa configuration et son conteneur de services en classes PHP stockées dans <code>var/cache/</code>. Les requêtes suivantes chargent directement ce code déjà prêt. C'est pour ça qu'il faut parfois « vider le cache » après un changement de configuration.</p>`)}
` },
      { id: "frontal", title: "Le contrôleur frontal et le noyau", html: h`
<p>Toutes les requêtes arrivent dans <code>public/index.php</code>, le <strong>contrôleur frontal</strong>. Il ne contient presque rien : il crée le <code>Kernel</code> (le noyau) et lui confie la requête.</p>
${C("text", "le trajet d'une requête")`
navigateur ──HTTP──▶ public/index.php
                        │  crée Request (objet) à partir de $_GET, $_POST, $_SERVER…
                        ▼
                     Kernel::handle(Request)
                        │  1. routeur : quelle route correspond à l'URL ?
                        │  2. sécurité : qui est l'utilisateur, a-t-il le droit ?
                        │  3. appel du contrôleur choisi
                        ▼
                     Response (objet) ──▶ envoyée au navigateur
`}
<p>Le point clé : Symfony transforme le HTTP « brut » (tableaux superglobaux <code>$_GET</code>, <code>$_POST</code>, fonctions <code>header()</code>, <code>echo</code>) en <strong>objets</strong> <code>Request</code> et <code>Response</code>. On peut alors tester un contrôleur sans serveur web : on lui donne une <code>Request</code> fabriquée, on inspecte la <code>Response</code> obtenue.</p>
${note("exam", null, h`<p>« À quoi sert <code>public/index.php</code> ? » → C'est l'unique point d'entrée HTTP. Seul le dossier <code>public/</code> est exposé par le serveur web : le code source (<code>src/</code>), la configuration et le fichier <code>.env</code> restent inaccessibles depuis le navigateur.</p>`)}
` },
      { id: "composer", title: "Composer : gérer les dépendances", html: h`
<p>Un projet Symfony utilise des centaines de bibliothèques. Les télécharger à la main serait ingérable : chacune dépend d'autres bibliothèques, dans des versions précises. <strong>Composer</strong> calcule automatiquement un ensemble de versions compatibles entre elles. C'est la <em>résolution de dépendances</em>.</p>
${table(["Fichier", "Rôle", "Versionné ?"], [
  ["<code>composer.json</code>", "ce que <strong>tu demandes</strong> : des contraintes comme <code>^7.4</code>", "oui"],
  ["<code>composer.lock</code>", "ce qui a été <strong>réellement installé</strong> : la version exacte de chaque paquet", "oui"],
  ["<code>vendor/</code>", "le code téléchargé", "non : on le régénère avec <code>composer install</code>"]
])}
<p><strong>Pourquoi versionner le <code>.lock</code> ?</strong> Sans lui, deux personnes qui font <code>composer install</code> à une semaine d'écart pourraient obtenir des versions différentes. Avec lui, toute l'équipe, la CI et la production ont exactement le même code. <code>install</code> respecte le <code>.lock</code> ; <code>update</code> le recalcule.</p>
<p><strong>Les contraintes de version</strong> suivent le <em>versionnage sémantique</em> MAJEUR.MINEUR.CORRECTIF : <code>^7.4</code> accepte 7.4, 7.5… mais pas 8.0, car un changement de version majeure peut casser la compatibilité.</p>
<p><strong>L'autoload.</strong> Composer génère aussi <code>vendor/autoload.php</code>. Grâce à la norme <strong>PSR-4</strong>, la classe <code>App\Controller\AdvertisementController</code> est cherchée dans <code>src/Controller/AdvertisementController.php</code>. Plus aucun <code>require</code> à écrire : un nom de classe donne directement le chemin du fichier.</p>
` },
      { id: "flex", title: "Flex, les recettes et --webapp", html: h`
<p>Installer un paquet ne suffit pas : il faut souvent le configurer. <strong>Symfony Flex</strong> est un plugin Composer qui applique une <strong>recette</strong> à chaque installation. Il crée le fichier de configuration dans <code>config/packages/</code>, ajoute les variables dans <code>.env</code> et parfois un service dans <code>compose.yaml</code>.</p>
<p>C'est l'application du principe <strong>« convention plutôt que configuration »</strong> : un paquet fonctionne dès son installation avec des réglages raisonnables, et on ne modifie que ce qui diffère.</p>
<p><code>symfony new --webapp</code> installe d'un coup tout ce qu'une application web classique utilise (Twig, Doctrine, Form, Security, Mailer…). Sans <code>--webapp</code>, on obtient un squelette minimal, adapté par exemple à une API.</p>
${note("info", "Symfony CLI n'est pas Symfony", h`<p>La commande <code>symfony</code> est un <strong>outil</strong> installé sur la machine : il crée des projets, vérifie PHP, lance un serveur local en HTTPS et transmet au projet les adresses des conteneurs Docker. Le <strong>framework</strong>, lui, est une bibliothèque installée dans <code>vendor/</code>, propre à chaque projet.</p>`)}
` },
      { id: "env", title: "Environnements et fichier .env", html: h`
<p>Une même application tourne dans plusieurs contextes. Chacun a sa propre configuration : c'est la variable <code>APP_ENV</code>.</p>
${table(["APP_ENV", "Usage", "Particularités"], [
  ["<code>dev</code>", "développement", "barre de débogage, erreurs détaillées, cache reconstruit automatiquement"],
  ["<code>test</code>", "tests automatisés", "base de données séparée, e-mails interceptés"],
  ["<code>prod</code>", "production", "cache figé, aucune information interne affichée en cas d'erreur"]
])}
<p>Les variables sont lues dans cet ordre, la dernière gagne : <code>.env</code> → <code>.env.local</code> → <code>.env.$APP_ENV</code> → <code>.env.$APP_ENV.local</code>. Les vraies variables d'environnement du système passent avant tous les fichiers.</p>
<p><strong>Pourquoi ce découpage ?</strong> <code>.env</code> est versionné : il contient des valeurs par défaut sans secret. <code>.env.local</code> n'est jamais versionné : chacun y met ses mots de passe et ses réglages personnels. Un secret poussé sur Git reste dans l'historique pour toujours.</p>
<p>Essaie les commandes de base dans ce terminal simulé :</p>
${widget("terminal")}
` },
      { id: "iut", title: "Pourquoi /working et le dépôt distant", html: h`
<p>À l'IUT, le répertoire personnel est sur un partage réseau (<strong>NFS</strong>). Chaque accès à un fichier fait un aller-retour réseau. Un projet Symfony contient des dizaines de milliers de petits fichiers (<code>vendor/</code>, <code>var/cache/</code>) : tout devient très lent.</p>
<p>On travaille donc sur le disque local (<code>/working</code>), qui n'est pas sauvegardé et peut être vidé. Le dépôt Git distant devient la <strong>seule sauvegarde</strong> : c'est pour cela qu'il faut pousser à chaque fin de séance.</p>
` }
    ],
    retenir: [
      "PHP oublie tout entre deux requêtes ; Symfony compile sa configuration dans <code>var/cache/</code> pour rester rapide.",
      "<code>public/index.php</code> est l'unique point d'entrée : toutes les règles communes s'appliquent à toutes les pages.",
      "Symfony transforme HTTP en objets <code>Request</code> / <code>Response</code>, ce qui rend le code testable.",
      "<code>composer.json</code> = ce qu'on demande, <code>composer.lock</code> = ce qui est installé (versionné pour que tout le monde ait le même code).",
      "Flex applique une recette par paquet : convention plutôt que configuration.",
      "<code>.env</code> versionné sans secret, <code>.env.local</code> jamais versionné."
    ]
  });

  /* ------------------------------------------------------- 2 */
  CH.push({
    id: "outils", icon: "git", title: "Git, GitLab et l'outillage d'équipe", short: "dépôt distant, ce qu'on versionne, conventions, IDE",
    lead: "Comprendre ce que Git enregistre vraiment, pourquoi certains fichiers ne doivent jamais être versionnés, et à quoi servent les conventions d'équipe.",
    question: "Pourquoi un dépôt distant et des règles de commit, alors qu'on pourrait travailler seul en local ?",
    sections: [
      { id: "modele", title: "Ce que Git enregistre", html: h`
<p>Git ne stocke pas des « différences » mais des <strong>instantanés</strong> : chaque commit est une photo complète du projet, reliée au commit précédent. L'historique forme une chaîne. Une <strong>branche</strong> n'est qu'une étiquette qui pointe vers un commit.</p>
<p>Un dépôt <strong>distant</strong> (GitLab) est une copie de cette chaîne sur un serveur. <code>push</code> envoie tes nouveaux commits, <code>pull</code> récupère ceux des autres. Le dépôt distant joue trois rôles dans le TP :</p>
<ul>
  <li><strong>Sauvegarde</strong> : le disque <code>/working</code> peut être effacé.</li>
  <li><strong>Collaboration</strong> : c'est la référence commune de l'équipe.</li>
  <li><strong>Déclencheur</strong> : chaque <code>push</code> lance l'intégration continue (chapitre 11).</li>
</ul>
${note("warn", "Pourquoi créer le projet GitLab vide", h`<p><code>symfony new</code> a déjà créé un historique local. Si GitLab crée aussi un README, le serveur a un premier commit que ton dépôt local ne connaît pas : les deux historiques n'ont aucun ancêtre commun et le <code>push</code> est refusé.</p>`)}
` },
      { id: "ignore", title: "Ce qu'on versionne et ce qu'on ne versionne pas", html: h`
<p>La règle : on versionne la <strong>source</strong>, c'est-à-dire ce qu'on ne peut pas recalculer. Tout ce qui se <strong>régénère</strong> reste hors du dépôt.</p>
${table(["Exclu", "Pourquoi"], [
  ["<code>vendor/</code>", "se reconstruit avec <code>composer install</code> à partir du <code>.lock</code> ; des dizaines de Mo inutiles"],
  ["<code>var/</code>", "cache et journaux, propres à chaque machine"],
  ["<code>.env.local</code>", "secrets et réglages personnels"],
  ["<code>.idea/</code>", "configuration personnelle de l'IDE"],
  ["<code>public/assets/</code>", "fichiers compilés, recalculés à chaque déploiement"]
])}
<p>Versionner un fichier généré crée des conflits inutiles : deux personnes qui régénèrent le cache produisent deux versions différentes du même fichier.</p>
` },
      { id: "conventional", title: "Conventional Commits : un historique lisible par une machine", html: h`
<p>Le TP impose des messages de la forme <code>type(portée): sujet</code>, par exemple <code>feat(advertisement): add pagination</code> ou <code>fix(security): hide edit button</code>.</p>
${table(["Type", "Sens"], [
  ["<code>feat</code>", "nouvelle fonctionnalité"],
  ["<code>fix</code>", "correction de bug"],
  ["<code>refactor</code>", "réorganisation sans changement de comportement"],
  ["<code>test</code>, <code>docs</code>, <code>chore</code>, <code>ci</code>", "tests, documentation, maintenance, intégration continue"]
])}
<p><strong>Pourquoi cette contrainte ?</strong> Un historique structuré peut être lu par des outils : générer automatiquement la liste des changements d'une version, ou décider du numéro de la prochaine version (<code>feat</code> → version mineure, <code>fix</code> → correctif). Pour un humain, cela permet de retrouver en quelques secondes quand une fonctionnalité est apparue.</p>
<p>Au chapitre 3, GrumPHP <strong>refusera</strong> les commits qui ne respectent pas ce format : la règle n'est plus une recommandation, elle est vérifiée automatiquement.</p>
` },
      { id: "ide", title: "IDE et assistant de code", html: h`
<p>PhpStorm avec le plugin <strong>Symfony Support</strong> ne lit pas seulement du texte : il comprend le projet (routes, services, gabarits). Il peut donc compléter un nom de route dans <code>path('…')</code> ou naviguer d'un contrôleur à son gabarit. Le renommage (<kbd>Maj</kbd>+<kbd>F6</kbd>) modifie tous les usages d'un symbole, là où un rechercher-remplacer casserait du code.</p>
${note("warn", "Copilot propose, tu réponds", h`<p>Un assistant génère du code <strong>plausible</strong>, souvent écrit pour une ancienne version de Symfony (annotations au lieu d'attributs, <code>ParamConverter</code>…). Le code accepté est sous ta responsabilité : à l'oral, « c'est Copilot qui l'a écrit » n'explique rien.</p>`)}
` },
      { id: "readme", title: "Pourquoi un README précis", html: h`
<p>Le README est la première chose qu'on lit sur le dépôt. Sa section « Installation / Configuration » doit permettre à quelqu'un qui ne connaît pas le projet de le lancer en quelques commandes : <code>composer install</code>, <code>docker compose up -d</code>, <code>composer db</code>, <code>composer start</code>.</p>
<p>Cette liste de commandes est aussi la meilleure preuve que le projet est <strong>reproductible</strong>. Si elle ne fonctionne pas sur une machine neuve, il manque quelque chose dans le dépôt.</p>
` }
    ],
    retenir: [
      "Un commit est un instantané complet ; une branche est une étiquette qui pointe vers un commit.",
      "Le dépôt distant sert de sauvegarde, de référence commune et de déclencheur de CI.",
      "On versionne la source, jamais ce qui se régénère (<code>vendor/</code>, <code>var/</code>) ni les secrets (<code>.env.local</code>).",
      "Conventional Commits rend l'historique exploitable par des outils (changelog, numéro de version).",
      "Le README doit suffire à installer le projet sur une machine neuve."
    ]
  });

  /* ------------------------------------------------------- 3 */
  CH.push({
    id: "qualite", icon: "shieldok", title: "Qualité de code automatisée", short: "style, analyse statique, scripts Composer, hooks Git",
    lead: "Pourquoi confier à des outils ce qu'un humain fait mal : vérifier le style, détecter les erreurs de types et bloquer un commit fautif.",
    question: "Pourquoi trois outils différents (CS Fixer, PHPStan, GrumPHP) et pas un seul ?",
    sections: [
      { id: "cout", title: "Plus un bug est détecté tôt, moins il coûte", html: h`
<p>Une erreur repérée par l'IDE pendant la frappe se corrige en une seconde. La même erreur découverte en production coûte une panne, une enquête et un correctif d'urgence. Toute la chaîne d'outils du TP applique la même idée : <strong>déplacer la détection le plus tôt possible</strong>.</p>
${table(["Moment", "Outil du TP", "Ce qu'il attrape"], [
  ["à l'écriture", "PhpStorm", "fautes de frappe, méthodes inexistantes"],
  ["avant le commit", "GrumPHP + CS Fixer + PHPStan", "style, erreurs de types, <code>dump()</code> oubliés"],
  ["après le push", "GitLab CI + Codeception", "régressions fonctionnelles"],
  ["en production", "(trop tard)", "ce qui a échappé à tout le reste"]
])}
` },
      { id: "style", title: "PHP CS Fixer et Twig CS Fixer : le style", html: h`
<p>Le style (indentation, espaces, ordre des <code>use</code>…) n'a <strong>aucun effet</strong> sur l'exécution. Pourquoi alors l'imposer ?</p>
<ul>
  <li><strong>Lecture</strong> : un code uniforme se lit plus vite, on reconnaît les structures d'un coup d'œil.</li>
  <li><strong>Revue de code</strong> : sans règle commune, chaque modification mélange vrais changements et réindentation. Le « diff » devient illisible.</li>
  <li><strong>Pas de débat</strong> : la règle <code>@Symfony</code> tranche à la place de l'équipe.</li>
</ul>
<p>Ces outils ne se contentent pas de signaler : ils <strong>corrigent</strong> (mode <code>fix</code>). Le mode <code>check</code> (ou <code>--dry-run</code>) ne modifie rien et échoue s'il y a quelque chose à corriger : c'est ce mode que la CI utilise.</p>
` },
      { id: "phpstan", title: "PHPStan : trouver les bugs sans exécuter le code", html: h`
<p>PHP est typé dynamiquement : une erreur de type n'apparaît qu'au moment où la ligne s'exécute, peut-être jamais pendant les tests. <strong>PHPStan</strong> fait de l'<strong>analyse statique</strong> : il lit le code, déduit le type de chaque expression et vérifie la cohérence de tous les chemins, y compris ceux qu'aucun test ne parcourt.</p>
${C("php", "ce que PHPStan détecte")`
$ad = $repository->find($id);   // type déduit : Advertisement|null
echo $ad->getTitle();           // ERREUR : $ad peut être null

/** @return Advertisement[] */  // le commentaire précise un tableau d'annonces
public function findAllOrderedByDate(): array
`}
<p>Les <strong>niveaux</strong> (0 à 10) règlent la sévérité. Les extensions <code>phpstan-symfony</code> et <code>phpstan-doctrine</code> lui apprennent la « magie » du framework : type des services du conteneur, type des résultats de requêtes Doctrine.</p>
${note("info", "Style ≠ analyse ≠ tests", h`<p>CS Fixer vérifie la <strong>forme</strong>, PHPStan la <strong>cohérence des types</strong>, les tests le <strong>comportement</strong>. Un code peut être parfaitement formaté, bien typé, et pourtant calculer un mauvais prix : aucun outil ne remplace les autres.</p>`)}
` },
      { id: "scripts", title: "Scripts Composer : une interface unique", html: h`
<p>Chaque outil a ses options. Plutôt que de demander à chacun de les retenir, on les range dans la section <code>scripts</code> de <code>composer.json</code> : <code>composer test</code>, <code>composer fix</code>, <code>composer start</code>, <code>composer db</code>.</p>
<p><strong>Pourquoi c'est important :</strong> la CI exécutera <strong>exactement les mêmes commandes</strong> que toi en local. Si les tests passent chez toi avec <code>composer test</code>, la CI lance la même chose. Il n'y a qu'une définition de « les tests passent ».</p>
${C("json", "composer.json (extrait)")`
"scripts": {
    "test:phpcs": "php-cs-fixer check",
    "test:phpstan": "phpstan analyse",
    "test": ["@test:phpcs", "@test:phpstan", "@test:codeception"]
}
`}
<p>Le <code>@</code> appelle un autre script : on compose de grosses tâches à partir de petites. Composer ajoute aussi <code>vendor/bin</code> au <code>PATH</code> pendant l'exécution, d'où l'absence de chemin devant les commandes.</p>
` },
      { id: "grumphp", title: "GrumPHP : un gardien branché sur Git", html: h`
<p>Git sait exécuter des scripts à certains moments : ce sont les <strong>hooks</strong> (crochets), rangés dans <code>.git/hooks/</code>. Le hook <code>pre-commit</code> tourne avant chaque commit ; s'il échoue, le commit est annulé.</p>
<p>Le problème : <code>.git/hooks/</code> n'est <strong>pas versionné</strong>, donc on ne peut pas partager ses hooks avec l'équipe. GrumPHP résout cela : installé via Composer, il installe lui-même ses hooks, et sa configuration (<code>grumphp.yml</code>) est versionnée. Tout le monde a les mêmes contrôles.</p>
<ul>
  <li><strong>Liste noire</strong> de mots (<code>dump(</code>, <code>die(</code>, <code>var_dump(</code>) : du code de débogage oublié n'atteint jamais le dépôt.</li>
  <li><strong>Format du message</strong> : Conventional Commits vérifié.</li>
  <li><strong>Outils de qualité</strong> lancés sur les fichiers modifiés.</li>
</ul>
${note("warn", "Un hook se contourne", h`<p><code>git commit --no-verify</code> saute les hooks. GrumPHP est un <strong>confort</strong> qui évite les erreurs bêtes, pas une garantie. La garantie, c'est la CI qui tourne côté serveur et que personne ne peut sauter.</p>`)}
<p>Simule un commit et regarde ce que GrumPHP bloque :</p>
${widget("commit")}
` }
    ],
    retenir: [
      "Plus un défaut est détecté tôt, moins il coûte : tous ces outils avancent la détection.",
      "CS Fixer = la forme ; PHPStan = les types, sans exécuter ; les tests = le comportement.",
      "<code>check</code> signale (pour la CI), <code>fix</code> corrige (pour toi).",
      "Les scripts Composer donnent une seule définition des tâches, partagée par l'équipe et la CI.",
      "GrumPHP versionne les hooks Git ; il se contourne, d'où la CI côté serveur."
    ]
  });

  /* ------------------------------------------------------- 4 */
  CH.push({
    id: "docker", icon: "container", title: "Docker : un environnement identique partout", short: "image, conteneur, volume, compose, override",
    lead: "Pourquoi faire tourner la base de données dans un conteneur, et ce que signifient vraiment image, conteneur, volume et port.",
    question: "Pourquoi ne pas simplement installer PostgreSQL sur sa machine ?",
    sections: [
      { id: "probleme", title: "Le problème : « ça marche chez moi »", html: h`
<p>Installer PostgreSQL à la main sur chaque machine donne des versions différentes et des configurations différentes. Il faut aussi des droits administrateur, absents à l'IUT. Un bug qui n'apparaît que sur une version précise devient impossible à reproduire.</p>
<p>Docker <strong>décrit l'environnement dans un fichier versionné</strong>. Tout le monde, la CI comprise, lance exactement le même PostgreSQL, dans la même version, avec la même configuration, en une commande.</p>
` },
      { id: "vocabulaire", title: "Image, conteneur, volume", html: h`
${table(["Notion", "Analogie", "Définition"], [
  ["Image", "une classe", "un modèle figé en lecture seule : système minimal + PostgreSQL installé"],
  ["Conteneur", "un objet", "une instance de l'image qui tourne, isolée du reste de la machine"],
  ["Volume", "un disque externe", "un espace de stockage qui survit à la suppression du conteneur"],
  ["Port publié", "une porte", "relie un port de ta machine à un port du conteneur"]
])}
<p>Un conteneur est <strong>jetable</strong> : on le détruit et on le recrée sans regret. C'est pour ça que les données de la base vont dans un <strong>volume nommé</strong>. Sans volume, chaque recréation du conteneur effacerait toutes les annonces.</p>
${note("warn", null, h`<p><code>docker compose down</code> arrête et supprime les conteneurs mais garde les volumes. <code>docker compose down -v</code> supprime aussi les volumes : la base est perdue.</p>`)}
<p><strong>Conteneur ou machine virtuelle ?</strong> Une VM simule une machine entière avec son propre noyau : elle est lourde et lente à démarrer. Un conteneur partage le noyau de la machine hôte et n'isole que les processus et les fichiers : il démarre en une seconde.</p>
` },
      { id: "compose", title: "compose.yaml et compose.override.yaml", html: h`
<p><strong>Docker Compose</strong> décrit plusieurs services dans un fichier YAML <strong>déclaratif</strong> : on écrit l'état voulu, Compose fait ce qu'il faut pour l'atteindre.</p>
<p>Compose fusionne automatiquement <code>compose.yaml</code> et <code>compose.override.yaml</code>. Le TP utilise ce découpage pour séparer :</p>
${table(["Fichier", "Contenu", "Pourquoi séparé"], [
  ["<code>compose.yaml</code>", "le service <code>database</code>", "ce qui est nécessaire partout"],
  ["<code>compose.override.yaml</code>", "port publié, Adminer, Mailpit", "confort du développeur uniquement, inutile ailleurs"]
])}
<p><strong>Adminer</strong> est une interface web pour inspecter la base : voir les tables créées par les migrations, vérifier ce que les fixtures ont inséré. Comprendre ce que Doctrine écrit réellement en SQL est indispensable pour déboguer.</p>
<p>Le TP fait aussi passer l'image de la variante <code>alpine</code> à la variante standard. Alpine est plus légère mais utilise une autre bibliothèque C, ce qui change certains comportements (tri des chaînes accentuées, par exemple).</p>
` },
      { id: "connexion", title: "Comment Symfony trouve la base", html: h`
<p>Doctrine lit une seule variable : <code>DATABASE_URL</code>, sous forme d'URL qui regroupe toute la connexion.</p>
${C("text")`
postgresql://app:motdepasse@127.0.0.1:5432/app?serverVersion=16&charset=utf8
└─ pilote ─┘ └─ utilisateur ┘ └ hôte ┘ └port┘└base┘└────── options ──────┘
`}
<p>Le serveur <code>symfony serve</code> détecte les conteneurs Compose et <strong>injecte lui-même</strong> la bonne <code>DATABASE_URL</code>, port compris. C'est pourquoi il faut lancer les commandes avec <code>symfony console</code> plutôt que <code>bin/console</code> si on ne publie pas de port fixe. Le port publié dans l'override permet aussi d'utiliser <code>bin/console</code> directement.</p>
<p><code>bin/console dbal:run-sql "SELECT 1"</code> est le test le plus simple possible : si la requête répond, la connexion fonctionne.</p>
${note("exam", null, h`<p>« Pourquoi PostgreSQL et pas SQLite ? » → SQLite est un simple fichier, parfait pour des tests rapides (le TP l'utilise en <code>test</code>), mais il ignore certains types et contraintes. On développe sur le même moteur que la production pour ne pas découvrir des différences au dernier moment.</p>`)}
` }
    ],
    retenir: [
      "Docker rend l'environnement reproductible : décrit dans un fichier versionné, identique pour tous.",
      "Image = modèle, conteneur = instance jetable, volume = données persistantes.",
      "<code>down -v</code> détruit les volumes, donc la base.",
      "<code>compose.override.yaml</code> est fusionné automatiquement : réglages de développement (ports, Adminer).",
      "Doctrine se connecte via <code>DATABASE_URL</code> ; la surcharge locale va dans <code>.env.local</code>."
    ]
  });

  /* ------------------------------------------------------- 5 */
  CH.push({
    id: "entites", icon: "db", title: "Doctrine : objets, tables et migrations", short: "ORM, Data Mapper, Unit of Work, migrations, fixtures",
    lead: "Comprendre comment Doctrine fait le lien entre des objets PHP et des tables SQL, et pourquoi le schéma évolue par migrations.",
    question: "Pourquoi manipuler des objets Advertisement plutôt qu'écrire du SQL directement ?",
    sections: [
      { id: "orm", title: "Le décalage objet / relationnel", html: h`
<p>En PHP on pense en <strong>objets</strong> : une annonce a une catégorie (un autre objet), une liste de likes. En SQL on pense en <strong>tables</strong> et en <strong>clés étrangères</strong>. Passer de l'un à l'autre à la main demande d'écrire les requêtes et de recopier chaque colonne dans chaque propriété, pour chaque classe, à chaque fois.</p>
<p>Un <strong>ORM</strong> (<em>Object-Relational Mapper</em>) fait cette traduction automatiquement. On décrit une fois la correspondance (le <em>mapping</em>), puis on manipule des objets.</p>
${C("php", "src/Entity/Advertisement.php (extrait)")`
#[ORM\Entity(repositoryClass: AdvertisementRepository::class)]
class Advertisement
{
    #[ORM\Id, ORM\GeneratedValue, ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 100)]
    private ?string $title = null;

    #[ORM\Column]
    private ?int $price = null;   // en euros entiers
}
`}
${note("info", "Pourquoi un prix entier et jamais un float", h`<p>Un <code>float</code> ne représente pas exactement 0,1 ou 19,99 (le calcul se fait en binaire) : des centimes finissent par se perdre dans les additions. Le TP stocke des euros entiers dans un <code>int</code>, exact. Pour gérer les centimes, on stockerait un nombre entier de <strong>centimes</strong>, ou un type <code>DECIMAL</code>, jamais un flottant.</p>`)}
` },
      { id: "datamapper", title: "Data Mapper : l'entité ne sait pas qu'elle est en base", html: h`
<p>Il existe deux grandes familles d'ORM :</p>
${table(["Motif", "Exemple", "Principe"], [
  ["Active Record", "Eloquent (Laravel)", "l'objet sait se sauvegarder : <code>$ad-&gt;save()</code>"],
  ["Data Mapper", "<strong>Doctrine</strong>", "l'objet est un simple objet PHP ; un service séparé (l'<code>EntityManager</code>) le sauvegarde"]
])}
<p><strong>Pourquoi Doctrine fait ce choix :</strong> une entité ne dépend pas de la base. On peut la créer et la tester sans base de données, et elle ne contient que des règles métier. Le rôle de chacun est net :</p>
${table(["Objet", "Rôle"], [
  ["Entité", "les données et les règles métier"],
  ["Repository", "<strong>lire</strong> : toutes les requêtes de recherche"],
  ["EntityManager", "<strong>écrire</strong> : enregistrer, modifier, supprimer"]
])}
` },
      { id: "uow", title: "persist() et flush() : l'Unit of Work", html: h`
<p>Doctrine n'écrit pas en base à chaque modification. Il tient une liste des objets qu'il surveille : c'est l'<strong>Unit of Work</strong> (unité de travail).</p>
${C("php")`
$ad = new Advertisement();
$ad->setTitle('Vélo');
$em->persist($ad);   // « surveille cet objet » : aucune requête SQL

$other->setPrice(50);       // objet déjà chargé depuis la base : déjà surveillé

$em->flush();        // calcule tous les changements et envoie INSERT + UPDATE
                     // dans une seule transaction
`}
<ul>
  <li><code>persist()</code> n'est utile que pour un <strong>nouvel</strong> objet. Un objet chargé depuis la base est déjà surveillé : <code>flush()</code> suffit.</li>
  <li><code>flush()</code> regroupe tout dans une <strong>transaction</strong> : soit tout est écrit, soit rien.</li>
  <li>L'<strong>identity map</strong> garantit qu'une même ligne donne toujours le même objet en mémoire : deux <code>find(3)</code> renvoient le même objet, et la base n'est interrogée qu'une fois.</li>
</ul>
` },
      { id: "migrations", title: "Pourquoi des migrations", html: h`
<p>Le schéma de la base évolue avec le code : nouvelle colonne, nouvelle table. Il faut appliquer ces changements <strong>dans le même ordre</strong> sur toutes les bases (la tienne, celle d'un collègue, la production) sans perdre les données existantes.</p>
<p>Une <strong>migration</strong> est une classe PHP versionnée qui contient le SQL pour passer d'un état du schéma au suivant (<code>up()</code>) et pour revenir en arrière (<code>down()</code>). Doctrine note dans une table spéciale celles qui ont déjà été exécutées.</p>
${table(["Commande", "Rôle"], [
  ["<code>make:migration</code>", "compare les entités et la base, puis <strong>écrit</strong> le SQL manquant dans une nouvelle classe"],
  ["<code>doctrine:migrations:migrate</code>", "<strong>exécute</strong> les migrations pas encore jouées"]
])}
${note("warn", "Pourquoi pas doctrine:schema:update --force ?", h`<p>Cette commande modifie le schéma directement, sans laisser de trace. Impossible de savoir ce qui a été appliqué en production, de relire le SQL avant ou de revenir en arrière. Une colonne renommée peut même être supprimée puis recréée vide. Les migrations sont relues, versionnées et rejouables.</p>`)}
` },
      { id: "fixtures", title: "Fixtures et Foundry : des données de test réalistes", html: h`
<p>Pour développer une liste paginée, il faut des centaines d'annonces. Les saisir à la main est impossible, et une base vide ne révèle aucun problème d'affichage ou de performance.</p>
<p>Les <strong>fixtures</strong> remplissent la base automatiquement. <strong>Foundry</strong> y ajoute des <strong>fabriques</strong> (<em>factories</em>) : on décrit une seule fois à quoi ressemble une annonce « typique », puis on en crée autant qu'on veut.</p>
${C("php", "AdvertisementFactory::defaults()")`
return [
    'title' => self::faker()->text(100),           // au plus 100 caractères
    'price' => self::faker()->numberBetween(0, 1500),
    'location' => self::faker()->city(),           // locale fr_FR → villes françaises
    'createdAt' => \DateTimeImmutable::createFromMutable(
        self::faker()->dateTimeBetween('-2 months')  // dates étalées : le tri a un sens
    ),
];
// AdvertisementFactory::createMany(500);
`}
<ul>
  <li><strong>Faker</strong> génère des données crédibles. Les tests rencontrent ainsi des cas réalistes : titres longs, accents, prix à zéro.</li>
  <li>Les valeurs respectent les <strong>contraintes de l'entité</strong>, sinon les fixtures créeraient des données qu'aucun formulaire n'accepterait.</li>
  <li>Les dates sont <strong>étalées</strong> sur deux mois. Si toutes les annonces avaient la même date, le tri par date ne serait jamais vraiment vérifié.</li>
  <li>On peut <strong>surcharger</strong> un champ : <code>createOne(['price' =&gt; 0])</code>. C'est très utile dans les tests.</li>
</ul>
<p>Le script <code>composer db</code> enchaîne suppression, création, migrations et fixtures. Il remet la base dans un état connu en une commande, ce qui permet d'expérimenter sans crainte.</p>
` }
    ],
    retenir: [
      "Un ORM traduit objets ↔ tables ; le mapping est décrit par des attributs <code>#[ORM\\…]</code>.",
      "Doctrine = Data Mapper : l'entité est un objet simple, l'EntityManager écrit, le Repository lit.",
      "<code>persist()</code> pour un nouvel objet, <code>flush()</code> écrit tout en une transaction.",
      "Les migrations versionnent l'évolution du schéma : rejouables, relues, réversibles.",
      "Foundry + Faker : des centaines de données réalistes et reproductibles ; <code>composer db</code> remet la base à zéro."
    ]
  });

  /* ------------------------------------------------------- 6 */
  CH.push({
    id: "controleurs", icon: "route", title: "Routage, contrôleurs, services et Twig", short: "cycle du noyau, routes, injection de dépendances, Twig",
    lead: "Comment une URL devient une page : le routeur, le contrôleur, le conteneur de services et le moteur de gabarits.",
    question: "Pourquoi séparer la requête SQL, le contrôleur et le gabarit dans trois fichiers ?",
    sections: [
      { id: "mvc", title: "Qui fait quoi : la séparation des responsabilités", html: h`
${table(["Couche", "Fichier", "Responsabilité", "Ne doit pas…"], [
  ["Repository", "<code>AdvertisementRepository</code>", "construire les requêtes", "connaître HTTP ni HTML"],
  ["Contrôleur", "<code>AdvertisementController</code>", "lire la requête, appeler les services, choisir la réponse", "contenir du SQL ni de HTML"],
  ["Gabarit", "<code>advertisement/index.html.twig</code>", "afficher", "décider ou interroger la base"]
])}
<p><strong>Pourquoi ?</strong> Chaque couche change pour des raisons différentes. Un designer modifie le gabarit sans toucher au PHP ; une optimisation SQL ne touche que le repository. Une même requête (<code>findAllOrderedByDate()</code>) peut servir à plusieurs pages, à une commande console ou à un test.</p>
<p>Le contrôleur reste <strong>mince</strong> : il orchestre. Si une méthode de contrôleur dépasse une dizaine de lignes, une partie de sa logique appartient probablement ailleurs.</p>
` },
      { id: "routage", title: "Le routeur : de l'URL au contrôleur", html: h`
<p>Le routeur compare l'URL demandée à la liste des routes. Avec les <strong>attributs</strong>, la route est écrite juste au-dessus de la méthode qu'elle déclenche :</p>
${C("php")`
#[Route('/advertisement/{id}', name: 'app_advertisement_show', requirements: ['id' => '\d+'])]
public function show(Advertisement $advertisement): Response
`}
<ul>
  <li><strong>Le nom</strong> (<code>app_advertisement_show</code>) est l'identifiant stable de la route. Les gabarits génèrent les liens par ce nom : <code>path('app_advertisement_show', {id: 3})</code>. Si l'URL change un jour, aucun lien ne casse.</li>
  <li><strong>Le requirement</strong> <code>\d+</code> limite <code>{id}</code> à des chiffres. Sans lui, <code>/advertisement/new</code> serait interprété comme « l'annonce dont l'id est <code>new</code> » et entrerait en conflit avec la route de création.</li>
</ul>
<p>Le routeur fonctionne aussi dans l'autre sens : il <strong>génère</strong> des URL à partir d'un nom et de paramètres.</p>
${widget("router")}
` },
      { id: "di", title: "Injection de dépendances et autowiring", html: h`
<p>Le contrôleur a besoin du repository. Il ne le crée pas lui-même (<code>new AdvertisementRepository(...)</code>) : il le <strong>demande</strong>, et Symfony le lui fournit.</p>
${C("php")`
public function index(AdvertisementRepository $repository): Response
{
    return $this->render('advertisement/index.html.twig', [
        'advertisements' => $repository->findAllOrderedByDate(),
    ]);
}
`}
<p>Le <strong>conteneur de services</strong> connaît tous les objets utiles de l'application (repositories, mailer, routeur…) et sait comment les construire. L'<strong>autowiring</strong> lit le type du paramètre et injecte le service correspondant.</p>
<p><strong>Pourquoi c'est mieux :</strong></p>
<ul>
  <li>Le contrôleur ne connaît pas la façon de construire le repository (connexion, configuration…).</li>
  <li>Chaque service n'est créé qu'une fois par requête, puis partagé.</li>
  <li>En test, on peut remplacer un service par une version factice.</li>
</ul>
` },
      { id: "resolver", title: "Value resolvers : Symfony charge l'entité pour toi", html: h`
<p>Dans <code>show(Advertisement $advertisement)</code>, personne n'appelle <code>find()</code>. Un <strong>value resolver</strong> voit qu'un paramètre de type entité est attendu, prend <code>{id}</code> dans la route et charge l'annonce. Si elle n'existe pas, il lève une erreur <strong>404</strong> automatiquement.</p>
<p>C'est un mécanisme général : Symfony remplit chaque paramètre du contrôleur selon son type. <code>Request</code> donne la requête, une entité est chargée, un service est injecté, et <code>#[MapQueryParameter]</code> (chapitre 9) lit un paramètre d'URL.</p>
` },
      { id: "twig", title: "Twig : pourquoi un moteur de gabarits", html: h`
<p>On pourrait écrire du HTML dans du PHP. Twig apporte trois garanties :</p>
<ol>
  <li><strong>Échappement automatique.</strong> <code>{{ advertisement.title }}</code> transforme <code>&lt;</code> en <code>&amp;lt;</code>. Un titre contenant <code>&lt;script&gt;</code> s'affiche comme du texte au lieu de s'exécuter. C'est la protection contre le <strong>XSS</strong> (injection de script). En PHP brut, il faut penser à <code>htmlspecialchars()</code> partout, et un seul oubli suffit.</li>
  <li><strong>Héritage.</strong> <code>base.html.twig</code> définit la structure commune (en-tête, menu, pied) avec des <code>{% block %}</code>. Chaque page fait <code>{% extends 'base.html.twig' %}</code> et ne remplit que ses blocs. La structure n'est écrite qu'une fois.</li>
  <li><strong>Pas de logique métier.</strong> Twig limite volontairement ce qu'on peut faire : il force la séparation des responsabilités.</li>
</ol>
<p><code>{{ advertisement.title }}</code> appelle <code>getTitle()</code> : Twig cherche une propriété publique, puis <code>getTitle()</code>, <code>isTitle()</code> ou <code>hasTitle()</code>.</p>
${note("info", "Pourquoi le TP désactive Turbo au début", h`<p>Turbo intercepte les clics et charge les pages en AJAX pour éviter les rechargements complets. C'est plus fluide, mais certains scripts ne se relancent plus et les erreurs deviennent moins visibles. On le désactive pour comprendre d'abord le fonctionnement HTTP classique : un clic, une requête, une page.</p>`)}
` }
    ],
    retenir: [
      "Repository = requêtes, contrôleur = orchestration, gabarit = affichage.",
      "Une route a un nom stable : on génère les liens avec <code>path()</code>, jamais en écrivant l'URL.",
      "<code>requirements</code> évite les conflits entre <code>/advertisement/{id}</code> et <code>/advertisement/new</code>.",
      "Le conteneur de services injecte les dépendances par leur type (autowiring).",
      "Un paramètre de type entité est chargé automatiquement ; s'il n'existe pas, la réponse est 404.",
      "Twig échappe <code>{{ }}</code> par défaut (anti-XSS) et factorise la mise en page par héritage."
    ]
  });

  /* ------------------------------------------------------- 7 */
  CH.push({
    id: "formulaires", icon: "form", title: "Formulaires, validation et sécurité des actions", short: "cycle d'un formulaire, validation, CSRF, PRG, Timestampable",
    lead: "Ce qui se passe entre le clic sur « Enregistrer » et la ligne en base : lecture, validation, protection et redirection.",
    question: "Pourquoi valider côté serveur si le navigateur vérifie déjà les champs ?",
    sections: [
      { id: "cycle", title: "Le cycle de vie d'un formulaire", html: h`
<p>Le même contrôleur gère l'affichage (GET) et l'envoi (POST) du formulaire :</p>
${C("php")`
$form = $this->createForm(AdvertisementType::class, $advertisement);
$form->handleRequest($request);   // lit $_POST et remplit l'objet

if ($form->isSubmitted() && $form->isValid()) {
    $em->flush();
    return $this->redirectToRoute('app_advertisement_show', [...], Response::HTTP_SEE_OTHER);
}
return $this->render('advertisement/edit.html.twig', ['form' => $form]);  // 1er affichage ou erreurs
`}
<p>Un <code>FormType</code> décrit les champs et leur lien avec l'objet. Le composant Form fait le travail fastidieux : convertir les chaînes reçues en types PHP (dates, nombres, entités), remplir l'objet, gérer les erreurs par champ et afficher le HTML.</p>
${note("info", "Pourquoi le TP retire les champs de date", h`<p>Ce que le formulaire contient, l'utilisateur peut le modifier. Laisser <code>createdAt</code> dans le formulaire permettrait de choisir la date de publication. Seules les données réellement saisies par l'utilisateur doivent figurer dans le formulaire.</p>`)}
` },
      { id: "validation", title: "Validation : le serveur ne fait confiance à personne", html: h`
<p>Les attributs HTML (<code>required</code>, <code>maxlength</code>, <code>min</code>) sont un <strong>confort</strong> : ils évitent un aller-retour au serveur. Mais n'importe qui peut les retirer avec les outils du navigateur, ou envoyer une requête sans navigateur (<code>curl</code>). Seule la validation <strong>côté serveur</strong> protège réellement la base.</p>
${C("php")`
#[Assert\NotBlank]
#[Assert\Length(min: 10, max: 100)]
private ?string $title = null;

#[Assert\NotNull]
#[Assert\PositiveOrZero]
private ?int $price = null;
`}
<p><strong>Pourquoi les contraintes sont sur l'entité et pas sur le formulaire ?</strong> Une annonce peut être créée par un formulaire, une commande console, une API ou des fixtures. Placer les règles sur l'entité garantit qu'elles s'appliquent quel que soit le chemin.</p>
<p>Un formulaire invalide renvoie le code <strong>422</strong> (<em>Unprocessable Content</em>) : la requête est bien formée mais son contenu est refusé. Turbo et les tests s'appuient sur ce code pour savoir que l'envoi a échoué.</p>
${widget("validator")}
` },
      { id: "prg", title: "Post/Redirect/Get", html: h`
<p>Après un POST réussi, on ne renvoie pas une page : on <strong>redirige</strong>.</p>
${C("text")`
POST /advertisement/new  ──▶  303 See Other, Location: /advertisement/42
GET  /advertisement/42   ──▶  200 page de l'annonce
`}
<p><strong>Pourquoi ?</strong> Si le serveur affiche directement une page après le POST, un rafraîchissement (<kbd>F5</kbd>) renvoie le formulaire : l'annonce est créée deux fois. Après une redirection, la dernière requête est un GET, qu'on peut rejouer sans effet.</p>
<p>Le code <strong>303</strong> dit explicitement au navigateur de suivre la redirection en GET, même si la requête d'origine était un POST.</p>
` },
      { id: "csrf", title: "CSRF et suppression", html: h`
<p>Une attaque <strong>CSRF</strong> (<em>Cross-Site Request Forgery</em>) piège un utilisateur connecté. Il visite un site malveillant qui contient un formulaire invisible envoyé automatiquement vers <code>/advertisement/3/delete</code>. Le navigateur joint le cookie de session : le serveur croit que c'est l'utilisateur qui a cliqué.</p>
<p><strong>La parade :</strong> chaque formulaire contient un <strong>jeton</strong> aléatoire lié à la session. Le site malveillant ne peut pas le lire, à cause de la règle de même origine du navigateur. Une requête sans le bon jeton est refusée. Les formulaires Symfony l'ajoutent automatiquement ; pour un formulaire écrit à la main, on utilise <code>csrf_token()</code> et <code>isCsrfTokenValid()</code>.</p>
${note("warn", "Pourquoi jamais de suppression en GET", h`<p>Une requête GET doit être <strong>sûre</strong> : elle lit sans modifier. Les navigateurs préchargent des liens, les robots d'indexation les suivent, une simple balise <code>&lt;img src="…/delete"&gt;</code> déclenche un GET. Un lien « Supprimer » en GET peut effacer des données sans que personne n'ait cliqué. On supprime donc en <strong>POST</strong>, avec un jeton CSRF.</p>`)}
` },
      { id: "timestampable", title: "Timestampable : réagir aux événements de Doctrine", html: h`
<p>Mettre <code>createdAt</code> et <code>updatedAt</code> à jour à la main dans chaque contrôleur, c'est risquer d'oublier. Doctrine émet des <strong>événements</strong> pendant le <code>flush()</code> : <code>prePersist</code> avant un INSERT, <code>preUpdate</code> avant un UPDATE.</p>
<p>L'extension <strong>Timestampable</strong> (StofDoctrineExtensionsBundle) écoute ces événements et remplit les dates toute seule :</p>
${C("php")`
#[Gedmo\Timestampable(on: 'create')]
private ?\DateTimeImmutable $createdAt = null;

#[Gedmo\Timestampable(on: 'change', field: ['title', 'description', 'price', 'location'])]
private ?\DateTimeImmutable $updatedAt = null;   // nullable : jamais modifiée au départ
`}
<p><code>on: 'change'</code> avec une liste de champs est plus précis que <code>on: 'update'</code> : la date de modification ne bouge que si le <strong>contenu</strong> de l'annonce change. Un changement technique (son état, un like) ne fait pas croire à l'acheteur que l'annonce a été réécrite.</p>
<p>La règle est écrite une seule fois et s'applique à toute modification, quel que soit son point de départ. Le même mécanisme servira pour <strong>Blameable</strong> (le propriétaire) au chapitre 13.</p>
<p><code>DateTimeImmutable</code> est préféré à <code>DateTime</code> : un objet immuable ne peut pas être modifié par erreur ailleurs dans le code.</p>
` }
    ],
    retenir: [
      "<code>handleRequest()</code> remplit l'objet ; <code>isSubmitted() &amp;&amp; isValid()</code> avant d'écrire.",
      "La validation serveur (<code>#[Assert]</code> sur l'entité) est la seule fiable ; le HTML n'est qu'un confort.",
      "Formulaire invalide → 422 ; succès → redirection 303 (Post/Redirect/Get, pas de double envoi).",
      "Le jeton CSRF prouve que la requête vient de ton propre formulaire.",
      "GET ne modifie jamais rien : suppression en POST.",
      "Timestampable écoute les événements de Doctrine pour remplir les dates automatiquement."
    ]
  });

  /* ------------------------------------------------------- 8 */
  CH.push({
    id: "categories", icon: "tag", title: "Relations entre entités", short: "clé étrangère, côté propriétaire, chargement paresseux, Stories",
    lead: "Comment une relation PHP devient une clé étrangère, qui décide de sa valeur, et comment les fixtures gèrent les dépendances entre données.",
    question: "Pourquoi distinguer un « côté propriétaire » et un « côté inverse » dans une relation ?",
    sections: [
      { id: "fk", title: "De la référence objet à la clé étrangère", html: h`
<p>En PHP, une annonce <strong>contient</strong> sa catégorie : <code>$ad-&gt;getCategory()</code> renvoie un objet. En SQL, la table <code>advertisement</code> contient seulement une colonne <code>category_id</code>, une <strong>clé étrangère</strong> vers <code>category.id</code>.</p>
${table(["Relation", "Exemple du TP", "En base"], [
  ["ManyToOne", "plusieurs annonces → une catégorie", "colonne <code>category_id</code> dans <code>advertisement</code>"],
  ["OneToMany", "une catégorie → ses annonces", "rien : c'est la vue inverse de la même clé"],
  ["ManyToMany", "utilisateurs ↔ annonces aimées (ch. 16)", "une table de jointure à deux colonnes"]
])}
<p>La clé étrangère garantit l'<strong>intégrité référentielle</strong> : la base refuse une annonce qui pointe vers une catégorie inexistante. <code>nullable: false</code> rend la catégorie obligatoire au niveau de la base, pas seulement du formulaire.</p>
<div class="erd-wrap"><div data-erd></div><div class="erd-panel" data-erd-panel></div></div>
` },
      { id: "owning", title: "Côté propriétaire et côté inverse", html: h`
<p>Une relation bidirectionnelle existe deux fois en PHP (<code>$ad-&gt;category</code> et <code>$category-&gt;advertisements</code>) mais une seule fois en base (la colonne <code>category_id</code>). Doctrine doit savoir quel côté fait foi : c'est le <strong>côté propriétaire</strong>.</p>
${C("php")`
// Advertisement : côté PROPRIÉTAIRE, il porte la clé étrangère
#[ORM\ManyToOne(inversedBy: 'advertisements')]
#[ORM\JoinColumn(nullable: false)]
private ?Category $category = null;

// Category : côté INVERSE, simple reflet
#[ORM\OneToMany(targetEntity: Advertisement::class, mappedBy: 'category')]
private Collection $advertisements;
`}
${note("warn", "Le piège", h`<p>Doctrine ne lit <strong>que le côté propriétaire</strong> au moment du <code>flush()</code>. Ajouter une annonce dans <code>$category-&gt;advertisements</code> sans appeler <code>$ad-&gt;setCategory()</code> n'enregistre rien. C'est pourquoi les méthodes générées <code>addAdvertisement()</code> appellent aussi <code>setCategory($this)</code> : les deux côtés restent cohérents en mémoire.</p>`)}
` },
      { id: "lazy", title: "Chargement paresseux et proxies", html: h`
<p>Quand Doctrine charge une annonce, il ne charge pas sa catégorie. Il place à la place un <strong>proxy</strong> : un faux objet <code>Category</code> qui ne connaît que son id. La vraie requête n'est faite qu'au premier appel, par exemple <code>getName()</code>. C'est le <strong>chargement paresseux</strong> (<em>lazy loading</em>).</p>
<p><strong>Pourquoi ?</strong> Sinon, charger une annonce chargerait sa catégorie, puis toutes les annonces de cette catégorie, puis leurs auteurs… et finalement toute la base. Le revers de ce choix est le problème <strong>N+1</strong>, étudié au chapitre suivant.</p>
` },
      { id: "fixtures", title: "Fixtures dépendantes et Stories", html: h`
<p>Une annonce exige une catégorie : les catégories doivent donc exister <strong>avant</strong> les annonces. <code>DependentFixtureInterface::getDependencies()</code> déclare cet ordre, et Doctrine trie les fixtures en conséquence.</p>
<p>Les catégories viennent d'un fichier <code>data/category.txt</code>. Le chemin est obtenu avec <code>#[Autowire('%kernel.project_dir%')]</code>, qui injecte un <strong>paramètre</strong> du conteneur au lieu d'un service. On ne code jamais un chemin absolu en dur : il change d'une machine à l'autre.</p>
<p>Une <strong>Story</strong> Foundry regroupe un ensemble de données liées et leur donne des noms :</p>
${table(["Méthode", "Usage"], [
  ["<code>addState('name', $obj)</code> / <code>get('name')</code>", "un objet précis à retrouver (un admin connu dans les tests)"],
  ["<code>addToPool('pool', $objs)</code> / <code>getRandom('pool')</code>", "un réservoir où piocher au hasard"]
])}
<p><code>'category' =&gt; fn () =&gt; CategoryStory::getRandom('categories')</code> : la <strong>fonction</strong> est rappelée pour chaque annonce, donc chacune reçoit une catégorie différente. Sans <code>fn</code>, la valeur serait calculée une seule fois et les 500 annonces auraient la même catégorie.</p>
` },
      { id: "fragments", title: "Fragments Twig : réutiliser sans dupliquer", html: h`
<p>La liste des annonces apparaît sur la page d'accueil et sur chaque page de catégorie. Plutôt que de copier le HTML, on l'extrait dans un <strong>fragment</strong> (<code>_list.html.twig</code>, le tiret bas signale un morceau de page) inclus avec des variables :</p>
${C("twig")`
{{ include('advertisement/_list.html.twig', {
    advertisements: category.advertisements,
    title: 'Annonces de la catégorie ' ~ category.name
}) }}
`}
<p>Le fragment ne dépend que de ce qu'on lui passe : il est réutilisable partout, et une correction s'applique à toutes les pages en même temps.</p>
` }
    ],
    retenir: [
      "ManyToOne = clé étrangère dans la table ; OneToMany = vue inverse, rien en base.",
      "Seul le côté propriétaire (celui qui a <code>inversedBy</code> et la colonne) est lu au <code>flush()</code>.",
      "Les relations sont chargées à la demande via des proxies (lazy loading).",
      "<code>getDependencies()</code> ordonne les fixtures ; une Story nomme des objets et des réservoirs.",
      "<code>fn () =&gt; …</code> dans une fabrique est réévalué pour chaque objet créé.",
      "Un fragment Twig + <code>include()</code> évite de dupliquer du HTML."
    ]
  });

  /* ------------------------------------------------------- 9 */
  CH.push({
    id: "performances", icon: "gauge", title: "Performances : requêtes et pagination", short: "N+1, fetch join, LIMIT/OFFSET, MapEntity",
    lead: "Comprendre pourquoi une page lente fait souvent trop de requêtes plutôt que des requêtes lentes, et comment paginer correctement.",
    question: "Pourquoi une page qui affiche 15 annonces peut-elle exécuter 16 requêtes SQL ?",
    sections: [
      { id: "n1", title: "Le problème N+1", html: h`
<p>C'est la conséquence directe du chargement paresseux :</p>
${C("text")`
SELECT * FROM advertisement LIMIT 15;          -- 1 requête pour la liste
SELECT * FROM category WHERE id = 4;            -- 1 par catégorie affichée
SELECT * FROM category WHERE id = 7;            --   … dans la boucle Twig
...                                             -- = 1 + N requêtes
`}
<p>Chaque requête est rapide, mais chacune coûte un aller-retour avec la base. Cent allers-retours de 2 ms font 200 ms, sans compter que le problème grossit avec le nombre de lignes. Il est invisible avec 3 annonces de test : d'où l'intérêt des fixtures en nombre.</p>
<p>La <strong>barre de débogage</strong> de Symfony affiche le nombre de requêtes de chaque page. C'est le premier endroit à regarder quand une page ralentit.</p>
${widget("nplus1")}
` },
      { id: "join", title: "La solution : charger la relation dans la même requête", html: h`
${C("php", "AdvertisementRepository")`
return $this->createQueryBuilder('a')
    ->leftJoin('a.category', 'c')
    ->addSelect('c')                 // ← indispensable
    ->orderBy('a.createdAt', 'DESC')
    ->getQuery();
`}
<p>La jointure seule permet de <strong>filtrer</strong> ou de <strong>trier</strong> sur la catégorie, mais Doctrine continue de créer des proxies. C'est <code>addSelect('c')</code> qui demande d'<strong>hydrater</strong> les catégories, c'est-à-dire de construire les vrais objets avec les colonnes déjà reçues. On parle de <em>fetch join</em> : 1 requête au lieu de 1 + N.</p>
<p><strong>DQL et QueryBuilder.</strong> On écrit des requêtes en <strong>DQL</strong>, qui ressemble à du SQL mais parle d'entités et de propriétés (<code>a.category</code>) plutôt que de tables et de colonnes. Doctrine le traduit en SQL pour le moteur utilisé, PostgreSQL ou SQLite.</p>
` },
      { id: "pagination", title: "Paginer en SQL, pas en PHP", html: h`
<p>Charger 500 annonces puis en afficher 15 gaspille de la mémoire et du temps. La pagination doit se faire <strong>dans la base</strong> :</p>
${C("text")`
SELECT ... LIMIT 15 OFFSET 30;     -- les 15 lignes de la page 3
SELECT COUNT(*) FROM advertisement; -- pour savoir combien de pages afficher
`}
<p>C'est pourquoi on donne à <strong>KnpPaginator</strong> une <code>Query</code> (méthode <code>query…()</code> du repository) et pas un tableau de résultats. Avec une requête, il ajoute lui-même <code>LIMIT</code>/<code>OFFSET</code> et le <code>COUNT</code>. Avec un tableau, tout est déjà chargé et la pagination ne fait que masquer le problème.</p>
${note("info", "Limite de LIMIT/OFFSET", h`<p>Avec <code>OFFSET 100000</code>, la base lit puis jette 100 000 lignes : les pages lointaines deviennent lentes. Les très grands sites paginent par <em>curseur</em> (« les 15 annonces après l'id 4521 »). Pour quelques milliers de lignes, <code>OFFSET</code> reste parfait.</p>`)}
<p>Une jointure vers une relation <strong>multiple</strong> (OneToMany) multiplie les lignes : <code>LIMIT 15</code> compterait alors des lignes SQL et non des annonces. KnpPaginator détecte ce cas et fait une requête en deux temps pour paginer correctement.</p>
` },
      { id: "mapping", title: "Lire l'URL proprement : MapQueryParameter et MapEntity", html: h`
${C("php")`
public function index(#[MapQueryParameter] int $page = 1): Response

#[Route('/advertisement/{id}')]
public function show(
    #[MapEntity(expr: 'repository.findWithCategory(id)')] Advertisement $advertisement
): Response
`}
<ul>
  <li><code>#[MapQueryParameter]</code> lit <code>?page=3</code>, le convertit en <code>int</code> et applique la valeur par défaut. <code>?page=abc</code> donne une erreur 404 au lieu d'un comportement imprévisible.</li>
  <li><code>#[MapEntity(expr: …)]</code> remplace le <code>find()</code> automatique par une méthode du repository. La page de détail charge ainsi l'annonce <strong>et</strong> sa catégorie en une requête, tout en gardant le 404 automatique.</li>
</ul>
` }
    ],
    retenir: [
      "N+1 : 1 requête pour la liste + 1 par relation lue en boucle ; on le repère dans la barre de débogage.",
      "<code>leftJoin()</code> + <code>addSelect()</code> = fetch join : la relation arrive dans la même requête.",
      "DQL parle d'entités et de propriétés ; Doctrine le traduit en SQL.",
      "On pagine une <code>Query</code> : <code>LIMIT</code>/<code>OFFSET</code> + <code>COUNT</code> en SQL, jamais un tableau en PHP.",
      "<code>#[MapQueryParameter]</code> type les paramètres d'URL ; <code>#[MapEntity(expr: …)]</code> choisit la requête de chargement."
    ]
  });
})();
