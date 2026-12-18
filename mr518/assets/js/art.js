/* =========================================================
   Visuels génératifs : dégradés « glacier » sur papier
   millimétré, avec la courbe de complexité de chaque leçon.
   Déterministe : même graine → même image.
   ========================================================= */
(function () {
  const PALS = [
    ["#7cc4ff", "#3d7bfd", "#b8f0e6", "#e8f3ff"],
    ["#5ad1e6", "#2f6bff", "#cfe9ff", "#e6fbf6"],
    ["#8fb8ff", "#3cc6c0", "#e4efff", "#c9f2ff"],
    ["#4fa8ff", "#7be0d0", "#e9f4ff", "#a8d2ff"],
    ["#6fb7ff", "#2a5bd7", "#bdeee4", "#eef6ff"],
    ["#3fb9e8", "#5a8cff", "#d9f6ef", "#e3edff"]
  ];
  /* une courbe par grande classe de complexité */
  const CURVES = [
    { l: "O(1)", f: () => 0.18 },
    { l: "O(n)", f: (x) => x },
    { l: "Θ(n)", f: (x) => x * 0.9 },
    { l: "Σ", f: (x) => x * x * 0.85 },
    { l: "T(n)", f: (x) => x * (1 + Math.log2(1 + x)) / 2 },
    { l: "n log n", f: (x) => x * (1 + Math.log2(1 + x)) / 2 },
    { l: "log n", f: (x) => Math.log2(1 + 7 * x) / 3 },
    { l: "n³", f: (x) => x * x * x },
    { l: "log n", f: (x) => Math.log2(1 + 15 * x) / 4 },
    { l: "S(n)", f: (x) => Math.sqrt(x) },
    { l: "O(1)", f: (x) => 0.25 + 0.04 * Math.sin(x * 9) },
    { l: "n·m", f: (x) => x * x * 0.7 + x * 0.2 },
    { l: "2ⁿ", f: (x) => (Math.pow(2, 6 * x) - 1) / 63 }
  ];
  function rng(seed) {
    let s = (seed * 7919 + 104729) % 233280 || 1;
    return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  }
  function bg(seed) {
    const r = rng(seed + 3), p = PALS[seed % PALS.length];
    const spot = (c, k) => `radial-gradient(${Math.round(40 + r() * 30)}% ${Math.round(50 + r() * 30)}% at ${Math.round(r() * 100)}% ${Math.round(r() * 100)}%, ${c} 0%, transparent ${60 + k * 6}%)`;
    return [spot(p[3], 0), spot(p[2], 1), spot(p[0], 2), `linear-gradient(${Math.round(120 + r() * 90)}deg, ${p[0]}, ${p[1]})`].join(",");
  }
  function plot(seed, curveIdx, label) {
    const C = CURVES[(curveIdx == null ? seed : curveIdx) % CURVES.length];
    let d = "", area = "";
    for (let i = 0; i <= 40; i++) {
      const x = i / 40, y = Math.min(1.05, Math.max(0, C.f(x)));
      const px = 8 + x * 84, py = 88 - y * 72;
      d += (i ? "L" : "M") + px.toFixed(2) + " " + py.toFixed(2);
    }
    area = d + "L92 88L8 88Z";
    return `<svg class="art-plot" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M8 4V88H96" stroke="#fff" stroke-opacity=".75" stroke-width="1" vector-effect="non-scaling-stroke" fill="none"/>
      <path d="${area}" fill="#fff" fill-opacity=".16"/>
      <path d="${d}" stroke="#fff" stroke-width="2.2" vector-effect="non-scaling-stroke" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>${label === false ? "" : `<span class="art-tag">${C.l}</span>`}`;
  }
  /* bannière : les grandes classes de complexité côte à côte */
  function multi() {
    const F = [
      { l: "log n", f: (x) => Math.log2(1 + 31 * x) / 5 * 0.32 },
      { l: "n", f: (x) => x * 0.52 },
      { l: "n log n", f: (x) => x * Math.log2(1 + 7 * x) / 3 * 0.74 },
      { l: "n²", f: (x) => x * x * 0.95 },
      { l: "2ⁿ", f: (x) => (Math.pow(2, 10 * x) - 1) / 1023 * 1.4 }
    ];
    let paths = "", tags = "";
    F.forEach((c, k) => {
      let d = "", lx = 0, ly = 0;
      for (let i = 0; i <= 80; i++) {
        const x = i / 80, y = c.f(x);
        if (y > 1) break;
        lx = 4 + x * 80; ly = 92 - y * 80;
        d += (i ? "L" : "M") + lx.toFixed(2) + " " + ly.toFixed(2);
      }
      paths += `<path d="${d}" stroke="#fff" stroke-opacity="${0.55 + k * 0.1}" stroke-width="${1.6 + k * 0.35}" vector-effect="non-scaling-stroke" fill="none" stroke-linecap="round"/>`;
      tags += `<span class="curve-tag" style="left:${lx.toFixed(1)}%;top:${ly.toFixed(1)}%">${c.l}</span>`;
    });
    return `<svg class="art-plot" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M4 4V92H96" stroke="#fff" stroke-opacity=".7" stroke-width="1" vector-effect="non-scaling-stroke" fill="none"/>${paths}</svg>${tags}`;
  }
  window.ART = {
    multi,
    style: (seed) => `background:${bg(seed)}`,
    html: (seed, curveIdx, label) => plot(seed, curveIdx, label),
    paint(el, seed, curveIdx, label) { if (!el) return; el.style.background = bg(seed); el.innerHTML = plot(seed, curveIdx, label); }
  };
})();
