/* =========================================================
   Widgets interactifs des leçons (MR509 / MR507A)
   Une leçon place <div class="widget" data-widget="nom">,
   app.js appelle mountWidgets(racine) après l'affichage.
   ========================================================= */
(function () {
  const W = {};
  const $ = (root, sel) => root.querySelector(sel);
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const fmt = (v, d = 2) => (Math.round(v * 10 ** d) / 10 ** d).toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
  const head = (t, s) => `<div class="widget-head"><b>${t}</b><span>${s}</span></div>`;
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function gauss(r) { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function fitCanvas(cv, w, h) { cv.width = w; cv.height = h; cv.style.width = "100%"; cv.style.aspectRatio = w + " / " + h; return cv.getContext("2d"); }
  function canvasPoint(cv, e) { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * cv.width, ((e.clientY - r.top) / r.height) * cv.height]; }

  /* ---------- Image de test générée (pas de fichier à télécharger) ---------- */
  function scene(n) {
    const img = new Float32Array(n * n * 3);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const y = i / n, x = j / n, k = (i * n + j) * 3;
      let r = 0.35 + 0.55 * y, g = 0.55 + 0.25 * y, b = 0.95 - 0.45 * y;        // ciel
      if ((x - 0.72) ** 2 + (y - 0.25) ** 2 < 0.012) { r = 1; g = 0.85; b = 0.2; } // soleil
      const hill = 0.68 + 0.06 * Math.sin(x * 7);
      if (y > hill) { r = 0.2 + 0.1 * Math.sin(x * 30); g = 0.55 + 0.1 * (y - hill); b = 0.25; } // colline
      if (x > 0.18 && x < 0.46 && y > 0.5 && y < 0.78) { r = 0.82; g = 0.25; b = 0.2; } // maison
      if (y > 0.36 && y <= 0.5 && Math.abs(x - 0.32) < (y - 0.36) * 1.1) { r = 0.3; g = 0.2; b = 0.18; } // toit
      if (x > 0.28 && x < 0.36 && y > 0.62 && y < 0.78) { r = 0.95; g = 0.9; b = 0.75; } // porte
      img[k] = r; img[k + 1] = g; img[k + 2] = b;
    }
    return img;
  }
  function draw(ctx, img, n) {
    const id = ctx.createImageData(n, n);
    for (let p = 0, q = 0; p < n * n; p++, q += 3) {
      id.data[p * 4] = clamp01(img[q]) * 255; id.data[p * 4 + 1] = clamp01(img[q + 1]) * 255; id.data[p * 4 + 2] = clamp01(img[q + 2]) * 255; id.data[p * 4 + 3] = 255;
    }
    ctx.putImageData(id, 0, 0);
  }
  const mat3 = (img, M) => { const o = new Float32Array(img.length); for (let q = 0; q < img.length; q += 3) { const r = img[q], g = img[q + 1], b = img[q + 2]; for (let c = 0; c < 3; c++) o[q + c] = clamp01(M[c][0] * r + M[c][1] * g + M[c][2] * b); } return o; };
  const GRAY = [[0.2126, 0.7152, 0.0722], [0.2126, 0.7152, 0.0722], [0.2126, 0.7152, 0.0722]];
  const SEPIA = [[0.393, 0.769, 0.189], [0.349, 0.686, 0.168], [0.272, 0.534, 0.131]];
  function blur(img, n, s) {
    const pass = (src, dx, dy) => { const o = new Float32Array(src.length); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let c = 0; c < 3; c++) { let sum = 0, cnt = 0; for (let t = -s; t <= s; t++) { const ii = i + t * dy, jj = j + t * dx; if (ii >= 0 && ii < n && jj >= 0 && jj < n) { sum += src[(ii * n + jj) * 3 + c]; cnt++; } } o[(i * n + j) * 3 + c] = sum / cnt; } return o; };
    return pass(pass(img, 1, 0), 0, 1);
  }
  function median(img, n, s) {
    const o = new Float32Array(img.length), buf = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let c = 0; c < 3; c++) {
      buf.length = 0;
      for (let a = -s; a <= s; a++) for (let b = -s; b <= s; b++) { const ii = i + a, jj = j + b; if (ii >= 0 && ii < n && jj >= 0 && jj < n) buf.push(img[(ii * n + jj) * 3 + c]); }
      buf.sort((x, y) => x - y); o[(i * n + j) * 3 + c] = buf[buf.length >> 1];
    }
    return o;
  }
  function saltPepper(img, n, d) { const o = img.slice(), r = rng(7); const k = Math.floor(n * n * d / 2); for (let t = 0; t < 2 * k; t++) { const p = Math.floor(r() * n * n) * 3, v = t < k ? 0 : 1; o[p] = o[p + 1] = o[p + 2] = v; } return o; }
  function gaussNoise(img, sd) { const r = rng(11); return img.map((v) => clamp01(v + sd * gauss(r))); }
  function gray1(img) { const n = img.length / 3, g = new Float32Array(n); for (let p = 0; p < n; p++) g[p] = 0.2126 * img[p * 3] + 0.7152 * img[p * 3 + 1] + 0.0722 * img[p * 3 + 2]; return g; }
  const from1 = (g) => { const o = new Float32Array(g.length * 3); g.forEach((v, p) => { o[p * 3] = o[p * 3 + 1] = o[p * 3 + 2] = v; }); return o; };
  function dither(img, n) {
    const g = gray1(img);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const p = i * n + j, old = g[p], nw = old < 0.5 ? 0 : 1, e = old - nw; g[p] = nw;
      if (j + 1 < n) g[p + 1] += e * 7 / 16;
      if (i + 1 < n) { if (j > 0) g[p + n - 1] += e * 3 / 16; g[p + n] += e * 5 / 16; if (j + 1 < n) g[p + n + 1] += e / 16; }
    }
    return from1(g);
  }
  function kmeansColors(img, k) {
    const n = img.length / 3, r = rng(3); let C = [];
    for (let t = 0; t < k; t++) { const p = Math.floor(r() * n) * 3; C.push([img[p], img[p + 1], img[p + 2]]); }
    const lab = new Int32Array(n);
    for (let it = 0; it < 12; it++) {
      for (let p = 0; p < n; p++) { let best = 0, bd = 1e9; for (let c = 0; c < k; c++) { const d = (img[p * 3] - C[c][0]) ** 2 + (img[p * 3 + 1] - C[c][1]) ** 2 + (img[p * 3 + 2] - C[c][2]) ** 2; if (d < bd) { bd = d; best = c; } } lab[p] = best; }
      const S = C.map(() => [0, 0, 0, 0]);
      for (let p = 0; p < n; p++) { const s = S[lab[p]]; s[0] += img[p * 3]; s[1] += img[p * 3 + 1]; s[2] += img[p * 3 + 2]; s[3]++; }
      C = C.map((c, i) => (S[i][3] ? [S[i][0] / S[i][3], S[i][1] / S[i][3], S[i][2] / S[i][3]] : c));
    }
    const o = new Float32Array(img.length); for (let p = 0; p < n; p++) { o[p * 3] = C[lab[p]][0]; o[p * 3 + 1] = C[lab[p]][1]; o[p * 3 + 2] = C[lab[p]][2]; }
    return o;
  }

  /* ---------- 1. Un pixel = un vecteur ---------- */
  W.pixel = (el) => {
    el.innerHTML = head("🎨 Un pixel, c'est 3 nombres", "Bouge les curseurs : regarde la couleur, puis ce que donnent les matrices « gris » et « sépia ».") + `
      <div class="widget-grid"><label>Rouge r <b data-v="0"></b><input type="range" min="0" max="1" step="0.01" value="0.98" data-c="0"></label>
      <label>Vert g <b data-v="1"></b><input type="range" min="0" max="1" step="0.01" value="0.52" data-c="1"></label>
      <label>Bleu b <b data-v="2"></b><input type="range" min="0" max="1" step="0.01" value="0.10" data-c="2"></label><span></span></div>
      <div class="row"><div class="cell"><div class="swatch" data-s="o"></div><div class="cap">original</div></div><div class="cell"><div class="swatch" data-s="g"></div><div class="cap">niveaux de gris</div></div><div class="cell"><div class="swatch" data-s="s"></div><div class="cap">sépia</div></div><div class="cell"><div class="swatch" data-s="i"></div><div class="cap">inverse (1 − x)</div></div></div>
      <div class="out" data-out></div>`;
    const css = (v) => `rgb(${v.map((x) => Math.round(clamp01(x) * 255)).join(",")})`;
    const upd = () => {
      const p = [0, 1, 2].map((c) => +$(el, `[data-c="${c}"]`).value);
      p.forEach((v, c) => ($(el, `[data-v="${c}"]`).textContent = fmt(v)));
      const g = 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2];
      const s = SEPIA.map((row) => row[0] * p[0] + row[1] * p[1] + row[2] * p[2]);
      $(el, '[data-s="o"]').style.background = css(p); $(el, '[data-s="g"]').style.background = css([g, g, g]);
      $(el, '[data-s="s"]').style.background = css(s); $(el, '[data-s="i"]').style.background = css(p.map((x) => 1 - x));
      const mx = Math.max(...p), mn = Math.min(...p), l = (mx + mn) / 2, d = mx - mn, sat = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
      let h = 0; if (d) { if (mx === p[0]) h = (((p[1] - p[2]) / d) % 6) * 60; else if (mx === p[1]) h = (2 + (p[2] - p[0]) / d) * 60; else h = (4 + (p[0] - p[1]) / d) * 60; } if (h < 0) h += 360;
      $(el, "[data-out]").textContent = `p = (${p.map((x) => fmt(x)).join(" ; ")})\ngris = 0,2126·r + 0,7152·g + 0,0722·b = ${fmt(g, 3)}\nsépia brut = (${s.map((x) => fmt(x)).join(" ; ")})  → on « clampe » à 1 ce qui dépasse\nHSL : teinte ${Math.round(h)}° · saturation ${fmt(sat)} · luminosité ${fmt(l)}`;
    };
    el.querySelectorAll("input").forEach((i) => i.addEventListener("input", upd)); upd();
  };

  /* ---------- 2. Atelier de filtres ---------- */
  W.filters = (el, o) => {
    const N = 112, base = scene(N);
    const F = {
      orig: ["Original", (i) => i], gris: ["Gris", (i) => mat3(i, GRAY)], sepia: ["Sépia", (i) => mat3(i, SEPIA)], inv: ["Inverse", (i) => i.map((v) => 1 - v)],
      rouge: ["Rouge seul", (i) => i.map((v, k) => (k % 3 ? 0 : v))], flou: ["Flou (s=3)", (i) => blur(i, N, 3)],
      gauss: ["Bruit gaussien", (i) => gaussNoise(i, 0.12)], gaussflou: ["Bruit + flou", (i) => blur(gaussNoise(i, 0.12), N, 1)],
      sel: ["Sel & poivre", (i) => saltPepper(i, N, 0.08)], selflou: ["Sel & poivre + flou", (i) => blur(saltPepper(i, N, 0.08), N, 1)], selmed: ["Sel & poivre + médian", (i) => median(saltPepper(i, N, 0.08), N, 1)],
      bin: ["Binariser", (i) => from1(gray1(i).map((v) => (v < 0.5 ? 0 : 1)))], dith: ["Dithering", (i) => dither(i, N)],
      km4: ["k-means k=4", (i) => kmeansColors(i, 4)], km8: ["k-means k=8", (i) => kmeansColors(i, 8)]
    };
    const keys = (o && o.only) || Object.keys(F);
    el.innerHTML = head("🧪 Atelier de filtres", "Une image générée par le site, et les filtres du TP appliqués pour de vrai, pixel par pixel.") +
      `<div class="row"><div class="cell"><canvas data-a></canvas><div class="cap">avant</div></div><div class="cell"><canvas data-b></canvas><div class="cap" data-cap>après</div></div></div>
      <div class="btns">${keys.map((k, i) => `<button type="button" data-f="${k}" class="${i ? "" : "on"}">${F[k][0]}</button>`).join("")}</div>`;
    const a = fitCanvas($(el, "[data-a]"), N, N), b = fitCanvas($(el, "[data-b]"), N, N);
    draw(a, base, N); draw(b, base, N);
    el.querySelectorAll("[data-f]").forEach((btn) => btn.addEventListener("click", () => {
      el.querySelectorAll("[data-f]").forEach((x) => x.classList.toggle("on", x === btn));
      const f = F[btn.dataset.f]; draw(b, f[1](base), N); $(el, "[data-cap]").textContent = "après : " + f[0];
    }));
    if (keys[0] !== "orig") el.querySelector("[data-f]").click();
  };

  /* ---------- 3. Transformations géométriques : naïf vs inverse ---------- */
  W.geo = (el) => {
    const N = 112, base = scene(N);
    el.innerHTML = head("🔄 Rotation, zoom, twist", "« Naïf » envoie chaque pixel source vers sa destination (trous !). « Inverse » part de chaque pixel destination et va chercher son antécédent.") +
      `<div class="widget-grid"><label>Transformation <select data-t><option value="rot">rotation</option><option value="zoom">zoom ×</option><option value="twist">twist</option></select></label>
      <label>Paramètre <b data-pv></b><input type="range" min="0" max="100" value="30" data-p></label>
      <label><span><input type="radio" name="m" value="naif" checked data-m> naïf (source → destination)</span></label><label><span><input type="radio" name="m" value="inv" data-m> inverse (destination → source)</span></label></div>
      <canvas data-c style="max-width:340px;margin:auto"></canvas>`;
    const ctx = fitCanvas($(el, "[data-c]"), N, N), c = N / 2;
    const upd = () => {
      const t = $(el, "[data-t]").value, p = +$(el, "[data-p]").value / 100, inv = el.querySelector("[data-m]:checked").value === "inv";
      let label, fwd;
      if (t === "rot") { const a = p * 2 * Math.PI; label = Math.round(p * 360) + "°"; fwd = (j, i, s) => { const x = j - c, y = i - c, A = s * a; return [Math.cos(A) * x - Math.sin(A) * y + c, Math.sin(A) * x + Math.cos(A) * y + c]; }; }
      else if (t === "zoom") { const f = 0.5 + p * 3.5; label = "λ = " + fmt(f, 1); fwd = (j, i, s) => { const k = s > 0 ? f : 1 / f; return [(j - c) * k + c, (i - c) * k + c]; }; }
      else { const rho = p * 0.08; label = "ρ = " + fmt(rho, 3); fwd = (j, i, s) => { const x = j - c, y = i - c, A = s * rho * Math.hypot(x, y); return [Math.cos(A) * x - Math.sin(A) * y + c, Math.sin(A) * x + Math.cos(A) * y + c]; }; }
      $(el, "[data-pv]").textContent = label;
      const out = new Float32Array(N * N * 3).fill(1);
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        if (inv) { const [sj, si] = fwd(j, i, -1), jj = Math.floor(sj), ii = Math.floor(si); if (ii >= 0 && ii < N && jj >= 0 && jj < N) for (let k = 0; k < 3; k++) out[(i * N + j) * 3 + k] = base[(ii * N + jj) * 3 + k]; else out.fill(0, (i * N + j) * 3, (i * N + j) * 3 + 3); }
        else { const [dj, di] = fwd(j, i, 1), jj = Math.floor(dj), ii = Math.floor(di); if (ii >= 0 && ii < N && jj >= 0 && jj < N) for (let k = 0; k < 3; k++) out[(ii * N + jj) * 3 + k] = base[(i * N + j) * 3 + k]; }
      }
      draw(ctx, out, N);
    };
    el.querySelectorAll("select,input").forEach((i) => i.addEventListener("input", upd)); upd();
  };

  /* ---------- 4. Bloc de 4 pixels : changement de base ---------- */
  W.block4 = (el) => {
    el.innerHTML = head("🧩 Compresser un paquet de 4 pixels", "Luminances dans [−1, 1]. On garde UNE seule coordonnée : dans la base canonique, puis dans la base adaptée B′.") +
      `<div class="widget-grid">${[0, 1, 2, 3].map((k) => `<label>${["haut-gauche", "haut-droite", "bas-gauche", "bas-droite"][k]} <b data-v="${k}"></b><input type="range" min="-1" max="1" step="0.05" value="${[0.8, 0.7, -0.6, -0.5][k]}" data-k="${k}"></label>`).join("")}</div>
      <div class="row"><div class="cell"><canvas data-o></canvas><div class="cap">original</div></div><div class="cell"><canvas data-n></canvas><div class="cap">base canonique (naïf)</div></div><div class="cell"><canvas data-s></canvas><div class="cap">base B′ (smart)</div></div></div><div class="out" data-out></div>`;
    const cs = ["o", "n", "s"].map((k) => fitCanvas($(el, `[data-${k}]`), 2, 2));
    const paint = (ctx, v) => { const id = ctx.createImageData(2, 2); v.forEach((x, p) => { const g = Math.round(clamp01((x + 1) / 2) * 255); id.data.set([g, g, g, 255], p * 4); }); ctx.putImageData(id, 0, 0); };
    const B = [[1, 1, 1, 1], [1, 1, -1, -1], [1, -1, 1, -1], [1, -1, -1, 1]];
    const upd = () => {
      const v = [0, 1, 2, 3].map((k) => +$(el, `[data-k="${k}"]`).value); v.forEach((x, k) => ($(el, `[data-v="${k}"]`).textContent = fmt(x)));
      const im = v.reduce((b, x, k) => (Math.abs(x) > Math.abs(v[b]) ? k : b), 0), naive = [v[im], v[im], v[im], v[im]];
      const coord = B.map((e) => e.reduce((s, x, k) => s + x * v[k], 0) / 4);
      const ic = coord.reduce((b, x, k) => (Math.abs(x) > Math.abs(coord[b]) ? k : b), 0);
      const smart = B[ic].map((x) => x * coord[ic]);
      paint(cs[0], v); paint(cs[1], naive); paint(cs[2], smart);
      const err = (w) => fmt(Math.sqrt(w.reduce((s, x, k) => s + (x - v[k]) ** 2, 0)));
      $(el, "[data-out]").textContent = `coordonnées dans B′ = (${coord.map((x) => fmt(x)).join(" ; ")})\n  → on garde « ${["pas de contraste", "contraste horizontal", "contraste vertical", "contraste diagonal"][ic]} »\nerreur naïf = ${err(naive)}   ·   erreur B′ = ${err(smart)}`;
    };
    el.querySelectorAll("input").forEach((i) => i.addEventListener("input", upd)); upd();
  };

  /* ---------- 5. Fractales par IFS ---------- */
  W.fractal = (el) => {
    const IFS = {
      dragon: [[0.5, [0.5, -0.5, 0.5, 0.5], [0, 0]], [0.5, [-0.5, -0.5, 0.5, -0.5], [1, 0]]],
      fougere: [[0.01, [0, 0, 0, 0.16], [0, 0]], [0.85, [0.85, 0.04, -0.04, 0.85], [0, 1.6]], [0.07, [0.2, -0.26, 0.23, 0.22], [0, 1.6]], [0.07, [-0.15, 0.28, 0.26, 0.24], [0, 0.44]]]
    };
    el.innerHTML = head("🌿 Fractales : un point qui saute au hasard", "À chaque pas, on tire une transformation (matrice + translation) au hasard et on l'applique au point courant.") +
      `<div class="btns"><button type="button" data-k="dragon" class="on">Dragon de Heighway</button><button type="button" data-k="fougere">Fougère de Barnsley</button><button type="button" data-add>+ 20 000 points</button></div>
      <canvas data-c style="max-width:380px;margin:12px auto 0"></canvas><div class="cap" data-n></div>`;
    const S = 380, ctx = fitCanvas($(el, "[data-c]"), S, S);
    let kind = "dragon", pts = [], x = 0, y = 0, r = rng(5);
    const step = (m) => { for (let t = 0; t < m; t++) { let u = r(), k = 0; const T = IFS[kind]; while (k < T.length - 1 && u > T[k][0]) { u -= T[k][0]; k++; } const [a, b, c, d] = T[k][1], [e, f] = T[k][2]; [x, y] = [a * x + b * y + e, c * x + d * y + f]; pts.push(x, y); } };
    const render = () => {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < pts.length; i += 2) { x0 = Math.min(x0, pts[i]); x1 = Math.max(x1, pts[i]); y0 = Math.min(y0, pts[i + 1]); y1 = Math.max(y1, pts[i + 1]); }
      const sc = (S - 20) / Math.max(x1 - x0, y1 - y0, 1e-9); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, S, S); ctx.fillStyle = kind === "dragon" ? "#0a6f8f" : "#1d7f4a";
      for (let i = 0; i < pts.length; i += 2) ctx.fillRect(10 + (pts[i] - x0) * sc, S - 10 - (pts[i + 1] - y0) * sc, 1, 1);
      $(el, "[data-n]").textContent = (pts.length / 2).toLocaleString("fr-FR") + " points";
    };
    const reset = (k) => { kind = k; pts = []; x = 0; y = 0; r = rng(5); step(20000); render(); };
    el.querySelectorAll("[data-k]").forEach((b) => b.addEventListener("click", () => { el.querySelectorAll("[data-k]").forEach((z) => z.classList.toggle("on", z === b)); reset(b.dataset.k); }));
    $(el, "[data-add]").addEventListener("click", () => { step(20000); render(); });
    reset("dragon");
  };

  /* ---------- 6. Son : échantillonnage et ADSR ---------- */
  W.sound = (el) => {
    el.innerHTML = head("🔊 Un son = une liste de nombres", "Choisis une forme d'onde, une fréquence et une enveloppe ADSR. Le bouton joue le son calculé par le navigateur.") +
      `<div class="widget-grid"><label>Forme <select data-t><option value="sin">sinusoïde</option><option value="square">carré</option><option value="saw">dent de scie</option><option value="tri">triangle</option><option value="noise">bruit blanc</option></select></label>
      <label>Fréquence <b data-fv></b><input type="range" min="55" max="880" value="220" data-f></label>
      <label>Attack (s) <b data-av></b><input type="range" min="0" max="0.5" step="0.01" value="0.05" data-a></label>
      <label>Decay (s) <b data-dv></b><input type="range" min="0" max="0.6" step="0.01" value="0.2" data-d></label>
      <label>Sustain (niveau) <b data-sv></b><input type="range" min="0" max="1" step="0.05" value="0.5" data-s></label>
      <label>Release (s) <b data-rv></b><input type="range" min="0" max="0.8" step="0.01" value="0.3" data-r></label></div>
      <canvas data-c></canvas><div class="btns"><button type="button" data-play>▶ Écouter (1 s)</button></div>`;
    const ctx = fitCanvas($(el, "[data-c]"), 600, 160), SR = 22050, DUR = 1;
    const make = () => {
      const t = $(el, "[data-t]").value, f = +$(el, "[data-f]").value, A = +$(el, "[data-a]").value, D = +$(el, "[data-d]").value, S = +$(el, "[data-s]").value, R = +$(el, "[data-r]").value;
      ["f", "a", "d", "s", "r"].forEach((k) => ($(el, `[data-${k}v]`).textContent = $(el, `[data-${k}]`).value));
      const n = SR * DUR, out = new Float32Array(n), rr = rng(9);
      for (let i = 0; i < n; i++) {
        const tt = i / SR, ph = (tt * f) % 1;
        let v = t === "sin" ? Math.sin(2 * Math.PI * ph) : t === "square" ? (ph < 0.5 ? 1 : -1) : t === "saw" ? 2 * ph - 1 : t === "tri" ? 1 - 4 * Math.abs(ph - 0.5) : gauss(rr) * 0.4;
        let env; const rel = DUR - R;
        if (tt < A) env = tt / Math.max(A, 1e-6); else if (tt < A + D) env = 1 - (1 - S) * (tt - A) / Math.max(D, 1e-6); else if (tt < rel) env = S; else env = S * Math.max(0, 1 - (tt - rel) / Math.max(R, 1e-6));
        out[i] = v * env * 0.6;
      }
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, 600, 160); ctx.strokeStyle = "#2f6fd0"; ctx.beginPath();
      for (let x = 0; x < 600; x++) { const i = Math.floor((x / 600) * n); let mn = 1, mx = -1; for (let k = i; k < Math.min(n, i + n / 600); k++) { mn = Math.min(mn, out[k]); mx = Math.max(mx, out[k]); } ctx.moveTo(x, 80 - mx * 75); ctx.lineTo(x, 80 - mn * 75); }
      ctx.stroke(); return out;
    };
    el.querySelectorAll("select,input").forEach((i) => i.addEventListener("input", make)); make();
    $(el, "[data-play]").addEventListener("click", () => {
      try { const AC = window.AudioContext || window.webkitAudioContext, ac = new AC(), data = make(), buf = ac.createBuffer(1, data.length, SR); buf.copyToChannel(data, 0); const src = ac.createBufferSource(); src.buffer = buf; src.connect(ac.destination); src.start(); src.onended = () => ac.close(); } catch (e) { UI && UI.toast("Audio indisponible sur cet appareil"); }
    });
  };

  /* ---------- 7. Loi des grands nombres / TCL ---------- */
  W.clt = (el) => {
    el.innerHTML = head("🎲 Théorème central limite en direct", "On lance n pièces (1 = pile) et on calcule la moyenne. On recommence 2 000 fois et on trace l'histogramme des moyennes.") +
      `<div class="widget-grid"><label>Pièces par expérience n <b data-nv></b><input type="range" min="1" max="200" value="1" data-n></label><label>Loi d'une pièce <select data-l><option value="coin">pile ou face (p = 0,5)</option><option value="dice">dé à 6 faces</option><option value="skew">très asymétrique (p = 0,1)</option></select></label></div>
      <canvas data-c></canvas><div class="out" data-out></div>`;
    const ctx = fitCanvas($(el, "[data-c]"), 600, 220);
    const upd = () => {
      const n = +$(el, "[data-n]").value, l = $(el, "[data-l]").value, r = rng(n * 31 + l.length);
      $(el, "[data-nv]").textContent = n;
      const X = l === "coin" ? () => (r() < 0.5 ? 1 : 0) : l === "dice" ? () => 1 + Math.floor(r() * 6) : () => (r() < 0.1 ? 1 : 0);
      const mu = l === "coin" ? 0.5 : l === "dice" ? 3.5 : 0.1, sd = l === "coin" ? 0.5 : l === "dice" ? Math.sqrt(35 / 12) : 0.3;
      const means = []; for (let k = 0; k < 2000; k++) { let s = 0; for (let i = 0; i < n; i++) s += X(); means.push(s / n); }
      const lo = l === "dice" ? 1 : 0, hi = l === "dice" ? 6 : 1, B = 40, h = new Array(B).fill(0);
      means.forEach((m) => h[Math.min(B - 1, Math.floor(((m - lo) / (hi - lo)) * B))]++);
      const mx = Math.max(...h); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, 600, 220);
      h.forEach((v, i) => { ctx.fillStyle = "#0b8fb3"; const bh = (v / mx) * 190; ctx.fillRect(i * 15 + 1, 205 - bh, 13, bh); });
      ctx.strokeStyle = "#17130f"; ctx.beginPath(); ctx.moveTo(0, 205); ctx.lineTo(600, 205); ctx.stroke();
      const xm = ((mu - lo) / (hi - lo)) * 600; ctx.setLineDash([4, 4]); ctx.strokeStyle = "#2f6fd0"; ctx.beginPath(); ctx.moveTo(xm, 0); ctx.lineTo(xm, 205); ctx.stroke(); ctx.setLineDash([]);
      const avg = means.reduce((a, b) => a + b, 0) / means.length, emp = Math.sqrt(means.reduce((a, b) => a + (b - avg) ** 2, 0) / means.length);
      $(el, "[data-out]").textContent = `moyenne des moyennes = ${fmt(avg, 3)}  (espérance μ = ${fmt(mu, 3)}, ligne bleue)\nécart-type des moyennes = ${fmt(emp, 3)}  (théorie σ/√n = ${fmt(sd / Math.sqrt(n), 3)})\n${n < 5 ? "n petit : la forme ressemble encore à la loi d'une seule pièce." : n < 30 ? "La cloche apparaît…" : "Belle cloche de Gauss, de plus en plus étroite : c'est le TCL (et la LGN)."}`;
    };
    el.querySelectorAll("select,input").forEach((i) => i.addEventListener("input", upd)); upd();
  };

  /* ---------- 8. Intervalles de confiance ---------- */
  W.ci = (el) => {
    el.innerHTML = head("🎯 Que veut dire « confiance 95 % » ?", "Vraie proportion p = 0,28 (inconnue dans la vraie vie). 60 sondages de taille n, chacun donne un intervalle. Combien attrapent p ?") +
      `<div class="widget-grid"><label>Taille de l'échantillon n <b data-nv></b><input type="range" min="20" max="1000" step="10" value="100" data-n></label><label>Niveau de confiance <select data-c><option value="1.645">90 %</option><option value="1.96" selected>95 %</option><option value="2.576">99 %</option></select></label></div>
      <canvas data-cv></canvas><div class="btns"><button type="button" data-re>Refaire 60 sondages</button></div><div class="out" data-out></div>`;
    const ctx = fitCanvas($(el, "[data-cv]"), 600, 300); let seed = 1;
    const upd = () => {
      const n = +$(el, "[data-n]").value, t = +$(el, "[data-c]").value, p = 0.28, r = rng(seed * 977 + n);
      $(el, "[data-nv]").textContent = n;
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, 600, 300);
      const X = (v) => 20 + ((v - 0.05) / 0.5) * 560; let ok = 0;
      for (let k = 0; k < 60; k++) {
        let c = 0; for (let i = 0; i < n; i++) if (r() < p) c++;
        const ph = c / n, m = t / (2 * Math.sqrt(n)), hit = ph - m <= p && p <= ph + m; if (hit) ok++;
        ctx.strokeStyle = hit ? "#1d7f4a" : "#c9302c"; ctx.lineWidth = 2; const y = 8 + k * 4.75;
        ctx.beginPath(); ctx.moveTo(X(ph - m), y); ctx.lineTo(X(ph + m), y); ctx.stroke(); ctx.fillStyle = ctx.strokeStyle; ctx.fillRect(X(ph) - 1, y - 1.5, 3, 3);
      }
      ctx.strokeStyle = "#2f6fd0"; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(X(p), 0); ctx.lineTo(X(p), 300); ctx.stroke(); ctx.setLineDash([]);
      $(el, "[data-out]").textContent = `${ok} intervalles sur 60 contiennent p (${Math.round((ok / 60) * 100)} %) — en vert.\nDemi-largeur = t/(2√n) = ${fmt(t / (2 * Math.sqrt(n)), 3)} : plus n est grand, plus l'intervalle est étroit.`;
    };
    $(el, "[data-re]").addEventListener("click", () => { seed++; upd(); });
    el.querySelectorAll("select,input").forEach((i) => i.addEventListener("input", upd)); upd();
  };

  /* ---------- 9. p-valeur : la pièce est-elle truquée ? ---------- */
  W.pvalue = (el) => {
    el.innerHTML = head("🪙 La pièce est-elle truquée ?", "H₀ : « la pièce est équilibrée ». On lance n fois, on compte les piles. La p-valeur = probabilité d'un écart au moins aussi grand si H₀ est vraie.") +
      `<div class="widget-grid"><label>Nombre de lancers n <b data-nv></b><input type="range" min="10" max="400" step="10" value="100" data-n></label><label>Nombre de piles observés <b data-kv></b><input type="range" min="0" max="400" value="60" data-k></label></div><div class="out" data-out></div>`;
    const Phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
    const upd = () => {
      const n = +$(el, "[data-n]").value, kIn = $(el, "[data-k]"); kIn.max = n; const k = Math.min(+kIn.value, n);
      $(el, "[data-nv]").textContent = n; $(el, "[data-kv]").textContent = k;
      const z = (k / n - 0.5) / (0.5 / Math.sqrt(n)), pv = 2 * (1 - Phi(Math.abs(z)));
      $(el, "[data-out]").textContent = `fréquence observée = ${fmt(k / n, 3)}\nstatistique z = (f − 0,5) / (0,5/√n) = ${fmt(z, 2)}\np-valeur ≈ ${pv < 0.0001 ? "< 0,0001" : fmt(pv, 4)}\n→ ${pv < 0.05 ? "p < 0,05 : on REJETTE H₀ au risque 5 %. La pièce semble truquée." : "p ≥ 0,05 : on ne rejette PAS H₀ (ça ne prouve pas qu'elle est équilibrée, juste qu'on n'a pas assez de preuves)."}`;
    };
    el.querySelectorAll("input").forEach((i) => i.addEventListener("input", upd)); upd();
  };

  /* ---------- 10. k plus proches voisins ---------- */
  function cloud(seed) {
    const r = rng(seed), P = [], C = [[0.28, 0.32], [0.7, 0.35], [0.5, 0.75]];
    C.forEach((c, cl) => { for (let i = 0; i < 22; i++) P.push([c[0] + gauss(r) * 0.11, c[1] + gauss(r) * 0.11, cl]); });
    return P.filter((p) => p[0] > 0.02 && p[0] < 0.98 && p[1] > 0.02 && p[1] < 0.98);
  }
  const COLS = ["#0b8fb3", "#2f6fd0", "#1d9a5b", "#a855f7", "#d4a017"];
  W.knn = (el) => {
    const P = cloud(4);
    el.innerHTML = head("👀 k plus proches voisins", "Touche le dessin pour poser une nouvelle donnée. Ses k voisins les plus proches votent : la couleur majoritaire gagne.") +
      `<div class="widget-grid"><label>k <b data-kv></b><input type="range" min="1" max="25" step="1" value="5" data-k></label><label><span><input type="checkbox" data-sc> l'axe horizontal compte ×10 (variable pas mise à l'échelle)</span></label></div>
      <canvas data-c style="cursor:crosshair"></canvas><div class="out" data-out>Touche le dessin…</div>`;
    const S = 420, ctx = fitCanvas($(el, "[data-c]"), S, S); let q = [0.5, 0.45];
    const upd = () => {
      const k = +$(el, "[data-k]").value, sc = $(el, "[data-sc]").checked ? 10 : 1; $(el, "[data-kv]").textContent = k;
      const d = P.map((p, i) => [Math.hypot((p[0] - q[0]) * sc, p[1] - q[1]), i]).sort((a, b) => a[0] - b[0]).slice(0, k);
      const votes = [0, 0, 0]; d.forEach(([, i]) => votes[P[i][2]]++); const win = votes.indexOf(Math.max(...votes));
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, S, S);
      ctx.strokeStyle = "rgba(23,19,15,.35)"; d.forEach(([, i]) => { ctx.beginPath(); ctx.moveTo(q[0] * S, q[1] * S); ctx.lineTo(P[i][0] * S, P[i][1] * S); ctx.stroke(); });
      P.forEach((p) => { ctx.fillStyle = COLS[p[2]]; ctx.beginPath(); ctx.arc(p[0] * S, p[1] * S, 5, 0, 7); ctx.fill(); });
      d.forEach(([, i]) => { ctx.strokeStyle = "#17130f"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(P[i][0] * S, P[i][1] * S, 8, 0, 7); ctx.stroke(); ctx.lineWidth = 1; });
      ctx.fillStyle = COLS[win]; ctx.strokeStyle = "#17130f"; ctx.lineWidth = 3; ctx.beginPath(); ctx.rect(q[0] * S - 9, q[1] * S - 9, 18, 18); ctx.fill(); ctx.stroke(); ctx.lineWidth = 1;
      $(el, "[data-out]").textContent = `votes : orange ${votes[0]} · bleu ${votes[1]} · vert ${votes[2]}  →  prédiction : ${["orange", "bleu", "vert"][win]}${sc > 1 ? "\nAvec l'axe ×10, seule l'abscisse compte presque : les « voisins » sont alignés verticalement. D'où le StandardScaler !" : ""}`;
    };
    $(el, "[data-c]").addEventListener("click", (e) => { const [x, y] = canvasPoint($(el, "[data-c]"), e); q = [x / S, y / S]; upd(); });
    el.querySelectorAll("input").forEach((i) => i.addEventListener("input", upd)); upd();
  };

  /* ---------- 11. Matrice de confusion ---------- */
  W.confusion = (el) => {
    el.innerHTML = head("🧮 Calculatrice de matrice de confusion", "Change les 4 cases et regarde chaque métrique bouger. Essaie le préréglage « maladie rare ».") +
      `<div class="cm-grid"><span></span><span class="h">Prédit +</span><span class="h">Prédit −</span><span class="h">Réel +</span><input type="number" min="0" value="40" data-vp aria-label="VP"><input type="number" min="0" value="10" data-fn aria-label="FN"><span class="h">Réel −</span><input type="number" min="0" value="5" data-fp aria-label="FP"><input type="number" min="0" value="45" data-vn aria-label="VN"></div>
      <div class="btns"><button type="button" data-pre="a">Modèle correct</button><button type="button" data-pre="b">Maladie rare : « toujours négatif »</button><button type="button" data-pre="c">Alarme : « toujours positif »</button></div><div class="out" data-out></div>`;
    const g = (k) => Math.max(0, +$(el, `[data-${k}]`).value || 0);
    const div = (a, b) => (b ? a / b : NaN), pc = (v) => (isNaN(v) ? "indéfini (division par 0)" : fmt(v * 100, 1) + " %");
    const upd = () => {
      const VP = g("vp"), FN = g("fn"), FP = g("fp"), VN = g("vn");
      const P = div(VP, VP + FP), R = div(VP, VP + FN), A = div(VP + VN, VP + FN + FP + VN), S = div(VN, VN + FP), F1 = div(2 * P * R, P + R);
      $(el, "[data-out]").textContent = `précision   = VP/(VP+FP)          = ${pc(P)}\nrappel      = VP/(VP+FN)          = ${pc(R)}   (= sensibilité)\nspécificité = VN/(VN+FP)          = ${pc(S)}\naccuracy    = (VP+VN)/total       = ${pc(A)}\nF1          = 2·P·R/(P+R)         = ${pc(F1)}`;
    };
    const PRE = { a: [40, 10, 5, 45], b: [0, 10, 0, 990], c: [10, 0, 990, 0] };
    el.querySelectorAll("[data-pre]").forEach((b) => b.addEventListener("click", () => { const v = PRE[b.dataset.pre]; ["vp", "fn", "fp", "vn"].forEach((k, i) => ($(el, `[data-${k}]`).value = v[i])); upd(); }));
    el.querySelectorAll("input").forEach((i) => i.addEventListener("input", upd)); upd();
  };

  /* ---------- 12. Biais / variance : polynômes ---------- */
  function polyfit(xs, ys, deg, lam) {
    const m = deg + 1, A = Array.from({ length: m }, () => new Array(m + 1).fill(0));
    xs.forEach((x, i) => { const pw = []; for (let k = 0; k < m; k++) pw.push(x ** k); for (let a = 0; a < m; a++) { for (let b = 0; b < m; b++) A[a][b] += pw[a] * pw[b]; A[a][m] += pw[a] * ys[i]; } });
    for (let a = 0; a < m; a++) A[a][a] += lam;
    for (let c = 0; c < m; c++) { let p = c; for (let r = c + 1; r < m; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; for (let r = 0; r < m; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k <= m; k++) A[r][k] -= f * A[c][k]; } }
    return A.map((row, i) => row[m] / row[i]);
  }
  W.biasvar = (el) => {
    el.innerHTML = head("📈 Sous-apprentissage ou sur-apprentissage ?", "La courbe bleue pâle est la vraie f (inconnue). Les points noirs servent à l'entraînement. On ajuste un polynôme de degré d.") +
      `<div class="widget-grid"><label>Degré du polynôme d (complexité) <b data-dv></b><input type="range" min="0" max="14" value="1" data-d></label><label>Régularisation λ <b data-lv></b><input type="range" min="0" max="6" step="1" value="0" data-l></label></div>
      <canvas data-c></canvas><div class="btns"><button type="button" data-new>Nouveau tirage des données</button></div><div class="out" data-out></div>`;
    const ctx = fitCanvas($(el, "[data-c]"), 600, 280), f = (x) => Math.sin(3 * x) * 0.8; let seed = 2;
    const sample = (s, n) => { const r = rng(s), X = [], Y = []; for (let i = 0; i < n; i++) { const x = -1 + 2 * r(); X.push(x); Y.push(f(x) + gauss(r) * 0.2); } return [X, Y]; };
    const upd = () => {
      const d = +$(el, "[data-d]").value, li = +$(el, "[data-l]").value, lam = li ? 10 ** (li - 6) : 0; $(el, "[data-dv]").textContent = d; $(el, "[data-lv]").textContent = li ? "10^" + (li - 6) : "0";
      const [X, Y] = sample(seed, 16), [Xt, Yt] = sample(seed + 1000, 200), c = polyfit(X, Y, d, lam), pf = (x) => c.reduce((s, a, k) => s + a * x ** k, 0);
      const mse = (A, B) => A.reduce((s, x, i) => s + (pf(x) - B[i]) ** 2, 0) / A.length;
      const tx = (x) => ((x + 1) / 2) * 580 + 10, ty = (y) => 140 - y * 100;
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, 600, 280);
      ctx.strokeStyle = "#b6cdf0"; ctx.lineWidth = 4; ctx.beginPath(); for (let i = 0; i <= 200; i++) { const x = -1 + i / 100; i ? ctx.lineTo(tx(x), ty(f(x))) : ctx.moveTo(tx(x), ty(f(x))); } ctx.stroke();
      ctx.strokeStyle = "#0b8fb3"; ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 0; i <= 300; i++) { const x = -1 + i / 150, y = Math.max(-1.35, Math.min(1.35, pf(x))); i ? ctx.lineTo(tx(x), ty(y)) : ctx.moveTo(tx(x), ty(y)); } ctx.stroke(); ctx.lineWidth = 1;
      ctx.fillStyle = "#17130f"; X.forEach((x, i) => { ctx.beginPath(); ctx.arc(tx(x), ty(Y[i]), 4, 0, 7); ctx.fill(); });
      const tr = mse(X, Y), te = mse(Xt, Yt);
      $(el, "[data-out]").textContent = `erreur sur l'entraînement = ${fmt(tr, 3)}\nerreur sur des données nouvelles (test) = ${fmt(te, 3)}\n${d <= 1 ? "→ Trop simple : BIAIS élevé (sous-apprentissage). Les deux erreurs sont grandes." : te > 3 * tr && d >= 8 ? "→ Trop complexe : VARIANCE élevée (sur-apprentissage). Parfait sur l'entraînement, mauvais sur le test. Clique « nouveau tirage » : la courbe change complètement !" : "→ Bon compromis biais-variance."}`;
    };
    $(el, "[data-new]").addEventListener("click", () => { seed++; upd(); });
    el.querySelectorAll("input").forEach((i) => i.addEventListener("input", upd)); upd();
  };

  /* ---------- 13. Validation croisée ---------- */
  W.cv = (el) => {
    el.innerHTML = head("🔁 Validation croisée à K plis", "Les données sont coupées en K morceaux. Chacun sert de test une fois (orange) ; les autres entraînent (bleu).") +
      `<div class="widget-grid"><label>Nombre de plis K <b data-kv></b><input type="range" min="2" max="10" value="5" data-k></label><label><span><input type="checkbox" data-nest> afficher la boucle interne (nested CV)</span></label></div>
      <canvas data-c></canvas><div class="btns"><button type="button" data-next>Pli suivant ▶</button></div><div class="out" data-out></div>`;
    const ctx = fitCanvas($(el, "[data-c]"), 600, 150); let it = 0; const scores = [0.91, 0.84, 0.88, 0.95, 0.79, 0.9, 0.86, 0.93, 0.82, 0.89];
    const upd = () => {
      const K = +$(el, "[data-k]").value, nest = $(el, "[data-nest]").checked; it %= K; $(el, "[data-kv]").textContent = K;
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, 600, 150); const w = 580 / K;
      for (let k = 0; k < K; k++) { ctx.fillStyle = k === it ? "#1fb5d6" : "#7aa7e6"; ctx.fillRect(10 + k * w + 2, 20, w - 4, 44); ctx.fillStyle = "#fff"; ctx.font = "600 14px system-ui"; ctx.fillText(k === it ? "test" : "train", 10 + k * w + w / 2 - 14, 47); }
      if (nest) { const rest = [...Array(K).keys()].filter((k) => k !== it), w2 = 580 / (K - 1); rest.forEach((k, j) => { ctx.fillStyle = j === 0 ? "#a78bfa" : "#9cc0ef"; ctx.fillRect(10 + j * w2 + 2, 90, w2 - 4, 34); }); ctx.fillStyle = "#3d362f"; ctx.font = "13px system-ui"; ctx.fillText("boucle interne sur les plis bleus : violet = validation pour choisir les hyperparamètres", 10, 145); }
      const done = scores.slice(0, it + 1).slice(0, K);
      $(el, "[data-out]").textContent = `itération ${it + 1}/${K} : score du pli = ${fmt(scores[it], 2)}\nscores obtenus : ${done.map((s) => fmt(s, 2)).join(" · ")}\nmoyenne = ${fmt(done.reduce((a, b) => a + b, 0) / done.length, 3)}${it === K - 1 ? "  ← score final de la validation croisée" : ""}`;
    };
    $(el, "[data-next]").addEventListener("click", () => { it++; upd(); });
    el.querySelectorAll("input").forEach((i) => i.addEventListener("input", () => { it = 0; upd(); })); upd();
  };

  /* ---------- 14. k-means pas à pas ---------- */
  W.kmeans = (el) => {
    const P = cloud(8).map((p) => [p[0], p[1]]);
    el.innerHTML = head("🧲 k-means pas à pas", "1) chaque point rejoint le centre le plus proche ; 2) chaque centre va au milieu de ses points. On répète jusqu'à ce que rien ne bouge.") +
      `<div class="widget-grid"><label>Nombre de groupes k <b data-kv></b><input type="range" min="2" max="5" value="3" data-k></label><span></span></div>
      <canvas data-c></canvas><div class="btns"><button type="button" data-step>Étape suivante ▶</button><button type="button" data-reset>Recommencer (centres au hasard)</button></div><div class="out" data-out></div>`;
    const S = 420, ctx = fitCanvas($(el, "[data-c]"), S, S); let C = [], lab = [], phase = 0, it = 0, seed = 1, moved = true;
    const reset = () => { const k = +$(el, "[data-k]").value, r = rng(seed++); $(el, "[data-kv]").textContent = k; C = []; for (let i = 0; i < k; i++) C.push(P[Math.floor(r() * P.length)].slice()); lab = P.map(() => -1); phase = 0; it = 0; moved = true; paint("Centres tirés au hasard parmi les points."); };
    const paint = (msg) => {
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, S, S);
      P.forEach((p, i) => { ctx.fillStyle = lab[i] < 0 ? "#bbb" : COLS[lab[i]]; ctx.beginPath(); ctx.arc(p[0] * S, p[1] * S, 5, 0, 7); ctx.fill(); });
      C.forEach((c, i) => { ctx.fillStyle = COLS[i]; ctx.strokeStyle = "#17130f"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(c[0] * S - 10, c[1] * S - 10); ctx.lineTo(c[0] * S + 10, c[1] * S + 10); ctx.moveTo(c[0] * S + 10, c[1] * S - 10); ctx.lineTo(c[0] * S - 10, c[1] * S + 10); ctx.stroke(); ctx.lineWidth = 1; });
      const inertia = lab[0] < 0 ? NaN : P.reduce((s, p, i) => s + (p[0] - C[lab[i]][0]) ** 2 + (p[1] - C[lab[i]][1]) ** 2, 0);
      $(el, "[data-out]").textContent = `itération ${it} · ${msg}${isNaN(inertia) ? "" : "\ninertie (somme des distances² au centre) = " + fmt(inertia, 3)}`;
    };
    $(el, "[data-step]").addEventListener("click", () => {
      if (!moved && phase === 0) return paint("Convergé : les centres ne bougent plus. ✅");
      if (phase === 0) { lab = P.map((p) => { let b = 0, bd = 9; C.forEach((c, i) => { const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2; if (d < bd) { bd = d; b = i; } }); return b; }); phase = 1; it++; paint("Affectation : chaque point prend la couleur du centre le plus proche."); }
      else { moved = false; C = C.map((c, i) => { const m = P.filter((_, j) => lab[j] === i); if (!m.length) return c; const nc = [m.reduce((s, p) => s + p[0], 0) / m.length, m.reduce((s, p) => s + p[1], 0) / m.length]; if (Math.hypot(nc[0] - c[0], nc[1] - c[1]) > 1e-6) moved = true; return nc; }); phase = 0; paint(moved ? "Mise à jour : chaque centre va à la moyenne de ses points." : "Mise à jour : plus aucun centre ne bouge → convergé ✅"); }
    });
    $(el, "[data-reset]").addEventListener("click", reset); $(el, "[data-k]").addEventListener("input", reset); reset();
  };

  window.mountWidgets = function (root) {
    root.querySelectorAll("[data-widget]").forEach((el) => {
      const f = W[el.dataset.widget]; if (!f || el.dataset.mounted) return; el.dataset.mounted = "1";
      let o = null; try { o = el.dataset.opts ? JSON.parse(el.dataset.opts) : null; } catch (e) {}
      try { f(el, o); } catch (e) { el.innerHTML = "<p>Ce module interactif n'a pas pu se lancer.</p>"; console.error(e); }
    });
  };
})();
