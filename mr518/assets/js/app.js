/* =========================================================
   Application : routeur, pages accueil / cours / mémo
   ========================================================= */
(function () {
  const app = document.getElementById("app");
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const READ_KEY = "mr518-read-v1";
  const readSet = () => { try { return new Set(JSON.parse(localStorage.getItem(READ_KEY) || "[]")); } catch (e) { return new Set(); } };
  const markRead = (id) => { const s = readSet(); s.add(id); try { localStorage.setItem(READ_KEY, JSON.stringify([...s])); } catch (e) {} };

  /* ---------------- UI utilitaires ---------------- */
  let toastT = null;
  window.UI = {
    toast(msg) {
      const t = document.getElementById("toast");
      t.textContent = msg; t.classList.add("show");
      clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2200);
    }
  };

  /* ---------------- sidebar ---------------- */
  const mins = (c) => Math.max(5, Math.round(c.sections.reduce((s, x) => s + x.html.length, 0) / 1400));
  const CURVE_OF = { bases: 1, experimental: 5, iteratif: 3, recursif: 4, tris: 5, recherche: 6, matrices: 7, files: 8, "bits-pascal": 9, structures: 10, dynamique: 11, texte: 12 };
  const curve = (c, i) => (CURVE_OF[c.id] != null ? CURVE_OF[c.id] : i);
  const tdOf = (c) => { const m = /TD\s*(\d)/.exec(c.td[0] || ""); return m ? +m[1] : 0; };
  const GROUPS = [
    { k: 0, t: "Fondations", d: "Le vocabulaire commun à tous les TD." },
    { k: 1, t: "TD 1 · Mesurer", d: "Évaluer expérimentalement le temps d'exécution." },
    { k: 2, t: "TD 2 · Analyser", d: "Sommes, récurrences, tris, recherche, matrices et files." },
    { k: 3, t: "TD 3 · Structurer", d: "Espace contre temps, structures de données, programmation dynamique." }
  ];
  const check = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 8.5l2.6 2.5L12 5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function renderSidebar(activeId) {
    const read = readSet();
    let last = -1;
    document.getElementById("chapterList").innerHTML = CHAPTERS.map((c, i) => {
      const g = tdOf(c), head = g !== last ? `<li class="side-group">${GROUPS.find((x) => x.k === g).t}</li>` : "";
      last = g;
      return `${head}
      <li><a href="#/cours/${c.id}" class="${c.id === activeId ? "active" : ""} ${read.has(c.id) ? "is-read" : ""}">
        <span class="num">${read.has(c.id) ? check : String(i + 1).padStart(2, "0")}</span><span class="t">${esc(c.title)}</span>
      </a></li>`;
    }).join("");
    const n = CHAPTERS.filter((c) => read.has(c.id)).length;
    document.getElementById("sideCount").textContent = `${n} / ${CHAPTERS.length} leçons lues`;
    document.getElementById("sideBar").style.width = (n / CHAPTERS.length) * 100 + "%";
  }
  const sidebar = document.getElementById("sidebar"), backdrop = document.getElementById("backdrop");
  const closeMenu = () => { sidebar.classList.remove("open"); backdrop.classList.remove("show"); };
  document.getElementById("burger").addEventListener("click", () => { sidebar.classList.toggle("open"); backdrop.classList.toggle("show"); });
  backdrop.addEventListener("click", closeMenu);

  function setNav(key) {
    document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("active", a.dataset.nav === key));
  }

  /* ---------------- Parcours (timeline groupée par TD) ---------------- */
  function path(read, withMastery) {
    return GROUPS.map((g) => {
      const list = CHAPTERS.map((c, i) => ({ c, i })).filter((x) => tdOf(x.c) === g.k);
      if (!list.length) return "";
      const done = list.filter((x) => read.has(x.c.id)).length;
      return `<section class="path-group">
        <header class="path-head"><div><h3>${g.t}</h3><p>${g.d}</p></div><span class="path-count">${done}/${list.length}</span></header>
        <ol class="path">${list.map(({ c, i }) => { const m = Math.round(Quiz.mastery(c.id) * 100); return `
          <li class="${read.has(c.id) ? "is-read" : ""}"><span class="node">${read.has(c.id) ? check : ""}</span>
            <a class="lesson" href="#/cours/${c.id}">
              <div class="lesson-thumb" style="${ART.style(i)}">${ART.html(i, curve(c, i))}</div>
              <div class="lesson-body">
                <div class="lesson-kicker"><span>Leçon ${String(i + 1).padStart(2, "0")}</span><span>${mins(c)} min</span>${c.td.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
                <h4>${esc(c.title)}</h4>
                <p>${esc(c.short)}</p>
                ${withMastery ? `<div class="mastery" title="Maîtrise quiz : ${m} %"><i style="width:${m}%"></i><em>${m} %</em></div>` : ""}
              </div>
              <span class="go" aria-hidden="true">→</span>
            </a></li>`; }).join("")}</ol>
      </section>`;
    }).join("");
  }

  /* ---------------- Accueil ---------------- */
  function home() {
    const DB = Quiz.stats();
    const read = readSet();
    const mastery = Math.round((CHAPTERS.reduce((s, c) => s + Quiz.mastery(c.id), 0) / CHAPTERS.length) * 100);
    const weakest = CHAPTERS.map((c) => ({ c, m: Quiz.mastery(c.id) })).sort((a, b) => a.m - b.m)[0];
    const nextC = CHAPTERS.find((c) => !read.has(c.id)) || CHAPTERS[0];
    const total = CHAPTERS.reduce((s, c) => s + mins(c), 0);
    const pct = Math.round((read.size / CHAPTERS.length) * 100);
    app.innerHTML = `
      <div class="container wide">
        <section class="banner" style="${ART.style(1)}">
          ${ART.multi()}
          <div class="banner-note">Croissance comparée · n de 1 à 10</div>
        </section>
        <section class="course-head">
          <div class="course-title">
            <div class="eyebrow">BUT 3 Informatique · IUT de Reims · MR518</div>
            <h1>Qualité algorithmique, de la mesure à la preuve.</h1>
          </div>
          <div class="course-aside">
            <p class="lead">Les TD 1, 2 et 3 réorganisés en ${CHAPTERS.length} leçons : complexité expérimentale, analyse théorique, tris, recherche, matrices, files, structures de données et programmation dynamique.</p>
            <div class="hero-actions">
              <a class="btn btn-primary" href="#/cours/${nextC.id}">${read.size ? "Reprendre" : "Commencer"} le parcours <span class="arr">→</span></a>
              <a class="btn" href="#/memo">Fiche mémo</a>
            </div>
          </div>
        </section>
        <dl class="facts">
          <div><dt>Leçons</dt><dd>${CHAPTERS.length}</dd></div>
          <div><dt>Lecture</dt><dd>≈ ${(Math.round(total / 6) / 10).toLocaleString("fr-FR")} h</dd></div>
          <div><dt>Questions</dt><dd>${QUESTIONS.length}</dd></div>
          <div><dt>Progression</dt><dd>${pct} %</dd></div>
          <div><dt>Maîtrise quiz</dt><dd>${mastery} %</dd></div>
          <div><dt>Record examen</dt><dd>${DB.best.exam ? DB.best.exam.toLocaleString("fr-FR") : "—"}</dd></div>
        </dl>

        <div class="split">
          <div>
            <div class="list-head"><h2>Le parcours</h2><span>${read.size} leçon${read.size > 1 ? "s" : ""} lue${read.size > 1 ? "s" : ""} sur ${CHAPTERS.length}</span></div>
            ${path(read, true)}
          </div>
          <aside class="split-side">
            ${DB.history.length ? `<div class="note"><span class="note-title">Conseil du jour</span><p>Ta leçon la plus fragile : <a href="#/cours/${weakest.c.id}">${esc(weakest.c.title)}</a> (${Math.round(weakest.m * 100)} % maîtrisé). Relis-la puis lance un <a href="#/quiz?ch=${weakest.c.id}">entraînement ciblé</a>.</p></div>` : `<div class="note"><span class="note-title">Méthode conseillée</span><ol><li>Lis une leçon</li><li>Fais l'entraînement de la leçon (en bas de page)</li><li>Le soir, un examen blanc</li><li>La veille : « Mes erreurs » + fiche mémo</li></ol></div>`}
            <div class="note plain"><span class="note-title">Correspondance avec les TD</span>
              <table class="td-map">
                ${GROUPS.map((g) => `<tr><th>${g.t.split(" · ")[0]}</th><td>${g.d}</td><td>${CHAPTERS.map((c, i) => (tdOf(c) === g.k ? `<a href="#/cours/${c.id}">${i + 1}</a>` : "")).join(" ")}</td></tr>`).join("")}
              </table>
            </div>
            <a class="quiz-card" href="#/quiz">
              <div class="quiz-card-art" style="${ART.style(4)}">${ART.html(4, 12, false)}</div>
              <b>${QUESTIONS.length} questions, 5 modes de jeu</b><span>Entraînement, examen blanc chronométré, survie, contre-la-montre et révision des erreurs.</span><em>Jouer →</em>
            </a>
          </aside>
        </div>
      </div>`;
  }

  /* ---------------- Liste du cours ---------------- */
  function courseIndex() {
    const read = readSet();
    app.innerHTML = `
      <div class="container wide">
        <div class="chapter-head"><div class="kicker">Parcours</div><h1>Toutes les leçons</h1><p class="lead">Chaque leçon suit un TD, avec les définitions, le code Python commenté, les complexités pire / meilleur / moyen, les pièges d'examen et un résumé à retenir.</p></div>
        <div class="path-solo">${path(read, false)}</div>
      </div>`;
  }

  /* ---------------- Chapitre ---------------- */
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
  const ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" fill="currentColor"/></svg>';
  function audioCard(c) {
    const a = window.AUDIO && AUDIO[c.id];
    if (!a) return "";
    return `
      <section class="audio-card" data-audio>
        <div class="audio-eq" aria-hidden="true">${"<i></i>".repeat(7)}</div>
        <div class="audio-main">
          <div class="audio-head">
            <div><span class="audio-kicker">Explication audio · ${fmt(a.duration)}</span><b>Le prof t'explique la leçon simplement</b></div>
            <button class="audio-speed" type="button" data-speed title="Vitesse de lecture">1×</button>
          </div>
          <div class="audio-controls">
            <button class="audio-play" type="button" data-play aria-label="Écouter">${ICON_PLAY}</button>
            <input class="audio-seek" type="range" min="0" max="${a.duration}" step="1" value="0" data-seek aria-label="Position dans l'audio">
            <span class="audio-time" data-time>0:00 / ${fmt(a.duration)}</span>
          </div>
          <details class="audio-text"><summary>Lire la transcription</summary>${a.text.map((p) => `<p>${esc(p)}</p>`).join("")}</details>
        </div>
        <audio preload="none" src="${a.src}?v=1"></audio>
      </section>`;
  }
  function mountAudio(root) {
    const card = root.querySelector("[data-audio]");
    if (!card) return;
    const au = card.querySelector("audio"), play = card.querySelector("[data-play]"), seek = card.querySelector("[data-seek]");
    const time = card.querySelector("[data-time]"), speed = card.querySelector("[data-speed]");
    const SPEEDS = [1, 1.25, 1.5, 0.85];
    const total = () => (isFinite(au.duration) ? au.duration : +seek.max);
    const paint = () => {
      seek.max = Math.round(total());
      seek.value = au.currentTime;
      seek.style.setProperty("--p", (au.currentTime / total()) * 100 + "%");
      time.textContent = `${fmt(au.currentTime)} / ${fmt(total())}`;
    };
    const sync = () => { const on = !au.paused; card.classList.toggle("playing", on); play.innerHTML = on ? ICON_PAUSE : ICON_PLAY; play.setAttribute("aria-label", on ? "Pause" : "Écouter"); };
    play.addEventListener("click", () => (au.paused ? au.play() : au.pause()));
    seek.addEventListener("input", () => { au.currentTime = +seek.value; paint(); });
    speed.addEventListener("click", () => {
      const i = (SPEEDS.indexOf(au.playbackRate) + 1) % SPEEDS.length;
      au.playbackRate = SPEEDS[i];
      speed.textContent = String(SPEEDS[i]).replace(".", ",") + "×";
    });
    ["play", "pause", "ended"].forEach((e) => au.addEventListener(e, sync));
    ["timeupdate", "loadedmetadata"].forEach((e) => au.addEventListener(e, paint));
    window.addEventListener("hashchange", () => au.pause(), { once: true });
  }

  function chapter(id, sectionId) {
    const idx = CHAPTERS.findIndex((c) => c.id === id);
    if (idx < 0) return notFound();
    const c = CHAPTERS[idx], prev = CHAPTERS[idx - 1], next = CHAPTERS[idx + 1];
    app.innerHTML = `
      <article class="container">
        <div class="crumbs"><a href="#/cours">Parcours</a><span>/</span>Leçon ${String(idx + 1).padStart(2, "0")}</div>
        <header class="chapter-head with-art">
          <div class="chapter-art" style="${ART.style(idx)}">${ART.html(idx, curve(c, idx))}</div>
          <div>
          <div class="kicker">Leçon ${idx + 1} sur ${CHAPTERS.length} · ${GROUPS.find((g) => g.k === tdOf(c)).t}</div>
          <h1>${esc(c.title)}</h1>
          <p class="lead">${esc(c.lead)}</p>
          <div class="meta">${c.td.map((t) => `<span class="pill td">${esc(t)}</span>`).join("")}<span class="pill">≈ ${mins(c)} min de lecture</span></div>
          </div>
        </header>
        ${audioCard(c)}
        <nav class="toc"><b>Sommaire</b><ol>${c.sections.map((s) => `<li><a href="#/cours/${c.id}/${s.id}">${esc(s.title)}</a></li>`).join("")}<li><a href="#/cours/${c.id}/a-retenir">À retenir</a></li></ol></nav>
        <div class="prose">
          ${c.sections.map((s) => `<section><h2 id="s-${s.id}">${esc(s.title)}</h2>${s.html}</section>`).join("")}
          <section class="retenir"><h2 id="s-a-retenir">À retenir</h2><ul>${c.retenir.map((r) => `<li>${esc(r)}</li>`).join("")}</ul></section>
        </div>
        <div class="chapter-cta">
          <div><b>Teste-toi sur cette leçon</b><div class="cta-sub">${Quiz.count(c.id)} questions · maîtrise actuelle ${Math.round(Quiz.mastery(c.id) * 100)} %</div></div>
          <a class="btn btn-primary" href="#/quiz?ch=${c.id}">Entraînement leçon ${idx + 1} →</a>
        </div>
        <div class="chapter-nav">
          ${prev ? `<a class="nav-card" href="#/cours/${prev.id}"><small>← Précédente</small><b>${esc(prev.title)}</b></a>` : "<span></span>"}
          ${next ? `<a class="nav-card next" href="#/cours/${next.id}"><small>Suivante →</small><b>${esc(next.title)}</b></a>` : `<a class="nav-card next" href="#/quiz"><small>Terminé →</small><b>Passer au quiz</b></a>`}
        </div>
      </article>`;
    window.mountExplorers && window.mountExplorers(app);
    mountAudio(app);
    // marque comme lu quand on atteint le bas
    const sentinel = app.querySelector(".retenir");
    if ("IntersectionObserver" in window && sentinel) {
      const io = new IntersectionObserver((ents) => { if (ents.some((e) => e.isIntersecting)) { markRead(c.id); renderSidebar(c.id); io.disconnect(); } });
      io.observe(sentinel);
    }
    if (sectionId) {
      const t = document.getElementById("s-" + sectionId);
      if (t) setTimeout(() => t.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
    } else window.scrollTo({ top: 0 });
  }

  /* ---------------- Fiche mémo ---------------- */
  const MEMO = [
    { t: "Méthode pour « donner la complexité »", rows: [
      ["1. Paramètre(s)", "n, ℓ et k, p bits, n et m…"],
      ["2. Opération élémentaire", "comparaison, addition, accès…"],
      ["3. Compter", "boucles → sommes ; récursion → équation"],
      ["4. Trois cas", "meilleur / pire / moyen (avec hypothèse)"],
      ["5. Conclure en Θ", "terme dominant, sans constante"],
      ["6. Vérifier", "expérimentalement (log-log, régression)"]
    ], head: ["Étape", "Contenu"] },
    { t: "Expérimental (TD 1)", rows: [
      ["Log-log", "nᵏ → droite de pente k"],
      ["Semi-log (y)", "aⁿ → droite de pente log a"],
      ["Semi-log (x)", "log n → droite"],
      ["Régression log T / log n", "slope ≈ exposant"],
      ["R²", "∈ [0,1], proche de 1 = bon modèle"],
      ["process_time()", "temps CPU du processus"]
    ], head: ["Outil", "À savoir"] },
    { t: "Récurrences", rows: [
      ["T(n−1) + 1", "Θ(n)"], ["T(n−1) + n", "Θ(n²)"], ["T(n/2) + 1", "Θ(log n)"], ["2T(n/2) + 1", "Θ(n)"],
      ["2T(n/2) + n", "Θ(n log n)"], ["2T(n−1) + 1", "Θ(2ⁿ)"], ["T(n−1) + T(n−2) + 1", "Θ(φⁿ)"], ["7T(n/2) + n²", "Θ(n^2,81)"]
    ], head: ["Récurrence", "Solution"] },
    { t: "Sommes, produits, coefficients (TD 2 Ex 0)", rows: [
      ["Somme a..b (boucle)", "Θ(n)"], ["Somme a..b (Gauss)", "Θ(1)"], ["Produit a..b", "Θ(n)"],
      ["Aₙᵏ", "Θ(k)"], ["Cₙᵏ (multiplicatif + symétrie)", "Θ(min(k, n−k))"], ["Cₙᵏ récursif naïf", "exponentiel"]
    ], head: ["Calcul", "Complexité"] },
    { t: "Tris (TD 2 Ex 1)", rows: [
      ["Bulle (drapeau)", "Θ(n) / Θ(n²) / Θ(n²)"], ["Sélection", "Θ(n²) / Θ(n²) / Θ(n²)"], ["Insertion", "Θ(n) / Θ(n²) / Θ(n²)"],
      ["Fusion", "Θ(n log n) partout, espace Θ(n)"], ["Quicksort", "Θ(n log n) / Θ(n log n) / Θ(n²)"], ["Tas", "Θ(n log n) partout"], ["Comptage (booléens)", "Θ(n)"], ["Borne inf. comparaisons", "Ω(n log n)"]
    ], head: ["Tri", "Meilleur / Moyen / Pire"] },
    { t: "Recherche (TD 2 Ex 2 & 4)", rows: [
      ["Non trié", "Θ(1) / Θ(n) / Θ(n)"], ["Trié (dichotomie)", "Θ(1) / Θ(log n) / Θ(log n)"], ["Booléens triés : True présent ?", "Θ(1) (dernière case)"],
      ["k recherches non trié", "Θ(k·ℓ)"], ["Trier + k dichotomies", "Θ((ℓ+k) log ℓ)"], ["Seuil hybride", "trier si k ≳ log ℓ"], ["Hachage", "Θ(ℓ + k) moyen"]
    ], head: ["Situation", "Coût"] },
    { t: "Matrices (TD 2 Ex 3)", rows: [
      ["Somme n×n", "Θ(n²)"], ["Produit naïf", "Θ(n³)"], ["Produit booléen", "Θ(n²) meilleur / Θ(n³) pire"], ["Strassen", "Θ(n^2,81)"],
      ["Partagée, p cœurs", "somme Θ(n²/p), produit Θ(n³/p)"], ["n³ processeurs", "produit Θ(log n)"], ["Distribuée", "+ communications (Cannon Θ(n²/√p))"], ["Amdahl", "S ≤ 1/((1−f) + f/p)"]
    ], head: ["Opération", "Coût"] },
    { t: "Files (TD 2 Ex 5)", rows: [
      ["FIFO (chaînée tête+queue / circulaire)", "tout Θ(1)"], ["Priorité, liste non triée", "enf. Θ(1), déf. Θ(n)"], ["Priorité, liste triée", "enf. Θ(n), déf. Θ(1)"],
      ["Priorité, tas binaire", "enf./déf. Θ(log n), tête Θ(1)"], ["Hiérarchique K niveaux", "enf. Θ(1), déf. Θ(K)"], ["Construire un tas", "Θ(n)"]
    ], head: ["Implantation", "Coûts"] },
    { t: "Espace vs temps (TD 3 Ex 1-2)", rows: [
      ["Popcount naïf", "Θ(p)"], ["Kernighan x &= x−1", "Θ(nb de 1)"], ["Masques 0x55/0x33/0x0F…", "Θ(log p)"], ["Table 256 entrées", "p/8 accès"],
      ["Triangle de Pascal", "espace Θ(N²), init Θ(N²), accès Θ(1)"], ["q requêtes", "O(qN) sans vs Θ(N²+q) avec"]
    ], head: ["Méthode", "Coût"] },
    { t: "Structures (TD 3 Ex 3-4)", rows: [
      ["Tableau non trié", "ajout Θ(1), rech. Θ(n), accès Θ(1)"], ["Tableau trié", "rech. Θ(log n), ajout/supp. Θ(n)"], ["Liste chaînée non triée", "ajout Θ(1), rech./accès Θ(n)"],
      ["Liste chaînée triée", "tout Θ(n)"], ["ABR", "Θ(h) : log n moyen, n pire"], ["ABR + données triées", "peigne : Θ(n) / op, Θ(n²) total"], ["AVL / rouge-noir", "Θ(log n) garanti"]
    ], head: ["Structure", "Coûts"] },
    { t: "Programmation dynamique (TD 3 Ex 5-6)", rows: [
      ["Chemin optimal ℓ×c", "Θ(ℓ·c) temps, Θ(c) espace si coût seul"], ["Force brute chemin", "≈ c·3^ℓ"], ["Fibonacci double", "Θ(φⁿ)"],
      ["Fibonacci simple / mémo", "Θ(n)"], ["Fibonacci itératif", "Θ(n) temps, Θ(1) espace"], ["Fibonacci matrice", "Θ(log n)"]
    ], head: ["Problème", "Coût"] },
    { t: "Texte (TD 3 Ex 7-8)", rows: [
      ["Trie : ajout / recherche", "Θ(m), indépendant de N"], ["Fils-gauche/frère-droit", "Θ(m·σ)"], ["Recherche naïve de motif", "Θ((n−m+1)·m)"],
      ["KMP", "Θ(n + m)"], ["Distribué p procs", "O((n/p + m)·m) + comm."], ["Recouvrement des blocs", "m − 1 caractères"]
    ], head: ["Opération", "Coût"] }
  ];
  function memo() {
    app.innerHTML = `
      <div class="container wide">
        <div class="chapter-head"><div class="kicker">Révision express</div><h1>Fiche mémo</h1><p class="lead">Toutes les complexités à connaître sur une page. Idéal la veille de l'examen.</p></div>
        <input class="search-input" placeholder=" Filtrer (ex : tas, dichotomie, n log n, Pascal…)" data-search>
        <div class="memo-grid prose">
          ${MEMO.map((b) => `<div class="memo-card"><h3>${esc(b.t)}</h3><table><tr>${b.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr>${b.rows.map((r) => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join("")}</table></div>`).join("")}
        </div>
        <div class="box exam" style="margin-top:24px"><span class="box-title">Les 10 pièges favoris</span><ol>
          <li>Oublier de préciser le <b>cas</b> (pire / meilleur / moyen) et le <b>paramètre</b>.</li>
          <li>Dire que le meilleur cas, c'est « n petit ».</li>
          <li>Tri sélection : Θ(n²) même sur un tableau trié.</li>
          <li>Quicksort avec pivot en bout : Θ(n²) sur un tableau <b>déjà trié</b>.</li>
          <li>Booléens triés : la présence se teste en Θ(1), pas en Θ(log n).</li>
          <li>Dichotomie impossible (efficacement) sur une liste chaînée.</li>
          <li>ABR rempli avec des données triées : il dégénère en liste.</li>
          <li><code>list.pop(0)</code> et <code>x in liste</code> sont en Θ(n).</li>
          <li>Chronométrer la construction des données en même temps que l'algorithme.</li>
          <li>Recherche distribuée : oublier le recouvrement de m − 1 caractères entre blocs.</li>
        </ol></div>
      </div>`;
    const input = app.querySelector("[data-search]");
    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      app.querySelectorAll(".memo-card").forEach((card) => {
        let any = false;
        card.querySelectorAll("tr").forEach((tr, i) => {
          if (i === 0) return;
          const hit = !q || tr.textContent.toLowerCase().includes(q) || card.querySelector("h3").textContent.toLowerCase().includes(q);
          tr.style.display = hit ? "" : "none"; any = any || hit;
        });
        card.style.display = any ? "" : "none";
      });
    });
  }

  function notFound() {
    app.innerHTML = `<div class="container"><div class="chapter-head"><h1>Page introuvable</h1><p class="lead"><a href="#/">Retour à l'accueil</a></p></div></div>`;
  }

  /* ---------------- Routeur ---------------- */
  function route() {
    Quiz.stop();
    closeMenu();
    const h = location.hash.replace(/^#/, "") || "/";
    const [path, query] = h.split("?");
    const params = new URLSearchParams(query || "");
    const parts = path.split("/").filter(Boolean);
    let active = null;
    if (!parts.length) { setNav("home"); home(); window.scrollTo({ top: 0 }); }
    else if (parts[0] === "cours" && parts[1]) { setNav("cours"); active = parts[1]; chapter(parts[1], parts[2]); }
    else if (parts[0] === "cours") { setNav("cours"); courseIndex(); window.scrollTo({ top: 0 }); }
    else if (parts[0] === "algos") { setNav("algos"); window.renderAlgos(app, parts[1]); }
    else if (parts[0] === "memo") { setNav("memo"); memo(); window.scrollTo({ top: 0 }); }
    else if (parts[0] === "quiz") { setNav("quiz"); Quiz.renderLobby(app, { ch: params.get("ch") }); window.scrollTo({ top: 0 }); }
    else notFound();
    renderSidebar(active);
    document.body.classList.toggle("with-side", parts[0] === "cours" && !!parts[1]);
    document.title = (active ? (CHAPTERS.find((c) => c.id === active) || {}).title + " · " : parts[0] === "quiz" ? "Quiz · " : parts[0] === "memo" ? "Fiche mémo · " : parts[0] === "algos" ? "Algos des TD · " : "") + "MR518 Qualité algorithmique";
  }

  // un clic sur une ancre de section déjà affichée : on scrolle sans tout re-rendre
  window.addEventListener("hashchange", route);
  route();
})();
