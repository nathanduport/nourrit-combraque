/* =========================================================
   Application : routeur, pages accueil / cours / mémo / labo
   ========================================================= */
(function () {
  const app = document.getElementById("app");
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const SITE = window.SITE || null;
  const READ_KEY = SITE ? SITE.key + "-read-v1" : "guessoum-read-v1";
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
  function renderSidebar(activeId) {
    const read = readSet();
    document.getElementById("chapterList").innerHTML = CHAPTERS.map((c, i) => `
      <li><a href="#/cours/${c.id}" class="${c.id === activeId ? "active" : ""} ${read.has(c.id) ? "is-read" : ""}">
        <span class="num">${read.has(c.id) ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 8.5l2.6 2.5L12 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' : i + 1}</span><span class="t">${esc(c.title)}</span>
        <span class="m">${mins(c)} min</span>
      </a></li>`).join("");
    const n = CHAPTERS.filter((c) => read.has(c.id)).length;
    document.getElementById("sideCount").textContent = `${n} / ${CHAPTERS.length} leçons lues`;
    document.getElementById("sideBar").style.width = (n / CHAPTERS.length) * 100 + "%";
  }
  ART.paint(document.getElementById("sideArt"), 3, 6);
  const sidebar = document.getElementById("sidebar"), backdrop = document.getElementById("backdrop");
  const closeMenu = () => { sidebar.classList.remove("open"); backdrop.classList.remove("show"); };
  document.getElementById("burger").addEventListener("click", () => { sidebar.classList.toggle("open"); backdrop.classList.toggle("show"); });
  backdrop.addEventListener("click", closeMenu);

  function setNav(key) {
    document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("active", a.dataset.nav === key));
  }
  const num = (id) => CHAPTERS.findIndex((c) => c.id === id) + 1;
  const chLink = (id) => `<a href="#/cours/${id}">${num(id)}</a>`;

  /* ---------------- Accueil (page « cours ») ---------------- */
  const check = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 8.5l2.6 2.5L12 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function lessonList(read, withMastery, only) {
    return `<ol class="lesson-list">${CHAPTERS.map((c, i) => { if (only && !only.includes(c.id)) return ""; const m = Math.round(Quiz.mastery(c.id) * 100); return `
      <li><a class="lesson ${read.has(c.id) ? "is-read" : ""}" href="#/cours/${c.id}">
        <div class="lesson-thumb" style="${ART.style(i)}">${ART.html(i, 5)}<span>${String(i + 1).padStart(2, "0")}</span></div>
        <div class="lesson-body">
          <div class="lesson-kicker">Leçon ${i + 1}${c.td.length ? " · " + c.td.map(esc).join(", ") : ""}</div>
          <h3>${esc(c.title)}</h3>
          <p>${esc(c.short)}</p>
          ${withMastery ? `<div class="mastery" title="Maîtrise quiz : ${m} %"><i style="width:${m}%"></i></div>` : ""}
        </div>
        <div class="lesson-side"><span class="dur">${mins(c)} min</span><span class="status" title="${read.has(c.id) ? "Lue" : "À lire"}">${read.has(c.id) ? check : ""}</span></div>
      </a></li>`; }).join("")}</ol>`;
  }
  function home() {
    if (SITE && SITE.home) return siteHome();
    const DB = Quiz.stats();
    const read = readSet();
    const mastery = Math.round((CHAPTERS.reduce((s, c) => s + Quiz.mastery(c.id), 0) / CHAPTERS.length) * 100);
    const weakest = CHAPTERS.map((c) => ({ c, m: Quiz.mastery(c.id) })).sort((a, b) => a.m - b.m)[0];
    const nextC = CHAPTERS.find((c) => !read.has(c.id)) || CHAPTERS[0];
    const total = CHAPTERS.reduce((s, c) => s + mins(c), 0);
    const pct = Math.round((read.size / CHAPTERS.length) * 100);
    app.innerHTML = `
      <div class="container wide">
        <section class="course-hero">
          <div class="course-art" style="${ART.style(0)}">${ART.html(0, 9)}<div class="course-art-label"><b>Métaheuristiques</b><span>e<sup>−ΔE/T</sup></span></div></div>
          <div class="course-info">
            <div class="eyebrow">BUT 3 Informatique · S5 · Z. Guessoum</div>
            <h1>Trouver (presque) l'optimum.</h1>
            <p class="lead">Tout le polycopié réorganisé en ${CHAPTERS.length} leçons : recherche tabou, génétique, fourmis, recuit simulé, algorithme hongrois, avec les 8 exercices corrigés et vérifiés.</p>
            <ul class="course-meta"><li><b>${CHAPTERS.length}</b> leçons</li><li><b>${(Math.round(total / 6) / 10).toLocaleString("fr-FR")} h</b> de lecture</li><li><b>${QUESTIONS.length}</b> questions</li></ul>
            <div class="hero-actions">
              <a class="btn btn-primary" href="#/cours/${nextC.id}">${read.size ? "Continuer" : "Commencer"} le cours <span class="arr">→</span></a>
              <a class="btn" href="#/quiz">Jouer au quiz</a>
            </div>
            <div class="course-progress"><div class="bar"><i style="width:${pct}%"></i></div><span>${pct} % terminé</span></div>
          </div>
        </section>

        <nav class="tabs" aria-label="Sections">
          <a href="#/" class="on">Leçons</a><a href="#/algos">Algos</a><a href="#/labo">Labo</a><a href="#/memo">Fiche mémo</a><a href="#/quiz">Quiz</a>
        </nav>

        <div class="overview">
          <div>
            <div class="list-head"><h2>Leçons</h2><span>${read.size} sur ${CHAPTERS.length} lues</span></div>
            ${lessonList(read, true)}
          </div>
          <aside class="overview-side">
            <div class="stat-stack">
              <div class="stat"><b>${read.size}<small>/${CHAPTERS.length}</small></b><span>leçons lues</span></div>
              <div class="stat"><b>${mastery}<small>%</small></b><span>questions maîtrisées</span></div>
              <div class="stat"><b>${DB.history.length}</b><span>parties jouées</span></div>
              <div class="stat"><b>${DB.best.exam ? DB.best.exam.toLocaleString("fr-FR") : "—"}</b><span>record examen blanc</span></div>
            </div>
            ${DB.history.length ? `<div class="note"><span class="note-title">Conseil du jour</span><p>Ta leçon la plus fragile : <a href="#/cours/${weakest.c.id}">${esc(weakest.c.title)}</a> (${Math.round(weakest.m * 100)} % maîtrisé). Relis-la puis lance un <a href="#/quiz?ch=${weakest.c.id}">entraînement ciblé</a>.</p></div>` : `<div class="note"><span class="note-title">Méthode conseillée</span><ol><li>Lis une leçon</li><li>Regarde l'algorithme tourner dans le <a href="#/labo">Labo</a></li><li>Fais l'entraînement de la leçon</li><li>Le soir, un examen blanc</li><li>La veille : « Mes erreurs » + fiche mémo</li></ol></div>`}
            <a class="lab-banner" href="#/labo">
              <div class="lab-banner-art" style="${ART.style(5)}">${ART.html(5, 6)}</div>
              <div class="lab-banner-body"><b>Le Labo du voyageur de commerce</b><span>Glouton, tabou, recuit, génétique et fourmis résolvent le même TSP sous tes yeux.</span><em>Ouvrir le Labo →</em></div>
            </a>
          </aside>
        </div>

        <div class="list-head"><h2>Correspondance avec les exercices du poly</h2></div>
        <div class="prose"><table class="ex-table">
          <tr><th>Exercice</th><th>Sujet</th><th>Méthode</th><th>Leçons</th></tr>
          <tr><td><b>Ex 1</b></td><td>Voyageur de commerce, implémentation réutilisable</td><td>Recherche tabou</td><td>${chLink("tsp")}, ${chLink("tabou")}</td></tr>
          <tr><td><b>Ex 2</b></td><td>Emploi du temps (3 enseignants, 3 groupes, 2 jours)</td><td>Recherche tabou</td><td>${chLink("edt")}</td></tr>
          <tr><td><b>Ex 3</b></td><td>Voyageur de commerce</td><td>Algorithme génétique</td><td>${chLink("genetique")}</td></tr>
          <tr><td><b>Ex 4</b></td><td>Sac à dos (W = 30)</td><td>Algorithme génétique</td><td>${chLink("sacados")}</td></tr>
          <tr><td><b>Ex 5</b></td><td>Voyageur de commerce</td><td>Colonies de fourmis</td><td>${chLink("fourmis")}</td></tr>
          <tr><td><b>Ex 6</b></td><td>« TBS » : à vous de choisir le problème</td><td>Recuit simulé</td><td>${chLink("recuit")}</td></tr>
          <tr><td><b>Ex 7</b></td><td>Affectation 5 tâches / 5 machines</td><td>Algorithme hongrois</td><td>${chLink("hongrois")}</td></tr>
          <tr><td><b>Ex 8</b></td><td>Planification d'un tournoi sportif</td><td>Recherche tabou</td><td>${chLink("tournoi")}</td></tr>
        </table></div>
      </div>`;
  }

  /* ---------------- Accueil générique (autres matières, via window.SITE) ---------------- */
  function siteHome() {
    const H = SITE.home, DB = Quiz.stats(), read = readSet();
    const mastery = Math.round((CHAPTERS.reduce((s, c) => s + Quiz.mastery(c.id), 0) / CHAPTERS.length) * 100);
    const weakest = CHAPTERS.map((c) => ({ c, m: Quiz.mastery(c.id) })).sort((a, b) => a.m - b.m)[0];
    const nextC = CHAPTERS.find((c) => !read.has(c.id)) || CHAPTERS[0];
    const total = CHAPTERS.reduce((s, c) => s + mins(c), 0);
    const nRead = CHAPTERS.filter((c) => read.has(c.id)).length;
    const pct = Math.round((nRead / CHAPTERS.length) * 100);
    const parts = H.parts || [{ title: "Leçons", ids: CHAPTERS.map((c) => c.id) }];
    app.innerHTML = `
      <div class="container wide">
        <section class="course-hero">
          <div class="course-art" style="${ART.style(H.seed || 0)}">${ART.html(H.seed || 0, 9)}<div class="course-art-label"><b>${esc(H.artTitle)}</b><span>${H.artFormula}</span></div></div>
          <div class="course-info">
            <div class="eyebrow">${esc(H.eyebrow)}</div>
            <h1>${esc(H.title)}</h1>
            <p class="lead">${H.lead}</p>
            <ul class="course-meta"><li><b>${CHAPTERS.length}</b> leçons</li><li><b>${(Math.round(total / 6) / 10).toLocaleString("fr-FR")} h</b> de lecture</li><li><b>${QUESTIONS.length}</b> questions</li></ul>
            <div class="hero-actions">
              <a class="btn btn-primary" href="#/cours/${nextC.id}">${nRead ? "Continuer" : "Commencer"} le cours <span class="arr">→</span></a>
              <a class="btn" href="#/quiz">Jouer au quiz</a>
            </div>
            <div class="course-progress"><div class="bar"><i style="width:${pct}%"></i></div><span>${pct} % terminé</span></div>
          </div>
        </section>
        <nav class="tabs" aria-label="Sections">
          <a href="#/" class="on">Leçons</a><a href="#/memo">Fiche mémo</a><a href="#/quiz">Quiz</a>
        </nav>
        <div class="overview">
          <div>
            ${parts.map((p) => { const sub = CHAPTERS.filter((c) => p.ids.includes(c.id)); return `
            <div class="list-head"><h2>${esc(p.title)}</h2><span>${sub.filter((c) => read.has(c.id)).length} sur ${sub.length} lues</span></div>
            ${p.intro ? `<p class="part-intro">${p.intro}</p>` : ""}
            ${lessonList(read, true, p.ids)}`; }).join("")}
          </div>
          <aside class="overview-side">
            <div class="stat-stack">
              <div class="stat"><b>${nRead}<small>/${CHAPTERS.length}</small></b><span>leçons lues</span></div>
              <div class="stat"><b>${mastery}<small>%</small></b><span>questions maîtrisées</span></div>
              <div class="stat"><b>${DB.history.length}</b><span>parties jouées</span></div>
              <div class="stat"><b>${DB.best.exam ? DB.best.exam.toLocaleString("fr-FR") : "—"}</b><span>record examen blanc</span></div>
            </div>
            ${DB.history.length ? `<div class="note"><span class="note-title">Conseil du jour</span><p>Ta leçon la plus fragile : <a href="#/cours/${weakest.c.id}">${esc(weakest.c.title)}</a> (${Math.round(weakest.m * 100)} % maîtrisé). Relis-la puis lance un <a href="#/quiz?ch=${weakest.c.id}">entraînement ciblé</a>.</p></div>` : `<div class="note"><span class="note-title">Méthode conseillée</span><ol>${H.method.map((m) => `<li>${m}</li>`).join("")}</ol></div>`}
            ${H.side || ""}
          </aside>
        </div>
        ${H.after || ""}
      </div>`;
  }

  /* ---------------- Liste des leçons ---------------- */
  function courseIndex() {
    const read = readSet();
    app.innerHTML = `
      <div class="container wide">
        <div class="chapter-head"><div class="kicker">Cours</div><h1>Toutes les leçons</h1><p class="lead">${SITE && SITE.indexLead ? SITE.indexLead : "Chaque leçon suit une section ou un exercice du polycopié : définitions, pseudo-code, code Python commenté, corrigés détaillés, pièges d'examen et résumé à retenir."}</p></div>
        ${lessonList(read, false)}
      </div>`;
  }

  /* ---------------- Audio « expliqué simplement » ---------------- */
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
  const ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" fill="currentColor"/></svg>';
  function audioCard(c, idx) {
    const a = window.AUDIO && AUDIO[c.id];
    if (!a) return "";
    return `
      <section class="audio-card" data-audio>
        <div class="audio-art" style="${ART.style(idx)}">${ART.html(idx, 4)}</div>
        <div class="audio-main">
          <div class="audio-head">
            <div><span class="audio-kicker">Version audio · ${fmt(a.duration)}</span><b>La leçon racontée simplement</b></div>
            <button class="audio-speed" type="button" data-speed title="Vitesse de lecture">1×</button>
          </div>
          <div class="audio-controls">
            <button class="audio-play" type="button" data-play aria-label="Écouter">${ICON_PLAY}</button>
            <input class="audio-seek" type="range" min="0" max="${a.duration}" step="1" value="0" data-seek aria-label="Position dans l'audio">
            <span class="audio-time" data-time>0:00 / ${fmt(a.duration)}</span>
          </div>
          <details class="audio-text"><summary>Lire le texte</summary>${a.text.map((p) => `<p>${esc(p)}</p>`).join("")}</details>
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

  /* ---------------- Chapitre ---------------- */
  function chapter(id, sectionId) {
    const idx = CHAPTERS.findIndex((c) => c.id === id);
    if (idx < 0) return notFound();
    const c = CHAPTERS[idx], prev = CHAPTERS[idx - 1], next = CHAPTERS[idx + 1];
    app.innerHTML = `
      <article class="container">
        <div class="crumbs"><a href="#/cours">Leçons</a><span>/</span>Leçon ${idx + 1}</div>
        <div class="chapter-banner" style="${ART.style(idx)}">${ART.html(idx, 9)}<span>${String(idx + 1).padStart(2, "0")}</span></div>
        <header class="chapter-head">
          <div class="kicker">Leçon ${idx + 1} sur ${CHAPTERS.length}</div>
          <h1>${esc(c.title)}</h1>
          <p class="lead">${esc(c.lead)}</p>
          <div class="meta">${c.td.map((t) => `<span class="pill td">${esc(t)}</span>`).join("")}<span class="pill">≈ ${mins(c)} min de lecture</span></div>
        </header>
        ${audioCard(c, idx)}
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
    window.mountMetropolis && window.mountMetropolis(app);
    window.mountWidgets && window.mountWidgets(app);
    mountAudio(app);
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
    { t: "Vocabulaire de base", head: ["Notion", "À savoir"], rows: [
      ["Problème d'optimisation", "espace S + contraintes + fonction objectif f"],
      ["Voisinage N(s)", "solutions obtenues par un mouvement"],
      ["Optimum local", "meilleur que tous ses voisins"],
      ["Intensification", "creuser autour des bonnes solutions"],
      ["Diversification", "explorer de nouvelles régions"],
      ["Trajectoire", "tabou, recuit (1 solution)"],
      ["Population", "génétique, fourmis, essaims"],
      ["Exact", "hongrois O(n³) — pas une métaheuristique"]
    ] },
    { t: "Voyageur de commerce", head: ["Élément", "Valeur"], rows: [
      ["Solution", "permutation des villes"],
      ["Nombre de tours", "(n−1)!/2 (12 pour n = 5)"],
      ["Évaluer un tour", "Θ(n) avec matrice D pré-calculée"],
      ["Swap", "n(n−1)/2 voisins"],
      ["2-opt", "inverse un segment, supprime les croisements"],
      ["Gain 2-opt", "d(a,c) + d(b,d) − d(a,b) − d(c,d)"],
      ["Plus proche voisin", "glouton Θ(n²)"]
    ] },
    { t: "Recherche tabou (Ex 1, 2, 8)", head: ["Élément", "À savoir"], rows: [
      ["Choix", "meilleur voisin NON tabou, même s'il est pire"],
      ["Liste tabou", "FIFO de mouvements (pas de solutions)"],
      ["Liste trop courte", "cycles"],
      ["Liste trop longue", "exploration bridée"],
      ["Aspiration", "tabou autorisé s'il bat le record"],
      ["Arrêt", "max itérations, stagnation, coût cible"],
      ["Retourner", "la meilleure solution, pas la courante"]
    ] },
    { t: "Recuit simulé (Ex 6)", head: ["Élément", "À savoir"], rows: [
      ["ΔE < 0", "toujours accepté"],
      ["ΔE ≥ 0", "accepté si random() < e^(−ΔE/T)"],
      ["T haute / basse", "exploration / descente"],
      ["Refroidissement", "T ← α·T, α ∈ [0,8 ; 0,99]"],
      ["Palier", "N essais à T constante"],
      ["ΔE = 10, T = 100 / 10 / 1", "0,905 / 0,368 / 0,000045"],
      ["Mémoire", "aucune (stochastique)"]
    ] },
    { t: "Algorithmes génétiques (Ex 3, 4)", head: ["Élément", "À savoir"], rows: [
      ["4 piliers", "population, diversité, hérédité, sélection"],
      ["Roulette", "P(i) = fᵢ / Σf"],
      ["Tournoi", "meilleur de k tirés ; k ↑ = pression ↑"],
      ["Croisement", "pc ≈ 0,6 – 0,9"],
      ["Mutation", "pm ≈ 0,01 – 0,1 → diversité"],
      ["Élitisme", "le meilleur passe toujours"],
      ["Permutations", "croisement OX ou PMX"]
    ] },
    { t: "Sac à dos (Ex 4)", head: ["Élément", "Valeur"], rows: [
      ["Modèle", "max Σpᵢxᵢ, Σwᵢxᵢ ≤ W, xᵢ ∈ {0,1}"],
      ["Instance", "p = 7,4,3,3 · w = 13,12,8,10 · W = 30"],
      ["Optimum", "{1, 2} → 1100, valeur 11, poids 25"],
      ["Glouton p/w", "{1, 3} → valeur 10 (pas optimal)"],
      ["Codage", "binaire, 2ⁿ solutions"],
      ["Contrainte", "peine de mort / pénalité / réparation"]
    ] },
    { t: "Colonies de fourmis (Ex 5)", head: ["Élément", "À savoir"], rows: [
      ["Mise à jour (poly)", "f(t+1) = (1−evap)·f(t) + dépôt + diff"],
      ["Évaporation", "oublier → diversification"],
      ["Choix", "p ∝ τ^α · η^β, η = 1/d"],
      ["Dépôt", "Q / L_k (tour court = gros dépôt)"],
      ["α = 0", "glouton probabiliste"],
      ["Principe", "stigmergie, méthode constructive"]
    ] },
    { t: "Algorithme hongrois (Ex 7)", head: ["Étape", "Action"], rows: [
      ["1–2", "réduire lignes puis colonnes"],
      ["3", "couvrir les zéros, minimum de traits"],
      ["4", "n traits → n zéros indépendants → fin"],
      ["5", "−m non couverts, +m intersections"],
      ["Maximisation", "c ← M − c"],
      ["Matrice non carrée", "lignes/colonnes fictives à 0"],
      ["Ex 7", "t1→m1, t2→m3, t3→m4, t4→m2, t5→m5 = 29"]
    ] },
    { t: "Emploi du temps (Ex 2)", head: ["Élément", "Valeur"], rows: [
      ["Créneaux", "4 périodes × 2 jours = 8"],
      ["Séances", "3 groupes × 3 ens. × 2 = 18"],
      ["Coût", "nb pondéré de contraintes violées"],
      ["Voisinage (déplacer)", "18 × 7 = 126 voisins"],
      ["Ordre des contraintes", "importance → poids"],
      ["e2 sans 8h-10h", "4 créneaux pour 6 séances : infaisable"]
    ] },
    { t: "Tournoi sportif (Ex 8)", head: ["Élément", "Valeur"], rows: [
      ["Matchs", "n(n−1)/2"],
      ["Journées (n pair)", "n − 1, de n/2 matchs"],
      ["Journées (n impair)", "n, une équipe exempte"],
      ["Initialisation", "méthode du cercle"],
      ["Coût", "conflits (poids fort) + déséquilibres"],
      ["Voisinage", "déplacer / échanger des matchs"]
    ] },
    { t: "Essaims particulaires", head: ["Terme", "Rôle"], rows: [
      ["v ← w·v + …", "inertie"],
      ["c₁·r₁·(pbest − x)", "composante cognitive"],
      ["c₂·r₂·(gbest − x)", "composante sociale"],
      ["x ← x + v", "déplacement"],
      ["Domaine", "variables continues"]
    ] }
  ];
  function memo() {
    const MEMO_ = SITE && SITE.memo ? SITE.memo : MEMO;
    const TRAPS = SITE && SITE.traps ? SITE.traps : null;
    app.innerHTML = `
      <div class="container wide">
        <div class="chapter-head"><div class="kicker">Révision express</div><h1>Fiche mémo</h1><p class="lead">Toutes les formules, valeurs et corrigés à connaître sur une page. Idéal la veille de l'examen.</p></div>
        <input class="search-input" placeholder="${SITE && SITE.memoPlaceholder ? SITE.memoPlaceholder : "Filtrer (ex : aspiration, roulette, 29, évaporation…)"}" data-search>
        <div class="memo-grid prose">
          ${MEMO_.map((b) => `<div class="memo-card"><h3>${esc(b.t)}</h3><table><tr>${b.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr>${b.rows.map((r) => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join("")}</table></div>`).join("")}
        </div>
        ${TRAPS ? `<div class="box exam" style="margin-top:24px"><span class="box-title">Les ${TRAPS.length} pièges favoris</span><ol>${TRAPS.map((t) => `<li>${t}</li>`).join("")}</ol></div>` : `<div class="box exam" style="margin-top:24px"><span class="box-title">Les 10 pièges favoris</span><ol>
          <li>Dire que le recuit accepte <b>toujours</b> les mauvaises solutions (non : avec probabilité e^(−ΔE/T)).</li>
          <li>Oublier que le tabou prend le meilleur voisin <b>même s'il est pire</b>.</li>
          <li>Stocker des solutions complètes dans la liste tabou au lieu de mouvements.</li>
          <li>Oublier le critère d'aspiration.</li>
          <li>Retourner la solution courante au lieu de la meilleure rencontrée.</li>
          <li>Croisement à un point sur une permutation : doublons, individu invalide.</li>
          <li>Confondre évaporation (diversification) et dépôt (intensification).</li>
          <li>Classer le hongrois parmi les métaheuristiques (il est exact, O(n³)).</li>
          <li>Au hongrois : ajouter m aux éléments couverts <b>une</b> fois (non, seulement aux intersections).</li>
          <li>Chercher un coût 0 sur un problème infaisable (emploi du temps avec e2 sans 8h-10h).</li>
        </ol></div>`}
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
    window.Lab && Lab.stop();
    closeMenu();
    const h = location.hash.replace(/^#/, "") || "/";
    const [path, query] = h.split("?");
    const params = new URLSearchParams(query || "");
    const parts = path.split("/").filter(Boolean);
    let active = null, label = "";
    if (!parts.length) { setNav("home"); home(); window.scrollTo({ top: 0 }); }
    else if (parts[0] === "cours" && parts[1]) { setNav("cours"); active = parts[1]; chapter(parts[1], parts[2]); label = (CHAPTERS.find((c) => c.id === active) || {}).title || ""; }
    else if (parts[0] === "cours") { setNav("cours"); courseIndex(); window.scrollTo({ top: 0 }); label = "Cours"; }
    else if (parts[0] === "algos" && window.renderAlgos) { setNav("algos"); renderAlgos(app, parts[1]); label = "Algos en pseudo-code"; }
    else if (parts[0] === "memo") { setNav("memo"); memo(); window.scrollTo({ top: 0 }); label = "Fiche mémo"; }
    else if (parts[0] === "labo" && window.Lab) { setNav("labo"); Lab.render(app, parts[1] || "tabou"); window.scrollTo({ top: 0 }); label = "Labo"; }
    else if (parts[0] === "quiz") { setNav("quiz"); Quiz.renderLobby(app, { ch: params.get("ch") }); window.scrollTo({ top: 0 }); label = "Quiz"; }
    else notFound();
    renderSidebar(active);
    document.title = (label ? label + " · " : "") + (SITE ? SITE.name : "Optimisation") + " · Révisions";
  }

  window.addEventListener("hashchange", route);
  route();
})();
