/* =========================================================
   Révisions BUT 3 : la liste des matières + le lanceur commun.
   - Sur le menu principal : définit seulement window.REVISIONS.
   - Dans une matière (data-site="…") : ajoute un bouton flottant
     qui ouvre la liste des matières et le retour au menu.
   ========================================================= */
(function () {
  const SUBJECTS = [
    {
      key: "optimisation", code: "OPTI", name: "Optimisation", full: "Optimisation et métaheuristiques",
      prof: "Z. Guessoum", path: "optimisation/", lessons: 11, questions: 132,
      colors: ["#ffc65c", "#ff6a3d", "#e23a5e"],
      blurb: "Voyageur de commerce, recherche tabou, génétique, fourmis, recuit simulé, algorithme hongrois.",
      extras: ["11 audios", "12 algos", "Labo TSP"],
      readKey: "guessoum-read-v1", quizKey: "guessoum-opti-quiz-v1"
    },
    {
      key: "mr509", code: "MR509", name: "Modélisation", full: "Modélisation mathématique et statistique",
      prof: "F. Blanchard", path: "mr509/", lessons: 13, questions: 139,
      colors: ["#c4b5fd", "#8b5cf6", "#5b3fd6"],
      blurb: "Images et algèbre linéaire, fractales, son, loi des grands nombres, TCL, estimation, tests.",
      extras: ["Modules interactifs", "Corrigés Python"],
      readKey: "mr509-read-v1", quizKey: "mr509-quiz-v1"
    },
    {
      key: "mr507", code: "MR507A", name: "Données massives", full: "Données massives et machine learning",
      prof: "F. Blanchard", path: "mr507/", lessons: 10, questions: 99,
      colors: ["#a5f3fc", "#06b6d4", "#0e6ba8"],
      blurb: "Machine learning, k-NN, biais-variance, métriques, validation croisée, pipelines, MLflow, k-means.",
      extras: ["Modules interactifs", "Projet ML"],
      readKey: "mr507-read-v1", quizKey: "mr507-quiz-v1"
    },
    {
      key: "mr518", code: "MR518", name: "Qualité algorithmique", full: "Qualité algorithmique",
      prof: "TD 1 à 3", path: "mr518/", lessons: 12, questions: 168,
      colors: ["#9cc2ff", "#2f6bff", "#1d4fd6"],
      blurb: "Complexité mesurée et calculée, tris, recherche, matrices, files, structures, programmation dynamique.",
      extras: ["12 audios", "29 algos"],
      readKey: "mr518-read-v1", quizKey: "mr518-quiz-v1"
    },
    {
      key: "symfony", code: "WEB", name: "Symfony", full: "Programmation Web · Symfony For Sale",
      prof: "Symfony 7.4", path: "symfony/", lessons: 17, questions: 206,
      colors: ["#a7f3d0", "#16a36f", "#0f7a55"],
      blurb: "Comprendre le pourquoi de chaque outil du TP : Composer, Doctrine, formulaires, sécurité, voters, workflow.",
      extras: ["Scène 3D", "11 simulateurs"],
      readKey: "nc-read", quizKey: "nourrit-combraque-quiz-v1"
    }
  ];

  const readCount = (s) => {
    try { const v = JSON.parse(localStorage.getItem(s.readKey) || "[]"); return Array.isArray(v) ? Math.min(v.length, s.lessons) : 0; } catch (e) { return 0; }
  };
  window.REVISIONS = { SUBJECTS, readCount };

  const me = document.currentScript;
  const site = me && me.dataset.site;
  if (!site) return;

  const grad = (s) => `linear-gradient(135deg, ${s.colors[0]}, ${s.colors[1]} 55%, ${s.colors[2]})`;
  const css = `
  .rv-fab { position: fixed; right: 18px; bottom: 18px; z-index: 9000; display: flex; align-items: center; gap: 10px; height: 46px; padding: 0 16px 0 7px; border-radius: 999px; border: 1px solid rgba(255,255,255,.14); background: rgba(12,13,18,.86); color: #f4f5f8; font: 600 14px/1 "Geist", "Inter", system-ui, -apple-system, "Segoe UI", sans-serif; letter-spacing: -.005em; cursor: pointer; backdrop-filter: blur(14px) saturate(1.4); -webkit-backdrop-filter: blur(14px) saturate(1.4); box-shadow: 0 10px 30px -12px rgba(0,0,0,.55), 0 2px 6px rgba(0,0,0,.18); transition: transform .25s cubic-bezier(.2,.8,.2,1), box-shadow .25s; }
  .rv-fab:hover { transform: translateY(-2px); box-shadow: 0 16px 36px -14px rgba(0,0,0,.6), 0 2px 6px rgba(0,0,0,.2); }
  .rv-fab:active { transform: scale(.97); }
  .rv-fab:focus-visible, .rv-panel a:focus-visible, .rv-close:focus-visible { outline: 2px solid #9cc2ff; outline-offset: 2px; }
  .rv-mark { width: 32px; height: 32px; border-radius: 50%; flex: none; background: conic-gradient(from 210deg, #ff6a3d, #8b5cf6, #06b6d4, #2f6bff, #16a36f, #ff6a3d); position: relative; }
  .rv-mark::after { content: ""; position: absolute; inset: 9px; border-radius: 50%; background: #0c0d12; box-shadow: 0 0 0 1px rgba(255,255,255,.08); }
  .rv-panel { position: fixed; right: 18px; bottom: 76px; z-index: 9001; width: min(360px, calc(100vw - 36px)); max-height: calc(100vh - 110px); overflow: auto; padding: 14px; border-radius: 20px; background: rgba(12,13,18,.94); color: #f4f5f8; border: 1px solid rgba(255,255,255,.12); backdrop-filter: blur(18px) saturate(1.4); -webkit-backdrop-filter: blur(18px) saturate(1.4); box-shadow: 0 30px 80px -24px rgba(0,0,0,.7); font: 400 14px/1.4 "Geist", "Inter", system-ui, -apple-system, "Segoe UI", sans-serif; transform-origin: 100% 100%; opacity: 0; transform: translateY(8px) scale(.97); pointer-events: none; transition: opacity .2s, transform .25s cubic-bezier(.2,.8,.2,1); }
  .rv-panel.open { opacity: 1; transform: none; pointer-events: auto; }
  .rv-head { display: flex; align-items: center; justify-content: space-between; padding: 4px 6px 12px; }
  .rv-head b { font-size: 15px; letter-spacing: -.01em; }
  .rv-head small { display: block; color: #8d93a3; font-size: 12px; margin-top: 2px; font-weight: 400; }
  .rv-close { width: 30px; height: 30px; border-radius: 50%; border: 0; background: rgba(255,255,255,.07); color: #c9cdd6; font-size: 18px; line-height: 1; cursor: pointer; }
  .rv-close:hover { background: rgba(255,255,255,.14); color: #fff; }
  .rv-home { display: flex; align-items: center; gap: 10px; padding: 11px 12px; margin-bottom: 8px; border-radius: 12px; background: rgba(255,255,255,.06); color: #fff !important; text-decoration: none !important; font-weight: 600; }
  .rv-home:hover { background: rgba(255,255,255,.11); }
  .rv-home span { margin-left: auto; color: #8d93a3; font-weight: 400; font-size: 12.5px; }
  .rv-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
  .rv-item { display: grid; grid-template-columns: 34px 1fr auto; align-items: center; gap: 11px; padding: 9px 10px; border-radius: 12px; color: #f4f5f8 !important; text-decoration: none !important; transition: background .15s; }
  .rv-item:hover { background: rgba(255,255,255,.07); }
  .rv-item.here { background: rgba(255,255,255,.09); box-shadow: inset 0 0 0 1px rgba(255,255,255,.1); }
  .rv-dot { width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center; font: 700 9.5px/1 "Geist Mono", ui-monospace, Consolas, monospace; color: #fff; letter-spacing: .02em; box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
  .rv-name { min-width: 0; }
  .rv-name b { display: block; font-size: 14px; font-weight: 600; letter-spacing: -.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .rv-name i { display: block; height: 3px; margin-top: 6px; border-radius: 3px; background: rgba(255,255,255,.1); overflow: hidden; font-style: normal; }
  .rv-name i::after { content: ""; display: block; height: 100%; width: var(--p); background: var(--g); border-radius: 3px; }
  .rv-meta { font: 500 11.5px/1 "Geist Mono", ui-monospace, Consolas, monospace; color: #8d93a3; white-space: nowrap; }
  .rv-item.here .rv-meta { color: #fff; }
  @media (max-width: 640px) { .rv-fab { right: 12px; bottom: 12px; height: 44px; padding: 0 6px; } .rv-fab .rv-label { display: none; } .rv-panel { right: 12px; bottom: 66px; } }
  @media (prefers-reduced-motion: reduce) { .rv-fab, .rv-panel { transition: none; } }
  @media print { .rv-fab, .rv-panel { display: none; } }`;

  function mount() {
    const st = document.createElement("style");
    st.textContent = css;
    document.head.appendChild(st);

    const fab = document.createElement("button");
    fab.type = "button";
    fab.className = "rv-fab";
    fab.setAttribute("aria-expanded", "false");
    fab.setAttribute("aria-controls", "rv-panel");
    fab.setAttribute("aria-label", "Toutes les matières");
    fab.innerHTML = '<span class="rv-mark" aria-hidden="true"></span><span class="rv-label">Toutes les matières</span>';

    const panel = document.createElement("div");
    panel.className = "rv-panel";
    panel.id = "rv-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Changer de matière");

    const render = () => {
      panel.innerHTML = `
        <div class="rv-head"><div><b>Révisions BUT 3</b><small>IUT de Reims · Semestre 5</small></div><button class="rv-close" type="button" aria-label="Fermer">×</button></div>
        <a class="rv-home" href="../">← Menu principal<span>les 5 matières</span></a>
        <ul class="rv-list">${SUBJECTS.map((s) => {
          const n = readCount(s), here = s.key === site;
          return `<li><a class="rv-item${here ? " here" : ""}" href="../${s.path}" ${here ? 'aria-current="page"' : ""} style="--g:${grad(s)};--p:${Math.round((n / s.lessons) * 100)}%">
            <span class="rv-dot" style="background:${grad(s)}">${s.code}</span>
            <span class="rv-name"><b>${s.name}</b><i></i></span>
            <span class="rv-meta">${here ? "ici" : n + "/" + s.lessons}</span></a></li>`;
        }).join("")}</ul>`;
      panel.querySelector(".rv-close").addEventListener("click", () => toggle(false));
    };
    const toggle = (open) => {
      if (open) render();
      panel.classList.toggle("open", open);
      fab.setAttribute("aria-expanded", String(open));
      if (open) setTimeout(() => { const a = panel.querySelector(".rv-home"); a && a.focus({ preventScroll: true }); }, 30);
    };
    fab.addEventListener("click", () => toggle(!panel.classList.contains("open")));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && panel.classList.contains("open")) { toggle(false); fab.focus(); } });
    document.addEventListener("pointerdown", (e) => { if (panel.classList.contains("open") && !panel.contains(e.target) && !fab.contains(e.target)) toggle(false); });
    document.body.appendChild(panel);
    document.body.appendChild(fab);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
