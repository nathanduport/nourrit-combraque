/* Explorateur interactif de courbes de complexité (lin / semi-log / log-log) */
(function () {
  const FUNCS = [
    { id: "log", label: "log n", color: "#22d3ee", f: (n) => Math.log2(n), exp: false },
    { id: "sqrt", label: "√n", color: "#a3e635", f: (n) => Math.sqrt(n), exp: false },
    { id: "n", label: "n", color: "#6ea8ff", f: (n) => n, exp: false },
    { id: "nlogn", label: "n log n", color: "#f472b6", f: (n) => n * Math.log2(n), exp: false },
    { id: "n2", label: "n²", color: "#f59e0b", f: (n) => n * n, exp: false },
    { id: "n3", label: "n³", color: "#ef4444", f: (n) => n * n * n, exp: false },
    { id: "exp", label: "2ⁿ", color: "#e5e7eb", f: (n) => Math.pow(2, n), exp: true }
  ];
  const SCALES = [
    { id: "lin", label: "linéaire" },
    { id: "semilogy", label: "semi-log (y)" },
    { id: "semilogx", label: "semi-log (x)" },
    { id: "loglog", label: "log-log" }
  ];

  function gaussian() {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  function mount(el) {
    const state = { on: new Set(["n", "nlogn", "n2"]), scale: "lin", N: 100, noise: false, seed: Math.random() };
    el.innerHTML = `
      <div class="explorer-controls">
        <div class="group" data-g="funcs">${FUNCS.map((f) => `<button class="chip" data-f="${f.id}">${f.label}</button>`).join("")}</div>
        <div class="group" data-g="scales">${SCALES.map((s) => `<button class="chip" data-s="${s.id}">${s.label}</button>`).join("")}</div>
        <label>n max <input type="range" min="10" max="1000" step="10" value="100" data-n> <b data-nv>100</b></label>
        <label><input type="checkbox" data-noise> bruit ±10 %</label>
      </div>
      <canvas></canvas>
      <div class="legend"></div>
      <p style="font-size:13px;color:var(--muted);margin:8px 0 0">Astuce : en <b>log-log</b>, les polynômes deviennent des droites de pente = exposant ; en <b>semi-log (y)</b>, c'est 2ⁿ qui devient une droite ; en <b>semi-log (x)</b>, c'est log n.</p>`;
    const canvas = el.querySelector("canvas");
    const legend = el.querySelector(".legend");

    function sync() {
      el.querySelectorAll("[data-f]").forEach((b) => b.classList.toggle("on", state.on.has(b.dataset.f)));
      el.querySelectorAll("[data-s]").forEach((b) => b.classList.toggle("on", b.dataset.s === state.scale));
      el.querySelector("[data-nv]").textContent = state.N;
      legend.innerHTML = FUNCS.filter((f) => state.on.has(f.id)).map((f) => `<span><i style="background:${f.color}"></i>${f.label}</span>`).join("");
      draw();
    }

    el.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.f) { state.on.has(b.dataset.f) ? state.on.delete(b.dataset.f) : state.on.add(b.dataset.f); }
      if (b.dataset.s) state.scale = b.dataset.s;
      sync();
    });
    el.querySelector("[data-n]").addEventListener("input", (e) => { state.N = +e.target.value; sync(); });
    el.querySelector("[data-noise]").addEventListener("change", (e) => { state.noise = e.target.checked; state.seed = Math.random(); sync(); });

    function draw() {
      const dpr = window.devicePixelRatio || 1;
      const W = canvas.clientWidth, H = canvas.clientHeight;
      if (!W) return;
      canvas.width = W * dpr; canvas.height = H * dpr;
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const pad = { l: 64, r: 18, t: 16, b: 38 };
      const logX = state.scale === "loglog" || state.scale === "semilogx";
      const logY = state.scale === "loglog" || state.scale === "semilogy";
      const N = state.N, xMin = logX ? 1 : 0, xMax = N;
      const active = FUNCS.filter((f) => state.on.has(f.id));
      // samples
      const S = 160, xs = [];
      for (let i = 0; i <= S; i++) {
        const t = i / S;
        xs.push(logX ? Math.pow(N, t) : Math.max(1, t * N));
      }
      // y range
      const poly = active.filter((f) => !f.exp);
      let yMax = poly.length ? Math.max(...poly.map((f) => f.f(N))) : Math.pow(2, Math.min(N, 60));
      if (logY && active.some((f) => f.exp) && poly.length) yMax = Math.max(yMax, Math.min(Math.pow(2, N), yMax * 1e6));
      yMax = Math.max(yMax, 2) * (state.noise ? 1.15 : 1.02);
      let yMin = logY ? 0.1 : 0;
      const tx = (x) => pad.l + (logX ? Math.log10(x) / Math.log10(xMax) : (x - xMin) / (xMax - xMin)) * (W - pad.l - pad.r);
      const ty = (y) => {
        const r = logY ? (Math.log10(Math.max(y, yMin)) - Math.log10(yMin)) / (Math.log10(yMax) - Math.log10(yMin)) : (y - yMin) / (yMax - yMin);
        return H - pad.b - r * (H - pad.t - pad.b);
      };
      // grid + axes
      ctx.strokeStyle = "#1d2d45"; ctx.fillStyle = "#8fa3bf"; ctx.lineWidth = 1; ctx.font = "11px IBM Plex Mono, monospace";
      const fmt = (v) => (v >= 1e4 || (v < 0.01 && v > 0) ? v.toExponential(0).replace("+", "") : +v.toFixed(2) + "");
      const ticks = (lo, hi, isLog) => {
        const out = [];
        if (isLog) { for (let e = Math.floor(Math.log10(lo)); e <= Math.ceil(Math.log10(hi)); e++) { const v = Math.pow(10, e); if (v >= lo && v <= hi) out.push(v); } }
        else { const step = Math.pow(10, Math.floor(Math.log10((hi - lo) / 4 || 1))); const k = (hi - lo) / step > 8 ? step * 2 : step; for (let v = Math.ceil(lo / k) * k; v <= hi; v += k) out.push(v); }
        return out;
      };
      ticks(xMin || 1, xMax, logX).forEach((v) => {
        const X = tx(v); ctx.beginPath(); ctx.moveTo(X, pad.t); ctx.lineTo(X, H - pad.b); ctx.stroke();
        ctx.textAlign = "center"; ctx.fillText(fmt(v), X, H - pad.b + 16);
      });
      const yt = ticks(logY ? yMin : 0, yMax, logY);
      const ys = yt.length > 9 ? yt.filter((_, i) => i % Math.ceil(yt.length / 8) === 0) : yt;
      ys.forEach((v) => {
        const Y = ty(v); ctx.beginPath(); ctx.moveTo(pad.l, Y); ctx.lineTo(W - pad.r, Y); ctx.stroke();
        ctx.textAlign = "right"; ctx.fillText(fmt(v), pad.l - 6, Y + 4);
      });
      ctx.strokeStyle = "#3b5375"; ctx.beginPath(); ctx.moveTo(pad.l, pad.t); ctx.lineTo(pad.l, H - pad.b); ctx.lineTo(W - pad.r, H - pad.b); ctx.stroke();
      ctx.textAlign = "center"; ctx.fillText(logX ? "n (échelle log)" : "n", (W + pad.l) / 2, H - 6);
      // curves
      ctx.save(); ctx.beginPath(); ctx.rect(pad.l, pad.t, W - pad.l - pad.r, H - pad.t - pad.b); ctx.clip();
      let seed = state.seed * 1e6;
      const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
      active.forEach((f) => {
        ctx.strokeStyle = f.color; ctx.fillStyle = f.color; ctx.lineWidth = 2.4;
        if (state.noise) {
          xs.forEach((x, i) => {
            if (i % 3) return;
            const u = rnd() || 0.5, v = rnd() || 0.5;
            const g = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
            const y = f.f(x) * (1 + 0.1 * g);
            ctx.beginPath(); ctx.arc(tx(x), ty(y), 2.6, 0, Math.PI * 2); ctx.fill();
          });
        } else {
          ctx.beginPath();
          xs.forEach((x, i) => { const X = tx(x), Y = ty(Math.min(f.f(x), yMax * 10)); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
          ctx.stroke();
        }
      });
      ctx.restore();
    }

    sync();
    window.addEventListener("resize", draw);
  }

  window.mountExplorers = function (root) {
    (root || document).querySelectorAll("[data-explorer]").forEach(mount);
  };
  window.__gaussian = gaussian;
})();
