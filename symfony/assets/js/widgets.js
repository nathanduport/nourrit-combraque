/* =========================================================
   Simulateurs interactifs, montés sur [data-w="nom"]
   ========================================================= */
(function () {
  const { esc, icon, hl } = Kit;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem("nc-" + k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("nc-" + k, JSON.stringify(v)); } catch (e) {} }
  };
  let uid = 0; const nid = (p) => `${p}-${++uid}`;

  const META = {
    terminal: { title: "Terminal Symfony", sub: "Des missions à réussir en ligne de commande", icon: "terminal", ch: "setup" },
    commit: { title: "GrumPHP et Conventional Commits", sub: "Ton commit passera-t-il ?", icon: "git", ch: "qualite" },
    router: { title: "Routeur", sub: "Quelle route répond à quelle requête ?", icon: "route", ch: "controleurs" },
    validator: { title: "Formulaire et validation", sub: "Contraintes, CSRF et codes HTTP", icon: "form", ch: "formulaires" },
    nplus1: { title: "Profileur Doctrine", sub: "N+1, jointures et pagination", icon: "gauge", ch: "performances" },
    pipeline: { title: "Pipeline GitLab CI", sub: "Du push au verdict", icon: "rocket", ch: "ci" },
    theme: { title: "Thème Bootstrap", sub: "Variables Sass en direct", icon: "palette", ch: "ui" },
    voter: { title: "Voter", sub: "Qui a le droit de faire quoi ?", icon: "shield", ch: "securite" },
    password: { title: "Mot de passe", sub: "PasswordRequirements et RepeatedType", icon: "key", ch: "inscription" },
    likes: { title: "Live Component", sub: "Le cœur qui se remplit", icon: "heart", ch: "likes" },
    workflow: { title: "Machine à états", sub: "Le cycle de vie d'une annonce", icon: "flow", ch: "workflow" }
  };
  const shell = (name, body, right) => {
    const m = META[name];
    return `<div class="w"><div class="w-head"><span class="w-ico">${icon(m.icon)}</span><div><b>${m.title}</b><br><span class="sub">${m.sub}</span></div>${right ? `<div class="w-right">${right}</div>` : ""}</div>${body}</div>`;
  };

  /* =========================================================
     1. Terminal
     ========================================================= */
  const MISSIONS = [
    ["req", "Vérifier les prérequis", "symfony check:requirements"],
    ["new", "Créer le projet 7.4 complet", "symfony new --version=7.4 --webapp symfony-for-sale"],
    ["serve", "Lancer le serveur local", "symfony serve -d"],
    ["docker", "Démarrer PostgreSQL", "docker compose up -d"],
    ["sql", "Tester la connexion à la base", 'bin/console dbal:run-sql "SELECT 1"'],
    ["entity", "Créer l'entité Advertisement", "bin/console make:entity Advertisement"],
    ["migrate", "Générer puis jouer la migration", "bin/console make:migration"],
    ["db", "Recréer la base peuplée", "composer db"],
    ["routes", "Lister les routes", "bin/console debug:router"],
    ["test", "Lancer toutes les vérifications", "composer test"],
    ["purge", "Purger les inscriptions de plus de 30 jours", "bin/console app:purge-registration --days=30 --delete"]
  ];
  const UNVERIFIED = [["Lefèvre", "Inès", "ines.lefevre@example.org", 52], ["Garnier", "Hugo", "hugo.garnier@example.net", 37], ["Roux", "Léa", "lea.roux@example.com", 21], ["Fontaine", "Noé", "noe.fontaine@example.org", 9]];
  const ROUTES_TXT = [
    ["app_home", "ANY", "/"], ["app_advertisement_index", "GET", "/advertisement"], ["app_advertisement_new", "GET|POST", "/advertisement/new"],
    ["app_advertisement_show", "GET", "/advertisement/{id}"], ["app_advertisement_edit", "GET|POST", "/advertisement/{id}/edit"], ["app_advertisement_delete", "POST", "/advertisement/{id}"],
    ["app_category_index", "GET", "/category"], ["app_category_show", "GET", "/category/{id}"], ["app_login", "ANY", "/login"], ["app_logout", "ANY", "/logout"], ["app_register", "ANY", "/register"]
  ];

  function terminal(el) {
    const done = new Set(store.get("term", []));
    let state = { made: false, docker: false, pending: null, removed: new Set() };
    const hist = []; let hi = 0;
    const inId = nid("term");
    el.innerHTML = shell("terminal", `
      <div class="term">
        <div class="term-out" role="log" aria-live="polite"></div>
        <div class="term-in"><label for="${inId}">~/symfony-for-sale $</label><input id="${inId}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="tape une commande, ou help"></div>
      </div>
      <div class="missions"></div>`, `<span class="pill" data-score></span><button type="button" class="btn btn-ghost btn-s" data-reset>${icon("refresh")}Réinitialiser</button>`);
    const out = el.querySelector(".term-out"), inp = el.querySelector("input"), mis = el.querySelector(".missions");
    const print = (lines, cls) => { (Array.isArray(lines) ? lines : [lines]).forEach((l) => { const d = document.createElement("div"); d.className = "l " + (cls || ""); d.textContent = l; out.appendChild(d); }); out.scrollTop = out.scrollHeight; };
    const printH = (html) => { const d = document.createElement("div"); d.className = "l"; d.innerHTML = html; out.appendChild(d); out.scrollTop = out.scrollHeight; };
    function renderMissions() {
      mis.innerHTML = MISSIONS.map(([id, label, cmd]) => `<button type="button" class="mission ${done.has(id) ? "done" : ""}" data-m="${id}"><span class="mk">${done.has(id) ? icon("check") : ""}</span><span>${label}<small>${esc(cmd.split(" ").slice(0, 2).join(" "))}…</small></span></button>`).join("");
      mis.querySelectorAll("[data-m]").forEach((b) => b.addEventListener("click", () => { inp.value = MISSIONS.find((m) => m[0] === b.dataset.m)[2]; inp.focus(); }));
      el.querySelector("[data-score]").textContent = `${done.size} / ${MISSIONS.length} missions`;
    }
    function win(id) {
      if (done.has(id)) return; done.add(id); store.set("term", [...done]); renderMissions();
      const m = MISSIONS.find((x) => x[0] === id);
      printH(`<span class="box-ok"> MISSION </span> <span class="ok">${esc(m[1])}</span>`);
      if (done.size === MISSIONS.length) { printH(`<span class="hl">Toutes les missions sont réussies. Le terminal n'a plus de secret pour toi.</span>`); UI.toast("Terminal terminé : 11 missions sur 11"); }
    }
    function norm(c) {
      return c.trim().replace(/\s+/g, " ").replace(/^php (bin\/console)/, "$1").replace(/^\.\/bin\/console/, "bin/console").replace(/^symfony console/, "bin/console").replace(/^php vendor\/bin\//, "vendor/bin/");
    }
    function purge(c) {
      const m = c.match(/--days[= ](\S+)/); const raw = m ? m[1] : "30";
      if (!/^\d+$/.test(raw) || +raw < 1) { print(["", " [ERROR] --days doit être un entier strictement positif.", ""], "er"); return; }
      const days = +raw, list = UNVERIFIED.filter((u) => u[3] > days && !state.removed.has(u[2]));
      const w = [10, 8, 28, 6];
      const row = (a) => " " + a.map((x, i) => String(x).padEnd(w[i])).join(" ");
      print([" " + "-".repeat(56), row(["Nom", "Prénom", "E-mail", "Jours"]), " " + "-".repeat(56), ...list.map(row), " " + "-".repeat(56)]);
      if (!list.length) print(" Aucune inscription non confirmée depuis plus de " + days + " jours.", "dim");
      if (/--delete\b/.test(c) && list.length) {
        if (/--force\b/.test(c)) doDelete(list, days);
        else { print(" Supprimer ces comptes ? (yes/no) [no]:", "hl"); state.pending = () => doDelete(list, days); inp.placeholder = "yes ou no"; }
      }
    }
    function doDelete(list, days) {
      list.forEach((u) => state.removed.add(u[2]));
      print(["", ` [OK] ${list.length} compte(s) supprimé(s).`, ""], "ok");
      if (days <= 30) win("purge");
    }
    const CMDS = [
      [/^help$/, () => print(["Commandes reconnues :", "  symfony check:requirements · symfony new … · symfony serve [-d]", "  composer about · composer self-update · composer require [--dev] … · composer db · composer test", "  docker compose up -d · docker compose ps · docker compose down", "  bin/console make:entity … · make:migration · doctrine:migrations:migrate", "  bin/console dbal:run-sql \"SELECT 1\" · debug:router · router:match <url> · cache:clear · lint:yaml config", "  bin/console app:purge-registration [--days=N] [--delete] [--force]", "  git status · ls · clear · Tab pour compléter · ↑ ↓ pour l'historique"], "dim")],
      [/^clear$/, () => { out.innerHTML = ""; }],
      [/^symfony check:requirements( --verbose)?$/, (c) => { print(["", "Symfony Requirements Checker", "~~~~~~~~~~~~~~~~~~~~~~~~~~~~", "", "> PHP is using the following php.ini file:", "/etc/php/8.4/cli/php.ini", "", "> Checking Symfony requirements:", "", c.includes("verbose") ? "[OK] PHP version >= 8.2.0  ·  [OK] ctype  ·  [OK] iconv  ·  [OK] PCRE  ·  [OK] session  ·  [OK] intl" : "..........................", ""]); print([" [OK]", " Your system is ready to run Symfony projects", ""], "ok"); win("req"); }],
      [/^symfony (-v|--version|version)$/, () => print("Symfony CLI version 5 (c) 2021-présent Fabien Potencier")],
      [/^composer about$/, () => print(["Composer - Dependency Manager for PHP - version 2", "Composer is a dependency manager tracking local dependencies of your projects and libraries.", "See https://getcomposer.org/ for more information."])],
      [/^composer self-update$/, () => print("You are already using the latest available Composer version.", "ok")],
      [/^symfony (new|--version)/, (c) => {
        const t = c.split(" ");
        if (!t.includes("new")) return print("Commande incomplète : symfony new <nom> --version=7.4 --webapp", "er");
        const ver = /--version[= ]7\.4/.test(c), web = t.includes("--webapp"), name = t.includes("symfony-for-sale");
        if (!name) return print("Donne le nom du projet : symfony-for-sale", "er");
        print(["* Creating a new Symfony " + (ver ? "7.4" : "project (dernière version stable)") + " project with Composer", "  (running /usr/local/bin/composer create-project symfony/skeleton symfony-for-sale)", web ? "* Setting up the project under Git version control" : "", web ? "  (running composer require webapp)" : ""].filter(Boolean), "dim");
        if (!web) return print(["", " [OK] Projet minimal créé… sans Twig, Doctrine ni formulaires.", " Le TP demande --webapp : recommence avec cette option."], "hl");
        if (!ver) print(" Attention : sans --version=7.4 tu obtiens la dernière version, pas celle du TP.", "hl");
        print(["", " [OK] Your project is now ready in /working/votre_login/symfony-for-sale", ""], "ok"); state.made = true; if (ver) win("new");
      }],
      [/^(symfony (serve|server:start)( -d| --daemon)?|composer start)$/, (c) => { print(["", " [OK] Web server listening", "      The Web server is using PHP CLI 8.4", "", "      https://127.0.0.1:8000", ""], "ok"); if (!/-d|--daemon|composer start/.test(c)) print(" (le terminal est bloqué : -d pour l'arrière-plan)", "dim"); win("serve"); }],
      [/^composer require (--dev )?(\S+)( \S+)*$/, (c) => {
        const dev = c.includes("--dev"), pkgs = c.replace(/^composer require (--dev )?/, "").split(" ");
        const tools = ["friendsofphp/php-cs-fixer", "phpstan/phpstan", "vincentlanglet/twig-cs-fixer", "phpro/grumphp", "codeception/codeception", "zenstruck/foundry", "orm-fixtures"];
        if (!dev && pkgs.some((p) => tools.includes(p))) return print(" Outil de développement : ajoute --dev (il ira dans require-dev).", "hl");
        print(["./composer.json has been updated", "Running composer update " + pkgs.join(" "), "Loading composer repositories with package information", "Lock file operations: " + pkgs.length + " install(s)", "Writing lock file", "Symfony operations: " + pkgs.length + " recipe(s)", ...pkgs.map((p) => "  - Configuring " + p)], "dim");
        print(" [OK] Package(s) installed" + (dev ? " in require-dev" : ""), "ok");
      }],
      [/^docker compose up$/, () => print(" Sans -d, les journaux occupent le terminal. Utilise docker compose up -d.", "hl")],
      [/^docker compose up -d$/, () => { print([" ✔ Network symfony-for-sale_default    Created", " ✔ Volume \"votre_login_database_data\"  Created", " ✔ Container symfony-for-sale-database-1  Started", " ✔ Container symfony-for-sale-adminer-1   Started"], "ok"); state.docker = true; win("docker"); }],
      [/^docker compose ps$/, () => print(state.docker ? ["NAME                           SERVICE    STATUS          PORTS", "symfony-for-sale-database-1    database   Up (healthy)    0.0.0.0:5432->5432/tcp", "symfony-for-sale-adminer-1     adminer    Up              0.0.0.0:7080->8080/tcp"] : "NAME   SERVICE   STATUS   PORTS")],
      [/^docker compose down( -v)?$/, (c) => { state.docker = false; print(c.includes("-v") ? " Conteneurs et volume supprimés : les données sont perdues." : " Conteneurs arrêtés. Le volume (et les données) est conservé.", c.includes("-v") ? "hl" : "ok"); }],
      [/^bin\/console dbal:run-sql ["']select 1["']$/i, () => {
        if (!state.docker) return print(["", "In ExceptionConverter.php line 101:", "  An exception occurred in the driver: SQLSTATE[08006] [7] connection to server at \"127.0.0.1\", port 5432 failed: Connection refused", "", " → La base ne tourne pas : lance docker compose up -d."], "er");
        print([" ---------- ", "  ?column?  ", " ---------- ", "  1         ", " ---------- "]); win("sql");
      }],
      [/^bin\/console make:entity( \w+)?$/, (c) => {
        const n = c.split(" ")[2] || "Advertisement";
        print([" created: src/Entity/" + n + ".php", " created: src/Repository/" + n + "Repository.php", "", " Entity generated! Now let's add some fields!", " > title (string, 100) · description (text) · price (integer)", " > createdAt (datetime_immutable) · updatedAt (datetime_immutable, nullable) · location (string, 100)", " updated: src/Entity/" + n + ".php", "", "  Success! ", "", " Next: When you're ready, create a migration with php bin/console make:migration"]);
        state.entity = true; if (n === "Advertisement") win("entity");
      }],
      [/^bin\/console make:migration$/, () => {
        if (!state.docker) return print(" Connexion refusée : make:migration compare les entités à la base, lance d'abord docker compose up -d.", "er");
        print(["", "  Success! ", "", " Next: Review the new migration \"migrations/Version20251208101500.php\"", " Then: Run the migration with php bin/console doctrine:migrations:migrate"], "ok"); state.migration = true;
      }],
      [/^bin\/console (doctrine:migrations:migrate|d:m:m)( -n| --no-interaction)?$/, (c) => {
        if (!state.docker) return print(" SQLSTATE[08006] Connection refused : la base n'est pas démarrée.", "er");
        if (!/-n|--no-interaction/.test(c)) print(" WARNING! You are about to execute a migration in database \"app\" that could result in schema changes and data loss. Are you sure you wish to continue? (yes/no) [yes]:\n > yes", "hl");
        if (!state.migration) return print(" [OK] Already at the latest version (aucune migration à jouer : as-tu lancé make:migration ?)", "dim");
        print([" [notice] Migrating up to DoctrineMigrations\\Version20251208101500", " [notice] finished in 41.2ms, used 20M memory, 1 migrations executed, 3 sql queries", "", " [OK] Successfully migrated to version: DoctrineMigrations\\Version20251208101500"], "ok"); win("migrate");
      }],
      [/^composer db$/, () => {
        if (!state.docker) return print(" > doctrine:database:drop … SQLSTATE[08006] Connection refused. Lance docker compose up -d.", "er");
        print(["> @php bin/console doctrine:database:drop --force --if-exists", "Dropped database \"app\" for connection named default", "> @php bin/console doctrine:database:create", "Created database \"app\" for connection named default", "> @php bin/console doctrine:migrations:migrate --no-interaction", " [OK] Successfully migrated to latest version", "> @php bin/console doctrine:fixtures:load --no-interaction", "   > purging database", "   > loading App\\DataFixtures\\CategoryFixtures", "   > loading App\\DataFixtures\\AdvertisementFixtures"], "dim");
        print(" Base recréée avec 500 annonces.", "ok"); win("db");
      }],
      [/^bin\/console debug:router$/, () => { print([" " + "-".repeat(70), " Name".padEnd(30) + "Method".padEnd(10) + "Path", " " + "-".repeat(70), ...ROUTES_TXT.map((r) => " " + r[0].padEnd(29) + r[1].padEnd(10) + r[2]), " " + "-".repeat(70)]); win("routes"); }],
      [/^bin\/console router:match (\S+)$/, (c) => {
        const url = c.split(" ")[2].split("?")[0];
        const r = ROUTES_TXT.find((x) => x[1] !== "POST" && new RegExp("^" + x[2].replace("{id}", "\\d+") + "$").test(url));
        print(r ? [" [OK] Route \"" + r[0] + "\" matches"] : [" [ERROR] None of the routes match the path \"" + url + "\""], r ? "ok" : "er");
      }],
      [/^bin\/console cache:clear$/, () => print([" // Clearing the cache for the dev environment with debug true", "", " [OK] Cache for the \"dev\" environment (debug=true) was successfully cleared."], "ok")],
      [/^bin\/console lint:yaml config$/, () => print(" [OK] All 24 YAML files contain valid syntax.", "ok")],
      [/^composer test(:phpcs|:phpstan|:twigcs|:yaml|:co(deception)?)?$/, (c) => {
        const all = c === "composer test", part = c.split(":")[1];
        const steps = [["phpcs", "> php-cs-fixer check --diff --show-progress=none", "Found 0 of 61 files that can be fixed"], ["phpstan", "> codecept build && phpstan analyse", " [OK] No errors"], ["twigcs", "> twig-cs-fixer lint templates", " [OK] Files linted: 27, notices: 0, warnings: 0, errors: 0"], ["yaml", "> @php bin/console lint:yaml config", " [OK] All 24 YAML files contain valid syntax."], ["co", "> codecept clean · drop · create · schema:create · codecept run", "OK (48 tests, 131 assertions)"]];
        steps.filter((s) => all || (part && part.startsWith(s[0].slice(0, 2)))).forEach((s) => { print(s[1], "dim"); print(s[2], "ok"); });
        if (all) win("test");
      }],
      [/^bin\/console app:purge-registration\b/, (c) => purge(c)],
      [/^bin\/console$/, () => print(["Symfony 7.4 (env: dev, debug: true)", "", "Available commands (extrait) :", "  app:purge-registration  Liste et supprime les inscriptions non confirmées", "  cache:clear · debug:router · doctrine:migrations:migrate · make:entity · lint:yaml · …"], "dim")],
      [/^git status$/, () => print(["On branch main", "Your branch is up to date with 'origin/main'.", "", "nothing to commit, working tree clean"])],
      [/^ls$/, () => print("assets  bin  compose.override.yaml  compose.yaml  composer.json  composer.lock  config  data  migrations  public  src  templates  tests  translations  var  vendor")]
    ];
    const COMPLETE = ["symfony check:requirements --verbose", "symfony new --version=7.4 --webapp symfony-for-sale", "symfony serve -d", "composer about", "composer self-update", "composer require --dev ", "composer db", "composer test", "composer start", "docker compose up -d", "docker compose ps", "docker compose down", 'bin/console dbal:run-sql "SELECT 1"', "bin/console make:entity Advertisement", "bin/console make:migration", "bin/console doctrine:migrations:migrate", "bin/console debug:router", "bin/console router:match /advertisement/12", "bin/console cache:clear", "bin/console lint:yaml config", "bin/console app:purge-registration --days=30", "git status", "help", "clear"];
    function run(raw) {
      const c = norm(raw); if (!c) return;
      hist.push(raw); hi = hist.length;
      print(raw, "cmd");
      if (state.pending) {
        const p = state.pending; state.pending = null; inp.placeholder = "tape une commande, ou help";
        if (/^y(es)?$/i.test(c)) p(); else print(" Suppression annulée.", "dim");
        return;
      }
      const hit = CMDS.find(([re]) => re.test(c));
      if (hit) return hit[1](c);
      if (c === "bin/console make:migration" || /^(bin\/console )?doctrine:/.test(c)) return print("Commande incomplète.", "er");
      const guess = COMPLETE.find((x) => x.split(" ")[0] === c.split(" ")[0] && x.includes(c.split(" ")[1] || "§"));
      print(`${c.split(" ")[0]}: commande non reconnue par ce simulateur.${guess ? " Tu voulais dire : " + guess + " ?" : " Tape help."}`, "er");
    }
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { run(inp.value); inp.value = ""; }
      else if (e.key === "ArrowUp") { if (hi > 0) { hi--; inp.value = hist[hi]; } e.preventDefault(); }
      else if (e.key === "ArrowDown") { if (hi < hist.length - 1) { hi++; inp.value = hist[hi]; } else { hi = hist.length; inp.value = ""; } e.preventDefault(); }
      else if (e.key === "Tab") { const v = inp.value; const m = COMPLETE.filter((x) => x.startsWith(v)); if (v && m.length) { e.preventDefault(); inp.value = m.length === 1 ? m[0] : m.reduce((a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(0, i); }); } }
    });
    el.querySelector("[data-reset]").addEventListener("click", () => { done.clear(); store.set("term", []); state = { made: false, docker: false, pending: null, removed: new Set() }; out.innerHTML = ""; intro(); renderMissions(); });
    function intro() { print(["Terminal simulé · machine de l'IUT · PHP 8.4", "Clique une mission pour pré-remplir la commande, ou tape help."], "dim"); }
    intro(); renderMissions();
  }

  /* =========================================================
     2. Commit + GrumPHP
     ========================================================= */
  const TYPES = ["build", "ci", "chore", "docs", "feat", "fix", "perf", "refactor", "revert", "style", "test"];
  function parseCommit(msg) {
    const first = msg.split("\n")[0];
    const m = first.match(/^(\w+)(\(([^)]*)\))?(!)?: (.*)$/);
    const checks = [];
    checks.push(["Message non vide", !!msg.trim()]);
    checks.push(["Forme type(portée): sujet", !!m]);
    checks.push(["Type autorisé", !!m && TYPES.includes(m[1]), m ? `« ${m[1]} »` : ""]);
    checks.push(["Portée libre (facultative)", !m || m[3] === undefined || m[3].trim() !== "", m && m[3] ? `« ${m[3]} »` : "aucune"]);
    checks.push(["Sujet présent", !!m && !!m[5].trim()]);
    checks.push(["Pas de point final au sujet", !first.trim().endsWith(".")]);
    checks.push(["Première ligne ≤ 60 caractères", first.length <= 60, first.length + " car."]);
    return { ok: checks.every((c) => c[1]), checks, m };
  }
  function commit(el) {
    const tId = nid("msg");
    const FLAGS = [
      ["dump", "Un dump() oublié dans un contrôleur", false],
      ["style", "Code PHP mal formaté", false],
      ["stan", "Appel de méthode inexistante (PHPStan)", false],
      ["twig", "Gabarit Twig mal indenté", false],
      ["yaml", "Un fichier YAML modifié", true],
      ["yamlbad", "… et ce YAML est invalide", false],
      ["lock", "composer.json modifié sans mettre à jour le .lock", false]
    ];
    el.innerHTML = shell("commit", `
      <div class="w-body w-grid">
        <div style="display:flex;flex-direction:column;gap:10px">
          <label class="field" for="${tId}">Message de commit</label>
          <textarea class="input mono" id="${tId}" rows="2">feat(advertisement): add pagination</textarea>
          <div class="chips">${["feat(advertisement): add pagination", "Ajout de la pagination", "fix: Correct typo in README.", "feature(user): add login", "test(category): cover empty category page", "refactor: extract advertisement list fragment"].map((x) => `<button type="button" class="chip mono" data-ex="${esc(x)}">${esc(x.length > 28 ? x.slice(0, 27) + "…" : x)}</button>`).join("")}</div>
          <ul class="checks" data-live></ul>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px">
          <span class="field">Contenu du commit</span>
          <div class="toggles">${FLAGS.map(([k, l, v]) => `<label class="tg"><input type="checkbox" data-f="${k}" ${v ? "checked" : ""}><span>${l}</span></label>`).join("")}</div>
          <button type="button" class="btn btn-primary" data-run>${icon("git")}git commit</button>
          <div class="pipe" data-pipe></div>
          <div data-verdict></div>
        </div>
      </div>`);
    const ta = el.querySelector("textarea"), live = el.querySelector("[data-live]");
    const flags = () => Object.fromEntries([...el.querySelectorAll("[data-f]")].map((i) => [i.dataset.f, i.checked]));
    function renderLive() {
      const r = parseCommit(ta.value);
      live.innerHTML = r.checks.map(([l, ok, d]) => `<li class="${ok ? "ok" : "ko"}">${icon(ok ? "check" : "x")}<span>${l}</span><span class="st">${esc(d || "")}</span></li>`).join("");
    }
    ta.addEventListener("input", renderLive);
    el.querySelectorAll("[data-ex]").forEach((b) => b.addEventListener("click", () => { ta.value = b.dataset.ex; renderLive(); }));
    let running = false;
    el.querySelector("[data-run]").addEventListener("click", async () => {
      if (running) return; running = true;
      const f = flags(), r = parseCommit(ta.value);
      const tasks = [
        ["composer", "validate + .lock à jour", !f.lock, "Le fichier composer.lock n'est pas à jour : lance composer update --lock."],
        ["git_blacklist", "dump( var_dump( print_r( die( exit(", !f.dump, "Mot interdit « dump( » trouvé dans src/Controller/AdvertisementController.php."],
        ["phpcsfixer", "style PHP (@Symfony)", !f.style, "1 fichier à corriger : lance composer fix:phpcs."],
        ["phpstan", "analyse statique", !f.stan, "Call to an undefined method App\\Entity\\Advertisement::getTitel()."],
        ["twigcsfixer", "style Twig", !f.twig, "templates/advertisement/index.html.twig : indentation incorrecte."],
        ["composer_script", "test:yaml", f.yaml ? !f.yamlbad : null, "config/packages/workflow.yaml : indentation invalide (ligne 12)."],
        ["git_commit_message", "Conventional Commits", r.ok, "Message refusé : " + (r.checks.filter((c) => !c[1]).map((c) => c[0].toLowerCase()).join(", ") || "format")]
      ];
      const pipe = el.querySelector("[data-pipe]"), verdict = el.querySelector("[data-verdict]");
      verdict.innerHTML = "";
      pipe.innerHTML = tasks.map(([n, d]) => `<div class="stage-row" data-t="${n}">${icon("minus")}<span><b>${n}</b> · ${esc(d)}</span><span class="t">en attente</span></div>`).join("");
      const fails = [];
      for (const [n, , ok, why] of tasks) {
        const row = pipe.querySelector(`[data-t="${n}"]`);
        if (ok === null) { row.className = "stage-row skip"; row.querySelector(".t").textContent = "non déclenchée"; continue; }
        row.className = "stage-row run"; row.firstElementChild.outerHTML = icon("loader"); row.querySelector(".t").textContent = "…";
        await wait(n === "phpstan" ? 650 : 320);
        row.className = "stage-row " + (ok ? "ok" : "ko"); row.firstElementChild.outerHTML = icon(ok ? "check" : "x"); row.querySelector(".t").textContent = ok ? "réussie" : "échec";
        if (!ok) fails.push([n, why]);
      }
      verdict.innerHTML = fails.length
        ? `<div class="verdict ko">${icon("x")}<div><b>Commit refusé par GrumPHP.</b><br>${fails.map(([n, w]) => `<code>${n}</code> : ${esc(w)}`).join("<br>")}</div></div>`
        : `<div class="verdict ok">${icon("check")}<div><b>Commit accepté.</b> [main 3f2a9c1] ${esc(ta.value.split("\n")[0])}</div></div>`;
      running = false;
    });
    renderLive();
  }

  /* =========================================================
     3. Routeur
     ========================================================= */
  const RT = [
    ["app_home", ["GET"], "/", "HomeController::index"],
    ["app_advertisement_index", ["GET"], "/advertisement", "AdvertisementController::index"],
    ["app_advertisement_show", ["GET"], "/advertisement/{id}", "AdvertisementController::show"],
    ["app_advertisement_new", ["GET", "POST"], "/advertisement/new", "AdvertisementController::new"],
    ["app_advertisement_edit", ["GET", "POST"], "/advertisement/{id}/edit", "AdvertisementController::edit"],
    ["app_advertisement_delete", ["POST"], "/advertisement/{id}", "AdvertisementController::delete"],
    ["app_advertisement_publish", ["POST"], "/advertisement/{id}/publish", "AdvertisementController::publish"],
    ["app_category_index", ["GET"], "/category", "CategoryController::index"],
    ["app_category_show", ["GET"], "/category/{id}", "CategoryController::show"],
    ["app_login", ["GET", "POST"], "/login", "SecurityController::login"]
  ];
  function router(el) {
    const pId = nid("path"), mId = nid("meth");
    el.innerHTML = shell("router", `
      <div class="w-body" style="display:flex;flex-direction:column;gap:12px">
        <div style="display:grid;grid-template-columns:120px minmax(0,1fr);gap:8px">
          <select class="select" id="${mId}" aria-label="Méthode HTTP">${["GET", "POST", "DELETE"].map((m) => `<option>${m}</option>`).join("")}</select>
          <input class="input mono" id="${pId}" value="/advertisement/12" aria-label="Chemin demandé">
        </div>
        <div class="chips">${[["GET", "/advertisement/12"], ["GET", "/advertisement/new"], ["POST", "/advertisement/12"], ["DELETE", "/advertisement/12"], ["GET", "/advertisement/abc"], ["GET", "/advertisement?page=3"], ["GET", "/advertisement/12/publish"]].map(([m, p]) => `<button type="button" class="chip mono" data-p="${p}" data-m="${m}">${m} ${p}</button>`).join("")}</div>
        <label class="tg"><input type="checkbox" data-req checked><span>Contrainte <code>requirements: ['id' => '\\d+']</code><small>décoche pour voir pourquoi elle compte (show est déclarée avant new)</small></span></label>
        <div class="tbl" style="margin:0"><table class="rt"><thead><tr><th>Route</th><th>Méthodes</th><th>Chemin</th><th>Résultat</th></tr></thead><tbody data-rows></tbody></table></div>
        <div data-v></div>
      </div>`);
    const P = el.querySelector("#" + pId), M = el.querySelector("#" + mId), req = el.querySelector("[data-req]");
    function evalr() {
      const raw = P.value.trim() || "/"; const [path, qs] = raw.split("?"); const meth = M.value; const strict = req.checked;
      let winner = null, allowed = new Set();
      const rows = RT.map((r) => {
        const re = new RegExp("^" + r[2].replace(/\{id\}/g, strict ? "(\\d+)" : "([^/]+)") + "$");
        const mm = path.match(re);
        let st = "miss", txt = "—";
        if (mm) {
          if (winner) { st = "miss"; txt = "non évaluée (déjà trouvée)"; }
          else if (r[1].includes(meth)) { winner = { r, id: mm[1] }; st = "match"; txt = "correspond"; }
          else { r[1].forEach((x) => allowed.add(x)); st = "miss"; txt = "chemin oui, méthode non"; }
        }
        return `<tr class="${st}"><td><code>${r[0]}</code></td><td>${r[1].join("|")}</td><td><code>${esc(r[2])}</code></td><td>${txt}</td></tr>`;
      });
      el.querySelector("[data-rows]").innerHTML = rows.join("");
      const v = el.querySelector("[data-v]");
      if (winner) {
        const { r, id } = winner;
        let more = "";
        if (id !== undefined) more = /^\d+$/.test(id) ? `<br>Ensuite l'EntityValueResolver exécute <code>find(${esc(id)})</code> : 200 si l'annonce existe, 404 sinon.` : `<br><b>Piège :</b> <code>{id}</code> vaut « ${esc(id)} ». <code>find('${esc(id)}')</code> ne trouve rien : <b>404</b> au lieu de la page attendue.`;
        if (qs) more += `<br>La chaîne de requête <code>?${esc(qs)}</code> n'intervient pas dans le routage : <code>#[MapQueryParameter]</code> la lit ensuite.`;
        v.innerHTML = `<div class="verdict ok">${icon("check")}<div><b>${meth} ${esc(path)}</b> → <code>${r[0]}</code> · <code>${r[3]}()</code>${id !== undefined ? ` avec <code>id = "${esc(id)}"</code>` : ""}${more}</div></div>`;
      } else if (allowed.size) {
        v.innerHTML = `<div class="verdict ko">${icon("x")}<div><b>405 Method Not Allowed</b> · Allow: ${[...allowed].join(", ")}${meth === "DELETE" ? "<br>Un formulaire HTML n'envoie que GET ou POST : c'est pourquoi la suppression est déclarée en POST." : ""}</div></div>`;
      } else {
        v.innerHTML = `<div class="verdict ko">${icon("x")}<div><b>404 Not Found</b> · aucune route ne correspond à <code>${esc(path)}</code>${strict && /\/advertisement\/[^/\d]+$/.test(path) && path !== "/advertisement/new" ? " (la contrainte <code>\\d+</code> refuse les lettres)" : ""}.</div></div>`;
      }
    }
    [P, M, req].forEach((x) => x.addEventListener("input", evalr));
    el.querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => { P.value = b.dataset.p; M.value = b.dataset.m; evalr(); }));
    evalr();
  }

  /* =========================================================
     4. Formulaire et validation
     ========================================================= */
  function validator(el) {
    const ids = { t: nid("f"), d: nid("f"), p: nid("f"), l: nid("f"), c: nid("f") };
    el.innerHTML = shell("validator", `
      <div class="w-body w-grid">
        <form class="demo-form" novalidate>
          <div class="field" data-fd="title"><label for="${ids.t}">Titre</label><input class="input" id="${ids.t}" value="Vélo VTT" data-min="10" data-max="100" data-req><span class="cnt-hint"></span><span class="err"></span></div>
          <div class="field" data-fd="description"><label for="${ids.d}">Description</label><textarea class="input" id="${ids.d}" rows="3" data-min="20" data-max="1000" data-req>Très bon état, pneus neufs et freins révisés.</textarea><span class="cnt-hint"></span><span class="err"></span></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <div class="field" data-fd="price"><label for="${ids.p}">Prix (€)</label><input class="input" id="${ids.p}" value="250" inputmode="numeric" data-num data-req><span class="err"></span></div>
            <div class="field" data-fd="location"><label for="${ids.l}">Ville</label><input class="input" id="${ids.l}" value="Reims" data-min="2" data-max="100" data-req><span class="err"></span></div>
          </div>
          <div class="field" data-fd="category"><label for="${ids.c}">Catégorie</label><select class="select" id="${ids.c}" data-req><option value="">Choisir une catégorie</option><option>Sports et loisirs</option><option>Maison</option><option>Multimédia</option></select><span class="err"></span></div>
          <div class="err" data-global style="font-size:14px"></div>
          <button class="btn btn-primary" type="submit">${icon("send")}Créer l'annonce</button>
        </form>
        <div style="display:flex;flex-direction:column;gap:10px">
          <div class="toggles">
            <label class="tg"><input type="checkbox" data-html><span>Validation HTML dans le navigateur<small>required, minlength, maxlength, min</small></span></label>
            <label class="tg"><input type="checkbox" data-csrf checked><span>Jeton CSRF valide<small>champ caché _token</small></span></label>
          </div>
          <div class="net" data-log aria-live="polite"><span class="d">Le journal des requêtes s'affiche ici.</span></div>
          <p style="margin:0;font-size:14px;color:var(--muted)">La catégorie vide déclenche <code>NotNull</code> : pense à <code>#[Assert\NotNull]</code> sur <code>$category</code>, sinon c'est la base qui refuserait la ligne.</p>
        </div>
      </div>`);
    const form = el.querySelector("form"), log = el.querySelector("[data-log]");
    const FR = { blank: "Cette valeur ne doit pas être vide.", null: "Cette valeur ne doit pas être nulle.", short: (n) => `Cette chaîne est trop courte. Elle doit avoir au minimum ${n} caractères.`, long: (n) => `Cette chaîne est trop longue. Elle doit avoir au maximum ${n} caractères.`, int: "Veuillez saisir un nombre entier.", pos: "Cette valeur doit être supérieure ou égale à zéro." };
    const HTML5 = { req: "Veuillez renseigner ce champ.", sel: "Veuillez sélectionner un élément dans la liste.", short: (n, c) => `Veuillez allonger ce texte pour qu'il comporte au moins ${n} caractères. Il en compte actuellement ${c}.`, min: "La valeur doit être supérieure ou égale à 0." };
    function counters() { form.querySelectorAll("[data-min]").forEach((i) => { const h = i.parentElement.querySelector(".cnt-hint"); if (h) h.textContent = `${i.value.trim().length} / ${i.dataset.max}`; }); }
    form.addEventListener("input", counters);
    function clear() { form.querySelectorAll(".field").forEach((f) => { f.classList.remove("has-err"); f.querySelector(".err").textContent = ""; }); el.querySelector("[data-global]").style.display = "none"; }
    function setErr(fd, msg) { const f = form.querySelector(`[data-fd="${fd}"]`); f.classList.add("has-err"); f.querySelector(".err").textContent = msg; }
    form.addEventListener("submit", (e) => {
      e.preventDefault(); clear();
      const html = el.querySelector("[data-html]").checked, csrf = el.querySelector("[data-csrf]").checked;
      const val = (fd) => form.querySelector(`[data-fd="${fd}"] .input, [data-fd="${fd}"] .select`).value;
      if (html) {
        for (const fd of ["title", "description", "price", "location", "category"]) {
          const i = form.querySelector(`[data-fd="${fd}"] .input, [data-fd="${fd}"] .select`); const v = i.value;
          let m = null;
          if (!v.trim()) m = fd === "category" ? HTML5.sel : HTML5.req;
          else if (i.dataset.min && v.length < +i.dataset.min) m = HTML5.short(i.dataset.min, v.length);
          else if (fd === "price" && +v < 0) m = HTML5.min;
          if (m) { setErr(fd, m); i.focus(); log.innerHTML = `<span class="d">Aucune requête envoyée : le navigateur bloque la soumission tant que « ${esc(fd)} » est invalide.</span>`; return; }
        }
      }
      const lines = [`<span class="m">POST</span> /advertisement/new`];
      if (!csrf) {
        const g = el.querySelector("[data-global]"); g.textContent = "Le jeton CSRF est invalide. Veuillez renvoyer le formulaire."; g.style.display = "block";
        lines.push(`<span class="s">422</span> Unprocessable Content · erreur globale du formulaire (jeton CSRF)`);
        log.innerHTML = lines.join("<br>"); return;
      }
      let n = 0;
      const chk = (fd, min, max) => { const v = val(fd).trim(); if (!v) { setErr(fd, FR.blank); n++; } else if (v.length < min) { setErr(fd, FR.short(min)); n++; } else if (v.length > max) { setErr(fd, FR.long(max)); n++; } };
      chk("title", 10, 100); chk("description", 20, 1000); chk("location", 2, 100);
      const p = val("price").trim();
      if (!p) { setErr("price", FR.null); n++; } else if (!/^-?\d+$/.test(p)) { setErr("price", FR.int); n++; } else if (+p < 0) { setErr("price", FR.pos); n++; }
      if (!val("category")) { setErr("category", FR.null); n++; }
      if (n) {
        lines.push(`<span class="s">422</span> Unprocessable Content · ${n} erreur(s) de validation`, `<span class="d">render() a détecté un formulaire soumis invalide et renvoie 422 avec les messages.</span>`);
      } else {
        lines.push(`<span class="d">persist() + flush() · Timestampable remplit createdAt</span>`, `<span class="d">INSERT INTO advertisement (title, description, price, location, category_id, created_at, …)</span>`, `<span class="s">303</span> See Other · Location: /advertisement/501`, `<span class="m">GET</span> /advertisement/501 <span class="s">200</span>`);
        UI.toast("Annonce créée : redirection 303 puis GET");
      }
      log.innerHTML = lines.join("<br>");
    });
    counters();
  }

  /* =========================================================
     5. Profileur N+1
     ========================================================= */
  function nplus1(el) {
    // données déterministes : 500 annonces, 24 catégories, 11 propriétaires
    let s = 42; const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
    const ADS = Array.from({ length: 500 }, (_, i) => ({ id: 500 - i, cat: 1 + Math.floor(rnd() * 24), owner: 1 + Math.floor(rnd() * 11) }));
    const sId = nid("pag"), pgId = nid("page");
    el.innerHTML = shell("nplus1", `
      <div class="w-body prof">
        <div>
          <div class="qcount"><span data-q>0</span><small>requêtes SQL pour afficher la page</small></div>
          <div class="qbars" data-bars></div>
          <div class="toggles" style="margin-top:16px">
            <label class="tg"><input type="checkbox" data-join><span>Jointure + addSelect('c')<small>catégorie hydratée</small></span></label>
            <label class="tg"><input type="checkbox" data-owner><span>Afficher le prénom du propriétaire<small>chapitre sécurité</small></span></label>
            <label class="tg"><input type="checkbox" data-jowner><span>Jointure + addSelect('o')<small>propriétaire hydraté</small></span></label>
          </div>
          <div class="field" style="margin-top:14px"><label for="${sId}">Pagination</label>
            <select class="select" id="${sId}"><option value="none">Aucune : 500 annonces affichées</option><option value="array">KnpPaginator sur un tableau (getResult)</option><option value="query">KnpPaginator sur la Query</option></select></div>
          <div class="field" style="margin-top:10px" data-pagebox><label for="${pgId}">Page <span data-pl>1</span> / 34</label><input id="${pgId}" type="range" min="1" max="34" value="1"></div>
        </div>
        <div><div class="sql" data-sql></div><div data-v style="margin-top:10px"></div></div>
      </div>`);
    const $ = (q) => el.querySelector(q);
    function compute() {
      const join = $("[data-join]").checked, owner = $("[data-owner]").checked, jowner = $("[data-jowner]").checked;
      const mode = $("#" + sId).value, page = +$("#" + pgId).value;
      $("[data-pagebox]").style.display = mode === "none" ? "none" : ""; $("[data-pl]").textContent = page;
      const shown = mode === "none" ? ADS : ADS.slice((page - 1) * 15, page * 15);
      const fetched = mode === "query" ? shown.length : 500;
      const q = [];
      const sel = ["a0_.*"]; let from = "advertisement a0_";
      if (join) { sel.push("c1_.*"); from += " INNER JOIN category c1_ ON a0_.category_id = c1_.id"; }
      if (owner && jowner) { sel.push("u2_.*"); from += ' INNER JOIN "user" u2_ ON a0_.owner_id = u2_.id'; }
      if (mode === "query") q.push(`<b>SELECT</b> COUNT(DISTINCT a0_.id) <b>FROM</b> ${from}`);
      q.push(`<b>SELECT</b> ${sel.join(", ")} <b>FROM</b> ${from} <b>ORDER BY</b> a0_.created_at <b>DESC</b>${mode === "query" ? ` <b>LIMIT</b> 15 <b>OFFSET</b> ${(page - 1) * 15}` : ""}`);
      const lazyC = join ? [] : [...new Set(shown.map((a) => a.cat))];
      lazyC.forEach((c) => q.push(`<b>SELECT</b> t0.id, t0.name <b>FROM</b> category t0 <b>WHERE</b> t0.id = ${c} <em>← chargement paresseux</em>`));
      const lazyO = owner && !jowner ? [...new Set(shown.map((a) => a.owner))] : [];
      lazyO.forEach((o) => q.push(`<b>SELECT</b> t0.id, t0.email, t0.firstname <b>FROM</b> "user" t0 <b>WHERE</b> t0.id = ${o} <em>← chargement paresseux</em>`));
      $("[data-q]").textContent = q.length;
      $("[data-sql]").innerHTML = q.slice(0, 40).map((x, i) => `<div><em>#${i + 1}</em> ${x}</div>`).join("") + (q.length > 40 ? `<div><em>… et ${q.length - 40} autres</em></div>` : "");
      const best = mode === "query" ? 2 : 1;
      const mx = Math.max(q.length, 30);
      $("[data-bars]").innerHTML = `
        <div><span>requêtes</span><i style="width:${(q.length / mx) * 100}%" class="${q.length <= best ? "good" : ""}"></i><b>${q.length}</b></div>
        <div><span>hydratées</span><i style="width:${(fetched / 500) * 100}%" class="${fetched === shown.length ? "good" : ""}"></i><b>${fetched}</b></div>
        <div><span>affichées</span><i style="width:${(shown.length / 500) * 100}%" class="good"></i><b>${shown.length}</b></div>`;
      const tips = [];
      if (lazyC.length) tips.push(`${lazyC.length} requête(s) de catégorie : une par catégorie <em>distincte</em> (l'identity map de Doctrine évite les doublons).`);
      if (lazyO.length) tips.push(`${lazyO.length} requête(s) de propriétaire : joins aussi <code>a.owner</code>.`);
      if (mode === "array") tips.push(`Les 500 lignes sont chargées puis découpées en PHP : passe une <code>Query</code> au paginateur.`);
      if (mode === "none") tips.push(`500 annonces sur une seule page : il faut paginer.`);
      $("[data-v]").innerHTML = tips.length ? `<div class="verdict ko">${icon("alert")}<div>${tips.join("<br>")}</div></div>` : `<div class="verdict ok">${icon("check")}<div><b>Optimal.</b> Un COUNT pour le total, une requête pour la page, tout est hydraté d'un coup.</div></div>`;
    }
    el.querySelectorAll("input, select").forEach((x) => x.addEventListener("input", compute));
    compute();
  }

  /* =========================================================
     6. Pipeline GitLab CI
     ========================================================= */
  function pipeline(el) {
    const OPTS = [["tags", "Le runner porte les tags php8.4 et composer", true], ["sass", "Le job lance bin/console sass:build", true], ["stan", "Une erreur PHPStan s'est glissée", false], ["test", "Un test Codeception échoue", false]];
    el.innerHTML = shell("pipeline", `
      <div class="w-body w-grid">
        <div style="display:flex;flex-direction:column;gap:12px">
          <div class="toggles">${OPTS.map(([k, l, v]) => `<label class="tg"><input type="checkbox" data-o="${k}" ${v ? "checked" : ""}><span>${l}</span></label>`).join("")}</div>
          <button type="button" class="btn btn-primary" data-push>${icon("rocket")}git push origin main</button>
          <div data-v></div>
        </div>
        <div class="pipe" data-pipe></div>
      </div>`);
    let busy = false;
    el.querySelector("[data-push]").addEventListener("click", async () => {
      if (busy) return; busy = true;
      const o = Object.fromEntries([...el.querySelectorAll("[data-o]")].map((i) => [i.dataset.o, i.checked]));
      const steps = [
        ["Pipeline créé pour le commit poussé sur main", true],
        ["Job test : recherche d'un runner avec les tags php8.4, composer", o.tags, "Job bloqué en « pending » : aucun runner en ligne ne possède tous les tags demandés."],
        ["Runner symfony-for-sale (shell) : récupération du dépôt", true],
        ["composer install --no-interaction --no-progress", true],
        ["bin/console sass:build", o.sass ? true : null],
        ["composer test · test:phpcs", true],
        ["composer test · test:phpstan", !o.stan, "Call to an undefined method App\\Entity\\Advertisement::getTitel()."],
        ["composer test · test:twigcs et test:yaml", true],
        ["composer test · test:codeception", o.sass && !o.test, !o.sass ? "Built Sass CSS file does not exist : sass:build n'a pas été lancé, les pages plantent." : "ListCest:listIsPaginated échoue : 14 éléments trouvés au lieu de 15."],
        ["Artefacts : tests/_output/ (sans .gitignore)", "artifact"]
      ];
      const pipe = el.querySelector("[data-pipe]"), v = el.querySelector("[data-v]"); v.innerHTML = "";
      pipe.innerHTML = steps.map((s, i) => `<div class="stage-row" data-i="${i}">${icon("minus")}<span>${esc(s[0])}</span><span class="t">en attente</span></div>`).join("");
      let failed = null;
      for (let i = 0; i < steps.length; i++) {
        const [label, ok, why] = steps[i], row = pipe.querySelector(`[data-i="${i}"]`);
        const set = (cls, ic, t) => { row.className = "stage-row " + cls; row.firstElementChild.outerHTML = icon(ic); row.querySelector(".t").textContent = t; };
        if (ok === "artifact") { if (failed) { set("run", "loader", "…"); await wait(300); set("ok", "check", "envoyés"); } else set("skip", "minus", "when: on_failure"); continue; }
        if (failed || ok === null) { set("skip", "minus", ok === null ? "absent du script" : "non exécuté"); continue; }
        set("run", "loader", "…"); await wait(i === 1 && !ok ? 900 : 380);
        if (ok) set("ok", "check", "ok"); else { set("ko", "x", i === 1 ? "pending" : "échec"); failed = [label, why, i === 1]; }
      }
      v.innerHTML = !failed ? `<div class="verdict ok">${icon("check")}<div><b>Pipeline réussi.</b> Le badge passe au vert.</div></div>`
        : failed[2] ? `<div class="verdict ko">${icon("clock")}<div><b>Pipeline bloqué.</b> ${esc(failed[1])}</div></div>`
          : `<div class="verdict ko">${icon("x")}<div><b>Pipeline en échec.</b> ${esc(failed[1])}${steps[9] ? "<br>Les captures HTML de Codeception sont téléchargeables dans les artefacts." : ""}</div></div>`;
      busy = false;
    });
  }

  /* =========================================================
     7. Thème Bootstrap
     ========================================================= */
  const hex2rgb = (h) => { const x = h.replace("#", ""); return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16)); };
  const lum = (h) => { const c = hex2rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const A = lum(a), B = lum(b); return (Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05); };
  const tint = (h, w) => "#" + hex2rgb(h).map((v) => Math.round(v + (255 - v) * w).toString(16).padStart(2, "0")).join("");
  function theme(el) {
    const PRESETS = [["Marine", "#1f3a5f", "#4d6a6d", "#e07a5f"], ["Forêt", "#2d4a3e", "#6b705c", "#f2c14e"], ["Prune", "#4a2c40", "#7d6b7d", "#f08a4b"]];
    const ids = { p: nid("c"), s: nid("c"), a: nid("c") };
    el.innerHTML = shell("theme", `
      <div class="w-body w-grid">
        <div style="display:flex;flex-direction:column;gap:12px">
          <div style="display:flex;gap:14px;flex-wrap:wrap">
            <label class="field swatch" for="${ids.p}"><input type="color" id="${ids.p}" value="#1f3a5f"><span>$primary</span></label>
            <label class="field swatch" for="${ids.s}"><input type="color" id="${ids.s}" value="#4d6a6d"><span>$secondary</span></label>
            <label class="field swatch" for="${ids.a}"><input type="color" id="${ids.a}" value="#e07a5f"><span>accent1</span></label>
          </div>
          <div class="chips">${PRESETS.map((p, i) => `<button type="button" class="chip" data-pr="${i}"><span style="width:14px;height:14px;border-radius:4px;background:${p[1]}"></span>${p[0]}</button>`).join("")}</div>
          <div class="bs-prev" data-prev></div>
          <div data-contrast style="font-size:14px;color:var(--muted)"></div>
        </div>
        <div data-scss></div>
      </div>`);
    const I = (k) => el.querySelector("#" + ids[k]);
    function draw() {
      const p = I("p").value, s = I("s").value, a = I("a").value;
      const onP = ratio(p, "#ffffff") >= 4.5 ? "#ffffff" : "#000000";
      const onA = ratio(a, "#ffffff") >= 4.5 ? "#ffffff" : "#000000";
      el.querySelector("[data-prev]").innerHTML = `
        <div class="bs-nav" style="background:${p};color:${onP}"><b style="color:${a}">Symfony For Sale</b><span>Annonces</span><span>Catégories</span><span>Mes annonces</span></div>
        <div class="bs-body">
          ${["Vélo de course rouge", "Canapé trois places", "Lampe de bureau vintage", "Table en chêne massif"].map((t, i) => `<div class="bs-item" style="background:${i % 2 ? "#fff" : tint(p, 0.8)}"><span>${t}</span><span style="display:flex;gap:6px"><span class="bs-badge" style="background:${s};color:${ratio(s, "#fff") >= 4.5 ? "#fff" : "#000"}">Maison</span><span class="bs-badge" style="background:${a};color:${onA}">Camille</span></span></div>`).join("")}
          <div><button class="bs-btn" style="background:${p};color:${onP}" type="button">Nouvelle annonce</button></div>
        </div>`;
      el.querySelector("[data-contrast]").innerHTML = `Texte sur <code>$primary</code> : ${onP === "#ffffff" ? "blanc" : "noir"}, contraste ${ratio(p, onP).toFixed(1)}:1 ${ratio(p, onP) >= 4.5 ? "(AA)" : "(insuffisant)"}. Bootstrap choisit lui-même la couleur de texte de <code>text-bg-*</code> avec <code>color-contrast()</code>.`;
      el.querySelector("[data-scss]").innerHTML = Kit.code("scss", "assets/styles/app.scss", `$primary: ${p};
$secondary: ${s};

$badge-font-size: 1rem;
$badge-font-weight: normal;

@import '../../vendor/twbs/bootstrap/scss/functions';
@import '../../vendor/twbs/bootstrap/scss/variables';
@import '../../vendor/twbs/bootstrap/scss/variables-dark';

$theme-colors: map-merge($theme-colors, ('accent1': ${a}));

@import '../../vendor/twbs/bootstrap/scss/bootstrap';

// la liste zébrée utilise bg-primary-subtle = tint-color($primary, 80%) = ${tint(p, 0.8)}`);
    }
    ["p", "s", "a"].forEach((k) => I(k).addEventListener("input", draw));
    el.querySelectorAll("[data-pr]").forEach((b) => b.addEventListener("click", () => { const pr = PRESETS[+b.dataset.pr]; I("p").value = pr[1]; I("s").value = pr[2]; I("a").value = pr[3]; draw(); }));
    draw();
  }

  /* =========================================================
     8. Voter
     ========================================================= */
  function voter(el) {
    const USERS = [["anon", "Visiteur anonyme"], ["owner", "user@example.com (auteur)"], ["other", "user2@example.com"], ["admin", "admin@example.com"]];
    const STATES = ["draft", "published", "closed", "archived"];
    const ATTR = ["VIEW", "EDIT", "DELETE", "PUBLISH", "CLOSE", "ARCHIVE", "LIKE"];
    let u = "other", st = "published", sel = "EDIT";
    el.innerHTML = shell("voter", `
      <div class="w-body" style="display:flex;flex-direction:column;gap:12px">
        <div><span class="field">Utilisateur connecté</span><div class="chips" data-u style="margin-top:6px"></div></div>
        <div><span class="field">État de l'annonce n°12 (propriétaire : user@example.com)</span><div class="chips" data-s style="margin-top:6px"></div></div>
        <div class="matrix" data-m></div>
        <div class="why" data-why></div>
      </div>`);
    function decide(a) {
      const logged = u !== "anon", owner = u === "owner";
      const can = { publish: st === "draft", republish: st === "archived", close: st === "published", archive: st === "published" };
      const r = (ok, why) => ({ ok, why });
      switch (a) {
        case "VIEW":
          if (st === "published") return r(true, "Annonce publiée : visible par tout le monde, même anonyme.");
          if (!owner) return r(false, `Annonce « ${st} » : seul l'auteur peut la voir.${u === "admin" ? " ROLE_ADMIN n'y change rien, le voter ne teste pas ce rôle." : ""}`);
          return st === "closed" ? r(false, "Annonce fermée : même l'auteur ne la voit plus.") : r(true, "L'auteur voit son annonce non publiée (brouillon ou archivée).");
        case "LIKE":
          if (!logged) return r(false, "Il faut être connecté pour aimer une annonce.");
          return owner ? r(false, "On ne peut pas aimer sa propre annonce.") : r(true, "Utilisateur connecté qui n'est pas l'auteur.");
      }
      if (!logged) return r(false, "Visiteur anonyme : le token ne contient pas de User, refus immédiat.");
      if (!owner) return r(false, `Seul le propriétaire peut ${a === "EDIT" ? "modifier" : a === "DELETE" ? "supprimer" : "changer l'état de"} l'annonce.${u === "admin" ? " ROLE_ADMIN ne suffit pas : le voter ne le teste pas." : ""}`);
      switch (a) {
        case "EDIT": return st === "closed" ? r(false, "Annonce fermée : plus de modification possible.") : r(true, "Propriétaire et annonce non fermée.");
        case "DELETE": return st === "draft" ? r(true, "Propriétaire et annonce en brouillon.") : r(false, `Suppression réservée aux brouillons (état actuel : ${st}).`);
        case "PUBLISH": return can.publish || can.republish ? r(true, `workflow->can(…, '${can.publish ? "publish" : "republish"}') est vrai.`) : r(false, `Ni publish ni republish possibles depuis « ${st} ».`);
        case "CLOSE": return can.close ? r(true, "workflow->can(…, 'close') : published → closed.") : r(false, `close part uniquement de « published » (état : ${st}).`);
        case "ARCHIVE": return can.archive ? r(true, "workflow->can(…, 'archive') : published → archived.") : r(false, `archive part uniquement de « published » (état : ${st}).`);
      }
    }
    function draw() {
      el.querySelector("[data-u]").innerHTML = USERS.map(([k, l]) => `<button type="button" class="chip ${k === u ? "on" : ""}" data-uk="${k}">${icon(k === "anon" ? "eye" : "user")}${l}</button>`).join("");
      el.querySelector("[data-s]").innerHTML = STATES.map((k) => `<button type="button" class="chip mono ${k === st ? "on" : ""}" data-sk="${k}">${k}</button>`).join("");
      el.querySelector("[data-m]").innerHTML = ATTR.map((a) => { const d = decide(a); return `<button type="button" class="cell ${d.ok ? "ok" : "ko"} ${a === sel ? "sel" : ""}" data-a="${a}"><b>${a}</b><span>${d.ok ? "ACCORDÉ" : "REFUSÉ"}</span></button>`; }).join("");
      const d = decide(sel);
      el.querySelector("[data-why]").innerHTML = `<div class="verdict ${d.ok ? "ok" : "ko"}">${icon(d.ok ? "check" : "x")}<div><code>is_granted('ADVERTISEMENT_${sel}', advertisement)</code> → <b>${d.ok ? "true" : "false"}</b><br>${esc(d.why)}</div></div>`;
      el.querySelectorAll("[data-uk]").forEach((b) => b.addEventListener("click", () => { u = b.dataset.uk; draw(); }));
      el.querySelectorAll("[data-sk]").forEach((b) => b.addEventListener("click", () => { st = b.dataset.sk; draw(); }));
      el.querySelectorAll("[data-a]").forEach((b) => b.addEventListener("click", () => { sel = b.dataset.a; draw(); }));
    }
    draw();
  }

  /* =========================================================
     9. Mot de passe
     ========================================================= */
  function password(el) {
    const a = nid("pw"), b = nid("pw");
    el.innerHTML = shell("password", `
      <div class="w-body w-grid">
        <div style="display:flex;flex-direction:column;gap:10px">
          <div class="field"><label for="${a}">Mot de passe</label><input class="input mono" id="${a}" type="password" autocomplete="new-password" value="azerty123"></div>
          <div class="field"><label for="${b}">Confirmation</label><input class="input mono" id="${b}" type="password" autocomplete="new-password" value="azerty12"></div>
          <label class="tg"><input type="checkbox" data-show><span>Afficher les caractères</span></label>
          <div class="meter"><i></i></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px"><ul class="checks" data-c></ul><div data-v></div></div>
      </div>`);
    const A = el.querySelector("#" + a), B = el.querySelector("#" + b);
    function draw() {
      const v = A.value;
      const rules = [
        ["Au moins 10 caractères", v.length >= 10, "minLength: 10"],
        ["Minuscules et majuscules", /[a-z]/.test(v) && /[A-Z]/.test(v), "requireCaseDiff"],
        ["Au moins un chiffre", /\d/.test(v), "requireNumbers"],
        ["Au moins un caractère spécial", /[^A-Za-z0-9]/.test(v), "requireSpecialCharacter"],
        ["Les deux saisies sont identiques", v === B.value && !!v, "RepeatedType"]
      ];
      const n = rules.filter((r) => r[1]).length;
      el.querySelector("[data-c]").innerHTML = rules.map(([l, ok, k]) => `<li class="${ok ? "ok" : "ko"}">${icon(ok ? "check" : "x")}<span>${l}</span><span class="st">${k}</span></li>`).join("");
      const bar = el.querySelector(".meter i"); bar.style.width = (n / rules.length) * 100 + "%"; bar.style.background = n === 5 ? "var(--good)" : n >= 3 ? "var(--warn)" : "var(--bad)";
      el.querySelector("[data-v]").innerHTML = n === 5 ? `<div class="verdict ok">${icon("check")}<div>Accepté : le contrôleur hache le mot de passe puis appelle <code>setPassword()</code>. Le champ <code>plainPassword</code> n'est pas mappé.</div></div>` : `<div class="verdict ko">${icon("x")}<div>Refusé côté serveur : le formulaire est réaffiché (422) avec les messages.</div></div>`;
    }
    [A, B].forEach((x) => x.addEventListener("input", draw));
    el.querySelector("[data-show]").addEventListener("change", (e) => { A.type = B.type = e.target.checked ? "text" : "password"; });
    draw();
  }

  /* =========================================================
     10. Likes (Live Component)
     ========================================================= */
  function likes(el) {
    const ADS = [{ id: 12, t: "Vélo de course", c: "Sports", owner: "user", likes: new Set(["x1", "x2", "user2"]), base: 9 }, { id: 37, t: "Canapé trois places", c: "Maison", owner: "user2", likes: new Set(["user"]), base: 3 }, { id: 58, t: "Lampe de bureau", c: "Maison", owner: "x1", likes: new Set(), base: 26 }];
    let me = "user";
    el.innerHTML = shell("likes", `
      <div class="w-body" style="display:flex;flex-direction:column;gap:12px">
        <div class="chips" data-u></div>
        <div class="ads" data-ads></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button type="button" class="btn btn-s" data-force>${icon("zap")}Appeler toggleLike sur l'annonce 12 quand même</button><span style="font-size:13px;color:var(--muted)">simule un appel forgé à la main</span></div>
        <div class="net" data-net aria-live="polite"><span class="d">Requêtes du Live Component…</span></div>
      </div>`);
    const net = el.querySelector("[data-net]");
    const log = (h) => { if (net.querySelector(".d") && net.children.length === 1) net.innerHTML = ""; net.insertAdjacentHTML("beforeend", `<div>${h}</div>`); net.scrollTop = net.scrollHeight; };
    const count = (a) => a.base + a.likes.size;
    function can(a) { return me !== "anon" && a.owner !== me; }
    function draw() {
      el.querySelector("[data-u]").innerHTML = [["anon", "Anonyme"], ["user", "user@example.com"], ["user2", "user2@example.com"]].map(([k, l]) => `<button type="button" class="chip ${k === me ? "on" : ""}" data-uk="${k}">${icon(k === "anon" ? "eye" : "user")}${l}</button>`).join("");
      el.querySelector("[data-ads]").innerHTML = ADS.map((a) => {
        const liked = me !== "anon" && a.likes.has(me);
        const heart = `${icon(liked ? "heartf" : "heart")}<span>${count(a)}</span>`;
        const btn = me === "anon" ? `<span class="heart static" title="Anonyme : nombre seulement">${heart}</span>`
          : can(a) ? `<button type="button" class="heart ${liked ? "liked" : ""}" data-like="${a.id}" aria-pressed="${liked}" aria-label="${liked ? "Retirer le like" : "Aimer"} : ${a.t}">${heart}</button>`
            : `<span class="heart static ${liked ? "liked" : ""}" title="Voter LIKE : refusé (auteur)">${heart}</span>`;
        return `<div class="ad"><div class="ph">${icon("tag")}</div><b>${a.t}</b><small>${a.c} · par ${a.owner === "user" ? "user@example.com" : a.owner === "user2" ? "user2@example.com" : "Camille"}</small><div class="row"><small>#${a.id}</small>${btn}</div></div>`;
      }).join("");
      el.querySelectorAll("[data-uk]").forEach((b) => b.addEventListener("click", () => { me = b.dataset.uk; draw(); }));
      el.querySelectorAll("[data-like]").forEach((b) => b.addEventListener("click", () => toggle(+b.dataset.like)));
    }
    function toggle(id, forced) {
      const a = ADS.find((x) => x.id === id);
      log(`<span class="m">POST</span> /_components/AdvertisementLikes/toggleLike <span class="d">props: {advertisement: ${id}}</span>`);
      if (!can(a)) { log(`<span class="m">403</span> AccessDeniedException <span class="d">: isGranted('ADVERTISEMENT_LIKE') revérifié dans la LiveAction</span>`); if (forced) UI.toast("Refusé : le droit est revérifié côté serveur"); return; }
      a.likes.has(me) ? a.likes.delete(me) : a.likes.add(me);
      log(`<span class="s">200</span> <span class="d">flush() puis nouveau rendu HTML du composant (${count(a)} likes)</span>`);
      draw();
      const b = el.querySelector(`[data-like="${id}"]`); if (b) { b.classList.add("pop"); b.focus(); }
    }
    el.querySelector("[data-force]").addEventListener("click", () => toggle(12, true));
    draw();
  }

  /* =========================================================
     11. Workflow
     ========================================================= */
  function workflow(el) {
    const TR = { publish: ["draft", "published"], close: ["published", "closed"], archive: ["published", "archived"], republish: ["archived", "published"] };
    let st = "draft", deleted = false;
    el.innerHTML = shell("workflow", `
      <div class="w-body" style="display:flex;flex-direction:column;gap:12px">
        <div class="tbl" style="margin:0;padding:8px;background:var(--panel)">
        <svg class="wf-svg" viewBox="0 0 660 270" role="img" aria-label="Machine à états : draft, published, closed, archived">
          <defs><marker id="wfar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="currentColor"/></marker></defs>
          <g class="edge" data-e="publish"><path d="M150 135 H250" marker-end="url(#wfar)" style="color:var(--line-2)"/><text x="200" y="124" text-anchor="middle">publish</text></g>
          <g class="edge" data-e="close"><path d="M390 118 C430 70 450 60 490 58" marker-end="url(#wfar)"/><text x="425" y="70" text-anchor="middle">close</text></g>
          <g class="edge" data-e="archive"><path d="M390 152 C430 200 450 210 490 212" marker-end="url(#wfar)"/><text x="428" y="214" text-anchor="middle">archive</text></g>
          <g class="edge" data-e="republish"><path d="M500 236 C420 266 360 250 330 162" marker-end="url(#wfar)"/><text x="402" y="262" text-anchor="middle">republish</text></g>
          ${[["draft", 20, 110, "brouillon"], ["published", 255, 110, "publiée"], ["closed", 495, 32, "fermée · final"], ["archived", 495, 186, "archivée"]].map(([k, x, y, fr]) => `<g class="place" data-pl="${k}"><rect x="${x}" y="${y}" width="135" height="54" rx="12"/><text x="${x + 67.5}" y="${y + 25}" text-anchor="middle">${k}</text><text class="fr" x="${x + 67.5}" y="${y + 43}" text-anchor="middle">${fr}</text></g>`).join("")}
        </svg></div>
        <div class="wf-actions" data-act></div>
        <div class="wf-log" data-log aria-live="polite"></div>
      </div>`, `<button type="button" class="btn btn-ghost btn-s" data-reset>${icon("refresh")}Nouvelle annonce</button>`);
    el.querySelectorAll(".edge path").forEach((p) => { p.style.color = ""; p.setAttribute("marker-end", "url(#wfar)"); });
    const logEl = el.querySelector("[data-log]");
    const log = (t) => { logEl.insertAdjacentHTML("beforeend", `<div>${t}</div>`); logEl.scrollTop = logEl.scrollHeight; };
    const canT = (t) => !deleted && TR[t][0] === st;
    async function apply(t) {
      if (!canT(t)) return;
      const [from, to] = TR[t];
      log(`<span style="color:#f4c36b">apply($ad, '${t}')</span>`);
      for (const ev of ["guard", "leave", "transition", "enter", "entered", "completed", "announce"]) {
        log(`&nbsp;&nbsp;workflow.advertisement.${ev}${ev === "leave" ? "." + from : ev === "enter" || ev === "entered" ? "." + to : ev === "guard" || ev === "transition" || ev === "completed" ? "." + t : ""}`);
        if (ev === "enter") { st = to; draw(); }
        await wait(70);
      }
      log(`<span style="color:#8fdca9">→ state = '${to}' · flush()</span>`);
    }
    function draw() {
      el.querySelectorAll("[data-pl]").forEach((g) => { g.classList.toggle("on", !deleted && g.dataset.pl === st); g.classList.toggle("gone", deleted && g.dataset.pl === st); });
      el.querySelectorAll("[data-e]").forEach((g) => g.classList.toggle("can", canT(g.dataset.e)));
      el.querySelector("[data-act]").innerHTML = deleted ? `<span class="pill">Annonce supprimée</span>`
        : Object.keys(TR).map((t) => `<button type="button" class="btn btn-s ${canT(t) ? "btn-ink" : ""}" data-t="${t}" ${canT(t) ? "" : "disabled"}>${t}</button>`).join("")
        + `<button type="button" class="btn btn-s" data-edit ${st === "closed" ? "disabled" : ""}>${icon("form")}Modifier</button>`
        + `<button type="button" class="btn btn-s" data-del ${st === "draft" ? "" : "disabled"} style="${st === "draft" ? "border-color:var(--bad);color:var(--bad)" : ""}">${icon("x")}Supprimer</button>`;
      el.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => apply(b.dataset.t)));
      const e = el.querySelector("[data-edit]"); if (e) e.addEventListener("click", () => { log("Modification autorisée : l'annonce n'est pas fermée."); UI.toast("Formulaire d'édition ouvert"); });
      const d = el.querySelector("[data-del]"); if (d) d.addEventListener("click", () => { deleted = true; log(`<span style="color:#ff8f80">remove($ad) · flush() — brouillon supprimé</span>`); draw(); });
    }
    el.querySelector("[data-reset]").addEventListener("click", () => { st = "draft"; deleted = false; logEl.innerHTML = ""; log("new Advertisement() → initial_marking : draft"); draw(); });
    log("new Advertisement() → initial_marking : draft");
    draw();
  }

  const W = { terminal, commit, router, validator, nplus1, pipeline, theme, voter, password, likes, workflow };
  function mountAll(root) {
    root.querySelectorAll("[data-w]").forEach((el) => {
      const f = W[el.dataset.w]; if (!f || el.dataset.mounted) return;
      el.dataset.mounted = "1";
      try { f(el); } catch (e) { console.error(e); el.innerHTML = `<div class="verdict ko">${icon("alert")}<div>Ce simulateur n'a pas pu démarrer.</div></div>`; }
    });
  }
  window.Widgets = { mountAll, META, list: Object.keys(W) };
})();
