/* =========================================================
   Visuels génératifs : dégradés « lever de soleil » + courbes
   de niveau (le paysage qu'une métaheuristique explore).
   Déterministe : même graine → même image.
   ========================================================= */
(function () {
  const PALS = [
    ["#8b5cf6", "#c4b5fd", "#6d4cf0", "#ece6ff"],
    ["#ff8a4c", "#7a55f5", "#d9ccff", "#e0d6ff"],
    ["#a385ff", "#8462f7", "#e3daff", "#d6cbff"],
    ["#7650f4", "#b49bff", "#d8cdff", "#dcd2ff"],
    ["#9472fb", "#6440e6", "#ddd0ff", "#ebe5ff"],
    ["#a07fff", "#6a45ee", "#e1d8ff", "#e6dfff"],
    ["#9a78ff", "#c3b0ff", "#6f4be8", "#f1ecff"],
    ["#9670fa", "#b398ff", "#8058f0", "#e7e0ff"]
  ];
  function rng(seed) {
    let s = (seed * 9301 + 49297) % 233280 || 1;
    return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  }
  function bg(seed) {
    const r = rng(seed + 7), p = PALS[seed % PALS.length];
    const spot = (c, k) => `radial-gradient(${Math.round(38 + r() * 30)}% ${Math.round(42 + r() * 34)}% at ${Math.round(r() * 100)}% ${Math.round(r() * 100)}%, ${c} 0%, transparent ${58 + k * 6}%)`;
    return [spot(p[3], 0), spot(p[2], 1), spot(p[1], 2), `linear-gradient(${Math.round(r() * 360)}deg, ${p[1]}, ${p[0]} 52%, ${p[2]})`].join(",");
  }
  /* courbes de niveau : ellipses déformées autour d'un « optimum » */
  function contours(seed, n) {
    const r = rng(seed + 31);
    const cx = 25 + r() * 50, cy = 25 + r() * 50;
    const a1 = r() * 6, a2 = r() * 6, k1 = 2 + Math.floor(r() * 3), k2 = 3 + Math.floor(r() * 3);
    let out = "";
    for (let i = 1; i <= (n || 7); i++) {
      const R = i * 11;
      let d = "";
      for (let t = 0; t <= 64; t++) {
        const th = (t / 64) * Math.PI * 2;
        const w = 1 + 0.16 * Math.sin(k1 * th + a1) + 0.08 * Math.sin(k2 * th + a2 + i * 0.4);
        const x = cx + Math.cos(th) * R * w * 1.25, y = cy + Math.sin(th) * R * w;
        d += (t ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
      }
      out += `<path d="${d}Z"/>`;
    }
    return `<svg class="art-lines" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width=".35" vector-effect="non-scaling-stroke">${out}</g><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="1.4" fill="#fff"/></svg>`;
  }
  window.ART = {
    style: (seed) => `background:${bg(seed)}`,
    html: (seed, n) => contours(seed, n),
    paint(el, seed, n) { if (!el) return; el.style.background = bg(seed); el.innerHTML = contours(seed, n); }
  };
})();
