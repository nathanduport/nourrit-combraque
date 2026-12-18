/* =========================================================
   Moteur de quiz — modes, score, séries, vies, records
   ========================================================= */
(function () {
  const STORE_KEY = window.SITE ? window.SITE.key + "-quiz-v1" : "guessoum-opti-quiz-v1";
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  // texte de question : on autorise `code` inline
  const fmt = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const KEYS = ["A", "B", "C", "D", "E", "F"];

  // ids stables
  const counters = {};
  QUESTIONS.forEach((q) => { counters[q.ch] = (counters[q.ch] || 0) + 1; q.id = q.ch + "-" + counters[q.ch]; });
  const chapterTitle = (id) => (CHAPTERS.find((c) => c.id === id) || {}).title || id;
  const chapterNum = (id) => CHAPTERS.findIndex((c) => c.id === id) + 1;

  /* ---------------- stockage ---------------- */
  function load() {
    try { return Object.assign({ best: {}, stats: {}, history: [], sound: true, games: 0 }, JSON.parse(localStorage.getItem(STORE_KEY) || "{}")); }
    catch (e) { return { best: {}, stats: {}, history: [], sound: true, games: 0 }; }
  }
  function save(d) { try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {} }
  let DB = load();

  function chapterMastery(ch) {
    const qs = QUESTIONS.filter((q) => q.ch === ch);
    let ok = 0;
    qs.forEach((q) => { const s = DB.stats[q.id]; if (s && s.last === 1) ok++; });
    return qs.length ? ok / qs.length : 0;
  }
  function failedQuestions() { return QUESTIONS.filter((q) => DB.stats[q.id] && DB.stats[q.id].last === 0); }

  /* ---------------- sons ---------------- */
  let actx = null;
  function beep(type) {
    if (!DB.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const notes = { ok: [660, 880], ko: [220, 160], end: [523, 659, 784, 1046], tick: [1200] }[type] || [440];
      notes.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type === "ko" ? "sawtooth" : "sine"; o.frequency.value = f;
        const t = actx.currentTime + i * 0.09;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(type === "tick" ? 0.04 : 0.12, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.18);
      });
    } catch (e) {}
  }

  /* ---------------- confettis ---------------- */
  function confetti() {
    const c = document.getElementById("confetti"); if (!c) return;
    const ctx = c.getContext("2d"); c.width = innerWidth; c.height = innerHeight;
    const colors = ["#8b5cf6", "#c4b5fd", "#6d4cf0", "#16130f", "#a385ff", "#2f9e6a"];
    const P = Array.from({ length: 180 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.5, vx: (Math.random() - 0.5) * 4, vy: 2 + Math.random() * 4, r: 4 + Math.random() * 5, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, col: colors[(Math.random() * colors.length) | 0] }));
    let frames = 0;
    (function tick() {
      ctx.clearRect(0, 0, c.width, c.height);
      P.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.a += p.va; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.col; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore(); });
      if (++frames < 220) requestAnimationFrame(tick); else ctx.clearRect(0, 0, c.width, c.height);
    })();
  }
  function floatPoints(txt, el) {
    const r = (el || document.body).getBoundingClientRect();
    const d = document.createElement("div"); d.className = "floating-points"; d.textContent = txt;
    d.style.left = (r.left + r.width / 2 - 30) + "px"; d.style.top = (r.top + 10) + "px";
    document.body.appendChild(d); setTimeout(() => d.remove(), 1000);
  }

  /* ---------------- modes ---------------- */
  const MODES = {
    training: { icon: "📚", name: "Entraînement", desc: "Choisis tes chapitres, prends ton temps, lis chaque correction.", timer: 0, count: 15, lives: 0 },
    exam: { icon: "📝", name: "Examen blanc", desc: "20 questions de tous les chapitres, chrono par question, bonus de vitesse.", timer: 1, count: 20, lives: 0 },
    survival: { icon: "❤️", name: "Survie", desc: "3 vies. La difficulté monte. Jusqu'où iras-tu ?", timer: 0, count: Infinity, lives: 3 },
    blitz: { icon: "⚡", name: "Contre-la-montre", desc: "90 secondes, un max de bonnes réponses. Pas le temps de réfléchir !", timer: 0, count: Infinity, lives: 0, global: 90 },
    errors: { icon: "🎯", name: "Mes erreurs", desc: "Rejoue uniquement les questions ratées lors de tes dernières parties.", timer: 0, count: 30, lives: 0 }
  };

  let lobby = { mode: "training", chapters: new Set(CHAPTERS.map((c) => c.id)), count: 15, diff: "all" };
  let G = null; // partie en cours
  let root = null;

  /* ================== LOBBY ================== */
  function renderLobby(el, opts) {
    root = el; stopTimers(); G = null;
    if (opts && opts.ch) { lobby.mode = "training"; lobby.chapters = new Set([opts.ch]); }
    const failed = failedQuestions().length;
    const totalGames = DB.history.length;
    el.innerHTML = `
      <div class="container wide">
        <div class="chapter-head">
          <div class="kicker">Zone de jeu</div>
          <h1>Quiz ${window.SITE ? esc(window.SITE.name) : "Optimisation"}</h1>
          <p class="lead">${QUESTIONS.length} ${window.SITE && window.SITE.quizLead ? window.SITE.quizLead : "questions tirées du polycopié (exercices 1 à 8) et de ce que la prof peut demander. Gagne des points, enchaîne les séries, bats tes records."}</p>
        </div>
        <div class="quiz-modes">
          ${Object.entries(MODES).map(([k, m]) => `
            <button class="mode ${lobby.mode === k ? "selected" : ""}" data-mode="${k}" ${k === "errors" && !failed ? "disabled style='opacity:.5;cursor:not-allowed'" : ""}>
              <div class="mode-icon">${m.icon}</div>
              <h3>${m.name}</h3>
              <p>${m.desc}${k === "errors" ? ` <b>(${failed} à revoir)</b>` : ""}</p>
              <div class="best">${DB.best[k] ? "🏆 Record : " + DB.best[k].toLocaleString("fr-FR") + " pts" : "Pas encore de record"}</div>
            </button>`).join("")}
        </div>
        <div class="setup-panel" id="setup"></div>
        <h2 class="section-title">📈 Ta maîtrise par chapitre</h2>
        <div class="setup-panel">
          ${CHAPTERS.map((c, i) => { const m = Math.round(chapterMastery(c.id) * 100); return `<div class="chap-score"><span class="name">${i + 1}. ${esc(c.title)}</span><span class="bar"><i style="width:${m}%;background:${m >= 75 ? "var(--good)" : m >= 40 ? "var(--warn)" : "var(--accent)"}"></i></span><b style="width:44px;text-align:right">${m}%</b></div>`; }).join("")}
          <p style="font-size:13px;color:var(--muted);margin:10px 0 0">Une question compte comme maîtrisée si ta dernière réponse était juste.</p>
        </div>
        ${totalGames ? `<h2 class="section-title">🕑 Dernières parties</h2>
        <div class="setup-panel"><table class="leader"><tr><th>Date</th><th>Mode</th><th>Score</th><th>Réussite</th><th>Meilleure série</th></tr>
        ${DB.history.slice(-8).reverse().map((h) => `<tr><td>${new Date(h.date).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}</td><td>${MODES[h.mode] ? MODES[h.mode].icon + " " + MODES[h.mode].name : h.mode}</td><td><b>${h.score.toLocaleString("fr-FR")}</b></td><td>${h.ok}/${h.total}</td><td>🔥 ${h.streak}</td></tr>`).join("")}
        </table>
        <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-ghost" id="resetStats">Réinitialiser mes statistiques</button><button class="btn btn-ghost" id="toggleSound">${DB.sound ? "🔊 Son activé" : "🔇 Son coupé"}</button></div></div>` : `<div style="margin-top:14px"><button class="btn btn-ghost" id="toggleSound">${DB.sound ? "🔊 Son activé" : "🔇 Son coupé"}</button></div>`}
      </div>`;
    el.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => { if (b.disabled) return; lobby.mode = b.dataset.mode; renderLobby(el); }));
    const rs = el.querySelector("#resetStats");
    if (rs) rs.addEventListener("click", () => { if (confirm("Effacer records, historique et statistiques ?")) { DB = { best: {}, stats: {}, history: [], sound: DB.sound }; save(DB); renderLobby(el); } });
    el.querySelector("#toggleSound").addEventListener("click", () => { DB.sound = !DB.sound; save(DB); renderLobby(el); });
    renderSetup(el.querySelector("#setup"));
  }

  function renderSetup(box) {
    const m = MODES[lobby.mode];
    const showChapters = lobby.mode === "training" || lobby.mode === "survival" || lobby.mode === "blitz";
    box.innerHTML = `
      <h3>${m.icon} ${m.name}</h3>
      ${showChapters ? `
        <div class="chap-pick">
          ${CHAPTERS.map((c, i) => `<label class="${lobby.chapters.has(c.id) ? "on" : ""}"><input type="checkbox" value="${c.id}" ${lobby.chapters.has(c.id) ? "checked" : ""}>${i + 1}. ${esc(c.title)}</label>`).join("")}
        </div>` : `<p style="color:var(--muted);margin:0">${lobby.mode === "exam" ? "Tous les chapitres, questions tirées au hasard. 20 à 40 s par question selon la difficulté." : "Les questions dont ta dernière réponse était fausse."}</p>`}
      <div class="setup-row">
        <div class="left">
          ${showChapters ? `<button class="btn btn-ghost" data-all>Tout cocher</button><button class="btn btn-ghost" data-none>Tout décocher</button>` : ""}
          ${lobby.mode === "training" ? `<select class="sel" data-count>${[10, 15, 20, 30, 50].map((n) => `<option value="${n}" ${lobby.count === n ? "selected" : ""}>${n} questions</option>`).join("")}<option value="999" ${lobby.count === 999 ? "selected" : ""}>Toutes</option></select>` : ""}
          ${lobby.mode === "training" || lobby.mode === "blitz" ? `<select class="sel" data-diff><option value="all">Toutes difficultés</option><option value="1" ${lobby.diff === "1" ? "selected" : ""}>★ Facile</option><option value="2" ${lobby.diff === "2" ? "selected" : ""}>★★ Moyen</option><option value="3" ${lobby.diff === "3" ? "selected" : ""}>★★★ Difficile</option></select>` : ""}
          <span class="pill" data-avail></span>
        </div>
        <button class="btn btn-primary" data-start>C'est parti ! ▶</button>
      </div>`;
    const updAvail = () => { box.querySelector("[data-avail]").textContent = pool().length + " questions disponibles"; };
    box.querySelectorAll(".chap-pick input").forEach((i) => i.addEventListener("change", () => { i.checked ? lobby.chapters.add(i.value) : lobby.chapters.delete(i.value); i.parentElement.classList.toggle("on", i.checked); updAvail(); }));
    const all = box.querySelector("[data-all]"), none = box.querySelector("[data-none]");
    if (all) all.addEventListener("click", () => { lobby.chapters = new Set(CHAPTERS.map((c) => c.id)); renderSetup(box); });
    if (none) none.addEventListener("click", () => { lobby.chapters = new Set(); renderSetup(box); });
    const cnt = box.querySelector("[data-count]"); if (cnt) cnt.addEventListener("change", () => { lobby.count = +cnt.value; });
    const dif = box.querySelector("[data-diff]"); if (dif) dif.addEventListener("change", () => { lobby.diff = dif.value; updAvail(); });
    box.querySelector("[data-start]").addEventListener("click", () => {
      if (!pool().length) { UI.toast("Sélectionne au moins un chapitre 😉"); return; }
      start();
    });
    updAvail();
  }

  function pool() {
    let qs;
    if (lobby.mode === "exam") qs = QUESTIONS.slice();
    else if (lobby.mode === "errors") qs = failedQuestions();
    else qs = QUESTIONS.filter((q) => lobby.chapters.has(q.ch));
    if ((lobby.mode === "training" || lobby.mode === "blitz") && lobby.diff !== "all") qs = qs.filter((q) => String(q.diff) === lobby.diff);
    return qs;
  }

  /* ================== PARTIE ================== */
  function start() {
    const m = MODES[lobby.mode];
    let qs = shuffle(pool());
    if (lobby.mode === "survival") qs.sort((a, b) => a.diff - b.diff + (Math.random() - 0.5) * 1.2);
    if (lobby.mode === "exam") {
      // équilibre : on prend au moins une question par chapitre si possible
      const byCh = {}; qs.forEach((q) => (byCh[q.ch] = byCh[q.ch] || []).push(q));
      const pick = []; Object.values(byCh).forEach((l) => pick.push(l[0]));
      const rest = qs.filter((q) => !pick.includes(q));
      qs = shuffle(pick.concat(rest.slice(0, Math.max(0, m.count - pick.length)))).slice(0, m.count);
    } else if (isFinite(m.count)) {
      const c = lobby.mode === "training" ? lobby.count : m.count;
      qs = qs.slice(0, c);
    }
    G = {
      mode: lobby.mode, m, qs, i: 0, score: 0, streak: 0, bestStreak: 0, ok: 0, answered: 0,
      lives: m.lives, log: [], qStart: 0, timeLeft: 0, globalLeft: m.global || 0, locked: false, cycle: 0
    };
    if (G.mode === "blitz") startGlobalTimer();
    renderQuestion();
  }

  let qTimer = null, gTimer = null;
  function stopTimers() { clearInterval(qTimer); clearInterval(gTimer); qTimer = gTimer = null; document.onkeydown = null; }

  function startGlobalTimer() {
    gTimer = setInterval(() => {
      G.globalLeft -= 0.1;
      const hudT = root.querySelector("[data-gtime]");
      if (hudT) hudT.textContent = Math.max(0, Math.ceil(G.globalLeft)) + " s";
      const bar = root.querySelector(".timer-bar > i");
      if (bar) { const r = Math.max(0, G.globalLeft / G.m.global); bar.style.width = r * 100 + "%"; bar.style.background = r < 0.2 ? "var(--bad)" : r < 0.5 ? "var(--warn)" : "var(--good)"; }
      if (G.globalLeft <= 0) { stopTimers(); finish(); }
    }, 100);
  }

  function currentQ() {
    if (G.i >= G.qs.length) {
      if (G.mode === "survival" || G.mode === "blitz") { G.qs = G.qs.concat(shuffle(pool())); G.cycle++; }
      else return null;
    }
    return G.qs[G.i];
  }

  function hud() {
    const total = isFinite(G.qs.length) && G.mode !== "survival" && G.mode !== "blitz" ? G.qs.length : null;
    return `
      <div class="hud">
        <div class="hud-item score"><small>Score</small><b data-score>${G.score.toLocaleString("fr-FR")}</b></div>
        <div class="hud-item streak"><small>Série</small><b data-streak class="${G.streak >= 3 ? "hot" : ""}">🔥 ${G.streak}</b></div>
        <div class="hud-item"><small>Multiplicateur</small><b>×${mult().toFixed(1)}</b></div>
        ${G.mode === "survival" ? `<div class="hud-item"><small>Vies</small><b class="lives">${"❤️".repeat(G.lives)}${"🖤".repeat(Math.max(0, G.m.lives - G.lives))}</b></div>` : ""}
        ${G.mode === "blitz" ? `<div class="hud-item"><small>Temps</small><b data-gtime>${Math.ceil(G.globalLeft)} s</b></div>` : ""}
        ${G.mode === "exam" ? `<div class="hud-item"><small>Chrono</small><b data-qtime>–</b></div>` : ""}
        <div class="spacer"></div>
        <div class="hud-item" style="text-align:right"><small>Question</small><b>${G.i + 1}${total ? " / " + total : ""}</b></div>
        <button class="btn btn-ghost" data-quit title="Abandonner">✕</button>
      </div>
      ${total ? `<div class="progress"><i style="width:${(G.i / total) * 100}%"></i></div>` : ""}
      ${G.mode === "blitz" || G.mode === "exam" ? `<div class="timer-bar"><i style="width:100%"></i></div>` : ""}`;
  }

  const mult = () => Math.min(2, 1 + 0.1 * G.streak);
  const timeFor = (q) => 15 + 10 * q.diff + (q.code ? 10 : 0) + (q.type === "order" ? 15 : 0);

  function renderQuestion() {
    const q = currentQ();
    if (!q) return finish();
    G.locked = false;
    G.qStart = performance.now();
    const ch = CHAPTERS.find((c) => c.id === q.ch);
    let body = "";
    if (q.type === "qcm" || q.type === "multi") {
      G.order = shuffle(q.choices.map((_, i) => i));
      G.picked = new Set();
      body = `<div class="answers">${G.order.map((ci, k) => `<button class="answer" data-k="${k}"><span class="key">${KEYS[k]}</span><span>${fmt(q.choices[ci])}</span></button>`).join("")}</div>`;
    } else if (q.type === "vf") {
      body = `<div class="answers two"><button class="answer" data-vf="1"><span class="key">V</span><span>Vrai</span></button><button class="answer" data-vf="0"><span class="key">F</span><span>Faux</span></button></div>`;
    } else if (q.type === "input") {
      body = `<input class="free-input" data-input placeholder="Ta réponse…" autocomplete="off" inputmode="text">`;
    } else if (q.type === "order") {
      let sh = shuffle(q.items); if (sh.join() === q.items.join()) sh = sh.reverse();
      G.pool = sh; G.target = [];
      body = `<div class="order-label">Clique dans l'ordre :</div><div class="order-pool" data-pool></div><div class="order-label">Ton classement :</div><div class="order-target" data-target></div>`;
    }
    const needsValidate = q.type === "multi" || q.type === "input" || q.type === "order";
    root.innerHTML = `
      <div class="quiz-stage">
        ${hud()}
        <div class="qcard">
          <div class="qmeta">
            <span class="pill td">Ch. ${chapterNum(q.ch)} · ${esc(ch ? ch.title : q.ch)}</span>
            <span class="pill diff-${q.diff}">${"★".repeat(q.diff)}${"☆".repeat(3 - q.diff)}</span>
            <span class="pill">${{ qcm: "QCM", multi: "Plusieurs réponses", vf: "Vrai / Faux", input: "Réponse libre", order: "Classement" }[q.type]}</span>
          </div>
          <p class="qtext">${fmt(q.q)}</p>
          ${q.type === "multi" ? `<div class="qhint">Sélectionne toutes les bonnes réponses puis valide.</div>` : ""}
          ${q.code ? `<pre data-lang="python"><code>${window.__hl ? window.__hl(q.code) : esc(q.code)}</code></pre>` : ""}
          ${body}
          <div data-feedback></div>
          <div class="qactions">
            <span class="hint-keys">${q.type === "qcm" || q.type === "multi" ? "Raccourcis : <kbd>A</kbd>–<kbd>" + KEYS[(q.choices.length || 1) - 1] + "</kbd>" : q.type === "vf" ? "Raccourcis : <kbd>V</kbd> / <kbd>F</kbd>" : ""}${needsValidate ? " · <kbd>Entrée</kbd> pour valider" : ""}</span>
            ${needsValidate ? `<button class="btn btn-primary" data-validate>Valider</button>` : ""}
          </div>
        </div>
      </div>`;
    root.querySelector("[data-quit]").addEventListener("click", () => { if (confirm("Abandonner la partie ? Ton score sera quand même enregistré.")) { stopTimers(); finish(true); } });
    // interactions
    if (q.type === "qcm") {
      root.querySelectorAll("[data-k]").forEach((b) => b.addEventListener("click", () => answer(q, +b.dataset.k)));
    } else if (q.type === "multi") {
      root.querySelectorAll("[data-k]").forEach((b) => b.addEventListener("click", () => {
        if (G.locked) return; const k = +b.dataset.k;
        G.picked.has(k) ? G.picked.delete(k) : G.picked.add(k); b.classList.toggle("picked", G.picked.has(k));
      }));
    } else if (q.type === "vf") {
      root.querySelectorAll("[data-vf]").forEach((b) => b.addEventListener("click", () => answer(q, b.dataset.vf === "1")));
    } else if (q.type === "input") {
      const inp = root.querySelector("[data-input]"); setTimeout(() => inp.focus(), 50);
    } else if (q.type === "order") {
      renderOrder();
    }
    const v = root.querySelector("[data-validate]");
    if (v) v.addEventListener("click", () => {
      if (G.locked) return next();
      if (q.type === "multi") { if (!G.picked.size) return UI.toast("Sélectionne au moins une réponse"); answer(q, null); }
      else if (q.type === "input") { const val = root.querySelector("[data-input]").value; if (!val.trim()) return UI.toast("Écris une réponse"); answer(q, val); }
      else if (q.type === "order") { if (G.pool.length) return UI.toast("Place tous les éléments"); answer(q, null); }
    });
    // clavier
    document.onkeydown = (e) => {
      if (e.target.tagName === "INPUT" && e.key !== "Enter") return;
      const key = e.key.toUpperCase();
      if (e.key === "Enter") {
        e.preventDefault();
        if (G.locked) return next();
        const vb = root.querySelector("[data-validate]"); if (vb) vb.click();
        return;
      }
      if (G.locked) return;
      if (q.type === "qcm" || q.type === "multi") {
        const k = KEYS.indexOf(key); const k2 = "123456".indexOf(e.key); const idx = k >= 0 ? k : k2;
        if (idx >= 0 && idx < q.choices.length) { const b = root.querySelector(`[data-k="${idx}"]`); if (b) b.click(); }
      } else if (q.type === "vf") {
        if (key === "V") answer(q, true); if (key === "F") answer(q, false);
      }
    };
    // chrono par question (examen)
    if (G.mode === "exam") {
      G.timeLeft = timeFor(q);
      const max = G.timeLeft;
      clearInterval(qTimer);
      qTimer = setInterval(() => {
        if (G.locked) return;
        G.timeLeft -= 0.1;
        const t = root.querySelector("[data-qtime]"); if (t) t.textContent = Math.max(0, Math.ceil(G.timeLeft)) + " s";
        const bar = root.querySelector(".timer-bar > i");
        if (bar) { const r = Math.max(0, G.timeLeft / max); bar.style.width = r * 100 + "%"; bar.style.background = r < 0.25 ? "var(--bad)" : r < 0.5 ? "var(--warn)" : "var(--good)"; }
        if (G.timeLeft <= 0) answer(q, "__timeout__");
      }, 100);
    }
  }

  function renderOrder() {
    const P = root.querySelector("[data-pool]"), T = root.querySelector("[data-target]");
    P.innerHTML = G.pool.map((x, i) => `<button class="order-chip" data-p="${i}">${esc(x)}</button>`).join("") || `<span style="color:var(--muted);font-size:13px">✔ tout est placé</span>`;
    T.innerHTML = G.target.map((x, i) => `<button class="order-chip" data-t="${i}">${esc(x)}</button>`).join("");
    P.querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => { if (G.locked) return; G.target.push(G.pool.splice(+b.dataset.p, 1)[0]); renderOrder(); }));
    T.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => { if (G.locked) return; G.pool.push(G.target.splice(+b.dataset.t, 1)[0]); renderOrder(); }));
  }

  const norm = (s) => String(s).toLowerCase().replace(/\s+/g, "").replace(/,/g, ".").replace(/[θΘ]|theta/g, "").replace(/[()]/g, "").replace(/²/g, "^2").replace(/³/g, "^3");

  function answer(q, val) {
    if (G.locked) return;
    G.locked = true;
    const elapsed = (performance.now() - G.qStart) / 1000;
    let correct = false, timeout = val === "__timeout__";
    if (!timeout) {
      if (q.type === "qcm") correct = G.order[val] === q.answer;
      else if (q.type === "vf") correct = val === q.answer;
      else if (q.type === "multi") { const chosen = [...G.picked].map((k) => G.order[k]).sort(); correct = chosen.join() === q.answer.slice().sort().join(); }
      else if (q.type === "input") correct = q.answers.some((a) => norm(a) === norm(val));
      else if (q.type === "order") correct = G.target.join("§") === q.items.join("§");
    }
    // score
    let pts = 0;
    if (correct) {
      G.streak++; G.bestStreak = Math.max(G.bestStreak, G.streak); G.ok++;
      const base = 100 * q.diff;
      let speed = 0;
      if (G.mode === "exam") speed = Math.round(50 * Math.max(0, G.timeLeft / timeFor(q)));
      if (G.mode === "blitz") speed = Math.round(Math.max(0, 40 - elapsed * 5));
      pts = Math.round((base + speed) * mult());
      G.score += pts;
    } else {
      G.streak = 0;
      if (G.mode === "survival") G.lives--;
      if (G.mode === "blitz") G.globalLeft = Math.max(0, G.globalLeft - 3);
    }
    G.answered++;
    G.log.push({ q, correct, val, timeout });
    const st = DB.stats[q.id] || { ok: 0, ko: 0 };
    correct ? st.ok++ : st.ko++; st.last = correct ? 1 : 0; DB.stats[q.id] = st; save(DB);
    beep(correct ? "ok" : "ko");

    // affichage correction
    if (q.type === "qcm" || q.type === "multi") {
      const good = q.type === "qcm" ? [q.answer] : q.answer;
      root.querySelectorAll("[data-k]").forEach((b) => {
        const ci = G.order[+b.dataset.k]; b.disabled = true;
        if (good.includes(ci)) b.classList.add("correct");
        else if ((q.type === "qcm" && +b.dataset.k === val) || (q.type === "multi" && G.picked.has(+b.dataset.k))) b.classList.add("wrong");
      });
    } else if (q.type === "vf") {
      root.querySelectorAll("[data-vf]").forEach((b) => {
        b.disabled = true; const v = b.dataset.vf === "1";
        if (v === q.answer) b.classList.add("correct"); else if (v === val) b.classList.add("wrong");
      });
    } else if (q.type === "input") {
      const inp = root.querySelector("[data-input]"); inp.disabled = true; inp.classList.add(correct ? "correct" : "wrong");
    } else if (q.type === "order") {
      root.querySelectorAll("[data-t]").forEach((b, i) => b.classList.add(G.target[i] === q.items[i] ? "ok" : "ko"));
    }
    const sol = q.type === "input" ? `Réponse attendue : <b>${esc(q.answers[0])}</b>. ` : q.type === "order" ? `Bon ordre : <b>${q.items.map(esc).join(" → ")}</b>. ` : "";
    const fb = root.querySelector("[data-feedback]");
    fb.innerHTML = `<div class="feedback ${correct ? "ok" : "ko"}">
      <div class="fb-title">${correct ? (G.streak >= 5 ? "🔥 Inarrêtable !" : G.streak >= 3 ? "⚡ En feu !" : "✅ Bien joué !") : timeout ? "⏰ Temps écoulé !" : "❌ Raté…"}${pts ? `<span class="fb-points">+${pts}</span>` : ""}</div>
      <p>${sol}${fmt(q.exp)}</p>
      ${!correct ? `<p><a href="#/cours/${q.ch}">→ Revoir le chapitre ${chapterNum(q.ch)}</a></p>` : ""}
    </div>`;
    if (correct) floatPoints("+" + pts, root.querySelector(".qcard"));
    const sc = root.querySelector("[data-score]"); if (sc) sc.textContent = G.score.toLocaleString("fr-FR");
    const sk = root.querySelector("[data-streak]"); if (sk) { sk.textContent = "🔥 " + G.streak; sk.classList.toggle("hot", G.streak >= 3); }

    const over = G.mode === "survival" && G.lives <= 0;
    const actions = root.querySelector(".qactions");
    if (G.mode === "blitz") { setTimeout(() => { if (G && G.locked && gTimer) next(); }, correct ? 650 : 1500); actions.innerHTML = `<span class="hint-keys">Question suivante…</span>`; return; }
    actions.innerHTML = `<span class="hint-keys"><kbd>Entrée</kbd> pour continuer</span><button class="btn btn-primary" data-next>${over ? "Voir mes résultats 💀" : G.i + 1 >= G.qs.length && G.mode !== "survival" ? "Voir mes résultats 🏁" : "Question suivante →"}</button>`;
    actions.querySelector("[data-next]").addEventListener("click", next);
    actions.querySelector("[data-next]").focus();
  }

  function next() {
    if (!G) return;
    clearInterval(qTimer);
    if (G.mode === "survival" && G.lives <= 0) return finish();
    G.i++;
    if (G.mode !== "survival" && G.mode !== "blitz" && G.i >= G.qs.length) return finish();
    renderQuestion();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ================== RÉSULTATS ================== */
  function finish(aborted) {
    stopTimers();
    if (!G) return;
    const g = G; G = null;
    const total = g.answered;
    const rate = total ? g.ok / total : 0;
    const grade = rate >= 0.95 ? "S" : rate >= 0.85 ? "A" : rate >= 0.7 ? "B" : rate >= 0.5 ? "C" : rate >= 0.3 ? "D" : "E";
    const note20 = (rate * 20).toFixed(1).replace(".", ",");
    const prev = DB.best[g.mode] || 0;
    const record = g.score > prev && g.score > 0;
    if (record) DB.best[g.mode] = g.score;
    if (total) { DB.history.push({ date: Date.now(), mode: g.mode, score: g.score, ok: g.ok, total, streak: g.bestStreak }); DB.history = DB.history.slice(-50); }
    save(DB);
    beep("end");
    if (rate >= 0.7 && total >= 5) confetti();
    const byCh = {};
    g.log.forEach((l) => { const b = (byCh[l.q.ch] = byCh[l.q.ch] || { ok: 0, n: 0 }); b.n++; if (l.correct) b.ok++; });
    const msg = rate >= 0.95 ? "Parfait. " + (window.SITE && window.SITE.prof ? window.SITE.prof : "La prof") + " n'a qu'à bien se tenir. 🏆" : rate >= 0.85 ? "Excellent travail, tu maîtrises ! 💪" : rate >= 0.7 ? "Solide ! Encore un petit effort sur les points faibles." : rate >= 0.5 ? "La moyenne est là, mais revois les chapitres en orange." : "Pas de panique : relis les chapitres puis rejoue en mode Mes erreurs.";
    const errs = g.log.filter((l) => !l.correct);
    root.innerHTML = `
      <div class="container">
        <div class="qcard results">
          <div class="kicker" >${g.m.icon} ${g.m.name}${aborted ? " · partie abandonnée" : ""}${g.mode === "survival" ? " · game over" : ""}${g.mode === "blitz" && !aborted ? " · temps écoulé" : ""}</div>
          <div class="grade">${grade}</div>
          <div class="big-score">${g.score.toLocaleString("fr-FR")} pts</div>
          ${record ? `<div class="newrecord">🏆 Nouveau record ! (avant : ${prev.toLocaleString("fr-FR")})</div>` : prev ? `<div style="color:var(--muted);margin-top:6px">Record : ${prev.toLocaleString("fr-FR")} pts</div>` : ""}
          <p style="color:var(--ink-2);margin:14px 0 0">${msg}</p>
          <div class="res-stats">
            <div class="stat"><b>${g.ok} / ${total}</b><span>bonnes réponses</span></div>
            <div class="stat"><b>${Math.round(rate * 100)} %</b><span>de réussite</span></div>
            <div class="stat"><b>${note20} / 20</b><span>note équivalente</span></div>
            <div class="stat"><b>🔥 ${g.bestStreak}</b><span>meilleure série</span></div>
          </div>
          ${Object.keys(byCh).length ? `<div style="text-align:left"><h3 style="margin:8px 0">Par chapitre</h3>${Object.entries(byCh).sort((a, b) => chapterNum(a[0]) - chapterNum(b[0])).map(([ch, b]) => { const r = Math.round((b.ok / b.n) * 100); return `<div class="chap-score"><a class="name" href="#/cours/${ch}">${chapterNum(ch)}. ${esc(chapterTitle(ch))}</a><span class="bar"><i style="width:${r}%;background:${r >= 75 ? "var(--good)" : r >= 40 ? "var(--warn)" : "var(--bad)"}"></i></span><b style="width:70px;text-align:right">${b.ok}/${b.n}</b></div>`; }).join("")}</div>` : ""}
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:22px">
            <button class="btn btn-primary" data-again>🔁 Rejouer</button>
            ${errs.length ? `<button class="btn btn-cyan" data-errors>🎯 Rejouer mes erreurs</button>` : ""}
            <a class="btn" href="#/quiz" data-lobby>🏠 Menu du quiz</a>
          </div>
        </div>
        ${errs.length ? `<div class="recap"><h2 class="section-title">📋 Correction de tes erreurs</h2>${errs.map((l) => `<div class="recap-item"><span class="ic">❌</span><div><b>${fmt(l.q.q)}</b><div class="exp">✔ ${l.q.type === "qcm" ? fmt(l.q.choices[l.q.answer]) : l.q.type === "multi" ? l.q.answer.map((i) => fmt(l.q.choices[i])).join(" · ") : l.q.type === "vf" ? (l.q.answer ? "Vrai" : "Faux") : l.q.type === "input" ? esc(l.q.answers[0]) : l.q.items.map(esc).join(" → ")} — ${fmt(l.q.exp)}</div></div></div>`).join("")}</div>` : ""}
      </div>`;
    root.querySelector("[data-again]").addEventListener("click", () => { lobby.mode = g.mode; start(); });
    const re = root.querySelector("[data-errors]"); if (re) re.addEventListener("click", () => { lobby.mode = "errors"; start(); });
    root.querySelector("[data-lobby]").addEventListener("click", (e) => { e.preventDefault(); renderLobby(root); });
    window.scrollTo({ top: 0 });
  }

  window.Quiz = {
    renderLobby,
    stop: stopTimers,
    mastery: chapterMastery,
    stats: () => DB,
    count: (ch) => QUESTIONS.filter((q) => q.ch === ch).length
  };
})();
