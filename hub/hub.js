/* =========================================================
   Menu principal : cartes, progression, animations et scène 3D
   ========================================================= */
(function () {
  const { SUBJECTS, readCount } = window.REVISIONS;
  const $ = (s, r = document) => r.querySelector(s);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const grad = (s) => `linear-gradient(135deg, ${s.colors[0]}, ${s.colors[1]} 55%, ${s.colors[2]})`;
  const vars = (s) => `--c:${s.colors[1]};--c1:${s.colors[0]};--c2:${s.colors[1]};--c3:${s.colors[2]};--g:${grad(s)}`;
  const TOTAL = SUBJECTS.reduce((a, s) => a + s.lessons, 0);
  let highlight = null;            // matière mise en avant (carte survolée ou planète)
  const listeners = new Set();
  const setHighlight = (k) => { if (k === highlight) return; highlight = k; listeners.forEach((f) => f(k)); };

  /* ---------------- objets 3D en CSS des cartes ---------------- */
  function cssObject(key) {
    const faces = '<i class="f"></i>'.repeat(6);
    if (key === "optimisation") return `<div class="obj rings">${faces}<span class="core"></span></div>`;
    if (key === "mr509") return `<div class="obj">${faces}<span class="core"></span></div>`;
    if (key === "mr507") {
      let pts = "";
      for (let i = 0; i < 26; i++) {
        const y = 1 - (i / 25) * 2, a = (i * 137.5) % 360, b = Math.asin(y) * 57.3;
        pts += `<span class="pt" style="--a:${a.toFixed(0)}deg;--b:${b.toFixed(0)}deg"></span>`;
      }
      return `<div class="obj cloud">${pts}<span class="core"></span></div>`;
    }
    if (key === "mr518") return `<div class="obj bars">${[18, 30, 46, 66, 92].map((h, i) => `<span class="bar" style="--h:${h}px;--i:${i}"><b></b><b></b><b></b><b></b></span>`).join("")}</div>`;
    return `<div class="obj pile">${faces}</div>`;
  }

  /* ---------------- cartes ---------------- */
  const cards = $("#cards");
  cards.innerHTML = SUBJECTS.map((s, i) => {
    const n = readCount(s);
    return `<a class="card reveal" href="${s.path}" data-key="${s.key}" style="${vars(s)};--d:${(i * 0.07).toFixed(2)}s">
      <span class="card-bg"><span class="card-glow"></span><span class="card-glare"></span></span>
      <span class="card-body">
        <span class="card-top"><span class="card-code">${s.code}</span><span class="card-prof">${s.prof}</span></span>
        <span class="card-art">${cssObject(s.key)}<span class="obj-shadow"></span></span>
        <h3>${s.full}</h3>
        <span class="card-blurb">${s.blurb}</span>
        <span class="tags"><span>${s.lessons} leçons</span><span>${s.questions} questions</span>${s.extras.map((e) => `<span>${e}</span>`).join("")}</span>
        <span class="card-foot"><span class="card-bar"><i data-w="${Math.round((n / s.lessons) * 100)}"></i></span><span class="card-read">${n}/${s.lessons} lues</span><span class="card-go" aria-hidden="true">→</span></span>
      </span>
    </a>`;
  }).join("");

  cards.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("mouseenter", () => setHighlight(card.dataset.key));
    card.addEventListener("mouseleave", () => setHighlight(null));
    card.addEventListener("focus", () => setHighlight(card.dataset.key));
    card.addEventListener("blur", () => setHighlight(null));
    if (!finePointer || reduce) return;
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.classList.add("tilting");
      card.style.setProperty("--ry", ((x - 0.5) * 14).toFixed(2) + "deg");
      card.style.setProperty("--rx", ((0.5 - y) * 10).toFixed(2) + "deg");
      card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
      card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
    });
    card.addEventListener("pointerleave", () => {
      card.classList.remove("tilting");
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });
  listeners.add((k) => cards.querySelectorAll(".card").forEach((c) => c.classList.toggle("lit", c.dataset.key === k)));

  /* ---------------- bandeau ---------------- */
  const TOPICS = {
    optimisation: ["Recherche tabou", "Recuit simulé", "Colonies de fourmis", "Algorithme hongrois", "Sac à dos génétique", "2-opt"],
    mr509: ["p′ = M · p", "Fougère de Barnsley", "Théorème central limite", "Intervalle de confiance", "p-valeur", "Enveloppe ADSR"],
    mr507: ["k plus proches voisins", "Biais et variance", "Matrice de confusion", "Validation croisée", "k-means", "MLflow"],
    mr518: ["Θ(n log n)", "Théorème maître", "Tri fusion", "Dichotomie", "Tas binaire", "Fibonacci en Θ(n)"],
    symfony: ["Doctrine", "Voters", "Formulaires", "Twig", "Workflow", "Live Components"]
  };
  const items = [];
  for (let i = 0; i < 6; i++) SUBJECTS.forEach((s) => items.push(`<span style="--c:${s.colors[1]}">${TOPICS[s.key][i]}</span>`));
  $("#ticker").innerHTML = items.join("") + items.join("");

  /* ---------------- progression ---------------- */
  const counts = SUBJECTS.map(readCount), done = counts.reduce((a, b) => a + b, 0);
  $("#bars").innerHTML = SUBJECTS.map((s, i) => `<li><a href="${s.path}" style="${vars(s)}">
    <span class="code">${s.code}</span>
    <span><span class="name">${s.full}</span><span class="track"><i data-w="${Math.round((counts[i] / s.lessons) * 100)}"></i></span></span>
    <span class="val">${counts[i]} / ${s.lessons}</span></a></li>`).join("");
  const pct = Math.round((done / TOTAL) * 100);
  $("#ringSub").textContent = `${done} / ${TOTAL} leçons`;

  // bouton « Reprendre » : la matière commencée la plus avancée
  const started = SUBJECTS.map((s, i) => ({ s, n: counts[i] })).filter((x) => x.n > 0 && x.n < x.s.lessons).sort((a, b) => b.n / b.s.lessons - a.n / a.s.lessons)[0];
  if (started) {
    const b = $("#resume");
    b.hidden = false;
    b.href = started.s.path;
    b.style.setProperty("--g", grad(started.s));
    b.innerHTML = `<span class="dot" aria-hidden="true"></span>Reprendre ${started.s.code} · ${started.n}/${started.s.lessons}`;
  }

  /* ---------------- apparitions, compteurs ---------------- */
  const countUp = (el) => {
    const to = +el.dataset.count;
    if (reduce) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 1400;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4); el.textContent = Math.round(to * e); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const fill = (root) => root.querySelectorAll("[data-w]").forEach((i) => (i.style.width = i.dataset.w + "%"));
  const io = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target;
    el.classList.add("in");
    if (el.matches(".hero-stats")) el.querySelectorAll("[data-count]").forEach(countUp);
    if (el.matches(".card")) { fill(el); setTimeout(() => el.classList.remove("reveal"), 1400); }
    if (el.matches(".progress")) {
      fill(el);
      $("#ringFg").style.strokeDashoffset = (326.7 * (1 - done / TOTAL)).toFixed(1);
      const lab = $("#ringPct");
      if (reduce) lab.textContent = pct + " %";
      else { const t0 = performance.now(); const st = (t) => { const k = Math.min(1, (t - t0) / 1600); lab.textContent = Math.round(pct * (1 - Math.pow(1 - k, 4))) + " %"; if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); }
    }
    io.unobserve(el);
  }), { threshold: 0.18 });
  document.querySelectorAll(".reveal").forEach((el, i) => {
    if (el.closest(".hero")) el.style.setProperty("--d", (i * 0.08).toFixed(2) + "s");
    io.observe(el);
  });

  /* ---------------- barre du haut ---------------- */
  const top = $("#top");
  const onScroll = () => top.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------------- méthode : pile ↔ étapes ---------------- */
  const layers = [...document.querySelectorAll(".layer")].sort((a, b) => a.style.getPropertyValue("--z") - b.style.getPropertyValue("--z"));
  const steps = [...document.querySelectorAll(".steps li")];
  let cur = 0, auto = null;
  const show = (i) => { cur = i; layers.forEach((l, j) => l.classList.toggle("on", j === i)); steps.forEach((s, j) => s.classList.toggle("on", j === i)); };
  const play = () => { if (reduce) return; clearInterval(auto); auto = setInterval(() => show((cur + 1) % 4), 2400); };
  steps.forEach((s, i) => { s.addEventListener("mouseenter", () => { clearInterval(auto); show(i); }); s.addEventListener("mouseleave", play); });
  show(0);
  new IntersectionObserver((e) => { if (e[0].isIntersecting) play(); else clearInterval(auto); }).observe($("#methode"));

  /* =========================================================
     Scène 3D : les cinq matières en orbite autour de « toi »
     ========================================================= */
  const stage = $("#stage"), canvas = $("#orbit"), labelsBox = $("#labels");
  const fail = () => stage.classList.add("no-webgl");
  if (!window.THREE) return fail();
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) { return fail(); }
  const T = THREE;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(36, 1, 0.1, 200);
  const rig = new T.Group(), system = new T.Group();
  scene.add(rig);
  rig.add(system);
  rig.rotation.x = 0.46;
  rig.rotation.z = -0.1;

  scene.add(new T.HemisphereLight(0xdfe6ff, 0x120c1c, 0.9));
  const key = new T.DirectionalLight(0xffffff, 2.2); key.position.set(4, 7, 8); scene.add(key);
  const rim = new T.DirectionalLight(0x8b5cf6, 2.4); rim.position.set(-7, -3, -6); scene.add(rim);
  const coreLight = new T.PointLight(0xfff1e0, 26, 16, 1.6); system.add(coreLight);

  // textures dessinées : halo doux et point rond
  const radial = (stops) => {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    stops.forEach(([o, col]) => gr.addColorStop(o, col));
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  };
  const glowTex = radial([[0, "rgba(255,255,255,1)"], [0.2, "rgba(255,240,225,.75)"], [0.5, "rgba(190,160,255,.22)"], [1, "rgba(120,100,255,0)"]]);
  const dotTex = radial([[0, "rgba(255,255,255,1)"], [0.45, "rgba(255,255,255,.9)"], [1, "rgba(255,255,255,0)"]]);

  // le noyau
  const core = new T.Mesh(new T.SphereGeometry(0.36, 48, 48), new T.MeshBasicMaterial({ color: 0xffffff }));
  system.add(core);
  const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTex, blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
  halo.scale.setScalar(3.4); system.add(halo);
  const halo2 = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: 0x8f7bff, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.45 }));
  halo2.scale.setScalar(7); system.add(halo2);
  const atom = new T.Group(); system.add(atom);
  [0, 1, 2].forEach((i) => {
    const r = new T.Mesh(new T.TorusGeometry(0.62, 0.008, 8, 120), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 }));
    r.rotation.set(Math.PI / 2 + i * 1.05, i * 0.9, 0); atom.add(r);
  });

  const phys = (hex, o = {}) => new T.MeshPhysicalMaterial(Object.assign({ color: hex, roughness: 0.28, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.18, emissive: hex, emissiveIntensity: 0.12 }, o));

  function makeObject(s) {
    const [c1, c2, c3] = s.colors, g = new T.Group();
    if (s.key === "optimisation") {
      g.add(new T.Mesh(new T.TorusKnotGeometry(0.34, 0.11, 180, 20, 2, 3), phys(c2, { emissive: c3, emissiveIntensity: 0.25 })));
    } else if (s.key === "mr509") {
      g.add(new T.Mesh(new T.IcosahedronGeometry(0.46, 0), phys(c2, { flatShading: true, emissive: c3, emissiveIntensity: 0.2 })));
      g.add(new T.LineSegments(new T.EdgesGeometry(new T.IcosahedronGeometry(0.62, 1)), new T.LineBasicMaterial({ color: c1, transparent: true, opacity: 0.55 })));
    } else if (s.key === "mr507") {
      g.add(new T.Mesh(new T.SphereGeometry(0.2, 32, 32), phys(c2, { emissive: c2, emissiveIntensity: 0.6 })));
      const n = 220, pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.39996, rad = 0.52 + (i % 7) * 0.012;
        pos.set([Math.cos(th) * r * rad, y * rad, Math.sin(th) * r * rad], i * 3);
      }
      const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.BufferAttribute(pos, 3));
      g.add(new T.Points(geo, new T.PointsMaterial({ color: c1, size: 0.07, map: dotTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending })));
      g.add(new T.Mesh(new T.SphereGeometry(0.56, 24, 24), new T.MeshBasicMaterial({ color: c2, transparent: true, opacity: 0.07 })));
    } else if (s.key === "mr518") {
      [0.16, 0.28, 0.46, 0.7, 1.0].forEach((h, i) => {
        const m = new T.Mesh(new T.BoxGeometry(0.13, h, 0.13), phys(i === 4 ? c1 : c2, { emissive: c3, emissiveIntensity: 0.2 }));
        m.position.set(-0.34 + i * 0.17, -0.45 + h / 2, 0); g.add(m);
      });
      const base = new T.Mesh(new T.BoxGeometry(0.95, 0.03, 0.34), phys(c3, { emissiveIntensity: 0.05 })); base.position.y = -0.47; g.add(base);
    } else {
      [c3, c2, c1].forEach((col, i) => {
        const m = new T.Mesh(new T.CylinderGeometry(0.5 - i * 0.07, 0.5 - i * 0.07, 0.11, 6), phys(col, { flatShading: true, emissive: c3, emissiveIntensity: 0.18 }));
        m.position.y = -0.24 + i * 0.22; g.add(m);
      });
    }
    g.traverse((o) => (o.userData.key = s.key));
    return g;
  }

  const RADII = [1.95, 2.6, 3.25, 3.9, 4.55];
  const SPEED = [0.21, 0.165, 0.135, 0.11, 0.09];
  const planets = SUBJECTS.map((s, i) => {
    const ring = new T.Mesh(new T.TorusGeometry(RADII[i], 0.0055, 6, 220), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.11 }));
    ring.rotation.x = Math.PI / 2; system.add(ring);
    const pivot = new T.Group(); pivot.rotation.y = i * 1.37 + 0.4; system.add(pivot);
    const obj = makeObject(s); obj.position.x = RADII[i]; pivot.add(obj);
    const aura = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: s.colors[1], blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.0 }));
    aura.scale.setScalar(2.4); obj.add(aura);
    const label = document.createElement("div");
    label.className = "orb-label";
    label.style.cssText = vars(s);
    label.innerHTML = `<i></i>${s.code}<small>${s.name}</small>`;
    labelsBox.appendChild(label);
    return { s, ring, pivot, obj, aura, label, speed: SPEED[i], scale: 1, spin: 0.4 + i * 0.12 };
  });

  // champ d'étoiles
  const starN = 1100, sp = new Float32Array(starN * 3);
  for (let i = 0; i < starN; i++) {
    const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, r = 18 + Math.random() * 30, q = Math.sqrt(1 - u * u);
    sp.set([Math.cos(th) * q * r, u * r, Math.sin(th) * q * r], i * 3);
  }
  const sg = new T.BufferGeometry(); sg.setAttribute("position", new T.BufferAttribute(sp, 3));
  const stars = new T.Points(sg, new T.PointsMaterial({ color: 0xcfd6ff, size: 0.12, map: dotTex, transparent: true, depthWrite: false, opacity: 0.75 }));
  scene.add(stars);

  // poussière colorée entre les orbites
  const dustN = 520, dp = new Float32Array(dustN * 3), dc = new Float32Array(dustN * 3), tmp = new T.Color();
  for (let i = 0; i < dustN; i++) {
    const a = Math.random() * Math.PI * 2, r = 1.6 + Math.random() * 3.4, y = (Math.random() - 0.5) * 0.25;
    dp.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
    tmp.set(SUBJECTS[i % 5].colors[1]); dc.set([tmp.r, tmp.g, tmp.b], i * 3);
  }
  const dg = new T.BufferGeometry(); dg.setAttribute("position", new T.BufferAttribute(dp, 3)); dg.setAttribute("color", new T.BufferAttribute(dc, 3));
  const dust = new T.Points(dg, new T.PointsMaterial({ size: 0.045, map: dotTex, vertexColors: true, transparent: true, depthWrite: false, opacity: 0.8, blending: T.AdditiveBlending }));
  system.add(dust);

  /* ---- taille ---- */
  let W = 1, H = 1;
  const resize = () => {
    const r = stage.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    const half = Math.tan((camera.fov * Math.PI) / 360);
    const needW = 5.35 / (half * camera.aspect), needH = 3.9 / half;
    camera.position.set(0, 0.6, Math.max(needW, needH, 11));
    camera.lookAt(0, -0.1, 0);
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(stage);
  resize();

  /* ---- interactions ---- */
  const ray = new T.Raycaster(), ndc = new T.Vector2(-9, -9);
  let hovered = null, drag = null, dragVel = 0, extraY = 0;
  const par = { x: 0, y: 0, tx: 0, ty: 0 };
  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    if (drag) { const dx = e.clientX - drag.x; drag.x = e.clientX; drag.moved += Math.abs(dx); dragVel = dx * 0.006; extraY += dragVel; }
  });
  canvas.addEventListener("pointerleave", () => { ndc.set(-9, -9); if (hovered) { hovered = null; setHighlight(null); } });
  canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointerup", (e) => {
    const moved = drag ? drag.moved : 99; drag = null;
    if (moved >= 6) return;
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(planets.map((p) => p.obj), true)[0];
    const k = hit ? hit.object.userData.key : hovered;
    if (k) location.href = SUBJECTS.find((s) => s.key === k).path;
  });
  if (finePointer && !reduce) addEventListener("pointermove", (e) => { par.tx = (e.clientX / innerWidth - 0.5); par.ty = (e.clientY / innerHeight - 0.5); }, { passive: true });
  listeners.add((k) => { if (k !== hovered) hovered = null; });

  /* ---- boucle ---- */
  let running = true, last = performance.now(), t = 0;
  const intro = reduce ? 1 : 0;
  let introT = intro;
  const wp = new T.Vector3(), camPos = new T.Vector3(), corePos = new T.Vector3();
  new IntersectionObserver((e) => { running = e[0].isIntersecting; if (running) { last = performance.now(); requestAnimationFrame(loop); } }, { threshold: 0.02 }).observe(stage);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && running) { last = performance.now(); requestAnimationFrame(loop); } });

  function loop(now) {
    if (!running || document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const k = reduce ? 0.15 : 1;
    t += dt;
    introT = Math.min(1, introT + dt / 2.2);
    const ei = 1 - Math.pow(1 - introT, 3);

    // parallaxe et inertie
    par.x += (par.tx - par.x) * 0.05; par.y += (par.ty - par.y) * 0.05;
    if (!drag) { dragVel *= 0.94; extraY += dragVel; }
    rig.rotation.x = 0.46 + par.y * 0.18;
    rig.rotation.y = par.x * 0.35;
    system.rotation.y = extraY + (1 - ei) * -1.6;
    system.scale.setScalar(0.72 + 0.28 * ei);

    // survol par rayon
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(planets.map((p) => p.obj), true);
    const hit = hits.length ? hits[0].object.userData.key : null;
    if (hit !== hovered && !drag) { hovered = hit; setHighlight(hit); }
    canvas.classList.toggle("hovering", !!hovered);
    const focus = hovered || highlight;

    atom.rotation.y += dt * 0.6 * k; atom.rotation.x += dt * 0.25 * k;
    halo2.material.opacity = 0.38 + Math.sin(t * 1.4) * 0.07;
    stars.rotation.y += dt * 0.006; dust.rotation.y -= dt * 0.02 * k;
    coreLight.position.set(0, 0, 0);
    core.getWorldPosition(corePos);
    camera.getWorldPosition(camPos);
    const coreDist = camPos.distanceTo(corePos);

    planets.forEach((p) => {
      const on = focus === p.s.key, dim = focus && !on;
      p.pivot.rotation.y += dt * p.speed * k * (on ? 0.25 : 1);
      p.obj.rotation.y += dt * p.spin * k;
      p.obj.rotation.x = Math.sin(t * 0.5 + p.spin) * 0.25;
      p.scale += ((on ? 1.45 : 1) - p.scale) * 0.12;
      p.obj.scale.setScalar(p.scale * ei * 1.22);
      p.aura.material.opacity += ((on ? 0.55 : 0.12) - p.aura.material.opacity) * 0.1;
      p.ring.material.opacity += ((on ? 0.45 : dim ? 0.05 : 0.11) - p.ring.material.opacity) * 0.1;
      p.ring.material.color.set(on ? p.s.colors[1] : 0xffffff);

      // étiquette HTML collée sous la planète
      p.obj.getWorldPosition(wp);
      const behind = camPos.distanceTo(wp) > coreDist + 0.6;
      wp.y -= 0.82 * p.scale;
      wp.project(camera);
      const x = (wp.x * 0.5 + 0.5) * W, y = (-wp.y * 0.5 + 0.5) * H;
      p.label.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, 0)`;
      p.label.classList.toggle("on", on);
      p.label.classList.toggle("back", behind && !on);
      p.label.style.zIndex = on ? 5 : behind ? 1 : 2;
      p.label.style.opacity = ei < 1 ? ei : "";
    });

    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
