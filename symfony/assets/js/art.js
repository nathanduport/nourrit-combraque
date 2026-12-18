/* =========================================================
   Visuels génératifs : dégradés « sous-bois » (émeraude,
   menthe, citron vert) + empilements de cubes isométriques,
   comme les briques d'une application Symfony.
   Déterministe : même graine → même image.
   ========================================================= */
(function () {
  const PALS = [
    ["#0f7a55", "#7fd6a4", "#dcf27a", "#eef8df"],
    ["#11845e", "#c6ef8a", "#5cc8a0", "#f2f7dc"],
    ["#1b6e4f", "#8fe0b6", "#f0e98a", "#e3f4e8"],
    ["#0d8a6a", "#b4e88f", "#6fd0c0", "#f4f8e4"],
    ["#2b7a3f", "#9fdc7a", "#d8f0a0", "#eaf6ee"],
    ["#0f6f62", "#76d1b4", "#e3ef8f", "#eef7ef"]
  ];
  function rng(seed) {
    let s = (seed * 4513 + 7919) % 233280 || 1;
    return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  }
  function bg(seed) {
    const r = rng(seed + 11), p = PALS[seed % PALS.length];
    const spot = (c, k) => `radial-gradient(${Math.round(40 + r() * 30)}% ${Math.round(48 + r() * 34)}% at ${Math.round(r() * 100)}% ${Math.round(r() * 100)}%, ${c} 0%, transparent ${58 + k * 6}%)`;
    return [spot(p[3], 0), spot(p[2], 1), spot(p[1], 2), `linear-gradient(${Math.round(r() * 360)}deg, ${p[1]}, ${p[0]} 58%, ${p[0]})`].join(",");
  }
  /* cube isométrique (arête a) posé en (x, y) */
  function cube(x, y, a, fill) {
    const h = a * 0.5, w = a * 0.866;
    const top = `M${x} ${y - a}L${x + w} ${y - a + h}L${x} ${y}L${x - w} ${y - a + h}Z`;
    const left = `M${x - w} ${y - a + h}L${x} ${y}L${x} ${y + a}L${x - w} ${y + h}Z`;
    const right = `M${x + w} ${y - a + h}L${x} ${y}L${x} ${y + a}L${x + w} ${y + h}Z`;
    return `<path d="${top}" fill="#fff" fill-opacity="${fill ? 0.55 : 0.18}"/><path d="${left}" fill="#fff" fill-opacity="${fill ? 0.28 : 0.06}"/><path d="${right}" fill="#fff" fill-opacity="${fill ? 0.12 : 0.02}"/>`;
  }
  function stack(seed, big) {
    const r = rng(seed + 5);
    const a = big ? 13 : 16;
    const w = a * 0.866;
    const cx = 60 + (r() - 0.5) * 12, cy = 56 + (r() - 0.5) * 8;
    /* petite pyramide de blocs, quelques blocs « remplis » */
    const cells = [];
    const n = 3;
    for (let row = 0; row < n; row++) for (let col = 0; col < n; col++) {
      const height = Math.max(1, Math.round((n - Math.max(row, col)) * (0.6 + r() * 0.6)));
      for (let z = 0; z < height; z++) cells.push({ row, col, z });
    }
    cells.sort((p, q) => (p.row + p.col) - (q.row + q.col) || p.z - q.z);
    let out = "";
    cells.forEach((c) => {
      const x = cx + (c.col - c.row) * w;
      const y = cy + (c.col + c.row) * a * 0.5 - c.z * a;
      out += cube(x, y, a, r() > 0.55);
    });
    return `<svg class="art-iso" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g stroke="#fff" stroke-opacity=".75" stroke-width=".9" stroke-linejoin="round" vector-effect="non-scaling-stroke">${out}</g></svg>`;
  }
  window.ART = {
    style: (seed) => `background:${bg(seed)}`,
    html: (seed, big) => stack(seed, big),
    paint(el, seed, big) { if (!el) return; el.style.background = bg(seed); el.innerHTML = stack(seed, big); }
  };
})();
