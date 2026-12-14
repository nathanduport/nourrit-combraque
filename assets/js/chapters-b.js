/* =========================================================
   Cours — partie 2 : tests, CI, interface, sécurité, avancé
   ========================================================= */
(function () {
  const { C, note, table, widget } = Kit;
  const h = String.raw;
  const CH = (window.CHAPTERS = window.CHAPTERS || []);

  /* ------------------------------------------------------- 10 */
  CH.push({
    id: "tests", icon: "beaker", title: "Tests avec Codeception", short: "suite Application, Cest, groupes",
    lead: "Des tests fonctionnels qui naviguent dans l'application comme un utilisateur, sur une base SQLite jetable.",
    sections: [
      { id: "install", title: "Installer et initialiser", html: h`
${C("bash")`
composer require --dev codeception/codeception codeception/module-asserts \
    codeception/module-symfony codeception/module-doctrine --no-interaction
php vendor/bin/codecept bootstrap --namespace=App\\Tests --empty
`}
<p><code>--empty</code> crée la configuration sans suites d'exemple ; on écrit la nôtre. Le double antislash protège l'antislash du namespace dans le shell.</p>
${C("yaml", "codeception.yml")`
namespace: App\Tests
support_namespace: Support
paths:
    tests: tests
    output: tests/_output
    data: tests/Support/Data
    support: tests/Support
    envs: tests/_envs
actor_suffix: Tester
params:
    - .env
    - .env.test
`}
${C("env", ".env.test")`
DATABASE_URL="sqlite:///%kernel.project_dir%/var/data_test.db"
`}
<p>Les tests utilisent <strong>SQLite</strong> : un simple fichier, pas besoin de Docker, rapide à recréer. Les fichiers générés dans <code>tests/Support/_generated</code> sont exclus de PHP CS Fixer et de PHPStan.</p>
` },
      { id: "suite", title: "La suite Application", html: h`
${C("yaml", "tests/Application.suite.yml")`
actor: ApplicationTester
suite_namespace: App\Tests\Application
modules:
    enabled:
        - Asserts
        - Symfony:
            app_path: 'src'
            environment: 'test'
        - Doctrine:
            depends: Symfony
            cleanup: true
        - App\Tests\Support\Helper\EntityManagerReset
`}
${table(["Module", "Apporte"], [
  ["Asserts", "<code>assertEquals()</code>, <code>assertCount()</code>…"],
  ["Symfony", "navigateur interne : <code>amOnPage()</code>, <code>click()</code>, <code>fillField()</code>, <code>see()</code>, <code>amLoggedInAs()</code>, <code>seeEmailIsSent()</code>…"],
  ["Doctrine", "<code>seeInRepository()</code>, <code>grabEntityFromRepository()</code> ; <code>cleanup: true</code> enveloppe chaque test dans une transaction annulée à la fin"],
  ["EntityManagerReset", "module maison : remet à zéro le gestionnaire d'entités pour que chaque test lise des données fraîches"]
])}
${C("json", "composer.json")`
"test:codeception": [
    "codecept clean",
    "@php bin/console doctrine:database:drop --force --if-exists --env=test",
    "@php bin/console doctrine:database:create --env=test",
    "@php bin/console doctrine:schema:create --env=test",
    "codecept run"
]
`}
<p>En test on utilise <code>schema:create</code> (le schéma directement depuis les entités) : les migrations sont écrites pour PostgreSQL, pas pour SQLite. Lancement : <code>composer test:codeception</code> ou, en abrégé, <code>composer test:co</code>.</p>
` },
      { id: "cest", title: "Écrire un Cest", html: h`
${C("php", "tests/Application/Advertisement/ListCest.php")`
namespace App\Tests\Application\Advertisement;

use App\Factory\AdvertisementFactory;
use App\Tests\Support\ApplicationTester;

class ListCest
{
    public function emptyList(ApplicationTester $I): void
    {
        $I->amOnPage('/advertisement');
        $I->seeResponseCodeIsSuccessful();
        $I->see('Annonces', 'h1');
        $I->see('Aucune annonce');
    }

    public function listIsPaginated(ApplicationTester $I): void
    {
        AdvertisementFactory::createMany(20);

        $I->amOnPage('/advertisement');
        $I->seeNumberOfElements('.list-group-item', 15);
        $I->click('2', '.pagination');
        $I->seeNumberOfElements('.list-group-item', 5);
    }
}
`}
<p>Chaque méthode publique est un test ; <code>$I</code> est l'acteur (« Je vais sur la page, je vois… »). Pour que les libellés de pagination soient en français, on règle la locale par défaut (<code>default_locale: fr</code>) et la traduction.</p>
${C("php", "tests/Application/Advertisement/CRUDCest.php (extrait)")`
public function showDisplaysAdvertisement(ApplicationTester $I): void
{
    $advertisement = AdvertisementFactory::createOne(['title' => 'Vélo de course rouge']);

    $I->amOnPage('/advertisement/'.$advertisement->getId());
    $I->see('Vélo de course rouge', 'h1');
    $I->seeInRepository(Advertisement::class, ['id' => $advertisement->_real()->getId()]);
}
`}
` },
      { id: "smoke", title: "Tests de disponibilité et groupes", html: h`
<p>Un <em>smoke test</em> vérifie seulement que chaque page répond avec le bon code HTTP. Avec un fournisseur de données, un seul test couvre toutes les URL :</p>
${C("php", "tests/Application/AvailabilityCest.php")`
use Codeception\Attribute\DataProvider;
use Codeception\Attribute\Group;
use Codeception\Example;

#[Group('available')]
class AvailabilityCest
{
    #[DataProvider('urlProvider')]
    public function pageIsAvailable(ApplicationTester $I, Example $example): void
    {
        $I->amOnPage($example['url']);
        $I->seeResponseCodeIs($example['code']);
    }

    protected function urlProvider(): array
    {
        return [
            ['url' => '/', 'code' => 200],               // après redirection
            ['url' => '/advertisement', 'code' => 200],
            ['url' => '/category', 'code' => 200],
            ['url' => '/advertisement/new', 'code' => 200],
        ];
    }
}
`}
${C("bash")`
vendor/bin/codecept run -g available               # d'abord la disponibilité
vendor/bin/codecept run --skip-group available     # puis le reste
`}
${note("tip", null, h`<p>Le fournisseur de données doit être <code>protected</code> : sinon Codeception le prendrait pour un test. Lancer le groupe <code>available</code> en premier donne un signal rapide : si une page plante, inutile d'attendre les tests détaillés.</p>`)}
` }
    ],
    todo: ["Installer Codeception et ses modules, <code>bootstrap --empty</code>", "Paramètres <code>.env</code>/<code>.env.test</code> et SQLite en test", "Exclure <code>tests/Support/_generated</code> des outils de qualité", "Script <code>test:codeception</code>", "Suite Application et module EntityManagerReset", "Cests : liste vide, pagination, CRUD, disponibilité par groupe"],
    retenir: [
      "Base de test SQLite recréée par <code>schema:create</code> à chaque lancement.",
      "Module Symfony = navigateur interne ; module Doctrine = assertions sur la base ; <code>cleanup: true</code> annule chaque test.",
      "Un Cest : méthodes publiques = tests, <code>$I</code> = acteur.",
      "<code>#[DataProvider]</code> + <code>Example</code> pour un test paramétré ; <code>#[Group]</code> pour lancer un sous-ensemble.",
      "<code>_real()</code> récupère l'entité derrière le proxy Foundry."
    ]
  });

  /* ------------------------------------------------------- 11 */
  CH.push({
    id: "ci", icon: "rocket", title: "Intégration continue GitLab", short: "runner, .gitlab-ci.yml, artefacts",
    lead: "Chaque push déclenche les vérifications sur une machine virtuelle qui t'appartient.",
    sections: [
      { id: "vm", title: "Préparer la machine virtuelle", html: h`
<p>Le TP crée une VM <strong>Ubuntu Minimal 22.04</strong> sur OpenNebula (1024 Mo de mémoire, 10 Go de disque) qui hébergera le <em>runner</em> GitLab.</p>
${C("bash", "sur la VM")`
sudo sed -i "s/^127.0.1.1.*/127.0.1.1 $(hostname)/" /etc/hosts   # nom de la machine résolu
sudo apt update && sudo apt install -y nano software-properties-common
# démarrage plus rapide : ne pas attendre le réseau indéfiniment
#   systemd-networkd-wait-online --timeout=5
sudo add-apt-repository ppa:ondrej/php
sudo apt install -y php8.4-cli php8.4-sqlite3 php8.4-curl php8.4-intl \
    php8.4-mbstring php8.4-xml php8.4-zip
`}
<p>Pourquoi ces extensions ? <code>sqlite3</code> pour la base de test, <code>intl</code> et <code>mbstring</code> pour Symfony, <code>xml</code> et <code>zip</code> pour Composer, <code>curl</code> pour les téléchargements.</p>
` },
      { id: "runner", title: "Installer et enregistrer le runner", html: h`
${C("bash", "sur la VM")`
# gitlab-runner depuis le dépôt officiel de GitLab, puis :
sudo mv composer.phar /usr/local/bin/composer      # Composer accessible partout
sudo gitlab-runner register                        # URL + jeton fournis par GitLab
#   executor : shell
#   tags     : php8.4, composer
#   nom      : symfony-for-sale
`}
${table(["Réglage", "Pourquoi"], [
  ["exécuteur <code>shell</code>", "les jobs tournent directement sur la VM, avec le PHP installé"],
  ["tags <code>php8.4</code>, <code>composer</code>", "un job ne part que sur un runner qui possède <strong>tous</strong> ses tags"],
  ["runners d'instance désactivés", "dans les paramètres CI/CD du projet : seul ton runner exécute tes jobs"]
])}
` },
      { id: "yml", title: "Le fichier .gitlab-ci.yml", html: h`
${C("yaml", ".gitlab-ci.yml")`
test:
  tags:
    - php8.4
    - composer
  script:
    - composer install --no-interaction --no-progress
    - bin/console sass:build
    - composer test
  artifacts:
    when: on_failure
    paths:
      - tests/_output/
    exclude:
      - tests/_output/.gitignore
`}
<ul>
<li><code>composer test</code> : le même script qu'en local, donc la même exigence partout.</li>
<li><code>sass:build</code> : les gabarits référencent la feuille compilée ; sans elle, les tests fonctionnels échouent.</li>
<li><code>artifacts</code> : en cas d'échec, on récupère les captures HTML de Codeception pour comprendre.</li>
</ul>
${widget("pipeline")}
` }
    ],
    todo: ["Créer la VM Ubuntu Minimal 22.04 (1024 Mo, 10 Go)", "Corriger <code>/etc/hosts</code>, installer nano et software-properties-common, timeout réseau à 5 s", "Installer PHP 8.4 (ppa ondrej) et ses extensions", "Installer gitlab-runner et Composer dans <code>/usr/local/bin</code>", "Enregistrer le runner shell avec les tags <code>php8.4</code> et <code>composer</code>", "Désactiver les runners d'instance", "Écrire <code>.gitlab-ci.yml</code> avec artefacts en cas d'échec et <code>sass:build</code>"],
    retenir: [
      "Runner shell sur ta VM ; les tags du job doivent tous être présents sur le runner.",
      "Le job exécute les mêmes scripts Composer qu'en local.",
      "Artefacts <code>when: on_failure</code> sur <code>tests/_output/</code>.",
      "<code>bin/console sass:build</code> avant les tests, sinon la feuille compilée manque."
    ]
  });

  /* ------------------------------------------------------- 12 */
  CH.push({
    id: "ui", icon: "palette", title: "Recherche et interface", short: "recherche, AssetMapper, Sass, thème",
    lead: "Une barre de recherche utile, puis un thème Bootstrap compilé avec Sass et servi par AssetMapper.",
    sections: [
      { id: "search", title: "La recherche", html: h`
${C("php", "src/Repository/AdvertisementRepository.php")`
public function queryAllOrderedByDateWithCategory(?string $search = null): Query
{
    $qb = $this->createQueryBuilder('a')
        ->innerJoin('a.category', 'c')
        ->addSelect('c')
        ->orderBy('a.createdAt', 'DESC');

    if (null !== $search && '' !== trim($search)) {
        $qb->andWhere('LOWER(a.title) LIKE :search OR LOWER(a.description) LIKE :search')
            ->setParameter('search', '%'.mb_strtolower(trim($search)).'%');
    }

    return $qb->getQuery();
}
`}
${C("twig", "templates/base.html.twig (navbar)")`
<form class="d-flex" role="search" action="{{ path('app_advertisement_index') }}" method="get">
    <input class="form-control me-2" type="search" name="search"
           value="{{ app.request.query.get('search') }}" placeholder="Rechercher" aria-label="Rechercher">
    <button class="btn btn-outline-light" type="submit"><i class="bi bi-search"></i></button>
</form>
`}
<ul>
<li>Recherche <strong>insensible à la casse</strong> : on passe les deux côtés en minuscules.</li>
<li>Recherche vide : aucun filtre, on affiche tout.</li>
<li>Formulaire en <strong>GET</strong> : l'URL se partage et la pagination conserve le paramètre.</li>
<li>Le champ reprend la valeur saisie et le titre devient « Résultats pour … ». Un <code>SearchCest</code> vérifie tout cela.</li>
</ul>
${note("warn", null, h`<p>Jamais de concaténation de la saisie dans le DQL : on passe par <code>setParameter()</code>, qui protège de l'injection SQL.</p>`)}
` },
      { id: "assetmapper", title: "AssetMapper", html: h`
<p>AssetMapper sert les fichiers de <code>assets/</code> sans étape de compilation JavaScript : les dépendances JS sont déclarées dans <code>importmap.php</code> et chargées par le navigateur via une <em>import map</em>.</p>
${C("bash")`
bin/console importmap:require bootstrap
bin/console importmap:require bootstrap-icons/font/bootstrap-icons.min.css
`}
${C("js", "assets/app.js")`
import 'bootstrap';
import 'bootstrap-icons/font/bootstrap-icons.min.css';
import './styles/app.scss';
`}
` },
      { id: "sass", title: "Sass et thème Bootstrap", html: h`
${C("bash")`
composer require symfonycasts/sass-bundle twbs/bootstrap
bin/console sass:build --watch
`}
${C("json", "composer.json")`
"sass": [
    "Composer\\Config::disableProcessTimeout",
    "@php bin/console sass:build --watch"
]
`}
${C("scss", "assets/styles/app.scss")`
// couleurs du thème (palette générée sur huemint)
$primary: #1f3a5f;
$secondary: #4d6a6d;
// $accent2: #…;   accents non utilisés, gardés en commentaire

$badge-font-size: 1rem;
$badge-font-weight: normal;

@import '../../vendor/twbs/bootstrap/scss/functions';
@import '../../vendor/twbs/bootstrap/scss/variables';
@import '../../vendor/twbs/bootstrap/scss/variables-dark';

$theme-colors: map-merge($theme-colors, ('accent1': #e07a5f));

@import '../../vendor/twbs/bootstrap/scss/bootstrap';
`}
<p>Ajouter <code>accent1</code> à la map <code>$theme-colors</code> génère toutes les classes : <code>text-accent1</code>, <code>bg-accent1</code>, <code>btn-accent1</code>, <code>text-bg-accent1</code>… On s'en sert pour la marque de la navbar.</p>
${widget("theme")}
<p>Liste « zébrée » : une ligne sur deux reçoit une couleur douce <code>bg-primary-subtle</code>, avec <code>loop.index is odd</code> en Twig. Mode sombre facultatif : <code>data-bs-theme="dark"</code> sur <code>&lt;html&gt;</code>.</p>
` }
    ],
    todo: ["Recherche dans la navbar, insensible à la casse, ignorée si vide", "Reprendre la valeur saisie et adapter le titre et le h1", "SearchCest et HomeCest", "Passer à AssetMapper (bootstrap, bootstrap-icons)", "SassBundle, script <code>sass</code> avec <code>--watch</code>", "Thème Bootstrap via la map, couleur <code>accent1</code> pour la marque", "Liste zébrée et badges à 1rem non gras"],
    retenir: [
      "Recherche : <code>LOWER(…) LIKE :search</code> + <code>setParameter()</code> ; rien si vide.",
      "Formulaire de recherche en GET ; valeur reprise avec <code>app.request.query.get('search')</code>.",
      "AssetMapper : <code>importmap:require</code>, pas de bundler JavaScript.",
      "Sass : variables avant l'import de Bootstrap ; <code>map-merge($theme-colors, …)</code> ajoute une couleur de thème.",
      "<code>sass:build</code> doit tourner en CI comme en local."
    ]
  });

  /* ------------------------------------------------------- 13 */
  CH.push({
    id: "securite", icon: "lock", title: "Sécurité : utilisateurs et droits", short: "User, connexion, Blameable, Voter",
    lead: "Des comptes, un formulaire de connexion, des annonces qui appartiennent à quelqu'un et des droits vérifiés au bon endroit.",
    sections: [
      { id: "user", title: "L'entité User", html: h`
${C("bash")`
bin/console make:user User          # e-mail comme identifiant, mot de passe haché
bin/console make:entity User        # firstname string(100), lastname string(150)
`}
${C("php", "src/Entity/User.php (extrait)")`
#[ORM\Entity(repositoryClass: UserRepository::class)]
#[ORM\UniqueConstraint(name: 'UNIQ_IDENTIFIER_EMAIL', fields: ['email'])]
#[UniqueEntity(fields: ['email'], message: 'Un compte existe déjà avec cette adresse.')]
class User implements UserInterface, PasswordAuthenticatedUserInterface
{
    #[ORM\Column(length: 180)]
    #[Assert\NotBlank]
    #[Assert\Email]
    private ?string $email = null;

    /** @var list<string> */
    #[ORM\Column]
    private array $roles = [];

    #[ORM\Column]
    private ?string $password = null;    // toujours haché

    #[ORM\Column(length: 100)]
    #[Assert\NotBlank]
    #[Assert\Length(max: 100)]
    private ?string $firstname = null;

    #[ORM\Column(length: 150)]
    #[Assert\NotBlank]
    #[Assert\Length(max: 150)]
    private ?string $lastname = null;
}
`}
${C("yaml", "config/packages/security.yaml (fin)")`
when@test: &low_cost_hashing
    security:
        password_hashers:
            Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface:
                algorithm: auto
                cost: 4
                time_cost: 3
                memory_cost: 10

when@dev: *low_cost_hashing
`}
<p>L'<strong>ancre YAML</strong> <code>&amp;low_cost_hashing</code> nomme un bloc, l'<strong>alias</strong> <code>*low_cost_hashing</code> le réutilise. Hacher volontairement lentement protège en production ; en dev et en test, un coût minimal accélère fixtures et tests.</p>
` },
      { id: "story", title: "Des utilisateurs de test connus", html: h`
${C("php", "src/Factory/UserFactory.php (extrait)")`
public function __construct(private readonly UserPasswordHasherInterface $passwordHasher)
{
    parent::__construct();
}

protected function defaults(): array|callable
{
    return [
        'email' => self::faker()->unique()->safeEmail(),
        'firstname' => self::faker()->firstName(),
        'lastname' => self::faker()->lastName(),
        'password' => 'test',
        'roles' => [],
    ];
}

protected function initialize(): static
{
    return $this->afterInstantiate(function (User $user): void {
        $user->setPassword($this->passwordHasher->hashPassword($user, $user->getPassword()));
    });
}
`}
${C("php", "src/Story/UserStory.php")`
public function build(): void
{
    UserFactory::createOne(['email' => 'admin@example.com', 'roles' => ['ROLE_ADMIN']]);
    UserFactory::createOne(['email' => 'admin2@example.com', 'roles' => ['ROLE_ADMIN']]);
    UserFactory::createOne(['email' => 'user@example.com']);
    UserFactory::createOne(['email' => 'user2@example.com']);
    $this->addToPool('users', UserFactory::createMany(10));
}
`}
<p>Tous ont le mot de passe <code>test</code> : des comptes prévisibles pour tester à la main et dans Codeception.</p>
` },
      { id: "login", title: "Connexion et déconnexion", html: h`
${C("bash")`
bin/console make:security:form-login
`}
${C("yaml", "config/packages/security.yaml")`
security:
    providers:
        app_user_provider:
            entity:
                class: App\Entity\User
                property: email
    firewalls:
        main:
            lazy: true
            provider: app_user_provider
            form_login:
                login_path: app_login
                check_path: app_login
                enable_csrf: true
            logout:
                path: app_logout
`}
${C("twig", "templates/base.html.twig (navbar)")`
{% if app.user %}
    <span class="navbar-text">{{ app.user.firstname }}</span>
    <a class="nav-link" href="{{ path('app_logout') }}">Déconnexion</a>
{% else %}
    <a class="nav-link" href="{{ path('app_login') }}">Connexion</a>
{% endif %}
`}
${C("php", "tests/Application/AuthenticationCest.php (extrait)")`
public function userCanLogIn(ApplicationTester $I): void
{
    UserFactory::createOne(['email' => 'user@example.com', 'firstname' => 'Camille']);

    $I->amOnPage('/login');
    $I->fillField('Adresse e-mail', 'user@example.com');
    $I->fillField('Mot de passe', 'test');
    $I->click('Se connecter');
    $I->see('Camille', 'nav');
}
`}
` },
      { id: "authz", title: "Autorisations et propriétaire", html: h`
${C("php", "src/Controller/AdvertisementController.php")`
#[Route('/advertisement/new', name: 'app_advertisement_new', methods: ['GET', 'POST'])]
#[IsGranted('IS_AUTHENTICATED')]
public function new(Request $request, EntityManagerInterface $entityManager): Response
`}
${C("twig")`
{% if is_granted('IS_AUTHENTICATED') %}
    <a class="btn btn-primary" href="{{ path('app_advertisement_new') }}">Nouvelle annonce</a>
{% endif %}
`}
<p>Masquer un bouton n'est pas une protection : l'URL reste accessible. Il faut <strong>les deux</strong> : <code>#[IsGranted]</code> sur l'action, <code>is_granted()</code> dans le gabarit.</p>
${C("php", "src/Entity/Advertisement.php")`
#[ORM\ManyToOne]
#[ORM\JoinColumn(nullable: false)]
#[Gedmo\Blameable(on: 'create')]
private ?User $owner = null;
`}
<p><strong>Blameable</strong> (activé dans <code>stof_doctrine_extensions.yaml</code> avec <code>blameable: true</code>) remplit <code>owner</code> avec l'utilisateur connecté à la création. Dans les fixtures, personne n'est connecté : on fixe le propriétaire nous-mêmes (500 annonces réparties sur les 10 utilisateurs aléatoires, 20 pour <code>user@example.com</code>). Le prénom du propriétaire s'affiche dans un badge <code>text-bg-accent1</code> qui mène à ses annonces ; le menu « Mes annonces » mène aux siennes.</p>
` },
      { id: "voter", title: "Le Voter", html: h`
<p>Seul le propriétaire peut modifier ou supprimer son annonce. Cette règle métier dépend <strong>de l'objet</strong> : un rôle ne suffit pas, on écrit un <strong>Voter</strong>.</p>
${C("bash")`
bin/console make:voter AdvertisementVoter
`}
${C("php", "src/Security/Voter/AdvertisementVoter.php")`
final class AdvertisementVoter extends Voter
{
    public const EDIT = 'ADVERTISEMENT_EDIT';
    public const DELETE = 'ADVERTISEMENT_DELETE';

    protected function supports(string $attribute, mixed $subject): bool
    {
        return in_array($attribute, [self::EDIT, self::DELETE], true)
            && $subject instanceof Advertisement;
    }

    protected function voteOnAttribute(string $attribute, mixed $subject, TokenInterface $token, ?Vote $vote = null): bool
    {
        $user = $token->getUser();
        if (!$user instanceof User) {
            return false;                       // visiteur anonyme
        }

        /** @var Advertisement $subject */
        return match ($attribute) {
            self::EDIT, self::DELETE => $subject->getOwner() === $user,
            default => false,
        };
    }
}
`}
${C("php", "utilisation dans le contrôleur")`
#[Route('/advertisement/{id}/edit', name: 'app_advertisement_edit', requirements: ['id' => '\d+'], methods: ['GET', 'POST'])]
#[IsGranted(AdvertisementVoter::EDIT, 'advertisement')]
public function edit(Request $request, Advertisement $advertisement, EntityManagerInterface $entityManager): Response
`}
${C("twig", "dans le gabarit")`
{% if is_granted('ADVERTISEMENT_EDIT', advertisement) %}
    <a href="{{ path('app_advertisement_edit', {id: advertisement.id}) }}">Modifier</a>
{% endif %}
`}
${widget("voter")}
${note("exam", null, h`<p><code>supports()</code> dit si le voter est concerné (sinon il s'abstient) ; <code>voteOnAttribute()</code> accorde ou refuse. Le second argument de <code>#[IsGranted]</code>, <code>'advertisement'</code>, est le <strong>nom de l'argument</strong> du contrôleur passé comme sujet.</p>`)}
` }
    ],
    todo: ["Créer <code>User</code> (e-mail unique, prénom, nom) avec contraintes", "Hachage rapide en dev et test avec ancre YAML", "UserStory : 2 admins, 2 utilisateurs, 10 aléatoires, mot de passe <code>test</code> haché", "Formulaire de connexion en français, liens dans la navbar, AuthenticationCest", "Restreindre la création aux connectés (action et gabarit) + tests", "Propriétaire via Blameable, fixtures, badge prénom, « Mes annonces »", "Voter EDIT/DELETE utilisé dans le contrôleur et les gabarits + tests"],
    retenir: [
      "<code>make:user</code> : l'e-mail est l'identifiant, le mot de passe est haché, <code>getRoles()</code> ajoute toujours <code>ROLE_USER</code>.",
      "Ancre <code>&amp;nom</code> et alias <code>*nom</code> pour réutiliser un bloc YAML.",
      "Protéger l'action (<code>#[IsGranted]</code>) <strong>et</strong> masquer le lien (<code>is_granted()</code>).",
      "Blameable remplit le propriétaire avec l'utilisateur connecté à la création.",
      "Voter : <code>supports()</code> puis <code>voteOnAttribute()</code> ; règle qui dépend de l'objet."
    ]
  });

  /* ------------------------------------------------------- 14 */
  CH.push({
    id: "inscription", icon: "mail", title: "Inscription et e-mail de confirmation", short: "VerifyEmail, Mailer, événements",
    lead: "S'inscrire, recevoir un lien signé, être bloqué tant que l'adresse n'est pas confirmée.",
    sections: [
      { id: "make", title: "Le formulaire d'inscription", html: h`
${C("bash")`
composer require symfonycasts/verify-email-bundle
bin/console make:registration-form
#   e-mail de vérification : oui
#   id de l'utilisateur dans le lien : oui (pas besoin d'être connecté pour valider)
#   connexion automatique après inscription : oui
`}
<p>Le Maker génère <code>RegistrationController</code>, <code>RegistrationFormType</code>, <code>Security/EmailVerifier.php</code>, les gabarits et ajoute <code>isVerified</code> à <code>User</code>. Le TP retouche ensuite le formulaire :</p>
${C("php", "src/Form/RegistrationFormType.php")`
$builder
    ->add('firstname', null, ['label' => 'Prénom', 'attr' => ['maxlength' => 100]])
    ->add('lastname', null, ['label' => 'Nom', 'attr' => ['maxlength' => 150]])
    ->add('email', EmailType::class, ['label' => 'Adresse e-mail', 'attr' => ['maxlength' => 180]])
    // agreeTerms supprimé
    ->add('plainPassword', RepeatedType::class, [
        'type' => PasswordType::class,
        'mapped' => false,
        'first_options' => ['label' => 'Mot de passe', 'attr' => ['autocomplete' => 'new-password']],
        'second_options' => ['label' => 'Confirmation', 'attr' => ['autocomplete' => 'new-password']],
        'invalid_message' => 'Les deux mots de passe doivent être identiques.',
        'constraints' => [
            new NotBlank(),
            new PasswordRequirements(
                minLength: 10,
                requireCaseDiff: true,
                requireNumbers: true,
                requireSpecialCharacter: true,
            ),
        ],
    ])
;
`}
<ul>
<li><code>mapped: false</code> : le mot de passe en clair n'est jamais écrit dans l'entité ; le contrôleur le hache puis appelle <code>setPassword()</code>.</li>
<li><code>RepeatedType</code> affiche deux champs et vérifie qu'ils sont identiques.</li>
<li><code>autocomplete="new-password"</code> invite le gestionnaire de mots de passe à en proposer un nouveau.</li>
</ul>
${widget("password")}
` },
      { id: "mailer", title: "Mailer, Mailpit et Messenger", html: h`
<p>En développement, <strong>Mailpit</strong> (service Docker ajouté par la recette du Mailer) intercepte tous les e-mails : SMTP sur le port 1025, interface web sur 8025.</p>
${C("yaml", "config/packages/mailer.yaml")`
framework:
    mailer:
        dsn: '%env(MAILER_DSN)%'
        envelope:
            sender: '%env(MAILER_SENDER)%'
        headers:
            From: 'Symfony For Sale <%env(MAILER_SENDER)%>'
`}
<p>L'expéditeur est fixé une fois pour toutes : on supprime le <code>->from()</code> du contrôleur. En test : <code>MAILER_DSN=null://null</code> dans <code>.env.test</code>, rien ne part réellement mais Symfony enregistre l'envoi.</p>
${C("yaml", "config/packages/messenger.yaml (extrait)")`
framework:
    messenger:
        routing:
            Symfony\Component\Mailer\Messenger\SendEmailMessage: async

when@dev: &sync_mail
    framework:
        messenger:
            routing:
                Symfony\Component\Mailer\Messenger\SendEmailMessage: sync

when@test: *sync_mail
`}
${note("exam", null, h`<p>Par défaut, l'e-mail est mis dans une file <code>async</code> traitée par un worker (<code>messenger:consume</code>). Sans worker lancé en dev, aucun e-mail n'arrive ! D'où le routage <code>sync</code> en dev et en test.</p>`)}
` },
      { id: "force", title: "Forcer la validation de l'adresse", html: h`
<p>Un utilisateur connecté mais non vérifié est redirigé vers une page « Valide ton adresse » (qui propose de renvoyer l'e-mail), quelle que soit la page demandée. On écoute <code>kernel.request</code> :</p>
${C("php", "src/EventListener/ForceValidateMailListener.php")`
#[AsEventListener(event: KernelEvents::REQUEST)]
final class ForceValidateMailListener
{
    private const ALLOWED_ROUTES = ['app_validate_mail', 'app_verify_email', 'app_logout', 'app_login', '_wdt', '_profiler'];

    public function __construct(
        private readonly Security $security,
        private readonly UrlGeneratorInterface $urlGenerator,
    ) {
    }

    public function __invoke(RequestEvent $event): void
    {
        if (!$event->isMainRequest()) {
            return;                              // pas les sous-requêtes
        }

        $user = $this->security->getUser();
        if (!$user instanceof User || $user->isVerified()) {
            return;
        }

        if (in_array($event->getRequest()->attributes->get('_route'), self::ALLOWED_ROUTES, true)) {
            return;                              // sinon boucle de redirection
        }

        $event->setResponse(new RedirectResponse($this->urlGenerator->generate('app_validate_mail')));
    }
}
`}
<p>Trois réflexes : ne traiter que la <strong>requête principale</strong>, exclure les routes nécessaires (sinon redirection infinie), et construire l'URL avec le générateur plutôt qu'en dur. Le routeur et le pare-feu ayant une priorité plus élevée, la route et l'utilisateur sont déjà connus.</p>
` },
      { id: "events", title: "Événements maison et messages flash", html: h`
<p>Le contrôleur d'inscription ne sait plus envoyer d'e-mail : il annonce un <strong>événement</strong>. Un écouteur unique envoie l'e-mail, que ce soit après l'inscription ou sur demande de renvoi.</p>
${C("php", "src/Event/UserRegisteredEvent.php")`
final class UserRegisteredEvent
{
    public function __construct(public readonly User $user)
    {
    }
}
`}
${C("php", "src/EventListener/EmailVerifierListener.php")`
final class EmailVerifierListener
{
    public function __construct(private readonly EmailVerifier $emailVerifier)
    {
    }

    #[AsEventListener]
    public function onUserRegistered(UserRegisteredEvent $event): void
    {
        $this->sendConfirmation($event->user);
    }

    #[AsEventListener]
    public function onConfirmationEmailNotReceived(UserConfirmationEmailNotReceivedEvent $event): void
    {
        $this->sendConfirmation($event->user);
    }

    private function sendConfirmation(User $user): void
    {
        $this->emailVerifier->sendEmailConfirmation('app_verify_email', $user,
            new TemplatedEmail()
                ->to((string) $user->getEmail())
                ->subject('Confirme ton adresse e-mail')
                ->htmlTemplate('registration/confirmation_email.html.twig')
        );
    }
}
`}
${C("php", "dans RegistrationController::register()")`
$eventDispatcher->dispatch(new UserRegisteredEvent($user));
$this->addFlash('success', 'Compte créé : un e-mail de confirmation vient de partir.');
`}
${C("twig", "templates/base.html.twig")`
{% for type, messages in app.flashes(['success', 'error']) %}
    {% for message in messages %}
        <div class="alert alert-{{ type == 'error' ? 'danger' : type }}">{{ message }}</div>
    {% endfor %}
{% endfor %}
`}
<p>Les messages flash vivent en session et ne s'affichent qu'une fois. Le TP n'autorise que deux types, <code>success</code> et <code>error</code>, affichés dans le gabarit de base.</p>
` },
      { id: "tests", title: "Tester l'inscription", html: h`
${C("php", "tests/Application/RegisterCest.php (extrait)")`
public function registrationSendsConfirmationEmail(ApplicationTester $I): void
{
    $I->amOnPage('/register');
    $I->fillField('Prénom', 'Camille');
    $I->fillField('Nom', 'Martin');
    $I->fillField('Adresse e-mail', 'camille@example.com');
    $I->fillField('Mot de passe', 'Azerty123!+');
    $I->fillField('Confirmation', 'Azerty123!+');

    $I->stopFollowingRedirects();
    $I->click("S'inscrire");
    $I->seeEmailIsSent();

    $email = $I->grabLastSentEmail();
    preg_match('#href="([^"]+)"#', (string) $email->getHtmlBody(), $matches);

    $I->startFollowingRedirects();
    $I->amOnPage(html_entity_decode($matches[1]));
    $I->seeInRepository(User::class, ['email' => 'camille@example.com', 'isVerified' => true]);
}
`}
${note("exam", "Pourquoi stopFollowingRedirects() ?", h`<p>L'e-mail est envoyé pendant la requête POST. Si le navigateur de test suit la redirection, une nouvelle requête commence et le collecteur du Mailer est remis à zéro : <code>seeEmailIsSent()</code> échouerait. On vérifie donc l'envoi <strong>avant</strong> de suivre la redirection.</p>`)}
` }
    ],
    todo: ["<code>make:registration-form</code> avec vérification, id dans le lien, connexion auto", "Supprimer les conditions d'utilisation, traduire, prénom et nom, contraintes HTML", "Lien vers l'inscription depuis la page de connexion", "Mailpit, expéditeur global, routage Messenger synchrone en dev", "<code>ForceValidateMailListener</code> et page de renvoi", "Événements <code>UserRegisteredEvent</code> et <code>UserConfirmationEmailNotReceivedEvent</code>", "Flash success/error dans la base, RepeatedType, PasswordRequirements", "RegisterCest avec <code>seeEmailIsSent</code> et le lien extrait"],
    retenir: [
      "VerifyEmailBundle : lien signé à durée limitée, <code>isVerified</code> passe à vrai au clic.",
      "Mot de passe : champ non mappé, <code>RepeatedType</code>, haché dans le contrôleur.",
      "Mailer async par défaut : routage <code>sync</code> en dev/test, sinon il faut un worker.",
      "Écouteur <code>kernel.request</code> : requête principale seulement, routes exclues, URL générée.",
      "Événement maison + écouteur = un seul endroit pour envoyer l'e-mail."
    ]
  });

  /* ------------------------------------------------------- 15 */
  CH.push({
    id: "console", icon: "cog", title: "Commandes console", short: "make:command, options, SymfonyStyle",
    lead: "Une commande d'administration qui liste puis purge les inscriptions jamais confirmées.",
    sections: [
      { id: "data", title: "Préparer les données", html: h`
${C("php", "src/Entity/User.php")`
#[ORM\Column]
#[Gedmo\Timestampable(on: 'create')]
private ?\DateTimeImmutable $registeredAt = null;
`}
<p>La fabrique place <code>registeredAt</code> entre 2 mois et 1 jour dans le passé, et la Story crée un pool « utilisateurs non vérifiés » de 4 comptes (<code>isVerified</code> à faux).</p>
${C("php", "src/Repository/UserRepository.php")`
private function unverifiedUsersSince(int $days): QueryBuilder
{
    return $this->createQueryBuilder('u')
        ->where('u.isVerified = false')
        ->andWhere('u.registeredAt < :limit')
        ->setParameter('limit', new \DateTimeImmutable(sprintf('-%d days', $days)));
}

/** @return User[] */
public function findUnverifiedUsersSince(int $days): array
{
    return $this->unverifiedUsersSince($days)->orderBy('u.registeredAt')->getQuery()->getResult();
}

public function deleteUnverifiedUsersSince(int $days): int
{
    return $this->unverifiedUsersSince($days)->delete()->getQuery()->execute();
}
`}
<p>Les deux méthodes partagent le même filtre : on le <strong>factorise</strong> dans une méthode privée qui renvoie un QueryBuilder.</p>
` },
      { id: "command", title: "La commande app:purge-registration", html: h`
${C("bash")`
bin/console make:command app:purge-registration
`}
${C("php", "src/Command/PurgeRegistrationCommand.php")`
#[AsCommand(name: 'app:purge-registration', description: 'Liste et supprime les inscriptions non confirmées')]
class PurgeRegistrationCommand extends Command
{
    public function __construct(private readonly UserRepository $userRepository)
    {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this
            ->addOption('days', null, InputOption::VALUE_REQUIRED, 'Ancienneté minimale de l\'inscription, en jours', 30)
            ->addOption('delete', null, InputOption::VALUE_NONE, 'Supprime les comptes listés')
            ->addOption('force', null, InputOption::VALUE_NONE, 'Supprime sans demander de confirmation')
        ;
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $days = filter_var($input->getOption('days'), FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        if (false === $days) {
            $io->error('--days doit être un entier strictement positif.');

            return Command::INVALID;
        }

        $users = $this->userRepository->findUnverifiedUsersSince($days);
        $io->table(['Nom', 'Prénom', 'E-mail', 'Jours'], array_map(
            fn (User $u) => [$u->getLastname(), $u->getFirstname(), $u->getEmail(), $u->getRegisteredAt()->diff(new \DateTimeImmutable())->days],
            $users,
        ));

        if ($input->getOption('delete')) {
            if (!$input->getOption('force') && !$io->confirm('Supprimer ces comptes ?', false)) {
                return Command::SUCCESS;
            }
            $count = $this->userRepository->deleteUnverifiedUsersSince($days);
            $io->success(sprintf('%d compte(s) supprimé(s).', $count));
        }

        return Command::SUCCESS;
    }
}
`}
${table(["Élément", "Rôle"], [
  ["<code>VALUE_REQUIRED</code>", "l'option attend une valeur : <code>--days=30</code> (affiché <code>--days=DAYS</code> dans l'aide)"],
  ["<code>VALUE_NONE</code>", "simple interrupteur : présent ou absent"],
  ["<code>SymfonyStyle</code>", "sorties homogènes : <code>table()</code>, <code>confirm()</code>, <code>success()</code>, <code>error()</code>"],
  ["codes de retour", "<code>SUCCESS</code> (0), <code>FAILURE</code> (1), <code>INVALID</code> (2)"]
])}
${note("info", "Variante Symfony 7.3+", h`<p>Les commandes peuvent aussi être « invocables » : une méthode <code>__invoke()</code> dont les paramètres portent <code>#[Option]</code> ou <code>#[Argument]</code>, sans <code>configure()</code>. Le principe reste le même.</p>`)}
<p>Essaie <code>bin/console app:purge-registration --days=30</code> puis avec <code>--delete</code> dans le terminal :</p>
${widget("terminal")}
` },
      { id: "test", title: "Tester une commande", html: h`
${C("php", "tests/Application/Command/PurgeRegistrationCest.php (extrait)")`
public function purgeDeletesOldUnverifiedUsers(ApplicationTester $I): void
{
    UserFactory::createOne(['email' => 'old@example.com', 'isVerified' => false, 'registeredAt' => new \DateTimeImmutable('-40 days')]);
    UserFactory::createOne(['email' => 'new@example.com', 'isVerified' => false, 'registeredAt' => new \DateTimeImmutable('-2 days')]);

    $output = $I->runSymfonyConsoleCommand('app:purge-registration', ['--days' => 30, '--delete' => true, '--force' => true]);

    $I->assertStringContainsString('1 compte(s) supprimé(s)', $output);
    $I->dontSeeInRepository(User::class, ['email' => 'old@example.com']);
    $I->seeInRepository(User::class, ['email' => 'new@example.com']);
}
`}
<p>Sans <code>--force</code>, on peut répondre à la question de confirmation avec le troisième argument : <code>runSymfonyConsoleCommand('…', [...], ['yes'])</code>.</p>
` }
    ],
    todo: ["Ajouter <code>registeredAt</code> (Timestampable), fabrique entre 1 jour et 2 mois", "Pool de 4 utilisateurs non vérifiés dans la Story", "Méthodes <code>find…</code> et <code>delete…</code> factorisées dans le dépôt", "Commande avec <code>--days</code>, <code>--delete</code>, <code>--force</code>, tableau, confirmation, nombre supprimé", "Cest <code>Command\\PurgeRegistration</code> avec <code>runSymfonyConsoleCommand</code>"],
    retenir: [
      "<code>#[AsCommand]</code> déclare nom et description ; l'injection se fait par le constructeur.",
      "<code>VALUE_REQUIRED</code> attend une valeur, <code>VALUE_NONE</code> est un drapeau.",
      "Valider les entrées et renvoyer <code>Command::INVALID</code> si besoin.",
      "Suppression de masse en DQL : <code>->delete()->getQuery()->execute()</code> renvoie le nombre de lignes.",
      "<code>runSymfonyConsoleCommand()</code> renvoie la sortie texte de la commande."
    ]
  });

  /* ------------------------------------------------------- 16 */
  CH.push({
    id: "likes", icon: "heart", title: "Likes et composants Twig/Live", short: "ManyToMany, Twig Component, LiveAction",
    lead: "Un cœur qui se remplit sans recharger la page, avec des règles d'accès précises.",
    sections: [
      { id: "rules", title: "Les règles et le modèle", html: h`
${table(["Qui", "Voit le nombre", "Voit son état (cœur plein)", "Peut cliquer"], [
  ["Visiteur anonyme", "oui", "non", "non"], ["Utilisateur connecté", "oui", "oui", "oui, une fois ; cliquer à nouveau retire le like"], ["Auteur de l'annonce", "oui", "oui", "non : on n'aime pas sa propre annonce"]
])}
${C("php", "src/Entity/Advertisement.php")`
/**
 * @var Collection<int, User>
 */
#[ORM\ManyToMany(targetEntity: User::class, inversedBy: 'likedAdvertisements', fetch: 'EXTRA_LAZY')]
private Collection $likes;

public function isLikedBy(User $user): bool
{
    return $this->likes->contains($user);
}
`}
<p>Une relation <strong>ManyToMany</strong> crée une table de jointure (<code>advertisement_user</code>). <code>EXTRA_LAZY</code> permet de compter (<code>count()</code>) ou tester l'appartenance (<code>contains()</code>) sans charger toute la collection. Dans les fixtures, <code>user@example.com</code> et les utilisateurs aléatoires aiment entre 50 et 100 annonces au hasard, jamais les leurs.</p>
` },
      { id: "twigc", title: "Un Twig Component", html: h`
${C("bash")`
composer require symfony/ux-twig-component
`}
${C("php", "src/Twig/Components/AdvertisementLikes.php")`
#[AsTwigComponent]
final class AdvertisementLikes
{
    public Advertisement $advertisement;

    public function __construct(private readonly Security $security)
    {
    }

    public function getLikesCount(): int
    {
        return count($this->advertisement->getLikes());   // Collection est Countable
    }

    public function isLikedByUser(): bool
    {
        $user = $this->security->getUser();

        return $user instanceof User && $this->advertisement->isLikedBy($user);
    }
}
`}
${C("twig", "templates/components/AdvertisementLikes.html.twig")`
<span {{ attributes }}>
    <i class="bi bi-heart{{ this.likedByUser ? '-fill' }}"></i> {{ this.likesCount }}
</span>
`}
${C("twig", "utilisation")`
<twig:AdvertisementLikes :advertisement="advertisement" />
`}
<p><code>this.likesCount</code> appelle <code>getLikesCount()</code>, <code>this.likedByUser</code> appelle <code>isLikedByUser()</code>. Le <code>:</code> devant <code>advertisement</code> signifie « valeur Twig » et non chaîne littérale.</p>
` },
      { id: "live", title: "Passer en Live Component", html: h`
${C("bash")`
composer require symfony/ux-live-component     # s'appuie sur StimulusBundle
`}
${C("php", "src/Twig/Components/AdvertisementLikes.php")`
#[AsLiveComponent]
final class AdvertisementLikes
{
    use DefaultActionTrait;

    #[LiveProp]
    public Advertisement $advertisement;

    public function __construct(
        private readonly Security $security,
        private readonly EntityManagerInterface $entityManager,
    ) {
    }

    #[LiveAction]
    public function toggleLike(): void
    {
        if (!$this->security->isGranted(AdvertisementVoter::LIKE, $this->advertisement)) {
            throw new AccessDeniedException();
        }

        /** @var User $user */
        $user = $this->security->getUser();
        $this->advertisement->isLikedBy($user)
            ? $this->advertisement->removeLike($user)
            : $this->advertisement->addLike($user);
        $this->entityManager->flush();
    }

    // getLikesCount() et isLikedByUser() inchangés
}
`}
${C("twig", "templates/components/AdvertisementLikes.html.twig")`
<div {{ attributes }}>
    {% if is_granted('ADVERTISEMENT_LIKE', advertisement) %}
        <button class="btn btn-link" data-action="live#action" data-live-action-param="toggleLike">
            <i class="bi bi-heart{{ this.likedByUser ? '-fill' }}"></i> {{ this.likesCount }}
        </button>
    {% else %}
        <span><i class="bi bi-heart{{ this.likedByUser ? '-fill' }}"></i> {{ this.likesCount }}</span>
    {% endif %}
</div>
`}
<p>Au clic, Stimulus envoie une requête AJAX au composant, le serveur exécute <code>toggleLike()</code>, rend à nouveau le gabarit et le navigateur remplace le HTML. Aucune ligne de JavaScript à écrire.</p>
${widget("likes")}
${note("warn", null, h`<p>Le bouton masqué ne suffit pas : une <code>LiveAction</code> est une URL appelable par n'importe qui. On revérifie le droit <code>LIKE</code> dans l'action elle-même.</p>`)}
` },
      { id: "liked", title: "Annonces préférées et optimisation", html: h`
${C("php", "src/Repository/AdvertisementRepository.php")`
public function queryLikedByUserOrderedByDate(User $user): Query
{
    return $this->createQueryBuilder('a')
        ->innerJoin('a.likes', 'l')
        ->innerJoin('a.category', 'c')
        ->addSelect('c')
        ->where('l = :user')
        ->setParameter('user', $user)
        ->orderBy('a.createdAt', 'DESC')
        ->getQuery();
}
`}
<p>Une action <code>liked</code> (menu « Annonces préférées », réservé aux connectés) pagine cette requête. Dernière optimisation : joindre aussi les likes dans la liste générale pour éviter une requête de comptage par annonce, puis renommer les méthodes du dépôt avec <kbd>Maj</kbd>+<kbd>F6</kbd> pour qu'elles décrivent ce qu'elles chargent.</p>
` }
    ],
    todo: ["Relation ManyToMany <code>likes</code> et méthodes <code>addLike</code>/<code>removeLike</code>/<code>isLikedBy</code>", "Fixtures : 50 à 100 likes par utilisateur, jamais sur ses annonces", "Twig Component <code>AdvertisementLikes</code> (compte, cœur plein ou vide, cas anonyme)", "Action et menu « Annonces préférées »", "Live Component avec <code>toggleLike</code>, bouton seulement si connecté", "Voter <code>LIKE</code> (pas l'auteur) dans l'action et le gabarit", "Optimiser les requêtes et renommer les méthodes"],
    retenir: [
      "ManyToMany = table de jointure ; <code>EXTRA_LAZY</code> pour compter sans tout charger.",
      "Twig Component : classe PHP + gabarit ; <code>this.x</code> appelle <code>getX()</code> / <code>isX()</code>.",
      "Live Component : <code>#[LiveProp]</code> pour l'état, <code>#[LiveAction]</code> pour les actions, rendu renvoyé par le serveur.",
      "Droit <code>LIKE</code> vérifié dans le gabarit <strong>et</strong> dans l'action.",
      "Les likes de l'utilisateur : jointure sur <code>a.likes</code> filtrée par l'utilisateur."
    ]
  });

  /* ------------------------------------------------------- 17 */
  CH.push({
    id: "workflow", icon: "flow", title: "Workflow : le cycle de vie d'une annonce", short: "places, transitions, voter",
    lead: "Brouillon, publiée, fermée, archivée : un composant qui interdit les transitions impossibles.",
    sections: [
      { id: "states", title: "États et transitions", html: h`
${table(["Transition", "De", "Vers", "Sens métier"], [
  ["<code>publish</code>", "draft", "published", "l'annonce devient visible"],
  ["<code>close</code>", "published", "closed", "vendu : état final, plus de modification"],
  ["<code>archive</code>", "published", "archived", "retirée temporairement"],
  ["<code>republish</code>", "archived", "published", "remise en ligne"]
])}
<p>Règles associées : on ne <strong>supprime</strong> qu'un brouillon, on ne <strong>modifie</strong> plus une annonce fermée. Manipule la machine à états :</p>
${widget("workflow")}
` },
      { id: "config", title: "Configuration", html: h`
${C("bash")`
composer require symfony/workflow
`}
${C("php", "src/Entity/Advertisement.php")`
public const STATE_DRAFT = 'draft';
public const STATE_PUBLISHED = 'published';
public const STATE_CLOSED = 'closed';
public const STATE_ARCHIVED = 'archived';

public const TRANSITION_PUBLISH = 'publish';
public const TRANSITION_CLOSE = 'close';
public const TRANSITION_ARCHIVE = 'archive';
public const TRANSITION_REPUBLISH = 'republish';

#[ORM\Column(length: 20)]
private string $state = self::STATE_DRAFT;
`}
${C("yaml", "config/packages/workflow.yaml")`
framework:
    workflows:
        advertisement:
            type: state_machine
            marking_store:
                type: method
                property: state
            supports:
                - App\Entity\Advertisement
            initial_marking: !php/const App\Entity\Advertisement::STATE_DRAFT
            places:
                - !php/const App\Entity\Advertisement::STATE_DRAFT
                - !php/const App\Entity\Advertisement::STATE_PUBLISHED
                - !php/const App\Entity\Advertisement::STATE_CLOSED
                - !php/const App\Entity\Advertisement::STATE_ARCHIVED
            transitions:
                - name: !php/const App\Entity\Advertisement::TRANSITION_PUBLISH
                  from: !php/const App\Entity\Advertisement::STATE_DRAFT
                  to: !php/const App\Entity\Advertisement::STATE_PUBLISHED
                - name: !php/const App\Entity\Advertisement::TRANSITION_CLOSE
                  from: !php/const App\Entity\Advertisement::STATE_PUBLISHED
                  to: !php/const App\Entity\Advertisement::STATE_CLOSED
                - name: !php/const App\Entity\Advertisement::TRANSITION_ARCHIVE
                  from: !php/const App\Entity\Advertisement::STATE_PUBLISHED
                  to: !php/const App\Entity\Advertisement::STATE_ARCHIVED
                - name: !php/const App\Entity\Advertisement::TRANSITION_REPUBLISH
                  from: !php/const App\Entity\Advertisement::STATE_ARCHIVED
                  to: !php/const App\Entity\Advertisement::STATE_PUBLISHED
`}
<ul>
<li><code>!php/const</code> : la configuration lit les constantes PHP, une seule source de vérité, pas de faute de frappe possible.</li>
<li><code>state_machine</code> : un seul état à la fois (un <code>workflow</code> autorise plusieurs places simultanées).</li>
<li><code>marking_store</code> de type <code>method</code> : l'état est lu et écrit via <code>getState()</code> / <code>setState()</code>.</li>
</ul>
${C("bash")`
bin/console debug:config framework workflows
bin/console workflow:dump advertisement | dot -Tpng -o workflow.png
`}
` },
      { id: "use", title: "Utiliser le workflow", html: h`
${C("php", "src/Controller/AdvertisementController.php")`
public function __construct(
    #[Target('advertisement')]
    private readonly WorkflowInterface $advertisementStateMachine,
) {
}

#[Route('/advertisement/{id}/publish', name: 'app_advertisement_publish', requirements: ['id' => '\d+'], methods: ['POST'])]
#[IsGranted(AdvertisementVoter::PUBLISH, 'advertisement')]
public function publish(Advertisement $advertisement, EntityManagerInterface $entityManager): Response
{
    $transition = $this->advertisementStateMachine->can($advertisement, Advertisement::TRANSITION_PUBLISH)
        ? Advertisement::TRANSITION_PUBLISH
        : Advertisement::TRANSITION_REPUBLISH;
    $this->advertisementStateMachine->apply($advertisement, $transition);
    $entityManager->flush();

    $this->addFlash('success', 'Annonce publiée.');

    return $this->redirectToRoute('app_advertisement_show', ['id' => $advertisement->getId()], Response::HTTP_SEE_OTHER);
}
`}
<p><code>#[Target]</code> choisit le bon service quand plusieurs workflows existent. <code>apply()</code> lève une exception si la transition est impossible : on vérifie avant avec <code>can()</code>. Dans Twig : <code>workflow_can(advertisement, 'close')</code>.</p>
${C("php", "src/Security/Voter/AdvertisementVoter.php (extrait)")`
$user = $token->getUser();
$isOwner = $user instanceof User && $subject->getOwner() === $user;

return match ($attribute) {
    self::VIEW => Advertisement::STATE_PUBLISHED === $subject->getState()
        || ($isOwner && Advertisement::STATE_CLOSED !== $subject->getState()),
    self::EDIT => $isOwner && Advertisement::STATE_CLOSED !== $subject->getState(),
    self::DELETE => $isOwner && Advertisement::STATE_DRAFT === $subject->getState(),
    self::PUBLISH => $isOwner && (
        $this->advertisementStateMachine->can($subject, Advertisement::TRANSITION_PUBLISH)
        || $this->advertisementStateMachine->can($subject, Advertisement::TRANSITION_REPUBLISH)
    ),
    self::CLOSE => $isOwner && $this->advertisementStateMachine->can($subject, Advertisement::TRANSITION_CLOSE),
    self::ARCHIVE => $isOwner && $this->advertisementStateMachine->can($subject, Advertisement::TRANSITION_ARCHIVE),
    self::LIKE => $user instanceof User && !$isOwner,
    default => false,
};
`}
<p>Le dépôt ne renvoie plus que les annonces <code>published</code> dans les listes publiques. Dans les fixtures, les annonces aléatoires sont publiées et celles de <code>user@example.com</code> prennent des états variés, pour tester chaque bouton.</p>
${note("exam", "Ordre des événements d'une transition", h`<p><code>guard</code> (peut-on ?) → <code>leave</code> → <code>transition</code> → <code>enter</code> → <code>entered</code> → <code>completed</code> → <code>announce</code> (annonce les transitions désormais possibles). Chaque événement existe en version générale (<code>workflow.leave</code>), par workflow (<code>workflow.advertisement.leave</code>) et par place ou transition.</p>`)}
` }
    ],
    todo: ["Installer le composant Workflow", "Constantes <code>STATE_*</code> / <code>TRANSITION_*</code> et propriété <code>state</code>", "Configurer la machine à états avec <code>!php/const</code>", "Fixtures : annonces publiées, états variés pour <code>user@example.com</code>", "Ne lister que les annonces publiées", "Voter : VIEW, PUBLISH, CLOSE, ARCHIVE avec <code>can()</code> ; workflow injecté avec <code>#[Target]</code>", "Suppression limitée aux brouillons, actions publish/archive/close, tests"],
    retenir: [
      "<code>state_machine</code> : une seule place à la fois ; <code>marking_store</code> sur la propriété <code>state</code>.",
      "<code>can()</code> pour savoir, <code>apply()</code> pour faire (exception si impossible).",
      "<code>!php/const</code> relie la configuration YAML aux constantes de l'entité.",
      "Les droits combinent propriétaire et transitions possibles, dans le Voter.",
      "Suppression : brouillon seulement ; modification : jamais une fois fermée."
    ]
  });
})();
