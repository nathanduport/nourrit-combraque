/* =========================================================
   Application : routeur, pages, progression, palette
   ========================================================= */
(function () {
  const { esc, icon } = Kit;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (q, r = document) => r.querySelector(q);
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const main = $("#main");
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem("nc-" + k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("nc-" + k, JSON.stringify(v)); } catch (e) {} }
  };
  const fold = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const strip = (h) => { const d = document.createElement("div"); d.innerHTML = h; return d.textContent; };

  /* ---------------- toast ---------------- */
  let toastT = 0;
  window.UI = {
    toast(msg) {
      const t = $("#toast"); t.textContent = msg; t.classList.add("show");
      clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600);
    }
  };

  /* ---------------- progression ---------------- */
  const readSet = () => new Set(store.get("read", []));
  function markRead(id) { const s = readSet(); if (s.has(id)) return; s.add(id); store.set("read", [...s]); const a = $(`.side a[data-ch="${id}"] .ok`); if (a) a.innerHTML = icon("check"); }
  const chIndex = (id) => CHAPTERS.findIndex((c) => c.id === id);
  const hasWidget = (c) => c.sections.some((s) => /data-w="/.test(s.html));

  /* ---------------- cycle de vie des pages ---------------- */
  let cleanups = [];
  const onLeave = (f) => cleanups.push(f);
  function teardown() { cleanups.forEach((f) => { try { f(); } catch (e) {} }); cleanups = []; if (window.Quiz) Quiz.stop(); $("#readbar").style.width = "0"; }

  /* ---------------- routeur ---------------- */
  let firstRender = true;
  function parse() {
    const raw = location.hash.replace(/^#\/?/, "");
    const [path, qs] = raw.split("?");
    return { parts: path.split("/").filter(Boolean).map(decodeURIComponent), query: new URLSearchParams(qs || "") };
  }
  function route() {
    teardown();
    const { parts, query } = parse();
    const [p0, p1, p2] = parts;
    let nav = p0 || "home", title = "Symfony For Sale · révisions";
    closeMenu();
    if (!p0) home();
    else if (p0 === "cours" && p1 && CHAPTERS.some((c) => c.id === p1)) { chapter(p1, p2); nav = "cours"; title = CHAPTERS[chIndex(p1)].title + " · Symfony For Sale"; }
    else if (p0 === "cours") { courseIndex(); title = "Cours · Symfony For Sale"; }
    else if (p0 === "atelier") { atelier(p1); title = "Atelier · Symfony For Sale"; }
    else if (p0 === "memo") { memo(); title = "Mémo · Symfony For Sale"; }
    else if (p0 === "quiz") { main.innerHTML = '<div id="quizRoot"></div>'; Quiz.renderLobby($("#quizRoot"), { ch: query.get("ch") }); title = "Quiz · Symfony For Sale"; }
    else { home(); nav = "home"; }
    document.title = title;
    $$(".nav a").forEach((a) => { const on = a.dataset.nav === nav; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
    if (!(p0 === "cours" && p2) && !(p0 === "atelier" && p1)) window.scrollTo(0, 0);
    if (!firstRender) { const h = $("h1", main); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); } }
    firstRender = false;
  }
  addEventListener("hashchange", route);

  /* ================== ACCUEIL ================== */
  function ring(pct) {
    const C = 2 * Math.PI * 19, off = C * (1 - pct);
    return `<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19" fill="none" stroke="var(--line)" stroke-width="4"/><circle cx="22" cy="22" r="19" fill="none" stroke="${pct >= .75 ? "var(--good)" : "var(--accent)"}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/></svg>`;
  }
  function home() {
    const read = readSet(), last = store.get("last", null);
    const resume = last && CHAPTERS.some((c) => c.id === last) ? last : (CHAPTERS.find((c) => !read.has(c.id)) || CHAPTERS[0]).id;
    const W = Widgets.META;
    const pct = Math.round((read.size / CHAPTERS.length) * 100);
    main.innerHTML = `
      <section class="band hero"><div class="wrap">
        <div class="hero-grid">
          <div class="hero-copy">
            <span class="eyebrow">Programmation Web · S5 · Symfony 7.4</span>
            <h1>Révise <code>Symfony For Sale</code> en le <em>faisant tourner.</em></h1>
            <p class="lede">Le cours qui explique le TP de M. Cutrona en ${CHAPTERS.length} leçons : <strong>pourquoi</strong> chaque outil est utilisé, à quoi il sert et comment il fonctionne à l'intérieur, de Composer jusqu'au workflow des annonces. Chaque notion se manipule dans un simulateur, puis se vérifie au quiz.</p>
            <div class="hero-meta">
              <div class="metric"><b>${CHAPTERS.length}</b><span>leçons</span></div>
              <div class="metric"><b>${QUESTIONS.length}</b><span>questions</span></div>
              <div class="metric"><b>${Widgets.list.length}</b><span>simulateurs</span></div>
            </div>
            <div class="hero-actions">
              <a class="btn btn-primary" href="#/cours/${resume}">${read.size ? "Reprendre le cours" : "Commencer le cours"} <span class="arr">${icon("right")}</span></a>
              <a class="btn" href="#/quiz">Lancer le quiz</a>
            </div>
            <div class="course-progress"><div class="bar"><i style="width:${pct}%"></i></div><span>${read.size} / ${CHAPTERS.length} leçons lues</span></div>
          </div>
          <div class="hero-stage" style="${ART.style(0)}"><div data-journey aria-label="Parcours 3D d'une requête dans Symfony" role="region"></div></div>
        </div>
        <nav class="tabs" aria-label="Sections"><a class="on" href="#/">Leçons</a><a href="#/atelier">Atelier</a><a href="#/memo">Mémo</a><a href="#/quiz">Quiz</a></nav>
      </div></section>

      <section class="band lessons-band" aria-labelledby="h-route"><div class="wrap">
        <div class="sec-head"><div><h2 id="h-route">Le parcours</h2><p>Dans l'ordre du TP. L'anneau montre ta maîtrise au quiz, la coche signale une leçon lue jusqu'au bout.</p></div>
        <a class="btn" href="#/cours">${icon("list")}Vue d'ensemble</a></div>
        <ol class="route">${CHAPTERS.map((c, i) => {
          const m = Quiz.mastery(c.id), r = read.has(c.id);
          return `<li><a class="step ${r ? "done" : ""}" href="#/cours/${c.id}">
            <span class="step-art" style="${ART.style(i)}">${ART.html(i)}<span class="step-n">${String(i + 1).padStart(2, "0")}</span></span>
            <span class="step-body"><span class="step-k">Leçon ${i + 1}${hasWidget(c) || c.id === "categories" ? ` · ${c.id === "categories" ? "schéma 3D" : "simulateur"}` : ""}</span><h3>${esc(c.title)}</h3><p>${esc(c.short)}</p></span>
            <span class="step-side"><span class="pill">${Quiz.count(c.id)} q.</span><span class="ring" title="Maîtrise quiz : ${Math.round(m * 100)} %">${ring(m)}<span>${r ? icon("check") : ""}</span></span></span>
          </a></li>`;
        }).join("")}</ol>
      </div></section>

      <section class="band lab-band" aria-labelledby="h-lab"><div class="wrap">
        <div class="sec-head"><div><h2 id="h-lab">L'atelier</h2><p>Onze simulateurs pour casser les choses sans rien casser : un terminal, GrumPHP, le routeur, le profileur Doctrine, la CI, le voter, le workflow…</p></div>
        <a class="btn btn-on-dark" href="#/atelier">${icon("flask")}Ouvrir l'atelier</a></div>
        <div class="lab-grid">${Widgets.list.map((k) => `<a class="lab-card" href="#/atelier/${k}"><span class="lc-ico">${icon(W[k].icon)}</span><b>${W[k].title}</b><span>${W[k].sub}</span></a>`).join("")}</div>
      </div></section>

      <section class="band quiz-band" aria-labelledby="h-quiz"><div class="wrap qb-grid">
        <div>
          <h2 id="h-quiz">${QUESTIONS.length} questions pour l'examen.</h2>
          <p class="qb-lede">QCM, vrai ou faux, réponses libres, classements : séries, multiplicateur, records, et un mode qui ne rejoue que tes erreurs.</p>
          <div class="hero-actions"><a class="btn btn-ink" href="#/quiz">${icon("play")}Jouer maintenant</a><a class="btn btn-on-dark" href="#/memo">${icon("cards")}Réviser le mémo</a></div>
        </div>
        <div class="qb-modes">
          <div><b>Entraînement</b><span>Par chapitre, sans chrono</span></div>
          <div><b>Examen blanc</b><span>20 questions chronométrées</span></div>
          <div><b>Survie</b><span>3 vies, difficulté croissante</span></div>
          <div><b>Contre-la-montre</b><span>90 secondes chrono</span></div>
        </div>
      </div></section>
      ${footer()}`;
    const j = Scene3D.mountJourney($("[data-journey]", main));
    onLeave(() => j.destroy());
  }
  const footer = () => `<footer class="foot"><span>Révisions · TP « Symfony For Sale », Programmation Web S5</span><span>Ta progression reste dans ce navigateur. <kbd>Ctrl</kbd> <kbd>K</kbd> pour chercher.</span></footer>`;

  function tilt(els) {
    if (reduce || matchMedia("(hover: none)").matches) return;
    els.forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `perspective(700px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateZ(0)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* ================== COURS ================== */
  function courseIndex() {
    const read = readSet();
    main.innerHTML = `<div class="container">
      <div class="chapter-head"><div class="kicker">Cours</div><h1>Les ${CHAPTERS.length} leçons du TP</h1>
      <p class="lead">Chaque chapitre suit une partie du TP, mais n'en donne pas les réponses : il part d'une question (« pourquoi cet outil ? »), explique le problème résolu, le fonctionnement interne, les choix faits et les pièges, puis l'essentiel à retenir. Un simulateur accompagne les notions qui se manipulent.</p></div>
      <div class="tbl"><table><thead><tr><th>N°</th><th>Chapitre</th><th>Contenu</th><th>Quiz</th><th>Lu</th></tr></thead><tbody>
      ${CHAPTERS.map((c, i) => `<tr><td><b style="font-family:var(--mono)">${String(i + 1).padStart(2, "0")}</b></td><td><a href="#/cours/${c.id}"><b>${esc(c.title)}</b></a><br><span style="color:var(--muted);font-size:14px">${esc(c.short)}</span></td><td>${c.sections.length} sections${hasWidget(c) ? " · simulateur" : ""}${c.id === "categories" ? " · schéma 3D" : ""}</td><td>${Quiz.count(c.id)} q. · ${Math.round(Quiz.mastery(c.id) * 100)} %</td><td>${read.has(c.id) ? `<span style="color:var(--good)">${icon("check")}<span class="sr">lu</span></span>` : `<span style="color:var(--muted)">–</span>`}</td></tr>`).join("")}
      </tbody></table></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><a class="btn btn-primary" href="#/cours/${CHAPTERS[0].id}">${icon("book")}Commencer au chapitre 1</a><a class="btn" href="#/memo">${icon("cards")}Fiches mémo</a></div>
    </div>${footer()}`;
  }

  function chapter(id, secId) {
    const i = chIndex(id), c = CHAPTERS[i], prev = CHAPTERS[i - 1], next = CHAPTERS[i + 1];
    const read = readSet();
    store.set("last", id);
    main.innerHTML = `
      <div class="course">
        <aside class="side" aria-label="Chapitres">
          <button type="button" class="side-toggle" aria-expanded="false">${icon("list")}<span>Leçon ${i + 1} sur ${CHAPTERS.length}</span>${icon("down")}</button>
          <div class="side-card" style="${ART.style(i)}">${ART.html(i, true)}</div>
          <div class="side-meta"><b>Symfony For Sale</b><span>${read.size} / ${CHAPTERS.length} leçons lues</span><div class="bar"><i style="width:${Math.round((read.size / CHAPTERS.length) * 100)}%"></i></div></div>
          <h4>Leçons</h4>
          <ol>${CHAPTERS.map((x, k) => `<li><a href="#/cours/${x.id}" data-ch="${x.id}" class="${x.id === id ? "on" : ""}" ${x.id === id ? 'aria-current="page"' : ""}><span class="n">${String(k + 1).padStart(2, "0")}</span><span>${esc(x.title)}</span><span class="ok">${read.has(x.id) ? icon("check") : ""}</span></a></li>`).join("")}</ol>
        </aside>
        <article class="article">
          <header class="ch-head">
            <div class="crumbs"><a href="#/cours">Cours</a><span aria-hidden="true">/</span><span>Leçon ${i + 1}</span></div>
            <h1>${esc(c.title)}</h1>
            <p class="lead">${c.lead}</p>
            ${c.question ? `<p class="ch-question"><span>La question du chapitre</span>${c.question}</p>` : ""}
            <div class="meta"><span class="pill">${icon(c.icon)}${c.sections.length} sections</span><span class="pill">${Quiz.count(c.id)} questions</span>${hasWidget(c) ? `<span class="pill acc">${icon("beaker")}simulateur intégré</span>` : ""}</div>
          </header>
          <div class="prose">
            ${c.sections.map((s) => `<section id="sec-${s.id}" aria-labelledby="h-${s.id}"><h2 id="h-${s.id}">${esc(s.title)}</h2>${s.html}</section>`).join("")}
            ${c.todo && c.todo.length ? Kit.todo(c.id, c.todo) : ""}
            ${c.retenir && c.retenir.length ? `<div class="retenir"><h2>À retenir</h2><ul>${c.retenir.map((r) => `<li>${r}</li>`).join("")}</ul></div>` : ""}
          </div>
          <div class="ch-cta"><div><b>Teste-toi sur cette leçon</b><p>${Quiz.count(c.id)} questions, corrections détaillées.</p></div><a class="btn btn-primary" href="#/quiz?ch=${c.id}">${icon("quiz")}Quiz du chapitre</a></div>
          <nav class="ch-nav" aria-label="Chapitres voisins">
            ${prev ? `<a href="#/cours/${prev.id}"><span>${icon("left")} Précédent</span><b>${esc(prev.title)}</b></a>` : "<span></span>"}
            ${next ? `<a class="next" href="#/cours/${next.id}"><span>Suivant ${icon("right")}</span><b>${esc(next.title)}</b></a>` : `<a class="next" href="#/quiz"><span>Fin du cours ${icon("right")}</span><b>Passer l'examen blanc</b></a>`}
          </nav>
        </article>
        <nav class="toc" aria-label="Sur cette page"><b>Sur cette page</b>${c.sections.map((s) => `<a href="#/cours/${id}/${s.id}" data-toc="${s.id}">${esc(s.title)}</a>`).join("")}</nav>
      </div>`;
    const art = $(".article", main);
    // simulateurs, schéma 3D, todo
    Widgets.mountAll(art);
    const erd = $("[data-erd]", art);
    if (erd) { const e = Scene3D.mountERD(erd, $("[data-erd-panel]", art)); onLeave(() => e.destroy()); }
    initTodos(art);
    // menu mobile des chapitres
    const side = $(".side", main), tg = $(".side-toggle", side);
    tg.addEventListener("click", () => { const o = side.classList.toggle("open"); tg.setAttribute("aria-expanded", o); });
    // liens de la table des matières : défilement sans changer de page
    $$(".toc a", main).forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); goSection(a.dataset.toc); history.replaceState(null, "", a.getAttribute("href")); }));
    // scrollspy
    const links = Object.fromEntries($$("[data-toc]", main).map((a) => [a.dataset.toc, a]));
    const io = new IntersectionObserver((en) => {
      en.forEach((x) => { if (x.isIntersecting) { Object.values(links).forEach((l) => l.classList.remove("on")); const l = links[x.target.id.slice(4)]; if (l) l.classList.add("on"); } });
    }, { rootMargin: "-20% 0px -70% 0px" });
    $$(".prose > section", main).forEach((s) => io.observe(s));
    onLeave(() => io.disconnect());
    // barre de lecture et marquage « lu »
    const bar = $("#readbar");
    const onScroll = () => {
      const r = art.getBoundingClientRect(), total = r.height - innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
      bar.style.width = (p * 100).toFixed(1) + "%";
      if (p > .92) markRead(id);
    };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
    onLeave(() => removeEventListener("scroll", onScroll));
    if (secId) requestAnimationFrame(() => goSection(secId));
  }
  function goSection(sid) {
    const s = document.getElementById("sec-" + sid); if (!s) return;
    s.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    const h = $("h2", s); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  }

  function initTodos(root) {
    $$("[data-todo]", root).forEach((t) => {
      const key = "todo-" + t.dataset.todo, done = new Set(store.get(key, []));
      const boxes = $$("input[data-i]", t);
      const upd = () => {
        const n = boxes.filter((b) => b.checked).length;
        $(".cnt", t).textContent = `${n} / ${boxes.length}`;
        $(".todo-bar i", t).style.width = (n / boxes.length) * 100 + "%";
      };
      boxes.forEach((b) => {
        b.checked = done.has(+b.dataset.i);
        b.addEventListener("change", () => {
          b.checked ? done.add(+b.dataset.i) : done.delete(+b.dataset.i); store.set(key, [...done]); upd();
          if (b.checked && done.size === boxes.length) UI.toast("Travail du chapitre terminé");
        });
      });
      upd();
    });
  }

  /* ================== ATELIER ================== */
  function atelier(focus) {
    const W = Widgets.META;
    main.innerHTML = `<div class="container wide">
      <div class="chapter-head"><div class="kicker">Atelier</div><h1>Onze simulateurs</h1>
      <p class="lead">Ils reproduisent le comportement de Symfony, de Doctrine ou de GitLab pour que tu voies l'effet de chaque réglage. Les mêmes simulateurs sont intégrés dans les chapitres.</p></div>
      <nav class="lab-index" aria-label="Simulateurs">${Widgets.list.map((k) => `<a href="#/atelier/${k}" data-go="${k}"><span class="w-ico">${icon(W[k].icon)}</span><span>${W[k].title}<small>${W[k].sub}</small></span></a>`).join("")}</nav>
      ${Widgets.list.map((k) => { const ci = chIndex(W[k].ch); return `<section class="lab-sec" id="lab-${k}" aria-labelledby="lh-${k}"><h2 id="lh-${k}">${W[k].title}</h2><p>Chapitre ${ci + 1} · <a href="#/cours/${W[k].ch}">${esc(CHAPTERS[ci].title)}</a></p>${Kit.widget(k)}</section>`; }).join("")}
    </div>${footer()}`;
    Widgets.mountAll(main);
    $$("[data-go]", main).forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); history.replaceState(null, "", a.getAttribute("href")); jumpLab(a.dataset.go); }));
    if (focus) requestAnimationFrame(() => jumpLab(focus));
  }
  function jumpLab(k) {
    const s = document.getElementById("lab-" + k); if (!s) return;
    s.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    const h = $("h2", s); h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true });
  }

  /* ================== MÉMO ================== */
  const MEMO = [
    ["setup", "Créer le projet du TP", "<code>symfony new --version=7.4 --webapp symfony-for-sale</code>"],
    ["setup", "Lancer le serveur sans bloquer le terminal", "<code>symfony serve -d</code> (ou <code>composer start</code>, sans limite de durée)"],
    ["setup", "<code>install</code> ou <code>update</code> ?", "<code>install</code> respecte le <code>composer.lock</code>. <code>update</code> recalcule les versions et réécrit le lock."],
    ["outils", "Pourquoi un projet GitLab vide ?", "Sans README initial, l'historique de <code>symfony new</code> se pousse sans conflit."],
    ["outils", "Langue du code et de l'interface", "Code en anglais, interface utilisateur en français."],
    ["qualite", "PHP CS Fixer et PHPStan", "CS Fixer corrige la <b>forme</b> (@Symfony). PHPStan trouve les <b>erreurs de types</b> sans exécuter le code."],
    ["qualite", "Types de Conventional Commits", "build, ci, chore, docs, feat, fix, perf, refactor, revert, style, test. Forme : <code>type(portée): sujet</code>"],
    ["qualite", "Mots bloqués par git_blacklist", "<code>dump(</code> <code>var_dump(</code> <code>print_r(</code> <code>die(</code> <code>exit(</code> <code>exit;</code>"],
    ["qualite", "Scripts Composer du TP", "<code>start</code>, <code>test:phpcs</code>, <code>test:phpstan</code>, <code>test:twigcs</code>, <code>test:yaml</code>, <code>test:codeception</code>, <code>test</code>, <code>fix:*</code>, <code>fix</code>, <code>db</code>"],
    ["docker", "Fichier Compose de développement", "<code>compose.override.yaml</code>, fusionné automatiquement : ports exposés, Adminer, Mailpit."],
    ["docker", "Adminer et PostgreSQL", "Adminer sur <code>7080</code>, PostgreSQL sur <code>5432</code>, volume <code>votre_login_database_data</code>."],
    ["docker", "Tester la connexion à la base", "<code>bin/console dbal:run-sql \"SELECT 1\"</code>"],
    ["entites", "Champs d'Advertisement", "title (string 100), description (text), price (int), createdAt (datetime_immutable), updatedAt (nullable), location (string 100)"],
    ["entites", "Faire évoluer le schéma", "<code>make:entity</code> → <code>make:migration</code> → relire → <code>doctrine:migrations:migrate</code>"],
    ["entites", "Que fait <code>composer db</code> ?", "drop --if-exists, create, migrate, fixtures:load : une base propre avec 500 annonces."],
    ["controleurs", "Contraindre <code>{id}</code>", "<code>requirements: ['id' => '\\d+']</code> : <code>/advertisement/new</code> n'est plus capturée par show."],
    ["controleurs", "Charger l'entité de la route", "L'EntityValueResolver lit <code>{id}</code>, appelle <code>find()</code> et renvoie 404 si rien n'est trouvé."],
    ["controleurs", "Lien vers une route en Twig", "<code>path('app_advertisement_show', {id: advertisement.id})</code>"],
    ["formulaires", "Codes HTTP d'un formulaire", "Invalide : <b>422</b>. Réussi : redirection <b>303</b> (Post/Redirect/Get)."],
    ["formulaires", "Supprimer proprement", "Formulaire en POST + <code>csrf_token('delete' ~ id)</code> vérifié par <code>isCsrfTokenValid()</code>."],
    ["formulaires", "<code>persist()</code> dans edit ?", "Inutile : l'entité est déjà suivie par Doctrine, <code>flush()</code> suffit."],
    ["categories", "Côté propriétaire d'une relation", "Le ManyToOne (<code>Advertisement::$category</code>) qui porte la clé étrangère. L'autre côté a <code>mappedBy</code>."],
    ["categories", "Catégorie aléatoire par annonce", "<code>'category' => fn () => CategoryStory::getRandom('categories')</code> : la fonction est rappelée à chaque annonce."],
    ["performances", "Corriger le N+1", "<code>innerJoin('a.category', 'c')->addSelect('c')</code> : la catégorie est hydratée dans la même requête."],
    ["performances", "Paginer efficacement", "Passer la <code>Query</code> à KnpPaginator : COUNT + LIMIT/OFFSET, 15 lignes hydratées."],
    ["performances", "Lire <code>?page=3</code>", "<code>#[MapQueryParameter] int $page = 1</code>"],
    ["tests", "Base des tests", "SQLite en fichier, schéma par <code>doctrine:schema:create</code>, transaction annulée après chaque test (<code>cleanup: true</code>)."],
    ["tests", "Fournisseur de données Codeception", "Méthode <b>protected</b> + <code>#[DataProvider('nom')]</code> sur le test."],
    ["tests", "Lancer un seul groupe", "<code>vendor/bin/codecept run -g available</code>"],
    ["ci", "Runner du TP", "Exécuteur <code>shell</code> sur la VM, tags <code>php8.4</code> et <code>composer</code>."],
    ["ci", "Avant les tests en CI", "<code>composer install</code> puis <code>bin/console sass:build</code>, sinon les pages plantent."],
    ["ui", "Recherche insensible à la casse", "<code>LOWER(a.title) LIKE :search</code> avec <code>'%'.mb_strtolower($search).'%'</code>"],
    ["ui", "Ajouter une couleur de thème", "<code>map-merge($theme-colors, ('accent1': …))</code> avant d'importer Bootstrap."],
    ["securite", "Rôle de <code>supports()</code>", "Dire si le voter est concerné (attribut + sujet). <code>voteOnAttribute()</code> décide ensuite."],
    ["securite", "Protéger une action", "<code>#[IsGranted(AdvertisementVoter::EDIT, 'advertisement')]</code> : cacher le bouton ne suffit pas."],
    ["securite", "Propriétaire automatique", "<code>#[Gedmo\\Blameable(on: 'create')]</code> sur <code>owner</code>."],
    ["inscription", "Mot de passe à la création", "Champ <code>plainPassword</code> non mappé, haché par le contrôleur avec <code>hashPassword()</code>."],
    ["inscription", "E-mails en développement", "Mailpit (interface sur 8025), Messenger en <code>sync</code> pour dev et test."],
    ["inscription", "Bloquer les comptes non vérifiés", "Un écouteur <code>RequestEvent</code> redirige, sauf requêtes secondaires et routes exclues."],
    ["console", "Options de app:purge-registration", "<code>--days=N</code> (VALUE_REQUIRED, défaut 30), <code>--delete</code> et <code>--force</code> (VALUE_NONE)."],
    ["console", "Codes de retour", "<code>Command::SUCCESS</code> (0), <code>FAILURE</code> (1), <code>INVALID</code> (2)."],
    ["likes", "Qui peut aimer ?", "Un utilisateur connecté qui n'est pas l'auteur. L'anonyme ne voit que le nombre."],
    ["likes", "Live Component", "<code>#[LiveProp]</code> pour l'état, <code>#[LiveAction]</code> pour l'action, droit revérifié côté serveur."],
    ["workflow", "États et transitions", "draft →publish→ published →close→ closed (final) · published →archive→ archived →republish→ published"],
    ["workflow", "Tester puis appliquer", "<code>$workflow->can($ad, 'close')</code> puis <code>apply()</code>. En Twig : <code>workflow_can()</code>."]
  ];
  function memo() {
    const known = new Set(store.get("known", []));
    let filter = "all", hideKnown = false, order = MEMO.map((_, i) => i);
    const flipped = new Set();
    const CMDS = [
      ["symfony check:requirements", "Vérifier la machine"], ["symfony serve -d", "Serveur local en arrière-plan"], ["docker compose up -d", "Démarrer la base et Adminer"],
      ["bin/console make:entity", "Créer ou compléter une entité"], ["bin/console make:migration", "Générer la migration"], ["bin/console doctrine:migrations:migrate", "Exécuter les migrations"],
      ["bin/console make:crud", "Générer contrôleur, formulaire et gabarits"], ["bin/console debug:router", "Lister les routes"], ["bin/console router:match /url", "Trouver la route d'une URL"],
      ["bin/console importmap:require bootstrap", "Ajouter un paquet JS"], ["bin/console sass:build --watch", "Compiler le Sass en continu"], ["bin/console make:user", "Créer l'entité User"],
      ["bin/console make:security:form-login", "Formulaire de connexion"], ["bin/console make:registration-form", "Inscription + VerifyEmail"], ["bin/console make:voter", "Créer un voter"],
      ["bin/console make:command", "Créer une commande"], ["vendor/bin/codecept run -g available", "Tests de disponibilité"], ["composer test / composer fix", "Tout vérifier / tout corriger"]
    ];
    main.innerHTML = `<div class="container wide">
      <div class="chapter-head"><div class="kicker">Mémo</div><h1>Fiches à retourner</h1>
      <p class="lead">${MEMO.length} cartes pour vérifier que l'essentiel est su. Clique une carte pour voir la réponse, puis classe-la.</p></div>
      <div class="cards-ctrl">
        <select class="sel" data-f aria-label="Filtrer par chapitre"><option value="all">Tous les chapitres</option>${CHAPTERS.map((c, i) => `<option value="${c.id}">${i + 1}. ${esc(c.title)}</option>`).join("")}</select>
        <button type="button" class="btn btn-s" data-shuffle>${icon("shuffle")}Mélanger</button>
        <label class="tg" style="grid-template-columns:44px auto"><input type="checkbox" data-hide><span>Masquer les cartes sues</span></label>
        <span class="pill" data-count aria-live="polite"></span>
        <button type="button" class="btn btn-ghost btn-s" data-resetk style="margin-left:auto">${icon("refresh")}Tout remettre à revoir</button>
      </div>
      <div class="deck" data-deck></div>
      <h2 class="section-title" style="margin-top:44px">Les commandes à connaître</h2>
      ${Kit.table(["Commande", "Rôle"], CMDS.map(([c, r]) => [`<code>${esc(c)}</code>`, r]))}
    </div>${footer()}`;
    const deck = $("[data-deck]", main);
    function draw() {
      const list = order.filter((i) => (filter === "all" || MEMO[i][0] === filter) && !(hideKnown && known.has(i)));
      const nKnown = MEMO.filter((m, i) => (filter === "all" || m[0] === filter) && known.has(i)).length;
      const nAll = MEMO.filter((m) => filter === "all" || m[0] === filter).length;
      $("[data-count]", main).textContent = `${nKnown} / ${nAll} sues`;
      deck.innerHTML = list.map((i) => {
        const [ch, q, a] = MEMO[i], ci = chIndex(ch);
        return `<div class="fc-wrap"><div class="fcard ${known.has(i) ? "known" : ""} ${flipped.has(i) ? "on" : ""}" data-c="${i}">
          <button type="button" class="flip" aria-pressed="${flipped.has(i)}">
            <span class="in" style="display:block">
              <span class="face front" aria-hidden="${flipped.has(i)}"><span class="tagk">Ch. ${ci + 1} · ${esc(CHAPTERS[ci].title)}</span><span class="q">${q}</span><small><span>${icon("rotate")} Retourner</span><span>${known.has(i) ? icon("check") + " sue" : ""}</span></small></span>
              <span class="face back" aria-hidden="${!flipped.has(i)}"><span class="a">${a}</span></span>
            </span>
          </button></div>
          <div class="mark-row"><button type="button" class="btn btn-s ${known.has(i) ? "btn-ink" : ""}" data-known="${i}" aria-pressed="${known.has(i)}">${icon("check")}Je sais</button><a class="btn btn-s btn-ghost" href="#/cours/${ch}">Chapitre</a></div></div>`;
      }).join("") || `<p style="color:var(--muted)">Toutes les cartes de ce filtre sont sues. Bien joué.</p>`;
      $$(".flip", deck).forEach((b) => b.addEventListener("click", () => {
        const card = b.closest(".fcard"), on = card.classList.toggle("on");
        on ? flipped.add(+card.dataset.c) : flipped.delete(+card.dataset.c);
        b.setAttribute("aria-pressed", on);
        $(".front", card).setAttribute("aria-hidden", on); $(".back", card).setAttribute("aria-hidden", !on);
      }));
      $$("[data-known]", deck).forEach((b) => b.addEventListener("click", () => {
        const i = +b.dataset.known; known.has(i) ? known.delete(i) : known.add(i); store.set("known", [...known]); draw();
        const nb = $(`[data-known="${i}"]`, deck); if (nb) nb.focus();
      }));
    }
    $("[data-f]", main).addEventListener("change", (e) => { filter = e.target.value; draw(); });
    $("[data-hide]", main).addEventListener("change", (e) => { hideKnown = e.target.checked; draw(); });
    $("[data-shuffle]", main).addEventListener("click", () => { order = order.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); draw(); });
    $("[data-resetk]", main).addEventListener("click", () => { known.clear(); store.set("known", []); draw(); });
    draw();
  }

  /* ================== PALETTE ================== */
  const pal = $("#pal"), palIn = $("#palIn"), palRes = $("#palRes");
  let palItems = [], palSel = 0, palOpener = null;
  function buildIndex() {
    const items = [
      { g: "Pages", t: "Accueil", h: "#/", i: "home" }, { g: "Pages", t: "Cours", s: "Vue d'ensemble des chapitres", h: "#/cours", i: "book" },
      { g: "Pages", t: "Atelier", s: "Les 11 simulateurs", h: "#/atelier", i: "flask" }, { g: "Pages", t: "Mémo", s: "Fiches et commandes", h: "#/memo", i: "cards" },
      { g: "Pages", t: "Quiz", s: QUESTIONS.length + " questions", h: "#/quiz", i: "quiz" }
    ];
    CHAPTERS.forEach((c, k) => {
      items.push({ g: "Chapitres", t: `${k + 1}. ${c.title}`, s: c.short, h: `#/cours/${c.id}`, i: c.icon });
      c.sections.forEach((s) => items.push({ g: "Sections", t: s.title, s: `Ch. ${k + 1} · ${c.title}`, h: `#/cours/${c.id}/${s.id}`, i: "arrow", body: fold(strip(s.html)).slice(0, 4000) }));
    });
    Widgets.list.forEach((k) => items.push({ g: "Simulateurs", t: Widgets.META[k].title, s: Widgets.META[k].sub, h: `#/atelier/${k}`, i: Widgets.META[k].icon }));
    CHAPTERS.forEach((c, k) => items.push({ g: "Quiz", t: `Quiz : ${c.title}`, s: `${Quiz.count(c.id)} questions`, h: `#/quiz?ch=${c.id}`, i: "quiz" }));
    return items;
  }
  let INDEX = null;
  const GROUPS = ["Pages", "Simulateurs", "Chapitres", "Sections", "Quiz"];
  function palSearch(q) {
    INDEX = INDEX || buildIndex();
    const f = fold(q.trim());
    if (!f) return INDEX.filter((x) => x.g === "Pages" || x.g === "Chapitres");
    const words = f.split(/\s+/);
    return INDEX.map((x) => {
      const t = fold(x.t + " " + (x.s || ""));
      let sc = 0;
      for (const w of words) { if (t.includes(w)) sc += fold(x.t).startsWith(w) ? 6 : 4; else if (x.body && x.body.includes(w)) sc += 1; else return null; }
      return { x, sc };
    }).filter(Boolean).sort((a, b) => b.sc - a.sc).slice(0, 40)
      .sort((a, b) => GROUPS.indexOf(a.x.g) - GROUPS.indexOf(b.x.g) || b.sc - a.sc).map((r) => r.x);
  }
  function palRender() {
    palItems = palSearch(palIn.value); palSel = Math.min(palSel, Math.max(0, palItems.length - 1));
    if (!palItems.length) { palRes.innerHTML = `<div class="pal-empty">Aucun résultat pour « ${esc(palIn.value)} »</div>`; palIn.removeAttribute("aria-activedescendant"); return; }
    let g = "", html = "";
    palItems.forEach((x, k) => {
      if (x.g !== g) { g = x.g; html += `<div class="grp" role="presentation">${g}</div>`; }
      html += `<a href="${x.h}" id="pal-${k}" role="option" aria-selected="${k === palSel}" class="${k === palSel ? "sel" : ""}" data-k="${k}">${icon(x.i)}<span>${esc(x.t)}${x.s ? `<small>${esc(x.s)}</small>` : ""}</span><span class="k">${k === palSel ? "Entrée" : ""}</span></a>`;
    });
    palRes.innerHTML = html;
    palIn.setAttribute("aria-activedescendant", "pal-" + palSel);
    const s = $(".sel", palRes); if (s) s.scrollIntoView({ block: "nearest" });
  }
  function palOpen() { palOpener = document.activeElement; pal.classList.add("open"); pal.removeAttribute("hidden"); palIn.value = ""; palSel = 0; palRender(); palIn.focus(); document.body.style.overflow = "hidden"; }
  function palClose() { pal.classList.remove("open"); pal.setAttribute("hidden", ""); document.body.style.overflow = ""; if (palOpener && palOpener.focus) palOpener.focus(); }
  palIn.addEventListener("input", () => { palSel = 0; palRender(); });
  palIn.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { palSel = Math.min(palItems.length - 1, palSel + 1); palRender(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { palSel = Math.max(0, palSel - 1); palRender(); e.preventDefault(); }
    else if (e.key === "Enter") { const x = palItems[palSel]; if (x) { palClose(); location.hash = x.h; } e.preventDefault(); }
    else if (e.key === "Escape") palClose();
    else if (e.key === "Tab") e.preventDefault();
  });
  palRes.addEventListener("click", (e) => { const a = e.target.closest("a"); if (a) palClose(); });
  pal.addEventListener("click", (e) => { if (e.target === pal) palClose(); });
  $$("[data-search]").forEach((b) => b.addEventListener("click", palOpen));
  addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.classList.contains("open") ? palClose() : palOpen(); }
    else if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !pal.classList.contains("open") && !document.querySelector(".quiz-stage")) { e.preventDefault(); palOpen(); }
  });

  /* ---------------- menu mobile ---------------- */
  const burger = $(".burger"), navEl = $(".nav");
  function closeMenu() { navEl.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); burger.innerHTML = icon("menu"); }
  burger.addEventListener("click", () => { const o = navEl.classList.toggle("open"); burger.setAttribute("aria-expanded", o); burger.innerHTML = icon(o ? "x" : "menu"); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && navEl.classList.contains("open")) { closeMenu(); burger.focus(); } });

  /* ---------------- copier le code ---------------- */
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-copy]"); if (!b) return;
    const txt = b.closest(".code").querySelector("pre").innerText;
    try { await navigator.clipboard.writeText(txt); b.innerHTML = icon("check") + "Copié"; }
    catch (err) { b.textContent = "Ctrl+C"; const r = document.createRange(); r.selectNodeContents(b.closest(".code").querySelector("pre")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    setTimeout(() => { b.innerHTML = icon("copy") + "Copier"; }, 1600);
  });

  // icônes statiques de l'en-tête
  $$("[data-ico]").forEach((el) => el.insertAdjacentHTML("afterbegin", icon(el.dataset.ico)));
  route();
})();
