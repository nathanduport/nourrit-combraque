/* =========================================================
   Kit commun : échappement, icônes, coloration, blocs de cours
   ========================================================= */
(function () {
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  /* ---------------- icônes (traits, 24×24) ---------------- */
  const P = {
    book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
    flask: '<path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9V3"/><path d="M7 15h10"/>',
    quiz: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    cards: '<rect x="3" y="6" width="14" height="15" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    play: '<path d="M7 4v16l13-8z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    bulb: '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    terminal: '<path d="m4 17 6-6-6-6M12 19h8"/>',
    git: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="9" r="3"/><path d="M6 9v6M18 12a6 6 0 0 1-6 6H9"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    shieldok: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    db: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/><path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/>',
    route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
    gauge: '<path d="m12 14 4-4"/><path d="M3.3 19a10 10 0 1 1 17.4 0"/>',
    heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
    heartf: '<path fill="currentColor" d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
    flow: '<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/><path d="M6 9v3a3 3 0 0 0 3 3h6"/>',
    key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.7V17c0 .6-.5 1-1 1.2C7.8 18.8 7 20.2 7 22M14 14.7V17c0 .6.5 1 1 1.2 1.2.6 2 2 2 3.8"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4.1 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.3.4 1.8 1.6 2.8 2.5 2.8z"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>',
    home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    vol: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
    mute: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2-6.2 3.2L7 14.2 2 9.3l6.9-1z"/>',
    box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
    beaker: '<path d="M4.5 3h15M6 3v16a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V3M6 14h12"/>',
    cog: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    palette: '<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2a10 10 0 0 0 0 20c.9 0 1.7-.8 1.7-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.8-1.7 1.7-1.7h2a5.6 5.6 0 0 0 5.4-5.6C22 6 17.5 2 12 2z"/>',
    container: '<rect x="2" y="10" width="20" height="10" rx="2"/><path d="M6 10V6h4v4M10 6V3h4v7M14 10V6h4v4"/>',
    form: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/>',
    tag: '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
    rocket: '<path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.9A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22 22 0 0 1-4 2z"/><path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    clip: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    loader: '<path d="M21 12a9 9 0 1 1-6.2-8.6"/>',
    shuffle: '<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22M18 2l4 4-4 4M2 6h1.9c1.5 0 2.9.9 3.6 2.2M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8M18 14l4 4-4 4"/>',
    send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    minus: '<path d="M5 12h14"/>',
    rotate: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    cube: '<path d="m21 16-9 5-9-5V8l9-5 9 5z"/><path d="m3 8 9 5 9-5M12 13v8"/>'
  };
  function icon(name, cls) {
    return `<svg class="ico${cls ? " " + cls : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ""}</svg>`;
  }

  /* ---------------- coloration syntaxique ---------------- */
  // Chaque langage : liste [classe, source regex sans groupe capturant].
  const STR = `'(?:\\\\.|[^'\\\\\\n])*'|"(?:\\\\.|[^"\\\\\\n])*"`;
  const NUM = `\\b\\d+(?:\\.\\d+)?\\b`;
  const PHP_KW = "abstract|and|array|as|break|case|catch|class|clone|const|continue|declare|default|do|echo|else|elseif|empty|enum|extends|final|finally|fn|for|foreach|function|global|if|implements|include|instanceof|interface|isset|list|match|namespace|new|null|or|private|protected|public|readonly|require|require_once|return|self|static|switch|throw|trait|try|unset|use|while|yield|true|false|parent|int|string|bool|float|void|mixed|never|iterable|object|callable";
  const RULES = {
    php: [
      ["c", `\\/\\/[^\\n]*|#(?!\\[)[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/`],
      ["p", `<\\?php`],
      ["a", `#\\[[A-Za-z\\\\]+`],
      ["s", STR],
      ["v", `\\$[A-Za-z_]\\w*`],
      ["k", `\\b(?:${PHP_KW})\\b`],
      ["f", `\\b[a-z_]\\w*(?=\\()`],
      ["t", `\\b[A-Z][A-Za-z0-9_]*\\b`],
      ["n", NUM]
    ],
    yaml: [
      ["c", `#[^\\n]*`],
      ["a", `!php\\/const|!php\\/enum|&\\w+|\\*\\w+|<<`],
      ["s", STR],
      ["t", `(?<=^[ \\t-]*)[\\w.\\-%/@\\\\]+(?=\\s*:(?:\\s|$))`],
      ["v", `%env\\([^)]*\\)%|%[\\w.]+%`],
      ["k", `\\b(?:true|false|null)\\b|~`],
      ["n", NUM]
    ],
    bash: [
      ["c", `(?<=^|\\s)#[^\\n]*`],
      ["s", STR],
      ["k", `\\b(?:symfony|composer|php|git|docker|npm|sudo|apt|apt-get|phpstorm|cd|mkdir|mv|ln|sed|curl|gitlab-runner|echo|export|rm|cp|chmod|add-apt-repository|systemctl|codecept)\\b|bin\\/console|vendor\\/bin\\/[\\w-]+`],
      ["v", `(?<=\\s)--?[A-Za-z][\\w-]*(?:=[^\\s]*)?`],
      ["n", NUM]
    ],
    twig: [
      ["c", `\\{#[\\s\\S]*?#\\}|<!--[\\s\\S]*?-->`],
      ["p", `\\{\\{|\\}\\}|\\{%-?|-?%\\}`],
      ["s", STR],
      ["k", `\\b(?:block|endblock|extends|if|else|elseif|endif|for|endfor|in|include|with|only|set|is|not|and|or|embed|endembed|import|from|macro|endmacro|true|false|null|defined|odd|even|form_theme)\\b`],
      ["t", `<\\/?[a-zA-Z][\\w:-]*|\\/?>`],
      ["a", `\\b[\\w:-]+(?==)`],
      ["f", `(?<=\\|)\\s*\\w+|\\b\\w+(?=\\()`],
      ["n", NUM]
    ],
    sql: [
      ["c", `--[^\\n]*`],
      ["s", `'(?:''|[^'])*'`],
      ["k", `\\b(?:SELECT|FROM|WHERE|AND|OR|ORDER|BY|DESC|ASC|LIMIT|OFFSET|INNER|LEFT|JOIN|ON|COUNT|DISTINCT|AS|IN|LIKE|LOWER|INSERT|INTO|VALUES|UPDATE|SET|DELETE|NOT|NULL|IS)\\b`],
      ["v", `:\\w+|\\?`],
      ["n", NUM]
    ],
    json: [
      ["a", `"(?:\\\\.|[^"\\\\])*"(?=\\s*:)`],
      ["s", `"(?:\\\\.|[^"\\\\])*"`],
      ["k", `\\b(?:true|false|null)\\b`],
      ["n", NUM]
    ],
    env: [
      ["c", `#[^\\n]*`],
      ["v", `^[A-Z_][A-Z0-9_]*(?==)`],
      ["s", STR]
    ],
    scss: [
      ["c", `\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/`],
      ["s", STR],
      ["v", `\\$[\\w-]+`],
      ["k", `@[\\w-]+|!default|!important`],
      ["n", `#[0-9a-fA-F]{3,8}\\b|\\b\\d+(?:\\.\\d+)?(?:rem|em|px|%)?`],
      ["a", `\\b[\\w-]+(?=\\s*:[^:])`]
    ],
    js: [
      ["c", `\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/`],
      ["s", STR],
      ["k", `\\b(?:import|from|export|default|const|let|var|function|return|if|else|new|class|extends|true|false|null)\\b`],
      ["f", `\\b[a-zA-Z_]\\w*(?=\\()`],
      ["n", NUM]
    ],
    md: [
      ["k", `^#{1,6} [^\\n]*`],
      ["s", "^```[^\\n]*"],
      ["v", "`[^`\\n]+`"],
      ["a", `^\\s*[-*] `]
    ],
    text: []
  };
  RULES.html = RULES.twig;
  RULES.neon = RULES.yaml;
  const COMPILED = {};
  function compile(lang) {
    if (COMPILED[lang]) return COMPILED[lang];
    const r = RULES[lang] || RULES.text;
    COMPILED[lang] = r.length ? { re: new RegExp(r.map((x) => `(${x[1]})`).join("|"), "gm"), cls: r.map((x) => x[0]) } : null;
    return COMPILED[lang];
  }
  function hl(code, lang) {
    const L = compile(lang || "php");
    if (!L) return esc(code);
    let out = "", last = 0;
    for (const m of code.matchAll(L.re)) {
      if (!m[0]) continue;
      let i = 1; while (m[i] === undefined) i++;
      out += esc(code.slice(last, m.index)) + `<span class="t-${L.cls[i - 1]}">${esc(m[0])}</span>`;
      last = m.index + m[0].length;
    }
    return out + esc(code.slice(last));
  }

  const LABEL = { php: "PHP", yaml: "YAML", bash: "Terminal", twig: "Twig", sql: "SQL", json: "JSON", env: ".env", scss: "SCSS", js: "JavaScript", md: "Markdown", neon: "NEON", html: "HTML", text: "Texte" };
  function dedent(s) {
    s = s.replace(/^\n+/, "").replace(/\s+$/, "");
    const ind = Math.min(...s.split("\n").filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
    return ind > 0 && isFinite(ind) ? s.split("\n").map((l) => l.slice(ind)).join("\n") : s;
  }
  function code(lang, file, src) {
    const c = dedent(src);
    return `<div class="code"><div class="code-bar">${file ? `<span class="file">${esc(file)}</span>` : ""}<span class="lang">${LABEL[lang] || lang}</span><button class="copy" type="button" data-copy aria-label="Copier le code">${icon("copy")}Copier</button></div><pre><code>${hl(c, lang)}</code></pre></div>`;
  }
  // Fabrique de balise pour écrire du code avec String.raw : C("php","src/x.php")`...`
  const C = (lang, file) => (strs, ...vals) => code(lang, file, String.raw(strs, ...vals));

  /* ---------------- blocs de cours ---------------- */
  const NOTE_ICO = { info: "info", tip: "bulb", warn: "alert", exam: "target" };
  const NOTE_T = { info: "À savoir", tip: "Astuce", warn: "Piège classique", exam: "Question d'examen probable" };
  const note = (kind, title, html) => `<div class="note ${kind}">${icon(NOTE_ICO[kind] || "info")}<b class="nt">${title || NOTE_T[kind]}</b>${html}</div>`;
  const todo = (id, items) => `<div class="todo" data-todo="${id}"><div class="todo-head">${icon("clip")}<b>Travail à réaliser</b><span class="cnt"></span></div><div class="todo-bar"><i></i></div><ul>${items.map((t, i) => `<li><label><input type="checkbox" data-i="${i}"><span>${t}</span></label></li>`).join("")}</ul></div>`;
  const table = (head, rows) => `<div class="tbl"><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const widget = (name) => `<div data-w="${name}"></div>`;
  const DL = "${"; // pour écrire « ${ » dans un gabarit String.raw

  window.Kit = { esc, icon, hl, code, C, note, todo, table, widget, DL, LABEL };
  window.__hl = hl;
})();
