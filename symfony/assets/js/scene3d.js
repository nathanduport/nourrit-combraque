/* =========================================================
   Scènes 3D (Three.js r159, build UMD)
   - mountJourney : le voyage d'une requête dans Symfony
   - mountERD     : le modèle de données en volume
   ========================================================= */
(function () {
  const { icon, esc } = window.Kit;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function webgl() {
    if (!window.THREE) return false;
    try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; }
  }
  function palette(el) {
    const p = document.createElement("span"); el.appendChild(p);
    const get = (v) => { p.style.color = `var(${v})`; return getComputedStyle(p).color; };
    const c = { ink: get("--ink"), bg: get("--bg"), panel: get("--panel"), panel2: get("--panel-2"), accent: get("--accent"), line: get("--line-2"), muted: get("--muted"), good: get("--good") };
    p.remove(); return c;
  }

  /* sprite de texte (une ou deux lignes) */
  function textSprite(title, sub, col, k) {
    const T = THREE, cv = document.createElement("canvas"), ctx = cv.getContext("2d");
    const f1 = `700 44px "Schibsted Grotesk", system-ui, sans-serif`, f2 = `500 28px "JetBrains Mono", ui-monospace, monospace`;
    ctx.font = f1; const w1 = ctx.measureText(title).width;
    ctx.font = f2; const w2 = sub ? ctx.measureText(sub).width : 0;
    const W = Math.ceil(Math.max(w1, w2) + 36), H = sub ? 104 : 62;
    cv.width = W; cv.height = H;
    ctx.textAlign = "center"; ctx.textBaseline = "top";
    ctx.font = f1; ctx.fillStyle = col.ink; ctx.fillText(title, W / 2, 6);
    if (sub) { ctx.font = f2; ctx.fillStyle = col.muted; ctx.fillText(sub, W / 2, 62); }
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    const s = k || 0.0086; sp.scale.set(W * s, H * s, 1); sp.renderOrder = 2;
    return sp;
  }

  /* ---------------- moteur commun ---------------- */
  function makeStage(host, opt) {
    const T = THREE, col = palette(host);
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.outputColorSpace = T.SRGBColorSpace;
    const canvas = renderer.domElement; canvas.className = "gl"; canvas.setAttribute("aria-hidden", "true");
    host.prepend(canvas);
    const tip = document.createElement("div"); tip.className = "s-tip"; host.appendChild(tip);

    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(35, 1, 0.1, 200);
    const group = new T.Group(); scene.add(group);
    scene.add(new T.HemisphereLight(0xffffff, new T.Color(col.bg), 2.1));
    const sun = new T.DirectionalLight(0xffffff, 2.6); sun.position.set(-6, 13, 9); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 11, bottom: -11, near: 1, far: 45 });
    sun.shadow.bias = -0.0006; scene.add(sun);
    const ground = new T.Mesh(new T.PlaneGeometry(70, 50), new T.ShadowMaterial({ opacity: 0.14 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = opt.groundY ?? -1.7; ground.receiveShadow = true; group.add(ground);

    const nodes = {};
    const geo = {
      box: () => new T.BoxGeometry(1.7, 0.82, 0.82),
      screen: () => new T.BoxGeometry(1.9, 1.2, 0.14),
      file: () => new T.BoxGeometry(1.05, 1.32, 0.16),
      core: () => new T.IcosahedronGeometry(0.66, 0),
      wall: () => new T.BoxGeometry(0.34, 1.35, 1.7),
      cyl: () => new T.CylinderGeometry(0.62, 0.62, 1.15, 40),
      hex: () => new T.CylinderGeometry(0.62, 0.62, 0.32, 6),
      form: () => new T.BoxGeometry(1.35, 1.05, 0.14),
      entity: () => new T.BoxGeometry(2.3, 1.15, 1.15),
      small: () => new T.CylinderGeometry(0.45, 0.45, 0.7, 28)
    };
    function addNode(d) {
      const g = (geo[d.kind] || geo.box)();
      const mat = new T.MeshStandardMaterial({ color: new T.Color(col.panel), roughness: 0.55, metalness: 0.04, flatShading: d.kind === "core" });
      const mesh = new T.Mesh(g, mat); mesh.castShadow = true; mesh.receiveShadow = true;
      mesh.position.set(...d.pos); if (d.rot) mesh.rotation.set(...d.rot);
      const edges = new T.LineSegments(new T.EdgesGeometry(g, 25), new T.LineBasicMaterial({ color: new T.Color(col.ink), transparent: true, opacity: 0.55 }));
      mesh.add(edges);
      mesh.userData.id = d.id; group.add(mesh);
      const h = g.boundingBox ? 0 : (g.computeBoundingBox(), 0);
      const top = g.boundingBox.max.y;
      const lab = textSprite(d.label, d.sub, col, d.k);
      lab.position.set(d.pos[0], d.pos[1] + top + 0.55 + (d.sub ? 0.22 : 0), d.pos[2]);
      group.add(lab);
      nodes[d.id] = { mesh, mat, edges, lab, def: d, base: d.pos.slice() };
      return nodes[d.id];
    }

    // interactions : glisser pour tourner, cliquer pour choisir
    let rotY = opt.rotY || 0, rotX = 0, tY = rotY, tX = 0, drag = null, moved = 0, lastInteract = 0;
    const ray = new T.Raycaster(), ptr = new T.Vector2();
    function pick(e) {
      const r = canvas.getBoundingClientRect();
      ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ptr, camera);
      const hit = ray.intersectObjects(Object.values(nodes).map((n) => n.mesh), false)[0];
      return hit ? hit.object.userData.id : null;
    }
    const onDown = (e) => { drag = { x: e.clientX, y: e.clientY }; moved = 0; lastInteract = performance.now(); };
    const onMove = (e) => {
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved += Math.abs(dx) + Math.abs(dy);
        tY += dx * 0.006; tX = Math.max(-0.25, Math.min(0.35, tX + dy * 0.003)); drag = { x: e.clientX, y: e.clientY };
        lastInteract = performance.now();
      } else if (e.pointerType === "mouse") {
        const id = pick(e); canvas.style.cursor = id ? "pointer" : "grab";
        if (id && nodes[id]) {
          const r = canvas.getBoundingClientRect();
          tip.textContent = nodes[id].def.tip || nodes[id].def.label;
          tip.style.left = e.clientX - r.left + "px"; tip.style.top = e.clientY - r.top + "px"; tip.classList.add("show");
        } else tip.classList.remove("show");
        opt.onHover && opt.onHover(id);
      }
    };
    const onUp = (e) => { if (drag && moved < 6) { const id = pick(e); if (id && opt.onPick) opt.onPick(id); } drag = null; };
    const onLeave = () => { drag = null; tip.classList.remove("show"); };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointerleave", onLeave);

    let camX = 0, focusX = 0, baseD = 20, narrowNow = false;
    function placeCam() {
      camera.position.set(camX, baseD * (opt.camY || 0.36), baseD);
      camera.lookAt(camX, opt.lookY || 0, 0);
    }
    function fit() {
      const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      const a = w / h, half = opt.halfWidth || 8.6;
      const narrow = a < 1.05;
      // sur écran étroit, la caméra peut cadrer serré et suivre l'action (opt.narrowHalf)
      const span = narrow ? (opt.narrowHalf || half * 0.9) : half;
      baseD = Math.max(opt.minDist || 13, Math.min(opt.maxDist || 42, span / (0.315 * Math.max(a, 0.62))));
      narrowNow = narrow;
      if (!narrow) focusX = 0;
      placeCam(); camera.updateProjectionMatrix();
      if (opt.onFit) opt.onFit(narrow);
    }
    const ro = new ResizeObserver(fit); ro.observe(host);

    let raf = 0, visible = true, last = performance.now(), alive = true;
    const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible && !raf) loop(); }); io.observe(host);
    function loop() {
      raf = 0; if (!alive || !visible || document.hidden) return;
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      const idle = now - lastInteract > 4000;
      if (idle && opt.sway && !reduce) tY = (opt.rotY || 0) + Math.sin(now / 5200) * opt.sway;
      rotY += (tY - rotY) * 0.08; rotX += (tX - rotX) * 0.08;
      group.rotation.y = rotY; group.rotation.x = rotX;
      opt.tick && opt.tick(dt, now);
      if (Math.abs(focusX - camX) > 0.002) { camX += (focusX - camX) * (reduce ? 1 : 0.06); placeCam(); }
      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    }
    const onVis = () => { if (!document.hidden && !raf) { last = performance.now(); loop(); } };
    document.addEventListener("visibilitychange", onVis);

    return {
      T, col, scene, camera, group, nodes, addNode, canvas, start: () => { fit(); loop(); },
      setBaseRot(v) { opt.rotY = v; tY = v; },
      setFocus(x) { if (narrowNow) focusX = x; },
      get narrow() { return narrowNow; },
      destroy() {
        alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
        window.removeEventListener("pointerup", onUp); document.removeEventListener("visibilitychange", onVis);
        scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
        renderer.dispose(); canvas.remove(); tip.remove();
      }
    };
  }

  /* =========================================================
     1. Voyage d'une requête
     ========================================================= */
  const J_NODES = [
    { id: "browser", label: "Navigateur", sub: "client HTTP", kind: "screen", pos: [-7.2, 0.1, 1.6], rot: [0, 0.35, 0] },
    { id: "index", label: "public/index.php", sub: "contrôleur frontal", kind: "file", pos: [-5.0, 0.0, -0.6], rot: [0, 0.2, 0] },
    { id: "kernel", label: "Kernel", sub: "Request → Response", kind: "core", pos: [-2.9, 0.1, 1.0] },
    { id: "router", label: "Routeur", sub: "#[Route]", kind: "box", pos: [-1.0, 0.0, -1.1] },
    { id: "firewall", label: "Pare-feu", sub: "security.yaml", kind: "wall", pos: [0.9, 0.0, 0.9] },
    { id: "controller", label: "Contrôleur", sub: "AbstractController", kind: "box", pos: [2.7, 0.0, -0.4] },
    { id: "voter", label: "Voter", sub: "isGranted()", kind: "hex", pos: [1.6, -1.1, 3.0] },
    { id: "form", label: "Formulaire", sub: "validation", kind: "form", pos: [4.2, 0.1, 3.1], rot: [0, -0.3, 0] },
    { id: "doctrine", label: "Doctrine ORM", sub: "QueryBuilder", kind: "box", pos: [4.4, 0.0, -2.7] },
    { id: "db", label: "PostgreSQL", sub: "Docker", kind: "cyl", pos: [7.5, -0.5, -3.3] },
    { id: "twig", label: "Twig", sub: "templates/", kind: "file", pos: [6.2, 0.0, 0.9], rot: [0, -0.4, 0] },
    { id: "response", label: "Réponse", sub: "HTTP", kind: "screen", pos: [8.0, 0.1, 2.6], rot: [0, -0.55, 0] }
  ];
  const SCEN = [
    {
      key: "list", label: "GET /advertisement",
      steps: [
        ["browser", "Le navigateur envoie la requête", "GET /advertisement?page=2 : l'utilisateur ouvre la deuxième page des annonces.", "controleurs"],
        ["index", "public/index.php", "Unique point d'entrée PHP : il charge l'autoload Composer, lit le .env puis démarre le Kernel.", "setup"],
        ["kernel", "Le Kernel", "Il transforme une Request en Response. L'événement kernel.request réveille le routeur, le pare-feu et tes propres écouteurs.", "inscription"],
        ["router", "Le routeur", "/advertisement correspond à app_advertisement_index et la méthode GET est autorisée.", "controleurs"],
        ["firewall", "Le pare-feu", "Le firewall main recharge l'utilisateur depuis la session. Cette page est publique : on passe.", "securite"],
        ["controller", "AdvertisementController::index()", "#[MapQueryParameter] injecte page = 2. Le contrôleur demande au paginateur une page de 15 annonces.", "performances"],
        ["doctrine", "Doctrine ORM", "La requête DQL joint la catégorie (addSelect) : pas de requête N+1 ensuite dans Twig.", "performances"],
        ["db", "PostgreSQL", "Deux requêtes SQL : un COUNT pour la pagination, puis SELECT … LIMIT 15 OFFSET 15.", "docker"],
        ["twig", "Twig", "advertisement/index.html.twig étend base.html.twig, boucle sur la pagination et affiche knp_pagination_render().", "controleurs"],
        ["response", "Réponse 200", "Le HTML part vers le navigateur. La barre de débogage affiche 2 requêtes SQL.", "performances"]
      ]
    },
    {
      key: "new", label: "POST /advertisement/new",
      steps: [
        ["browser", "Soumission du formulaire", "POST /advertisement/new avec les champs du formulaire et le jeton CSRF caché.", "formulaires"],
        ["index", "public/index.php", "Même point d'entrée pour toutes les requêtes, quelle que soit la méthode HTTP.", "setup"],
        ["kernel", "Le Kernel", "Il crée l'objet Request à partir des superglobales ($_POST, $_SERVER…).", "controleurs"],
        ["router", "Le routeur", "app_advertisement_new accepte GET et POST : la route correspond.", "controleurs"],
        ["firewall", "Le pare-feu", "#[IsGranted('IS_AUTHENTICATED')] : seul un utilisateur connecté peut créer une annonce.", "securite"],
        ["controller", "AdvertisementController::new()", "createForm(AdvertisementType::class, $advertisement) puis handleRequest($request).", "formulaires"],
        ["form", "Validation", "Jeton CSRF vérifié, contraintes #[Assert\\Length], #[Assert\\PositiveOrZero]… : le formulaire est valide.", "formulaires"],
        ["doctrine", "persist() + flush()", "Timestampable remplit createdAt, Blameable remplit owner avec l'utilisateur connecté.", "securite"],
        ["db", "INSERT INTO advertisement", "Une seule transaction pour l'insertion, l'identifiant est généré par la séquence PostgreSQL.", "entites"],
        ["response", "303 See Other", "redirectToRoute('app_advertisement_show', …) : le navigateur recharge la page de l'annonce en GET.", "formulaires"]
      ]
    },
    {
      key: "edit", label: "GET /advertisement/12/edit",
      steps: [
        ["browser", "Un autre utilisateur tente l'édition", "user2@example.com ouvre /advertisement/12/edit, alors que l'annonce 12 appartient à user@example.com.", "securite"],
        ["index", "public/index.php", "Le contrôleur frontal démarre le Kernel.", "setup"],
        ["kernel", "Le Kernel", "kernel.request : routeur puis pare-feu.", "controleurs"],
        ["router", "Le routeur", "app_advertisement_edit, requirement id = \\d+ satisfait par 12.", "controleurs"],
        ["firewall", "Le pare-feu", "L'utilisateur est authentifié : on continue.", "securite"],
        ["doctrine", "Résolution des arguments", "L'EntityValueResolver (ou #[MapEntity]) charge l'annonce 12 avant d'appeler le contrôleur.", "performances"],
        ["db", "SELECT … WHERE id = 12", "L'annonce existe, sinon on aurait une 404 à cette étape.", "performances"],
        ["voter", "AdvertisementVoter refuse", "#[IsGranted(AdvertisementVoter::EDIT, 'advertisement')] est évalué avant le corps de la méthode : user2 n'est pas le propriétaire.", "securite"],
        ["response", "403 Access Denied", "La méthode edit() n'a jamais été exécutée. Le bouton « Modifier » était d'ailleurs masqué par is_granted() dans Twig.", "securite"]
      ]
    }
  ];

  function mountJourney(host) {
    host.classList.add("stage3d");
    host.innerHTML = `
      <div class="s-top"><div class="seg" role="tablist" aria-label="Scénario">${SCEN.map((s, i) => `<button type="button" role="tab" data-sc="${i}" class="${i ? "" : "on"}" aria-selected="${!i}">${s.label}</button>`).join("")}</div></div>
      <ol class="s-steps"></ol>
      <div class="s-cap" aria-live="polite">
        <span class="s-num">1</span>
        <div><b></b><p></p></div>
        <div class="s-ctrl">
          <button type="button" data-prev aria-label="Étape précédente">${icon("left")}</button>
          <button type="button" data-play aria-label="Pause">${icon("pause")}</button>
          <button type="button" data-next aria-label="Étape suivante">${icon("right")}</button>
        </div>
      </div>`;
    const cap = host.querySelector(".s-cap"), stepsList = host.querySelector(".s-steps");
    let sc = 0, step = 0, playing = !reduce, timer = 0, st = null, segs = [], packet = null, glow = null, anim = null;

    function caption() {
      const s = SCEN[sc].steps[step];
      cap.querySelector(".s-num").textContent = step + 1;
      cap.querySelector("b").textContent = s[1];
      cap.querySelector("p").innerHTML = `${esc(s[2])} <a href="#/cours/${s[3]}">Voir le chapitre</a>`;
      stepsList.innerHTML = SCEN[sc].steps.map((x, i) => `<li class="${i === step ? "on" : ""}">${esc(x[1])}</li>`).join("");
      cap.querySelector("[data-play]").innerHTML = icon(playing ? "pause" : "play");
      cap.querySelector("[data-play]").setAttribute("aria-label", playing ? "Pause" : "Lecture");
    }
    function go(n, fromUser) {
      const len = SCEN[sc].steps.length;
      const prev = step; step = (n + len) % len;
      if (fromUser) { playing = false; }
      caption(); paint(prev);
    }
    function setScenario(i) {
      sc = i; step = 0;
      host.querySelectorAll("[data-sc]").forEach((b) => { const on = +b.dataset.sc === i; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
      if (st) buildPath();
      caption(); paint(-1);
    }
    host.querySelectorAll("[data-sc]").forEach((b) => b.addEventListener("click", () => { playing = true && !reduce; setScenario(+b.dataset.sc); }));
    cap.querySelector("[data-prev]").addEventListener("click", () => go(step - 1, true));
    cap.querySelector("[data-next]").addEventListener("click", () => go(step + 1, true));
    cap.querySelector("[data-play]").addEventListener("click", () => { playing = !playing; timer = 0; caption(); });

    // --- partie 3D ---
    function buildPath() {
      const T = st.T;
      segs.forEach((s) => { st.group.remove(s.mesh); s.mesh.geometry.dispose(); });
      segs = [];
      const ids = SCEN[sc].steps.map((s) => s[0]);
      for (let i = 0; i < ids.length - 1; i++) {
        const a = new T.Vector3(...st.nodes[ids[i]].base), b = new T.Vector3(...st.nodes[ids[i + 1]].base);
        const mid = a.clone().add(b).multiplyScalar(0.5); mid.y += 1.2 + a.distanceTo(b) * 0.08;
        const curve = new T.QuadraticBezierCurve3(a, mid, b);
        const mesh = new T.Mesh(new T.TubeGeometry(curve, 40, 0.035, 8, false), st.lineMat);
        st.group.add(mesh); segs.push({ curve, mesh });
      }
      Object.values(st.nodes).forEach((n) => { n.inPath = ids.includes(n.def.id); });
    }
    function paint(prev) {
      if (!st) return;
      const ids = SCEN[sc].steps.map((s) => s[0]);
      const cur = ids[step];
      Object.values(st.nodes).forEach((n) => {
        const idx = ids.indexOf(n.def.id);
        const visited = idx >= 0 && idx < step;
        n.mat.color.set(n.def.id === cur ? st.col.accent : visited ? st.col.panel2 : st.col.panel);
        n.mat.emissive.set(n.def.id === cur ? st.col.accent : "#000000");
        n.mat.emissiveIntensity = n.def.id === cur ? 0.25 : 0;
        n.mat.opacity = n.inPath ? 1 : 0.35;
        if (n.mat.transparent !== !n.inPath) { n.mat.transparent = !n.inPath; n.mat.needsUpdate = true; }
        n.edges.material.opacity = n.inPath ? 0.55 : 0.15;
        n.lab.material.opacity = n.inPath ? 1 : 0.35;
      });
      segs.forEach((s, i) => { s.mesh.material = i < step ? st.doneMat : st.lineMat; });
      if (prev >= 0 && step === prev + 1 && !reduce) anim = { seg: prev, t: 0 };
      else { anim = null; packet.position.set(...st.nodes[cur].base); packet.position.y += 0.9; }
    }

    function init3D() {
      st = makeStage(host, {
        rotY: -0.08, sway: 0.1, halfWidth: 10.2, narrowHalf: 3.6, minDist: 9, camY: 0.42, lookY: -0.6,
        onPick(id) {
          const i = SCEN[sc].steps.findIndex((s) => s[0] === id);
          if (i >= 0) go(i, true);
          else { const n = J_NODES.find((x) => x.id === id); UI.toast(`${n.label} n'intervient pas dans ce scénario`); }
        },
        tick(dt, now) {
          if (playing) { timer += dt; if (timer > 3.4) { timer = 0; go(step + 1); } }
          if (anim) {
            anim.t = Math.min(1, anim.t + dt / 0.9);
            const e = anim.t < 0.5 ? 2 * anim.t * anim.t : 1 - Math.pow(-2 * anim.t + 2, 2) / 2;
            const p = segs[anim.seg].curve.getPoint(e); packet.position.copy(p); packet.position.y += 0.2;
            if (anim.t >= 1) anim = null;
          } else {
            packet.position.y += Math.sin(now / 300) * 0.002;
          }
          glow.position.copy(packet.position);
          if (st.narrow) { const v = packet.getWorldPosition(new st.T.Vector3()); st.setFocus(Math.max(-6.4, Math.min(7.2, v.x))); }
          const cur = st.nodes[SCEN[sc].steps[step][0]];
          if (cur && !reduce) cur.mesh.rotation.y = (cur.def.rot ? cur.def.rot[1] : 0) + Math.sin(now / 700) * 0.08;
        }
      });
      const T = st.T;
      J_NODES.forEach((d) => st.addNode(d));
      st.lineMat = new T.MeshBasicMaterial({ color: new T.Color(st.col.line), transparent: true, opacity: 0.7 });
      st.doneMat = new T.MeshBasicMaterial({ color: new T.Color(st.col.accent) });
      packet = new T.Mesh(new T.SphereGeometry(0.17, 24, 16), new T.MeshStandardMaterial({ color: new T.Color(st.col.accent), emissive: new T.Color(st.col.accent), emissiveIntensity: 0.9 }));
      packet.castShadow = true; st.group.add(packet);
      const gc = document.createElement("canvas"); gc.width = gc.height = 128; const gx = gc.getContext("2d");
      const grd = gx.createRadialGradient(64, 64, 0, 64, 64, 64); grd.addColorStop(0, st.col.accent); grd.addColorStop(1, "rgba(0,0,0,0)");
      gx.fillStyle = grd; gx.globalAlpha = 0.55; gx.fillRect(0, 0, 128, 128);
      const gt = new T.CanvasTexture(gc); glow = new T.Sprite(new T.SpriteMaterial({ map: gt, transparent: true, depthWrite: false }));
      glow.scale.set(1.3, 1.3, 1); st.group.add(glow);
      buildPath(); paint(-1); st.start();
    }

    caption();
    if (webgl()) {
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (host.isConnected) { try { init3D(); } catch (e) { console.warn(e); host.classList.add("no-gl"); } } });
    } else host.classList.add("no-gl");

    return { destroy() { if (st) st.destroy(); st = null; } };
  }

  /* =========================================================
     2. Modèle de données en 3D
     ========================================================= */
  const ENT = [
    { id: "advertisement", label: "Advertisement", sub: "annonce", kind: "entity", pos: [0, 0, 0],
      fields: [["id", "int", "clé primaire"], ["title", "string(100)", "10 à 100 caractères"], ["description", "text", "20 à 1000 caractères"], ["price", "int", "≥ 0"], ["location", "string(100)", "2 à 100 caractères"], ["createdAt", "datetime_immutable", "Timestampable on: create"], ["updatedAt", "datetime_immutable ?", "Timestampable on: change"], ["state", "string", "marquage du workflow"], ["category", "ManyToOne → Category", "obligatoire"], ["owner", "ManyToOne → User", "Blameable on: create"], ["likes", "ManyToMany → User", "côté propriétaire"]] },
    { id: "category", label: "Category", sub: "catégorie", kind: "entity", pos: [-4.6, 0.3, -1.6],
      fields: [["id", "int", "clé primaire"], ["name", "string(50)", "chargé depuis data/category.txt"], ["advertisements", "OneToMany → Advertisement", "côté inverse (mappedBy)"]] },
    { id: "user", label: "User", sub: "utilisateur", kind: "entity", pos: [4.6, 0.3, -1.6],
      fields: [["id", "int", "clé primaire"], ["email", "string(180)", "unique, identifiant de connexion"], ["roles", "json", "ROLE_USER ajouté par getRoles()"], ["password", "string", "haché, jamais en clair"], ["firstname", "string(100)", ""], ["lastname", "string(150)", ""], ["isVerified", "bool", "VerifyEmailBundle"], ["registeredAt", "datetime_immutable", "Timestampable on: create"], ["likedAdvertisements", "ManyToMany ← Advertisement", "côté inverse"]] },
    { id: "likes", label: "advertisement_user", sub: "table de jointure", kind: "small", pos: [2.6, -0.6, 3.0], k: 0.0082,
      fields: [["advertisement_id", "FK", "clé composite"], ["user_id", "FK", "clé composite"]] }
  ];
  const REL = [
    ["advertisement", "category", "N → 1  category"],
    ["advertisement", "user", "N → 1  owner"],
    ["advertisement", "likes", "N ↔ N  likes"],
    ["likes", "user", ""]
  ];

  function mountERD(host, panel) {
    host.classList.add("stage3d", "erd");
    let st = null, sel = "advertisement";
    function show(id) {
      sel = id; const e = ENT.find((x) => x.id === id);
      panel.innerHTML = `<h4>${icon("box")} ${esc(e.label)}</h4><p style="margin:0;color:var(--muted);font-size:14px">${id === "likes" ? "Créée par Doctrine pour la relation ManyToMany likes." : "Clique sur une autre entité pour comparer."}</p>
        <div class="tbl" style="margin:0"><table><thead><tr><th>Propriété</th><th>Type</th><th>Remarque</th></tr></thead><tbody>${e.fields.map((f) => `<tr><td><code>${esc(f[0])}</code></td><td>${esc(f[1])}</td><td>${esc(f[2])}</td></tr>`).join("")}</tbody></table></div>
        <div class="chips">${ENT.map((x) => `<button type="button" class="chip mono ${x.id === id ? "on" : ""}" data-ent="${x.id}">${esc(x.label)}</button>`).join("")}</div>`;
      panel.querySelectorAll("[data-ent]").forEach((b) => b.addEventListener("click", () => show(b.dataset.ent)));
      if (st) Object.values(st.nodes).forEach((n) => { n.mat.color.set(n.def.id === id ? st.col.accent : st.col.panel); n.mat.emissive.set(n.def.id === id ? st.col.accent : "#000"); n.mat.emissiveIntensity = n.def.id === id ? 0.2 : 0; });
    }
    show(sel);
    if (!webgl()) { host.classList.add("no-gl"); host.style.display = "none"; return { destroy() {} }; }
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
      if (!host.isConnected) return;
      try {
        st = makeStage(host, { rotY: 0, sway: 0.35, halfWidth: 7.6, camY: 0.5, lookY: -0.3, groundY: -1.4, minDist: 11, onPick: show });
        const T = st.T;
        ENT.forEach((d) => st.addNode(d));
        REL.forEach(([a, b, t]) => {
          const A = new T.Vector3(...st.nodes[a].base), B = new T.Vector3(...st.nodes[b].base);
          const mid = A.clone().add(B).multiplyScalar(0.5); mid.y += 0.9;
          const curve = new T.QuadraticBezierCurve3(A, mid, B);
          st.group.add(new T.Mesh(new T.TubeGeometry(curve, 40, 0.04, 8, false), new T.MeshBasicMaterial({ color: new T.Color(st.col.ink) })));
          if (t) { const lab = textSprite(t, "", st.col, 0.0072); lab.position.copy(curve.getPoint(0.5)); lab.position.y += 0.35; st.group.add(lab); }
          // petits jalons qui circulent sur la relation
          const dot = new T.Mesh(new T.SphereGeometry(0.09, 12, 8), new T.MeshBasicMaterial({ color: new T.Color(st.col.accent) }));
          dot.userData.curve = curve; dot.userData.off = Math.random(); st.group.add(dot);
        });
        const dots = st.group.children.filter((o) => o.userData.curve);
        const tick0 = performance.now();
        st.start();
        const loop = () => { if (!st) return; const t = (performance.now() - tick0) / 4000; dots.forEach((d) => d.position.copy(d.userData.curve.getPoint((t + d.userData.off) % 1))); requestAnimationFrame(loop); };
        if (!reduce) loop(); else dots.forEach((d) => d.position.copy(d.userData.curve.getPoint(0.5)));
        show(sel);
      } catch (e) { console.warn(e); host.style.display = "none"; }
    });
    return { destroy() { if (st) st.destroy(); st = null; } };
  }

  window.Scene3D = { mountJourney, mountERD, webgl };
})();
