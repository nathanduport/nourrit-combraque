/* =========================================================
   Laboratoire : TSP résolu en direct par 5 méthodes
   + simulateur du critère de Metropolis
   ========================================================= */
(function () {
  /* ---------------- outils ---------------- */
  function mulberry(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const R = Math.random;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; } return a; };
  const makeCities = (n, seed) => { const r = mulberry(seed); return range(n).map(() => [3 + 94 * r(), 3 + 94 * r()]); };
  const distMatrix = (P) => P.map((a) => P.map((b) => Math.hypot(a[0] - b[0], a[1] - b[1])));
  function tourLen(t, D) { let s = 0; for (let i = 0; i < t.length; i++) s += D[t[i]][t[(i + 1) % t.length]]; return s; }
  function nearest(D, start) {
    const n = D.length, seen = new Uint8Array(n), t = [start]; seen[start] = 1;
    while (t.length < n) {
      const i = t[t.length - 1]; let bj = -1, bd = Infinity;
      for (let j = 0; j < n; j++) if (!seen[j] && D[i][j] < bd) { bd = D[i][j]; bj = j; }
      t.push(bj); seen[bj] = 1;
    }
    return t;
  }
  // gain d'un 2-opt qui inverse t[i..j] (1 <= i < j <= n-1) : seules 2 arêtes changent
  function delta(t, D, i, j) {
    const n = t.length, a = t[i - 1], b = t[i], c = t[j], d = t[(j + 1) % n];
    return D[a][c] + D[b][d] - D[a][b] - D[c][d];
  }
  function rev(t, i, j) { while (i < j) { const x = t[i]; t[i] = t[j]; t[j] = x; i++; j--; } }
  function ox(p1, p2) {
    const n = p1.length; let a = Math.floor(R() * n), b = Math.floor(R() * n);
    if (a > b) { const x = a; a = b; b = x; }
    const child = new Array(n).fill(-1), used = new Uint8Array(n);
    for (let i = a; i <= b; i++) { child[i] = p1[i]; used[p1[i]] = 1; }
    let k = 0;
    for (const v of p2) { if (used[v]) continue; while (child[k] !== -1) k++; child[k] = v; }
    return child;
  }
  const fmt = (x) => (Math.round(x * 10) / 10).toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  /* ---------------- les 5 algorithmes ---------------- */
  const ALGOS = {
    glouton: {
      name: "Glouton + descente 2-opt", icon: "🧭", ch: "tsp",
      param: null,
      explain: "On construit un tour avec l'heuristique du <b>plus proche voisin</b>, puis on applique à chaque pas le <b>meilleur 2-opt améliorant</b> (descente). Quand plus aucun 2-opt n'améliore, on est bloqué dans un <b>optimum local</b> : c'est exactement le problème que les métaheuristiques résolvent. Compare la longueur obtenue avec celle du tabou ou du recuit !",
      create(D) {
        const n = D.length, t = nearest(D, 0); let L = tourLen(t, D), done = false;
        return {
          step() {
            if (done) return;
            let bd = -1e-9, bi = -1, bj = -1;
            for (let i = 1; i < n - 1; i++) for (let j = i + 1; j < n; j++) {
              if (i === 1 && j === n - 1) continue;
              const d = delta(t, D, i, j); if (d < bd) { bd = d; bi = i; bj = j; }
            }
            if (bi < 0) { done = true; return; }
            rev(t, bi, bj); L = tourLen(t, D);
          },
          get: () => ({ cur: t, curLen: L, best: t, bestLen: L, done, info: done ? "🛑 <b>Optimum local atteint</b> : aucun 2-opt n'améliore plus le tour." : "Descente : on applique le meilleur 2-opt améliorant." })
        };
      }
    },
    tabou: {
      name: "Recherche tabou", icon: "🚫", ch: "tabou",
      param: { label: "Taille de la liste tabou", min: 1, max: 60, step: 1, def: 15, show: (v) => v },
      explain: "À chaque itération on évalue <b>tous les 2-opt</b> et on applique le <b>meilleur non tabou</b>, <b>même s'il rallonge le tour</b>. La paire de villes du mouvement devient tabou pendant k itérations (FIFO). <b>Critère d'aspiration</b> : un mouvement tabou est permis s'il bat le record. Mets la liste à 1 : tu verras la recherche <b>cycler</b>.",
      create(D, k) {
        const n = D.length, t = shuffle(range(n));
        let L = tourLen(t, D), best = t.slice(), bestLen = L, last = "";
        const fifo = [], set = new Map();
        const key = (u, v) => (u < v ? u + "-" + v : v + "-" + u);
        return {
          step() {
            let bd = Infinity, bi = -1, bj = -1;
            for (let i = 1; i < n - 1; i++) for (let j = i + 1; j < n; j++) {
              if (i === 1 && j === n - 1) continue;
              const d = delta(t, D, i, j);
              if (d >= bd) continue;
              if (set.has(key(t[i], t[j])) && !(L + d < bestLen - 1e-9)) continue;
              bd = d; bi = i; bj = j;
            }
            if (bi < 0) return;
            const kk = key(t[bi], t[bj]);
            rev(t, bi, bj); L = tourLen(t, D);
            fifo.push(kk); set.set(kk, (set.get(kk) || 0) + 1);
            if (fifo.length > k) { const old = fifo.shift(); const c = set.get(old) - 1; c ? set.set(old, c) : set.delete(old); }
            last = bd > 1e-9 ? "⬆️ mouvement <b>dégradant</b> accepté (+" + fmt(bd) + ") pour sortir d'un optimum local" : "⬇️ mouvement améliorant (" + fmt(bd) + ")";
            if (L < bestLen - 1e-9) { best = t.slice(); bestLen = L; }
          },
          get: () => ({ cur: t, curLen: L, best, bestLen, done: false, info: (last || "Départ : tour aléatoire.") + "<br>Liste tabou : " + fifo.length + " / " + k + " mouvements" })
        };
      }
    },
    recuit: {
      name: "Recuit simulé", icon: "🔥", ch: "recuit",
      param: { label: "Refroidissement α", min: 0.8, max: 0.995, step: 0.005, def: 0.95, show: (v) => Number(v).toFixed(3) },
      explain: "Chaque palier tire <b>n × 5 voisins 2-opt au hasard</b>. Un voisin meilleur est toujours accepté ; un voisin pire l'est avec la probabilité <b>e^(−ΔE/T)</b>. Puis <b>T ← α·T</b>. Au début (chaud), le tour bouge dans tous les sens ; à la fin (froid), il ne fait plus que s'améliorer. Essaie α = 0,8 (trempe) puis α = 0,99.",
      create(D, alpha) {
        const n = D.length, t = shuffle(range(n));
        let L = tourLen(t, D), best = t.slice(), bestLen = L, rate = 1, done = false;
        let s = 0, c = 0;
        for (let k = 0; k < 300; k++) { const i = 1 + Math.floor(R() * (n - 2)), j = i + 1 + Math.floor(R() * (n - 1 - i)); const d = delta(t, D, i, j); if (d > 0) { s += d; c++; } }
        const T0 = -(s / Math.max(1, c)) / Math.log(0.8), Tmin = T0 * 1e-4, N = n * 5;
        let T = T0;
        return {
          step() {
            if (T < Tmin) { done = true; return; }
            let acc = 0;
            for (let k = 0; k < N; k++) {
              let i = 1 + Math.floor(R() * (n - 1)), j = 1 + Math.floor(R() * (n - 1));
              if (i === j) continue; if (i > j) { const x = i; i = j; j = x; }
              if (i === 1 && j === n - 1) continue;
              const d = delta(t, D, i, j);
              if (d < 0 || R() < Math.exp(-d / T)) {
                rev(t, i, j); L += d; acc++;
                if (L < bestLen - 1e-9) { L = tourLen(t, D); best = t.slice(); bestLen = L; }
              }
            }
            L = tourLen(t, D); rate = acc / N; T *= alpha;
          },
          get: () => ({ cur: t, curLen: L, best, bestLen, done, info: (done ? "🧊 <b>Refroidi</b> : T &lt; Tmin, fin de l'algorithme.<br>" : "") + "Température T = <b>" + T.toPrecision(3) + "</b> (T0 = " + T0.toPrecision(3) + ")<br>Taux d'acceptation du palier : <b>" + Math.round(rate * 100) + " %</b>", temp: T / T0 })
        };
      }
    },
    genetique: {
      name: "Algorithme génétique", icon: "🧬", ch: "genetique",
      param: { label: "Taux de mutation pm", min: 0, max: 0.8, step: 0.02, def: 0.3, show: (v) => Number(v).toFixed(2) },
      explain: "Population de <b>80 tours</b>. À chaque génération : <b>sélection par tournoi</b> (k = 3), <b>croisement OX</b> (qui garde des permutations valides), <b>mutation</b> par inversion d'un segment avec probabilité pm, et <b>élitisme</b> (les 2 meilleurs passent). Mets pm = 0 : la population perd sa diversité et stagne.",
      create(D, pm) {
        const n = D.length, P = 80;
        let pop = range(P).map(() => shuffle(range(n))), lens = pop.map((t) => tourLen(t, D));
        let best = pop[0], bestLen = Infinity, gen = 0, cur = pop[0], curLen = lens[0], div = 1;
        const upd = () => {
          let bi = 0; for (let i = 1; i < P; i++) if (lens[i] < lens[bi]) bi = i;
          cur = pop[bi]; curLen = lens[bi];
          if (curLen < bestLen - 1e-9) { best = cur.slice(); bestLen = curLen; }
          div = new Set(lens.map((x) => x.toFixed(3))).size / P;
        };
        upd();
        const tourn = () => { let b = Math.floor(R() * P); for (let k = 1; k < 3; k++) { const c = Math.floor(R() * P); if (lens[c] < lens[b]) b = c; } return pop[b]; };
        return {
          step() {
            const order = range(P).sort((a, b) => lens[a] - lens[b]);
            const next = [pop[order[0]].slice(), pop[order[1]].slice()];
            while (next.length < P) {
              const child = R() < 0.9 ? ox(tourn(), tourn()) : tourn().slice();
              if (R() < pm) { const i = Math.floor(R() * n), j = Math.floor(R() * n); rev(child, Math.min(i, j), Math.max(i, j)); }
              next.push(child);
            }
            pop = next; lens = pop.map((t) => tourLen(t, D)); gen++; upd();
          },
          get: () => ({ cur, curLen, best, bestLen, done: false, info: "Génération <b>" + gen + "</b> · population 80<br>Diversité (longueurs distinctes) : <b>" + Math.round(div * 100) + " %</b>" })
        };
      }
    },
    fourmis: {
      name: "Colonie de fourmis", icon: "🐜", ch: "fourmis",
      param: { label: "Évaporation ρ", min: 0.01, max: 0.9, step: 0.01, def: 0.1, show: (v) => Number(v).toFixed(2) },
      explain: "À chaque itération, <b>chaque fourmi construit un tour</b> en choisissant la ville suivante avec la probabilité ∝ <b>τ^α · (1/d)^β</b> (α = 1, β = 3). Puis les phéromones <b>s'évaporent</b> (τ ← (1−ρ)τ) et chaque fourmi <b>dépose 1/L</b> sur son tour. Les traits orange montrent les phéromones : regarde la piste émerger !",
      create(D, rho) {
        const n = D.length, m = Math.min(n, 40), alpha = 1, beta = 3;
        const Lnn = tourLen(nearest(D, 0), D), tau0 = m / Lnn;
        const tau = range(n).map(() => new Float64Array(n).fill(tau0));
        const w = D.map((row) => row.map((d) => (d > 0 ? Math.pow(1 / d, beta) : 0)));
        let best = nearest(D, 0), bestLen = Infinity, cur = best, curLen = Infinity, it = 0;
        const p = new Float64Array(n);
        return {
          step() {
            const tours = [];
            for (let a = 0; a < m; a++) {
              const seen = new Uint8Array(n), s = Math.floor(R() * n), t = [s]; seen[s] = 1;
              while (t.length < n) {
                const i = t[t.length - 1]; let sum = 0;
                for (let j = 0; j < n; j++) { p[j] = seen[j] ? 0 : Math.pow(tau[i][j], alpha) * w[i][j]; sum += p[j]; }
                let r = R() * sum, j = 0;
                for (; j < n; j++) { if (seen[j]) continue; r -= p[j]; if (r <= 0) break; }
                if (j >= n) { for (j = 0; j < n && seen[j]; j++); }
                t.push(j); seen[j] = 1;
              }
              tours.push([t, tourLen(t, D)]);
            }
            for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) tau[i][j] *= 1 - rho;
            for (const [t, L] of tours) for (let k = 0; k < n; k++) { const a = t[k], b = t[(k + 1) % n]; tau[a][b] += 1 / L; tau[b][a] += 1 / L; }
            tours.sort((x, y) => x[1] - y[1]);
            cur = tours[0][0]; curLen = tours[0][1]; it++;
            if (curLen < bestLen - 1e-9) { best = cur.slice(); bestLen = curLen; }
          },
          get: () => ({ cur, curLen: isFinite(curLen) ? curLen : 0, best, bestLen: isFinite(bestLen) ? bestLen : tourLen(best, D), done: false, tau, info: "Itération <b>" + it + "</b> · " + m + " fourmis<br>Tour affiché en cyan : meilleure fourmi de l'itération" })
        };
      }
    }
  };

  /* ---------------- page Labo ---------------- */
  const S = { seed: 2026, n: 30, speed: 4, params: {}, results: {} };
  let running = false, raf = null, cur = null;

  function fit(cv) {
    const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    const W = Math.max(10, Math.round(r.width * dpr)), H = Math.max(10, Math.round(r.height * dpr));
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return [ctx, r.width, r.height];
  }

  function render(root, algoId) {
    stop();
    if (!ALGOS[algoId]) algoId = "tabou";
    const A = ALGOS[algoId];
    if (A.param && S.params[algoId] === undefined) S.params[algoId] = A.param.def;
    root.innerHTML = `
      <div class="container wide">
        <div class="chapter-head"><div class="kicker">Laboratoire interactif</div><h1>Le Labo du voyageur de commerce</h1>
          <p class="lead">Les mêmes villes, cinq méthodes du cours. Lance, mets en pause, avance pas à pas, change les paramètres… et compare les longueurs obtenues dans le tableau des scores.</p></div>
        <div class="lab-algos">${Object.entries(ALGOS).map(([id, a]) => `<a class="chip ${id === algoId ? "on" : ""}" href="#/labo/${id}">${a.icon} ${a.name}</a>`).join("")}</div>
        <div class="lab">
          <div class="lab-map-wrap">
            <canvas class="lab-map"></canvas>
            <div class="lab-legend"><span><i style="background:#ff7a59"></i>meilleur tour trouvé</span><span><i style="background:#9fd2ff"></i>tour courant</span>${algoId === "fourmis" ? '<span><i style="background:#f59e0b"></i>phéromones</span>' : ""}${algoId === "recuit" ? '<span class="lab-temp">🌡️ <b data-temp></b></span>' : ""}</div>
          </div>
          <aside class="lab-side">
            <div class="lab-stats">
              <div class="stat"><b data-it>0</b><span>pas effectués</span></div>
              <div class="stat"><b data-cur>—</b><span>longueur courante</span></div>
              <div class="stat best"><b data-best>—</b><span>meilleure longueur</span></div>
            </div>
            <div class="lab-info" data-info></div>
            <div class="lab-ctrl">
              <button class="btn btn-primary" data-run>▶ Lancer</button>
              <button class="btn" data-step>⏭ Un pas</button>
              <button class="btn" data-reset>↺ Recommencer</button>
              <button class="btn" data-new>🎲 Nouvelles villes</button>
            </div>
            <label class="lab-range">Villes : <b data-nv>${S.n}</b><input type="range" min="8" max="80" step="1" value="${S.n}" data-n></label>
            <label class="lab-range">Vitesse : <b data-sv>${S.speed}</b> pas / image<input type="range" min="1" max="40" step="1" value="${S.speed}" data-speed></label>
            ${A.param ? `<label class="lab-range">${A.param.label} : <b data-pv>${A.param.show(S.params[algoId])}</b><input type="range" min="${A.param.min}" max="${A.param.max}" step="${A.param.step}" value="${S.params[algoId]}" data-param></label>` : ""}
            <canvas class="lab-chart"></canvas>
            <div class="lab-chart-legend"><span><i style="background:#ff7a59"></i>meilleure</span><span><i style="background:#9fd2ff"></i>courante</span></div>
          </aside>
        </div>
        <div class="box key"><span class="box-title">${A.icon} Ce que tu regardes</span><p>${A.explain}</p><p><a href="#/cours/${A.ch}">→ Relire le chapitre correspondant</a></p></div>
        <h2 class="section-title">🏆 Tableau des scores (mêmes villes)</h2>
        <div class="prose"><table class="lab-score" data-score></table></div>
      </div>`;

    const $ = (s) => root.querySelector(s);
    const map = $(".lab-map"), chart = $(".lab-chart");
    let P, D, hist, steps;

    function reset() {
      stop();
      P = makeCities(S.n, S.seed); D = distMatrix(P);
      cur = A.create(D, S.params[algoId]); hist = []; steps = 0;
      record(false); draw();
    }
    function record(count) {
      const g = cur.get();
      if (count) steps++;
      hist.push([g.curLen, g.bestLen]);
      if (hist.length > 800) hist = hist.filter((_, i) => i % 2 === 0);
      if (steps > 0 || algoId === "glouton") {
        const k = S.seed + "|" + S.n;
        if (!S.results[k]) S.results[k] = {};
        const prev = S.results[k][algoId];
        if (!prev || g.bestLen < prev.len - 1e-9) S.results[k][algoId] = { len: g.bestLen, steps };
      }
    }
    function drawTour(ctx, t, sx, sy, color, width, dash) {
      ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash || []);
      t.forEach((c, i) => { const x = sx(P[c][0]), y = sy(P[c][1]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
    }
    function draw() {
      const g = cur.get();
      const [ctx, w, h] = fit(map);
      ctx.fillStyle = "#1b1512"; ctx.fillRect(0, 0, w, h);
      const pad = 14, sx = (x) => pad + (x / 100) * (w - 2 * pad), sy = (y) => pad + (y / 100) * (h - 2 * pad);
      if (g.tau) {
        let mx = 0; for (let i = 0; i < S.n; i++) for (let j = 0; j < S.n; j++) if (g.tau[i][j] > mx) mx = g.tau[i][j];
        for (let i = 0; i < S.n; i++) for (let j = i + 1; j < S.n; j++) {
          const a = g.tau[i][j] / mx; if (a < 0.04) continue;
          ctx.strokeStyle = "rgba(245,158,11," + (a * 0.85).toFixed(3) + ")"; ctx.lineWidth = 0.5 + 4 * a;
          ctx.beginPath(); ctx.moveTo(sx(P[i][0]), sy(P[i][1])); ctx.lineTo(sx(P[j][0]), sy(P[j][1])); ctx.stroke();
        }
      }
      if (!g.tau || steps > 0) drawTour(ctx, g.best, sx, sy, "rgba(255,122,89,.95)", 3);
      if (g.cur !== g.best && (!g.tau || steps > 0)) drawTour(ctx, g.cur, sx, sy, "rgba(159,210,255,.8)", 1.4, [5, 4]);
      ctx.fillStyle = "#fff";
      P.forEach((p, i) => { ctx.beginPath(); ctx.arc(sx(p[0]), sy(p[1]), i === 0 ? 5 : 3.5, 0, 7); ctx.fillStyle = i === 0 ? "#22c55e" : "#e8ebff"; ctx.fill(); });
      if (g.temp !== undefined) { const el = $("[data-temp]"); if (el) el.textContent = Math.round(g.temp * 100) + " % de T0"; }
      // courbe
      const [cx, cw, ch] = fit(chart);
      cx.fillStyle = "#1b1512"; cx.fillRect(0, 0, cw, ch);
      const vals = hist.flat().filter((v) => v > 0);
      if (vals.length > 1) {
        let lo = Math.min(...vals), hi = Math.max(...vals); if (hi - lo < 1e-6) { hi += 1; lo -= 1; }
        const X = (i) => 6 + (i / Math.max(1, hist.length - 1)) * (cw - 12), Y = (v) => 8 + (1 - (v - lo) / (hi - lo)) * (ch - 16);
        [[0, "rgba(159,210,255,.75)", 1.2], [1, "#ff7a59", 2.2]].forEach(([k, col, lw]) => {
          cx.beginPath(); cx.strokeStyle = col; cx.lineWidth = lw;
          hist.forEach((hp, i) => { const v = hp[k] || hp[1]; i ? cx.lineTo(X(i), Y(v)) : cx.moveTo(X(i), Y(v)); }); cx.stroke();
        });
        cx.fillStyle = "#a8988c"; cx.font = "11px Inter, sans-serif"; cx.fillText(fmt(hi), 8, 16); cx.fillText(fmt(lo), 8, ch - 6);
      }
      $("[data-it]").textContent = steps;
      $("[data-cur]").textContent = g.curLen ? fmt(g.curLen) : "—";
      $("[data-best]").textContent = fmt(g.bestLen);
      $("[data-info]").innerHTML = g.info;
      $("[data-run]").textContent = running ? "⏸ Pause" : g.done ? "✔ Terminé" : "▶ Lancer";
      $("[data-run]").disabled = !!g.done && !running;
      // scores
      const res = S.results[S.seed + "|" + S.n] || {};
      const rows = Object.entries(ALGOS).map(([id, a]) => ({ id, a, r: res[id] })).sort((x, y) => (x.r ? x.r.len : 1e9) - (y.r ? y.r.len : 1e9));
      const top = rows[0] && rows[0].r ? rows[0].r.len : null;
      $("[data-score]").innerHTML = `<tr><th>Méthode</th><th>Meilleure longueur</th><th>Écart au meilleur</th><th>Pas</th></tr>` + rows.map(({ id, a, r }) => `<tr${id === algoId ? ' class="me"' : ""}><td>${a.icon} <a href="#/labo/${id}">${a.name}</a></td><td>${r ? "<b>" + fmt(r.len) + "</b>" : "—"}</td><td>${r && top ? (r.len - top < 1e-6 ? "🥇" : "+" + ((r.len / top - 1) * 100).toFixed(1) + " %") : "pas encore lancé"}</td><td>${r ? r.steps : ""}</td></tr>`).join("");
    }
    function frame() {
      if (!running) return;
      const t0 = performance.now(); let k = 0;
      while (k < S.speed && performance.now() - t0 < 14) {
        cur.step(); record(true); k++;
        if (cur.get().done) { running = false; break; }
      }
      draw();
      if (running) raf = requestAnimationFrame(frame);
    }

    $("[data-run]").onclick = () => { if (running) { stop(); draw(); } else { running = true; draw(); raf = requestAnimationFrame(frame); } };
    $("[data-step]").onclick = () => { stop(); cur.step(); record(true); draw(); };
    $("[data-reset]").onclick = reset;
    $("[data-new]").onclick = () => { S.seed = Math.floor(Math.random() * 1e9); reset(); };
    $("[data-n]").oninput = (e) => { S.n = +e.target.value; $("[data-nv]").textContent = S.n; reset(); };
    $("[data-speed]").oninput = (e) => { S.speed = +e.target.value; $("[data-sv]").textContent = S.speed; };
    const pr = $("[data-param]");
    if (pr) pr.oninput = (e) => { S.params[algoId] = +e.target.value; $("[data-pv]").textContent = A.param.show(S.params[algoId]); reset(); };
    reset();
    window.addEventListener("resize", onResize);
    function onResize() { if (!root.isConnected || !root.querySelector(".lab-map")) return window.removeEventListener("resize", onResize); draw(); }
  }

  function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = null; }

  /* ---------------- simulateur de Metropolis ---------------- */
  function mountMetropolis(root) {
    root.querySelectorAll("[data-metropolis]").forEach((el) => {
      el.innerHTML = `
        <div class="metro-head"><b>🔥 Simulateur du critère de Metropolis</b><span>Une solution moins bonne de ΔE est acceptée avec la probabilité e^(−ΔE/T)</span></div>
        <div class="metro-grid">
          <label>Dégradation ΔE = <b data-de></b><input type="range" min="0" max="50" step="1" value="10" data-r-de></label>
          <label>Température T = <b data-t></b><input type="range" min="0" max="100" step="any" value="66.6667" data-r-t></label>
        </div>
        <div class="metro-out">
          <div class="metro-p"><small>P(accepter)</small><b data-p></b></div>
          <div class="metro-bar"><i data-bar></i></div>
        </div>
        <div class="metro-verdict" data-v></div>
        <div class="metro-try"><button class="btn" data-try>🎲 Tirer random()</button><span data-out></span></div>`;
      const q = (s) => el.querySelector(s);
      const T = () => Math.pow(10, -1 + (3 * +q("[data-r-t]").value) / 100);
      const P = () => { const de = +q("[data-r-de]").value; return de <= 0 ? 1 : Math.exp(-de / T()); };
      const upd = () => {
        const t = T(), p = P();
        q("[data-de]").textContent = q("[data-r-de]").value;
        q("[data-t]").textContent = t < 1 ? t.toFixed(2) : t < 10 ? t.toFixed(1) : Math.round(t);
        q("[data-p]").textContent = p >= 0.001 ? p.toFixed(3).replace(".", ",") : p.toExponential(1).replace(".", ",");
        q("[data-bar]").style.width = Math.max(0.5, p * 100) + "%";
        q("[data-bar]").style.background = p > 0.6 ? "#f97316" : p > 0.1 ? "#f59e0b" : "#9fd2ff";
        q("[data-v]").innerHTML = +q("[data-r-de]").value === 0 ? "ΔE ≤ 0 : la solution n'est pas pire, elle est <b>toujours acceptée</b>." : p > 0.6 ? "🔥 <b>Chaud</b> : presque toutes les dégradations passent → <b>exploration</b> (marche aléatoire)." : p > 0.05 ? "🌤️ <b>Tiède</b> : compromis entre exploration et exploitation." : "🧊 <b>Froid</b> : quasiment plus aucune dégradation acceptée → <b>descente</b> (exploitation).";
        q("[data-out]").textContent = "";
      };
      q("[data-r-de]").oninput = upd; q("[data-r-t]").oninput = upd;
      q("[data-try]").onclick = () => {
        const r = Math.random(), p = P();
        q("[data-out]").innerHTML = "random() = " + r.toFixed(3).replace(".", ",") + (r < p ? " &lt; P → <b style='color:var(--good)'>acceptée ✅</b>" : " ≥ P → <b style='color:var(--bad)'>refusée ❌</b>");
      };
      upd();
    });
  }

  window.Lab = { render, stop, algos: ALGOS };
  window.mountMetropolis = mountMetropolis;
})();
