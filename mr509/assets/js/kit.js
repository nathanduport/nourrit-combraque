/* =========================================================
   Kit partagé pour écrire des leçons (MR509, MR507A…)
   py(), algo(), box(), sol(), kid(), f() → HTML
   ========================================================= */
(function () {
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const KW = "def|return|for|in|range|if|elif|else|while|import|from|as|and|or|not|class|None|True|False|lambda|break|continue|pass|yield|with|is|try|except|raise|pour|chaque|si|alors|sinon|tant|que|faire|fin|retourner|répéter|jusqu|dans";
  const RE = new RegExp(
    "(#.*$)|(\"(?:[^\"\\\\]|\\\\.)*\"|'(?:[^'\\\\]|\\\\.)*')|\\b(" + KW + ")\\b|\\b(\\d+(?:\\.\\d+)?)\\b|([A-Za-z_]\\w*)(?=\\()",
    "gm"
  );
  function hl(src) {
    let out = "", last = 0, m;
    src = src.replace(/^\n/, "").replace(/\s+$/, "");
    RE.lastIndex = 0;
    while ((m = RE.exec(src))) {
      out += esc(src.slice(last, m.index));
      const t = esc(m[0]);
      if (m[1]) out += '<span class="tok-c">' + t + "</span>";
      else if (m[2]) out += '<span class="tok-s">' + t + "</span>";
      else if (m[3]) out += '<span class="tok-k">' + t + "</span>";
      else if (m[4]) out += '<span class="tok-n">' + t + "</span>";
      else out += '<span class="tok-f">' + t + "</span>";
      last = m.index + m[0].length;
    }
    return out + esc(src.slice(last));
  }
  window.__hl = hl;
  window.KIT = {
    esc,
    py: (s) => '<pre data-lang="python"><code>' + hl(s) + "</code></pre>",
    sh: (s) => '<pre data-lang="terminal"><code>' + esc(s.replace(/^\n/, "").replace(/\s+$/, "")) + "</code></pre>",
    yaml: (s) => '<pre data-lang="yaml"><code>' + esc(s.replace(/^\n/, "").replace(/\s+$/, "")) + "</code></pre>",
    algo: (s) => '<pre data-lang="pseudo-code"><code>' + hl(s) + "</code></pre>",
    box: (kind, title, html) => '<div class="box ' + kind + '"><span class="box-title">' + title + "</span>" + html + "</div>",
    kid: (html) => '<div class="box kid"><span class="box-title">Expliqué simplement</span>' + html + "</div>",
    sol: (title, html) => '<details class="solution"><summary>' + title + '</summary><div class="sol-body">' + html + "</div></details>",
    f: (s) => '<span class="formula">' + s + "</span>",
    w: (name, opts) => '<div class="widget" data-widget="' + name + '"' + (opts ? " data-opts='" + JSON.stringify(opts) + "'" : "") + "></div>"
  };
  window.CHAPTERS = window.CHAPTERS || [];
})();
