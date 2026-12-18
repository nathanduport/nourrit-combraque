/* =========================================================
   MR518 — Qualité algorithmique : contenu des chapitres
   ========================================================= */
(function () {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const KW = "def|return|for|in|range|if|elif|else|while|import|from|as|and|or|not|class|None|True|False|lambda|break|continue|pass|yield|with|is|unsigned|int|long|uint32_t|uint64_t|void|const|static";
  const RE = new RegExp(
    "(#.*$|//.*$)|(\"(?:[^\"\\\\]|\\\\.)*\"|'(?:[^'\\\\]|\\\\.)*')|\\b(" + KW + ")\\b|\\b(0x[0-9A-Fa-f]+|\\d+(?:\\.\\d+)?)\\b|([A-Za-z_]\\w*)(?=\\()",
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
  const py = (s) => '<pre data-lang="python"><code>' + hl(s) + "</code></pre>";
  const cc = (s) => '<pre data-lang="c"><code>' + hl(s) + "</code></pre>";
  const box = (kind, title, html) => '<div class="box ' + kind + '"><span class="box-title">' + title + "</span>" + html + "</div>";
  const sol = (title, html) => '<details class="solution"><summary>' + title + '</summary><div class="sol-body">' + html + "</div></details>";
  window.__hl = hl;

  window.CHAPTERS = [
    /* ------------------------------------------------------------------ */
    {
      id: "bases",
      title: "Les fondamentaux de la complexité",
      short: "Θ, O, Ω, pire / meilleur / moyen cas, familles de complexité, règles de calcul.",
      td: ["Base de tous les TD"],
      lead: "Avant de mesurer ou de calculer quoi que ce soit, il faut parler la même langue que le prof : taille d'entrée, opération élémentaire, notations asymptotiques et cas d'analyse.",
      sections: [
        {
          id: "pourquoi",
          title: "Pourquoi étudier la complexité ?",
          html: `
<p>La <strong>qualité algorithmique</strong>, c'est la capacité d'un programme à rester efficace quand les données grossissent. Deux programmes qui donnent le même résultat peuvent avoir des comportements radicalement différents : l'un répond en une milliseconde, l'autre en plusieurs années.</p>
${box("def", "Définition", "<p>La <strong>complexité en temps</strong> d'un algorithme est le nombre d'<strong>opérations élémentaires</strong> qu'il effectue, exprimé comme une <strong>fonction de la taille de l'entrée</strong> <code>n</code>. La <strong>complexité en espace</strong> est la quantité de mémoire supplémentaire qu'il utilise, en fonction de <code>n</code>.</p>")}
<p>On ne compte pas des secondes (qui dépendent de la machine, du langage, du compilateur…) mais un <strong>ordre de grandeur</strong> qui ne dépend que de l'algorithme.</p>
<h3>Opération élémentaire</h3>
<p>Une opération dont le coût est considéré comme <strong>constant</strong> : affectation, comparaison, opération arithmétique sur des nombres de taille fixe, accès à une case de tableau <code>T[i]</code>, appel de fonction (hors coût du corps).</p>
${box("warn", "Piège classique", "<p>En Python, <code>x in liste</code>, <code>liste.pop(0)</code>, <code>liste.insert(0, x)</code>, <code>sorted(t)</code> ou le slicing <code>t[a:b]</code> <strong>ne sont pas</strong> des opérations élémentaires : ils coûtent respectivement Θ(n), Θ(n), Θ(n), Θ(n log n) et Θ(b−a).</p>")}
<h3>Identifier le(s) paramètre(s) de complexité</h3>
<p>C'est la <strong>première chose</strong> que demande le TD 2 : quel(s) paramètre(s) conditionne(nt) le coût ?</p>
<ul>
<li>tableau de longueur <code>n</code> → paramètre <code>n</code> ;</li>
<li>matrice <code>n × m</code> → paramètres <code>n</code> et <code>m</code> ;</li>
<li>recherche de <code>k</code> valeurs dans un tableau de longueur <code>ℓ</code> → deux paramètres <code>k</code> et <code>ℓ</code> ;</li>
<li>mot binaire de <code>p</code> bits → paramètre <code>p</code> ;</li>
<li>texte de longueur <code>n</code> et motif de longueur <code>m</code> → <code>n</code> et <code>m</code> ;</li>
<li>somme des entiers de <code>a</code> à <code>b</code> → paramètre <code>n = b − a + 1</code> (le nombre de termes).</li>
</ul>`
        },
        {
          id: "notations",
          title: "Les notations asymptotiques O, Ω, Θ",
          html: `
${box("def", "Grand O — borne supérieure", "<p><code>f(n) = O(g(n))</code> ⇔ il existe <code>c &gt; 0</code> et <code>n₀</code> tels que pour tout <code>n ≥ n₀</code> : <code>f(n) ≤ c · g(n)</code>.<br>« f ne croît <em>pas plus vite</em> que g. »</p>")}
${box("def", "Grand Oméga — borne inférieure", "<p><code>f(n) = Ω(g(n))</code> ⇔ il existe <code>c &gt; 0</code> et <code>n₀</code> tels que pour tout <code>n ≥ n₀</code> : <code>f(n) ≥ c · g(n)</code>.<br>« f croît <em>au moins aussi vite</em> que g. »</p>")}
${box("def", "Grand Thêta — ordre exact", "<p><code>f(n) = Θ(g(n))</code> ⇔ <code>f = O(g)</code> <strong>et</strong> <code>f = Ω(g)</code>, c'est-à-dire <code>c₁·g(n) ≤ f(n) ≤ c₂·g(n)</code> pour n assez grand.<br>« f et g ont le <em>même ordre de grandeur</em>. »</p>")}
<h3>Règles pratiques</h3>
<ul>
<li>On garde le <strong>terme dominant</strong> et on oublie les constantes : <code>3n² + 5n + 2 = Θ(n²)</code>.</li>
<li>La base du logarithme n'a pas d'importance : <code>log₂ n = Θ(log₁₀ n) = Θ(ln n)</code> (elles ne diffèrent que d'un facteur constant).</li>
<li><code>O</code> est une borne <em>supérieure</em> : un algorithme en Θ(n) est aussi en O(n²)… mais ce n'est pas une réponse précise. À l'examen, donne <strong>Θ</strong> quand tu peux.</li>
<li>Somme : <code>Θ(f) + Θ(g) = Θ(max(f, g))</code>. Produit : <code>Θ(f) · Θ(g) = Θ(f · g)</code>.</li>
</ul>
${box("exam", "Ce que le prof attend", "<p>« Donner la complexité » = donner un <strong>Θ</strong> (ou à défaut un O justifié), en précisant <strong>le paramètre</strong>, <strong>le cas</strong> (pire / meilleur / moyen) et une <strong>justification</strong> (nombre d'itérations, équation de récurrence…).</p>")}`
        },
        {
          id: "cas",
          title: "Pire cas, meilleur cas, cas moyen",
          html: `
<p>Pour une même taille <code>n</code>, le coût peut dépendre du <strong>contenu</strong> de l'entrée. Les TD demandent systématiquement les trois :</p>
<table>
<tr><th>Cas</th><th>Définition</th><th>Exemple : recherche séquentielle de x dans T[0..n−1]</th></tr>
<tr><td><strong>Meilleur cas</strong></td><td>coût minimal parmi toutes les entrées de taille n</td><td>x est en T[0] → <strong>Θ(1)</strong></td></tr>
<tr><td><strong>Pire cas</strong></td><td>coût maximal parmi toutes les entrées de taille n</td><td>x absent ou en dernière position → <strong>Θ(n)</strong></td></tr>
<tr><td><strong>Cas moyen</strong></td><td>espérance du coût selon une distribution des entrées</td><td>x présent à une position uniforme → (n+1)/2 comparaisons → <strong>Θ(n)</strong></td></tr>
</table>
${box("key", "À retenir", "<p>Le <strong>pire cas</strong> est une <em>garantie</em> : l'algorithme ne fera jamais pire. C'est le cas le plus souvent demandé. Le <strong>cas moyen</strong> nécessite une hypothèse probabiliste (souvent : entrées équiprobables) — il faut la <strong>préciser</strong>.</p>")}
${box("warn", "Erreur fréquente", "<p>Le meilleur cas n'est <strong>pas</strong> « n petit » ! On raisonne toujours à <code>n</code> fixé et quelconque : le meilleur cas, c'est la <em>configuration</em> des données la plus favorable (ex : tableau déjà trié pour le tri par insertion).</p>")}`
        },
        {
          id: "familles",
          title: "Les familles de complexité",
          html: `
<p>Hiérarchie à connaître par cœur (de la plus rapide à la plus lente) :</p>
<span class="formula">1 ≺ log n ≺ √n ≺ n ≺ n log n ≺ n² ≺ n³ ≺ 2ⁿ ≺ n! ≺ nⁿ</span>
<table>
<tr><th>Famille</th><th>Nom</th><th>Exemple typique</th><th>n = 10⁶ à 10⁹ op/s</th></tr>
<tr><td>Θ(1)</td><td>constante</td><td>accès T[i], formule de Gauss</td><td>1 ns</td></tr>
<tr><td>Θ(log n)</td><td>logarithmique</td><td>recherche dichotomique</td><td>≈ 20 ns</td></tr>
<tr><td>Θ(n)</td><td>linéaire</td><td>recherche séquentielle, somme d'un tableau</td><td>1 ms</td></tr>
<tr><td>Θ(n log n)</td><td>quasi-linéaire</td><td>tri fusion, tri par tas</td><td>≈ 20 ms</td></tr>
<tr><td>Θ(n²)</td><td>quadratique</td><td>tri bulle, 2 boucles imbriquées</td><td>≈ 17 min</td></tr>
<tr><td>Θ(n³)</td><td>cubique</td><td>produit de matrices naïf</td><td>≈ 32 ans</td></tr>
<tr><td>Θ(2ⁿ)</td><td>exponentielle</td><td>Fibonacci récursif naïf, sous-ensembles</td><td>∞ (déjà infaisable pour n = 100)</td></tr>
<tr><td>Θ(n!)</td><td>factorielle</td><td>énumérer toutes les permutations</td><td>∞</td></tr>
</table>
${box("tip", "Intuition", "<p>Si on <strong>double</strong> la taille n : Θ(n) → temps × 2 ; Θ(n²) → × 4 ; Θ(n³) → × 8 ; Θ(n log n) → un peu plus que × 2 ; Θ(log n) → + une constante ; Θ(2ⁿ) → temps <strong>au carré</strong>. C'est un excellent test expérimental (voir chapitre 2) !</p>")}`
        },
        {
          id: "regles",
          title: "Règles de calcul sur les structures de contrôle",
          html: `
<h3>Séquence</h3>
<p><code>I1; I2</code> coûte <code>T(I1) + T(I2)</code> → on garde le <strong>max</strong> asymptotiquement.</p>
<h3>Conditionnelle</h3>
<p><code>si C alors I1 sinon I2</code> coûte <code>T(C) + max(T(I1), T(I2))</code> au <strong>pire cas</strong>, et <code>T(C) + min(...)</code> au meilleur cas.</p>
<h3>Boucle</h3>
<p>Coût = <strong>somme</strong> des coûts de chaque itération (test compris). Si chaque itération coûte pareil : <code>nombre d'itérations × coût d'une itération</code>.</p>
${py(`
# Boucle simple : n itérations en Θ(1)  →  Θ(n)
for i in range(n):
    s += T[i]

# Boucles imbriquées indépendantes  →  Θ(n · m)
for i in range(n):
    for j in range(m):
        s += M[i][j]

# Boucle "triangulaire"  →  0 + 1 + ... + (n-1) = n(n-1)/2  →  Θ(n²)
for i in range(n):
    for j in range(i):
        s += 1

# Boucle multiplicative  →  i prend les valeurs 1, 2, 4, ..., donc ⌊log2 n⌋+1 tours  →  Θ(log n)
i = 1
while i < n:
    i = i * 2

# Boucle dont le compteur est divisé par 2 dans une boucle linéaire  →  Θ(n log n)
for i in range(n):
    j = n
    while j > 1:
        j = j // 2
`)}
<h3>Sommes à connaître</h3>
<span class="formula">∑ᵢ₌₁ⁿ 1 = n   ·   ∑ᵢ₌₁ⁿ i = n(n+1)/2 = Θ(n²)   ·   ∑ᵢ₌₁ⁿ i² = n(n+1)(2n+1)/6 = Θ(n³)</span>
<span class="formula">∑ᵢ₌₀ᵏ 2ⁱ = 2ᵏ⁺¹ − 1   ·   ∑ᵢ₌₁ⁿ 1/i ≈ ln n   ·   log(n!) = Θ(n log n)</span>
${box("warn", "Attention", "<p>Deux boucles imbriquées ne donnent <strong>pas toujours</strong> Θ(n²) ! Si la boucle interne fait <code>j = j*2</code>, c'est Θ(n log n). Si la boucle interne ne s'exécute qu'une fois sur n, c'est Θ(n). Il faut <strong>compter</strong>, pas deviner.</p>")}`
        },
        {
          id: "espace",
          title: "Complexité en espace",
          html: `
<p>On compte la mémoire <strong>supplémentaire</strong> (en plus de l'entrée) : variables, tableaux auxiliaires, et <strong>pile d'appels</strong> pour les fonctions récursives (une récursion de profondeur n coûte Θ(n) en espace même sans tableau !).</p>
<ul>
<li>Tri par insertion : Θ(1) en espace (« en place »).</li>
<li>Tri fusion : Θ(n) (tableau auxiliaire).</li>
<li>Triangle de Pascal stocké jusqu'à la ligne n : Θ(n²).</li>
<li>Fibonacci récursif naïf : Θ(n) (profondeur de la pile), même si le temps est exponentiel.</li>
</ul>
${box("key", "Compromis espace / temps", "<p>On peut souvent <strong>gagner du temps en dépensant de la mémoire</strong> : pré-calcul (triangle de Pascal, table de 256 entrées pour compter les bits), mémoïsation (programmation dynamique), table de hachage… C'est le thème central du TD 3.</p>")}`
        }
      ],
      retenir: [
        "La complexité = nombre d'opérations élémentaires en fonction de la taille n de l'entrée.",
        "Toujours préciser le(s) paramètre(s), le cas (pire / meilleur / moyen) et justifier.",
        "Θ = ordre exact, O = borne supérieure, Ω = borne inférieure.",
        "1 ≺ log n ≺ √n ≺ n ≺ n log n ≺ n² ≺ n³ ≺ 2ⁿ ≺ n!",
        "Boucles : on somme le coût des itérations ; boucle doublante → log n ; boucle triangulaire → n²/2.",
        "La pile de récursion compte dans la complexité en espace."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "experimental",
      title: "Évaluation expérimentale de la complexité",
      short: "Mesurer des temps, tracer en échelles lin / semi-log / log-log, régression linéaire et R².",
      td: ["TD 1 – Ex 1, 2, 3"],
      lead: "Le TD 1 te demande d'estimer la complexité d'un algorithme en le chronométrant. On mesure, on trace, on transforme les axes et on ajuste un modèle linéaire.",
      sections: [
        {
          id: "outils",
          title: "Les trois fragments de code du TD",
          html: `
<p>Le TD fournit trois fonctions sur Moodle. Les voici, <strong>complétées</strong> (il manque des imports dans les versions fournies — question piège possible !).</p>
<h3>plot_curve.py — afficher un nuage de points</h3>
${py(`
import matplotlib.pyplot as plt
import numpy as np

def plot_curve(X, Y):
    plt.plot(X, Y, "*")   # "*" = marqueurs étoile, sans relier les points
    plt.show()
`)}
<h3>create_time_data.py — mesurer les temps d'exécution</h3>
${py(`
import time                       # ← absent du fragment fourni !

def create_time_data(n_start, n_end):
    X = []
    Y = []
    for n in range(n_start, n_end + 1):
        start_time = time.process_time()
        function_to_test(n)       # ← à définir (et à décommenter)
        end_time = time.process_time()
        X.append(n)                   # abscisse : la taille n
        Y.append(end_time - start_time)  # ordonnée : le temps CPU mesuré
    return [X, Y]
`)}
<h3>linear_regression.py — ajuster une droite y = a·x + b</h3>
${py(`
import numpy as np                # ← absent du fragment fourni !
from sklearn.linear_model import LinearRegression

def linear_regression(X, Y):
    _X = np.array(X).reshape((-1, 1))   # scikit-learn veut une matrice (n lignes, 1 colonne)
    _Y = np.array(Y)
    model = LinearRegression()
    model.fit(_X, _Y)
    r_sq = model.score(_X, _Y)          # coefficient de détermination R²
    print(f"coefficient of determination: {r_sq}")
    print(f"intercept: {model.intercept_}")   # b : ordonnée à l'origine
    print(f"slope: {model.coef_[0]}")         # a : pente
`)}
${box("exam", "Questions probables", "<ul><li>Pourquoi <code>reshape((-1, 1))</code> ? → <code>fit</code> attend une matrice de caractéristiques 2D (une ligne par échantillon, une colonne par variable) ; <code>-1</code> signifie « autant de lignes que nécessaire ».</li><li>Que vaut <code>slope</code> / <code>intercept</code> ? → la pente <code>a</code> et l'ordonnée à l'origine <code>b</code>.</li><li>Que mesure <code>process_time()</code> ? → le temps <strong>CPU</strong> du processus (hors sommeil, hors autres programmes), contrairement à <code>time.time()</code> ou <code>perf_counter()</code> qui mesurent le temps « mur ».</li></ul>")}`
        },
        {
          id: "courbes",
          title: "Courbes parfaites et courbes bruitées (Ex 1)",
          html: `
<p>Première étape : apprendre à <strong>reconnaître la forme</strong> des courbes de référence.</p>
${py(`
import numpy as np

X = np.arange(1, 101)
plot_curve(X, X)            # y = x
plot_curve(X, X**2)         # y = x²
plot_curve(X, X**3)         # y = x³
plot_curve(X, np.sqrt(X))   # y = √x
plot_curve(X, np.log2(X))   # y = log x
plot_curve(X, X * np.log2(X))  # y = x log x

# Courbe "non parfaite" : bruit multiplicatif de ±5 % environ
Y = X**2 * (1 + np.random.normal(0, 0.05, len(X)))
plot_curve(X, Y)
`)}
${box("tip", "Bruit de magnitude raisonnable", "<p>Un bruit <strong>multiplicatif</strong> (<code>y·(1+ε)</code>) est plus réaliste qu'un bruit additif pour des temps de calcul : l'erreur de mesure est proportionnelle au temps. Avec un bruit additif constant, les petites valeurs de y deviennent illisibles en échelle log (voire négatives → log impossible).</p>")}`
        },
        {
          id: "echelles",
          title: "Échelles semi-log et log-log",
          html: `
<p>Le cœur du TD 1 : <strong>transformer les axes pour rendre les courbes rectilignes</strong>. Une droite est facile à reconnaître et à ajuster.</p>
${py(`
def plot_curve(X, Y, mode="lin"):
    plt.plot(X, Y, "*")
    if mode == "semilog":      # axe des y logarithmique
        plt.yscale("log")
    elif mode == "loglog":     # deux axes logarithmiques
        plt.xscale("log")
        plt.yscale("log")
    plt.show()

# équivalents : plt.semilogy(X, Y, "*")  et  plt.loglog(X, Y, "*")
`)}
<table>
<tr><th>Échelle</th><th>Ce qui devient une droite</th><th>Pourquoi</th><th>Ce que donne la pente</th></tr>
<tr><td><strong>Semi-log</strong> (y log)</td><td>les <strong>exponentielles</strong> y = c·aⁿ</td><td>log y = log c + n·log a</td><td>log a (la base de l'exponentielle)</td></tr>
<tr><td><strong>Log-log</strong></td><td>les <strong>polynômes</strong> y = c·nᵏ</td><td>log y = log c + k·log n</td><td><strong>k, l'exposant</strong> !</td></tr>
<tr><td>Semi-log (x log)</td><td>les <strong>logarithmes</strong> y = c·log n</td><td>y = c·(log n)</td><td>c</td></tr>
</table>
${box("key", "La règle d'or", "<p>En <strong>log-log</strong>, un algorithme en Θ(nᵏ) donne une droite de <strong>pente k</strong>. Pente 1 → linéaire, pente 2 → quadratique, pente 3 → cubique. Un Θ(n log n) donne une « droite » de pente légèrement supérieure à 1. Une exponentielle, elle, <strong>se courbe vers le haut</strong> en log-log mais devient droite en semi-log.</p>")}
<p>Joue avec l'explorateur ci-dessous : change d'échelle et observe quelles courbes deviennent des droites.</p>
<div class="explorer" data-explorer></div>`
        },
        {
          id: "algos",
          title: "Fonctions à tester (Ex 2)",
          html: `
<p>Le TD demande d'écrire des <code>function_to_test(n)</code> pour des algorithmes classiques. Exemples :</p>
${py(`
import random

def nids_de_boucles(n):          # Θ(n²)
    s = 0
    for i in range(n):
        for j in range(n):
            s += 1

def tri_bulle_test(n):           # Θ(n²) en moyenne
    T = [random.random() for _ in range(n)]
    tri_bulle(T)

def tri_fusion_test(n):          # Θ(n log n)
    T = [random.random() for _ in range(n)]
    tri_fusion(T)

def recherche_non_triee(n):      # Θ(n) au pire (élément absent)
    T = list(range(n))
    return -1 in T

def recherche_triee(n):          # Θ(log n) (dichotomie)
    T = list(range(n))
    return dichotomie(T, -1)

def produit_matrices(n):         # Θ(n³)
    A = [[1.0] * n for _ in range(n)]
    B = [[1.0] * n for _ in range(n)]
    C = [[0.0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            for k in range(n):
                C[i][j] += A[i][k] * B[k][j]
`)}
${box("warn", "Biais de mesure", "<p>Dans <code>recherche_triee</code>, la construction <code>list(range(n))</code> coûte Θ(n) et <strong>masque</strong> le Θ(log n) de la recherche ! Il faut construire les données <strong>en dehors</strong> de la zone chronométrée (ou soustraire leur coût). C'est une remarque très appréciée à l'oral comme à l'écrit.</p>")}
<h3>Bonnes pratiques de mesure</h3>
<ul>
<li>Prendre des <strong>n suffisamment grands</strong> : pour n petit, les constantes et le bruit dominent.</li>
<li>Faire varier n de façon <strong>géométrique</strong> (n = 2⁸, 2⁹, …, 2²⁰) pour bien remplir un graphe log-log.</li>
<li><strong>Répéter</strong> chaque mesure et garder la moyenne, la médiane ou le minimum (le min est le moins pollué par les autres processus).</li>
<li>Pour le pire cas, générer <strong>l'entrée la plus défavorable</strong> (tableau trié à l'envers pour le tri insertion, élément absent pour la recherche…).</li>
<li>Pour le cas moyen, utiliser des données <strong>aléatoires</strong> et moyenner sur plusieurs tirages.</li>
</ul>`
        },
        {
          id: "regression",
          title: "Régression linéaire et coefficient R² (Ex 3)",
          html: `
<p>La régression linéaire cherche la droite <code>y = a·x + b</code> qui minimise la somme des carrés des écarts (moindres carrés). Le <strong>coefficient de détermination</strong> mesure la qualité de l'ajustement :</p>
<span class="formula">R² = 1 − SS_res / SS_tot = 1 − ∑(yᵢ − ŷᵢ)² / ∑(yᵢ − ȳ)²</span>
<p>R² ∈ [0, 1] pour un modèle avec constante : plus il est proche de 1, mieux la droite explique les données.</p>
<h3>Méthode 1 — tester des modèles candidats</h3>
<p>On transforme l'abscisse avec la complexité supposée <code>f(n)</code>, puis on régresse <code>T</code> contre <code>f(n)</code>. Si l'hypothèse est bonne, le nuage est aligné : <strong>R² ≈ 1</strong> (et b ≈ 0).</p>
${py(`
import numpy as np
X, Y = create_time_data(100, 2000)
X = np.array(X, dtype=float)

for nom, f in [("n", X), ("n log n", X * np.log2(X)), ("n²", X**2), ("n³", X**3)]:
    print(nom)
    linear_regression(f, Y)      # on garde le modèle dont le R² est le plus proche de 1
`)}
<h3>Méthode 2 — régression en log-log (la plus élégante)</h3>
<p>Si <code>T(n) ≈ c·nᵏ</code>, alors <code>log T = k·log n + log c</code>. On régresse <code>log T</code> contre <code>log n</code> : <strong>la pente estime directement k</strong>.</p>
${py(`
linear_regression(np.log(X), np.log(Y))
# slope ≈ 2.03  →  algorithme quadratique
# intercept = log c  →  c = exp(intercept)
`)}
<p>Pour une exponentielle <code>T ≈ c·aⁿ</code>, on régresse <code>log T</code> contre <code>n</code> (semi-log) : la pente vaut <code>log a</code>.</p>
${box("warn", "Limites", "<ul><li>Un R² de 0,98 ne <strong>prouve</strong> rien : n et n log n donnent tous deux des R² très élevés. Il faut <strong>comparer</strong> les candidats et regarder les résidus.</li><li>Le log de 0 n'existe pas : un temps mesuré à 0 (fonction trop rapide) fait planter la méthode 2 → augmenter n ou répéter l'appel.</li><li>L'expérimental <strong>confirme</strong> l'analyse théorique, il ne la remplace pas (TD 2 : « on vérifiera expérimentalement les résultats théoriques »).</li></ul>")}
${sol("Exercice type : une régression log-log donne slope = 1.08 et R² = 0.999. Conclusion ?", "<p>La pente est proche de 1 mais légèrement supérieure : c'est la signature typique d'un <strong>Θ(n log n)</strong> (ex : tri fusion) — ou d'un Θ(n) bruité. Pour trancher, on compare les R² des régressions de T contre <code>n</code> et contre <code>n log n</code> (méthode 1), ou on vérifie le rapport T(2n)/T(n) : ≈ 2 pour Θ(n), un peu plus de 2 pour Θ(n log n).</p>")}`
        }
      ],
      retenir: [
        "plot_curve trace un nuage de points ; create_time_data mesure le temps CPU (process_time) pour n ∈ [n_start, n_end] ; linear_regression ajuste y = a·x + b.",
        "Les fragments fournis oublient « import time » et « import numpy as np ».",
        "Semi-log (y log) : les exponentielles deviennent des droites. Log-log : les polynômes nᵏ deviennent des droites de pente k.",
        "Régression de log T contre log n → la pente estime l'exposant k.",
        "R² proche de 1 = bon ajustement, mais il faut comparer plusieurs modèles.",
        "Mesurer proprement : n grands, répétitions, données construites hors chronomètre, entrée adaptée au cas étudié."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "recursif",
      title: "Récursivité et équations de récurrence",
      short: "Écrire et résoudre T(n) pour les paradigmes récursifs, théorème maître.",
      td: ["TD 2 – préambule", "TD 3 – Ex 6"],
      lead: "Pour un algorithme récursif, on écrit une équation de récurrence sur T(n), puis on la résout. Quelques formes reviennent sans arrêt : il faut les reconnaître instantanément.",
      sections: [
        {
          id: "ecrire",
          title: "Écrire l'équation de récurrence",
          html: `
<p>Méthode : <strong>T(n) = (somme du coût des appels récursifs) + (coût du travail local)</strong>, plus le cas de base.</p>
${py(`
def fact(n):                    # T(n) = T(n-1) + Θ(1),  T(0) = Θ(1)
    if n == 0:
        return 1
    return n * fact(n - 1)

def dicho(T, x, g, d):          # T(n) = T(n/2) + Θ(1)
    if g > d:
        return False
    m = (g + d) // 2
    if T[m] == x:
        return True
    if T[m] < x:
        return dicho(T, x, m + 1, d)
    return dicho(T, x, g, m - 1)
`)}`
        },
        {
          id: "formes",
          title: "Les récurrences à connaître par cœur",
          html: `
<table>
<tr><th>Récurrence</th><th>Solution</th><th>Exemple</th></tr>
<tr><td>T(n) = T(n−1) + Θ(1)</td><td><strong>Θ(n)</strong></td><td>factorielle, parcours récursif d'une liste</td></tr>
<tr><td>T(n) = T(n−1) + Θ(n)</td><td><strong>Θ(n²)</strong></td><td>tri par sélection récursif, quicksort pire cas</td></tr>
<tr><td>T(n) = T(n/2) + Θ(1)</td><td><strong>Θ(log n)</strong></td><td>recherche dichotomique, exponentiation rapide</td></tr>
<tr><td>T(n) = T(n/2) + Θ(n)</td><td><strong>Θ(n)</strong></td><td>sélection (médiane) dans le cas favorable</td></tr>
<tr><td>T(n) = 2T(n/2) + Θ(1)</td><td><strong>Θ(n)</strong></td><td>max d'un tableau par diviser pour régner, parcours d'arbre</td></tr>
<tr><td>T(n) = 2T(n/2) + Θ(n)</td><td><strong>Θ(n log n)</strong></td><td>tri fusion, quicksort cas moyen / meilleur</td></tr>
<tr><td>T(n) = 2T(n−1) + Θ(1)</td><td><strong>Θ(2ⁿ)</strong></td><td>tours de Hanoï</td></tr>
<tr><td>T(n) = T(n−1) + T(n−2) + Θ(1)</td><td><strong>Θ(φⁿ)</strong>, φ ≈ 1,618</td><td>Fibonacci récursif double</td></tr>
<tr><td>T(n) = 8T(n/2) + Θ(n²)</td><td><strong>Θ(n³)</strong></td><td>produit de matrices par blocs</td></tr>
<tr><td>T(n) = 7T(n/2) + Θ(n²)</td><td><strong>Θ(n^log₂7) ≈ Θ(n^2,81)</strong></td><td>Strassen</td></tr>
</table>`
        },
        {
          id: "maitre",
          title: "Le théorème maître (Master theorem)",
          html: `
<p>Pour les récurrences « diviser pour régner » de la forme :</p>
<span class="formula">T(n) = a · T(n / b) + Θ(nᵈ)     (a ≥ 1, b &gt; 1, d ≥ 0)</span>
<table>
<tr><th>Condition</th><th>Résultat</th><th>Interprétation</th></tr>
<tr><td>d &gt; log_b a</td><td>Θ(nᵈ)</td><td>le travail à la racine domine</td></tr>
<tr><td>d = log_b a</td><td>Θ(nᵈ · log n)</td><td>chaque niveau coûte pareil, log n niveaux</td></tr>
<tr><td>d &lt; log_b a</td><td>Θ(n^(log_b a))</td><td>les feuilles dominent</td></tr>
</table>
${sol("Application : tri fusion T(n) = 2T(n/2) + Θ(n)", "<p>a = 2, b = 2, d = 1. log₂ 2 = 1 = d → cas d'égalité → <strong>Θ(n log n)</strong>.</p>")}
${sol("Application : recherche dichotomique T(n) = T(n/2) + Θ(1)", "<p>a = 1, b = 2, d = 0. log₂ 1 = 0 = d → <strong>Θ(n⁰ log n) = Θ(log n)</strong>.</p>")}
${sol("Application : T(n) = 4T(n/2) + Θ(n)", "<p>a = 4, b = 2, d = 1. log₂ 4 = 2 &gt; 1 → les feuilles dominent → <strong>Θ(n²)</strong>.</p>")}`
        },
        {
          id: "arbre",
          title: "Méthode de l'arbre des appels",
          html: `
<p>Quand le théorème maître ne s'applique pas (T(n−1), T(n−2)…), on <strong>dessine l'arbre des appels</strong> et on somme le coût de chaque niveau.</p>
<ul>
<li><strong>2T(n/2) + n</strong> : niveau i → 2ⁱ appels de taille n/2ⁱ → coût n par niveau, log₂ n niveaux → n log n.</li>
<li><strong>2T(n−1) + 1</strong> : niveau i → 2ⁱ appels → ∑ 2ⁱ pour i de 0 à n → 2ⁿ⁺¹ − 1 → Θ(2ⁿ).</li>
<li><strong>T(n−1) + T(n−2) + 1</strong> : l'arbre n'est pas complet, le nombre d'appels vaut 2·F(n+1) − 1 → Θ(φⁿ) (entre √2ⁿ et 2ⁿ).</li>
</ul>
<h3>Méthode par substitution (dérouler)</h3>
<span class="formula">T(n) = T(n−1) + n = T(n−2) + (n−1) + n = … = T(0) + 1 + 2 + … + n = Θ(n²)</span>`
        },
        {
          id: "pile",
          title: "Espace et récursivité",
          html: `
<p>Chaque appel en cours occupe un <strong>cadre de pile</strong>. L'espace = <strong>profondeur maximale</strong> de la récursion × taille d'un cadre.</p>
<ul>
<li>fact(n) : profondeur n → Θ(n) en espace (alors qu'une boucle ferait Θ(1)).</li>
<li>Dichotomie récursive : profondeur log n → Θ(log n).</li>
<li>Fibonacci double : profondeur n → Θ(n), même si le nombre total d'appels est exponentiel.</li>
</ul>
${box("warn", "Python et la récursion", "<p>Python limite la profondeur de récursion à ~1000 par défaut (<code>sys.setrecursionlimit</code>) et n'optimise <strong>pas</strong> la récursion terminale. Pour tes mesures expérimentales sur de grands n, préfère les versions itératives.</p>")}`
        }
      ],
      retenir: [
        "T(n) = coût des appels récursifs + travail local ; ne pas oublier le cas de base.",
        "T(n−1)+1 → n ; T(n−1)+n → n² ; T(n/2)+1 → log n ; 2T(n/2)+n → n log n ; 2T(n−1)+1 → 2ⁿ ; T(n−1)+T(n−2)+1 → φⁿ.",
        "Théorème maître : comparer d et log_b a.",
        "L'espace d'une récursion = profondeur de la pile d'appels."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "iteratif",
      title: "Sommes, produits et coefficients Aₙᵏ, Cₙᵏ",
      short: "Analyse d'algorithmes itératifs : sommes, produits, arrangements et combinaisons.",
      td: ["TD 2 – Ex 0"],
      lead: "L'exercice 0 du TD 2 est un échauffement… qui cache plusieurs subtilités : formule fermée, taille de l'entrée, symétrie des coefficients binomiaux.",
      sections: [
        {
          id: "somme",
          title: "Somme des entiers de a à b",
          html: `
<p>Paramètre naturel : le nombre de termes <code>n = b − a + 1</code>.</p>
${py(`
def somme(a, b):                # Θ(n) avec n = b - a + 1
    s = 0
    for i in range(a, b + 1):
        s += i
    return s

def somme_gauss(a, b):          # Θ(1) !
    return (b - a + 1) * (a + b) // 2
`)}
<ul>
<li>Version itérative : n additions → <strong>Θ(n)</strong> dans tous les cas (meilleur = pire = moyen).</li>
<li>Version formule de Gauss : nombre constant d'opérations → <strong>Θ(1)</strong>.</li>
</ul>
${box("exam", "Subtilité appréciée", "<p>La complexité Θ(b − a) dépend de la <strong>valeur</strong> des entrées, pas de leur <strong>taille en mémoire</strong>. Si a et b sont codés sur k bits, b − a peut valoir jusqu'à 2ᵏ : la boucle est donc <strong>exponentielle en la taille de l'entrée</strong> (on parle de complexité <em>pseudo-polynomiale</em>). La formule de Gauss, elle, ne dépend pas de la valeur.</p>")}`
        },
        {
          id: "produit",
          title: "Produit des entiers de a à b",
          html: `
${py(`
def produit(a, b):              # Θ(n) multiplications, n = b - a + 1
    p = 1
    for i in range(a, b + 1):
        p *= i
    return p
`)}
<ul>
<li>Il n'existe <strong>pas de formule fermée</strong> simple équivalente à Gauss : le produit vaut <code>b! / (a−1)!</code>, mais calculer les factorielles est plus coûteux que la boucle directe.</li>
<li>Complexité : <strong>Θ(n)</strong> multiplications, dans tous les cas.</li>
<li>Cas particulier : si <code>a ≤ 0 ≤ b</code>, le résultat est 0 → on peut le détecter en Θ(1) (meilleur cas !).</li>
</ul>
${box("warn", "Coût réel des grands entiers", "<p>Le modèle « une multiplication = Θ(1) » suppose des nombres de taille bornée. En Python, les entiers sont en précision arbitraire : le produit grossit très vite (n! a Θ(n log n) bits), donc chaque multiplication coûte de plus en plus cher. Expérimentalement, la courbe sera <strong>super-linéaire</strong>. En C avec des <code>long</code>, on aurait un <strong>dépassement de capacité</strong> dès 21!.</p>")}`
        },
        {
          id: "akn",
          title: "Arrangements Aₙᵏ",
          html: `
<span class="formula">Aₙᵏ = n! / (n − k)! = n × (n−1) × … × (n−k+1)   (k facteurs)</span>
${py(`
def arrangement(n, k):          # Θ(k)
    return produit(n - k + 1, n)

def arrangement_naif(n, k):     # Θ(n) : deux factorielles
    return factorielle(n) // factorielle(n - k)
`)}
<p>La version directe fait <strong>k multiplications → Θ(k)</strong>, contre Θ(n) + Θ(n−k) = Θ(n) pour la version naïve par factorielles (et avec des nombres intermédiaires bien plus gros).</p>`
        },
        {
          id: "ckn",
          title: "Combinaisons Cₙᵏ (coefficients binomiaux)",
          html: `
<span class="formula">Cₙᵏ = Aₙᵏ / k! = n! / (k! (n − k)!)   et   Cₙᵏ = Cₙⁿ⁻ᵏ</span>
${py(`
def combinaison(n, k):          # Θ(min(k, n-k))
    k = min(k, n - k)           # symétrie : on calcule le plus court
    c = 1
    for i in range(k):
        c = c * (n - i) // (i + 1)   # reste entier à chaque étape !
    return c
`)}
<ul>
<li>À l'étape i, <code>c</code> vaut <code>C(n, i)</code>, et <code>C(n,i)·(n−i)</code> est toujours divisible par <code>(i+1)</code> : la division est <strong>exacte</strong>.</li>
<li>Complexité : <strong>Θ(min(k, n−k)) ≤ Θ(n/2)</strong>. Pire cas : k = n/2. Meilleur cas : k = 0 ou k = n → Θ(1).</li>
</ul>
<h3>La version récursive « triangle de Pascal » à éviter</h3>
${py(`
def C_rec(n, k):                # EXPONENTIEL !
    if k == 0 or k == n:
        return 1
    return C_rec(n - 1, k - 1) + C_rec(n - 1, k)
`)}
<p>Chaque appel finit par sommer des 1 : il y a <strong>Θ(Cₙᵏ)</strong> appels, soit jusqu'à Θ(2ⁿ/√n) pour k = n/2. Les mêmes sous-problèmes sont recalculés des milliers de fois → c'est exactement ce que corrige la <strong>programmation dynamique</strong> (chapitre 9 et 11).</p>
${sol("Exercice : complexité du calcul de tous les Cₙᵏ pour 0 ≤ k ≤ n ?", "<p>Avec la fonction itérative appelée n+1 fois : ∑ min(k, n−k) = Θ(n²). Mais on peut faire mieux : <code>C(n, k+1) = C(n, k) · (n−k) / (k+1)</code> donne toute la ligne en <strong>Θ(n)</strong> — et c'est optimal puisqu'il faut écrire n+1 valeurs.</p>")}`
        }
      ],
      retenir: [
        "Somme a..b : Θ(n) par boucle, Θ(1) par la formule de Gauss (b−a+1)(a+b)/2.",
        "Produit a..b : Θ(n) multiplications, pas de formule fermée ; attention aux grands entiers / overflow.",
        "Aₙᵏ = n(n−1)…(n−k+1) : Θ(k) multiplications.",
        "Cₙᵏ : utiliser la symétrie et la formule multiplicative → Θ(min(k, n−k)).",
        "La récursion de Pascal sans mémoïsation est exponentielle.",
        "Une boucle dépendant de la valeur d'un entier est pseudo-polynomiale (exponentielle en nombre de bits)."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "tris",
      title: "Les algorithmes de tri",
      short: "Tris lents (bulle, sélection, insertion) et rapides (fusion, quicksort) : pire, meilleur, moyen.",
      td: ["TD 2 – Ex 1", "TD 1 – Ex 2"],
      lead: "Grand classique d'examen : donner les trois complexités de chaque tri, savoir les justifier, et connaître leurs propriétés (stabilité, en place).",
      sections: [
        {
          id: "bulle",
          title: "Tri bulle",
          html: `
${py(`
def tri_bulle(T):
    n = len(T)
    for i in range(n - 1):
        echange = False
        for j in range(n - 1 - i):
            if T[j] > T[j + 1]:
                T[j], T[j + 1] = T[j + 1], T[j]
                echange = True
        if not echange:          # optimisation : tableau déjà trié
            break
`)}
<ul>
<li><strong>Pire cas</strong> (tableau trié à l'envers) : (n−1) + (n−2) + … + 1 = n(n−1)/2 comparaisons et échanges → <strong>Θ(n²)</strong>.</li>
<li><strong>Meilleur cas</strong> (déjà trié) : <strong>Θ(n)</strong> grâce au drapeau <code>echange</code> (un seul passage). <em>Sans</em> le drapeau : Θ(n²).</li>
<li><strong>Cas moyen</strong> : Θ(n²) (en moyenne n(n−1)/4 inversions à corriger).</li>
<li>Stable, en place (Θ(1) en espace).</li>
</ul>`
        },
        {
          id: "selection",
          title: "Tri par sélection",
          html: `
${py(`
def tri_selection(T):
    n = len(T)
    for i in range(n - 1):
        imin = i
        for j in range(i + 1, n):
            if T[j] < T[imin]:
                imin = j
        T[i], T[imin] = T[imin], T[i]
`)}
<ul>
<li>Le nombre de comparaisons est <strong>toujours</strong> n(n−1)/2 : <strong>Θ(n²) dans tous les cas</strong> (meilleur = pire = moyen).</li>
<li>Seulement n − 1 échanges au maximum : intéressant si les écritures coûtent cher.</li>
<li>En place, <strong>non stable</strong> (l'échange peut faire passer un élément devant un égal).</li>
</ul>`
        },
        {
          id: "insertion",
          title: "Tri par insertion",
          html: `
${py(`
def tri_insertion(T):
    for i in range(1, len(T)):
        x = T[i]
        j = i - 1
        while j >= 0 and T[j] > x:
            T[j + 1] = T[j]       # décalage vers la droite
            j -= 1
        T[j + 1] = x
`)}
<ul>
<li><strong>Meilleur cas</strong> (déjà trié) : la boucle <code>while</code> s'arrête immédiatement → <strong>Θ(n)</strong>.</li>
<li><strong>Pire cas</strong> (trié à l'envers) : i décalages à l'étape i → n(n−1)/2 → <strong>Θ(n²)</strong>.</li>
<li><strong>Cas moyen</strong> : ≈ n²/4 → <strong>Θ(n²)</strong>.</li>
<li>Stable, en place. Le coût est Θ(n + I) où I est le nombre d'<strong>inversions</strong> : excellent sur des données <strong>presque triées</strong> et pour les <strong>petits tableaux</strong>.</li>
</ul>`
        },
        {
          id: "fusion",
          title: "Tri fusion (merge sort)",
          html: `
${py(`
def tri_fusion(T):
    if len(T) <= 1:
        return T
    m = len(T) // 2
    G = tri_fusion(T[:m])
    D = tri_fusion(T[m:])
    return fusion(G, D)

def fusion(G, D):                # Θ(len(G) + len(D))
    R, i, j = [], 0, 0
    while i < len(G) and j < len(D):
        if G[i] <= D[j]:         # <= garantit la stabilité
            R.append(G[i]); i += 1
        else:
            R.append(D[j]); j += 1
    R.extend(G[i:])
    R.extend(D[j:])
    return R
`)}
<ul>
<li>T(n) = 2T(n/2) + Θ(n) → <strong>Θ(n log n) dans tous les cas</strong>.</li>
<li>Espace : <strong>Θ(n)</strong> (tableaux auxiliaires) → pas en place.</li>
<li>Stable. Idéal pour les listes chaînées et le tri externe (fichiers trop gros pour la RAM).</li>
</ul>`
        },
        {
          id: "quick",
          title: "Tri rapide (quicksort)",
          html: `
${py(`
def quicksort(T, g, d):
    if g < d:
        p = partition(T, g, d)
        quicksort(T, g, p - 1)
        quicksort(T, p + 1, d)

def partition(T, g, d):          # Θ(d - g) ; pivot = dernier élément (Lomuto)
    pivot = T[d]
    i = g
    for j in range(g, d):
        if T[j] <= pivot:
            T[i], T[j] = T[j], T[i]
            i += 1
    T[i], T[d] = T[d], T[i]
    return i
`)}
<ul>
<li><strong>Meilleur cas</strong> : le pivot coupe toujours en deux moitiés → 2T(n/2) + Θ(n) → <strong>Θ(n log n)</strong>.</li>
<li><strong>Pire cas</strong> : le pivot est toujours le min ou le max → T(n−1) + Θ(n) → <strong>Θ(n²)</strong>. Avec pivot = premier/dernier élément, cela arrive sur un tableau <strong>déjà trié</strong> !</li>
<li><strong>Cas moyen</strong> : <strong>Θ(n log n)</strong> (≈ 1,39 n log₂ n comparaisons).</li>
<li>En place (pile Θ(log n) en moyenne, Θ(n) au pire), <strong>non stable</strong>. Très rapide en pratique.</li>
<li>Parades au pire cas : pivot <strong>aléatoire</strong>, <strong>médiane de trois</strong>, ou basculer vers le tri par tas (introsort).</li>
</ul>`
        },
        {
          id: "bilan",
          title: "Tableau récapitulatif et borne inférieure",
          html: `
<table>
<tr><th>Tri</th><th>Meilleur</th><th>Moyen</th><th>Pire</th><th>Espace</th><th>Stable</th></tr>
<tr><td>Bulle (avec drapeau)</td><td>Θ(n)</td><td>Θ(n²)</td><td>Θ(n²)</td><td>Θ(1)</td><td>oui</td></tr>
<tr><td>Sélection</td><td>Θ(n²)</td><td>Θ(n²)</td><td>Θ(n²)</td><td>Θ(1)</td><td>non</td></tr>
<tr><td>Insertion</td><td>Θ(n)</td><td>Θ(n²)</td><td>Θ(n²)</td><td>Θ(1)</td><td>oui</td></tr>
<tr><td>Fusion</td><td>Θ(n log n)</td><td>Θ(n log n)</td><td>Θ(n log n)</td><td>Θ(n)</td><td>oui</td></tr>
<tr><td>Quicksort</td><td>Θ(n log n)</td><td>Θ(n log n)</td><td>Θ(n²)</td><td>Θ(log n)</td><td>non</td></tr>
<tr><td>Tas (heapsort)</td><td>Θ(n log n)</td><td>Θ(n log n)</td><td>Θ(n log n)</td><td>Θ(1)</td><td>non</td></tr>
<tr><td>Comptage (k valeurs)</td><td>Θ(n + k)</td><td>Θ(n + k)</td><td>Θ(n + k)</td><td>Θ(k)</td><td>oui</td></tr>
</table>
${box("key", "Borne inférieure Ω(n log n)", "<p>Tout tri <strong>par comparaisons</strong> fait au moins <code>log₂(n!) = Θ(n log n)</code> comparaisons au pire : l'arbre de décision doit avoir n! feuilles (une par permutation), donc une hauteur ≥ log₂(n!). Le tri fusion et le tri par tas sont donc <strong>optimaux</strong>.</p>")}
${box("tip", "Trier des booléens", "<p>Pour un tableau de booléens (ou d'entiers dans un petit intervalle), on ne compare pas : on <strong>compte</strong> le nombre de <code>False</code> puis on réécrit le tableau → <strong>Θ(n)</strong>. Cela ne contredit pas la borne Ω(n log n), qui ne concerne que les tris par comparaisons.</p>")}
${box("tip", "Hybridation dans la vraie vie", "<p><code>sorted()</code> de Python utilise <strong>Timsort</strong> : un tri fusion qui exploite les séquences déjà triées et passe au <strong>tri par insertion</strong> sur les petits morceaux (&lt; 64 éléments), car il y est plus rapide grâce à ses petites constantes. Introsort (C++) mélange quicksort, tas et insertion. C'est exactement l'esprit de l'exercice 4 du TD 2.</p>")}`
        }
      ],
      retenir: [
        "Tris lents : bulle (meilleur Θ(n) avec drapeau), sélection (toujours Θ(n²)), insertion (meilleur Θ(n), pire Θ(n²)).",
        "Fusion : Θ(n log n) toujours, Θ(n) d'espace, stable.",
        "Quicksort : Θ(n log n) en moyenne, Θ(n²) au pire (tableau déjà trié avec pivot en bout).",
        "Borne inférieure des tris par comparaisons : Ω(n log n) car log₂(n!) = Θ(n log n).",
        "Tri de booléens par comptage : Θ(n)."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "recherche",
      title: "Recherche et hybridation algorithmique",
      short: "Recherche séquentielle, dichotomique, cas des booléens et stratégie hybride ℓ / k.",
      td: ["TD 2 – Ex 2", "TD 2 – Ex 4"],
      lead: "Chercher un élément paraît trivial, mais le TD 2 insiste sur les variantes : tableau trié ou non, flottants ou booléens, une recherche ou k recherches.",
      sections: [
        {
          id: "sequentielle",
          title: "Recherche dans un tableau non trié",
          html: `
${py(`
def recherche(T, x):
    for i in range(len(T)):
        if T[i] == x:
            return i
    return -1
`)}
<table>
<tr><th>Cas</th><th>Situation</th><th>Coût</th></tr>
<tr><td>Meilleur</td><td>x en première position</td><td>Θ(1)</td></tr>
<tr><td>Pire</td><td>x absent ou en dernière position</td><td>Θ(n)</td></tr>
<tr><td>Moyen (x présent, position uniforme)</td><td>(n+1)/2 comparaisons</td><td>Θ(n)</td></tr>
</table>
<p>C'est <strong>optimal</strong> sur un tableau non trié : sans information sur l'ordre, il faut potentiellement regarder toutes les cases (Ω(n)).</p>
<h3>Flottants vs booléens (non triés)</h3>
<ul>
<li><strong>Flottants</strong> : même algorithme, mais attention à l'égalité ! On compare plutôt <code>abs(T[i] − x) &lt; ε</code> à cause des erreurs d'arrondi (<code>0.1 + 0.2 != 0.3</code>).</li>
<li><strong>Booléens</strong> : seulement deux valeurs possibles. Pire cas toujours Θ(n) (ex : chercher <code>True</code> dans un tableau rempli de <code>False</code>). En moyenne, si les valeurs sont aléatoires équiprobables, on trouve la valeur cherchée après ~2 essais → <strong>Θ(1) en moyenne</strong> !</li>
</ul>`
        },
        {
          id: "dichotomie",
          title: "Recherche dans un tableau trié : la dichotomie",
          html: `
${py(`
def dichotomie(T, x):
    g, d = 0, len(T) - 1
    while g <= d:
        m = (g + d) // 2
        if T[m] == x:
            return m
        elif T[m] < x:
            g = m + 1
        else:
            d = m - 1
    return -1
`)}
<ul>
<li>À chaque tour, l'intervalle est divisé par 2 → au plus ⌊log₂ n⌋ + 1 tours.</li>
<li>Meilleur cas : x au milieu → <strong>Θ(1)</strong>. Pire cas (et moyen) : <strong>Θ(log n)</strong>.</li>
<li>Nécessite l'<strong>accès direct</strong> T[m] en Θ(1) : impossible efficacement sur une liste chaînée.</li>
</ul>
${box("exam", "Booléens triés : le piège", "<p>Un tableau de booléens trié a la forme <code>[False, …, False, True, …, True]</code>.</p><ul><li>« Y a-t-il un <code>True</code> ? » → il suffit de regarder la <strong>dernière case</strong> : <strong>Θ(1)</strong> !</li><li>« Y a-t-il un <code>False</code> ? » → regarder la <strong>première case</strong> : <strong>Θ(1)</strong>.</li><li>« Où commence le premier <code>True</code> ? » (= combien de False) → dichotomie sur la frontière : <strong>Θ(log n)</strong>.</li></ul><p>Répondre Θ(log n) à la première question est une erreur classique.</p>")}`
        },
        {
          id: "hybride",
          title: "Hybridation : k recherches dans un tableau de longueur ℓ (Ex 4)",
          html: `
<p>Deux paramètres : la longueur <strong>ℓ</strong> du tableau et le nombre <strong>k</strong> d'éléments à chercher.</p>
<h3>Stratégie 1 — k recherches séquentielles</h3>
<span class="formula">T₁(ℓ, k) = k · Θ(ℓ) = Θ(k · ℓ)</span>
<h3>Stratégie 2 — trier puis k dichotomies</h3>
<span class="formula">T₂(ℓ, k) = Θ(ℓ log ℓ) + k · Θ(log ℓ) = Θ((ℓ + k) · log ℓ)</span>
<h3>Comparaison</h3>
<p>Le tri est rentable quand <code>k · ℓ &gt; (ℓ + k) · log ℓ</code>. Pour k ≪ ℓ, cela se simplifie en <strong>k &gt; log ℓ</strong> (à une constante près).</p>
<table>
<tr><th>ℓ = 10⁶ (log₂ ℓ ≈ 20)</th><th>Stratégie 1 : k·ℓ</th><th>Stratégie 2 : (ℓ+k)·log ℓ</th><th>Gagnant</th></tr>
<tr><td>k = 1</td><td>10⁶</td><td>≈ 2·10⁷</td><td>séquentiel</td></tr>
<tr><td>k = 5</td><td>5·10⁶</td><td>≈ 2·10⁷</td><td>séquentiel</td></tr>
<tr><td>k = 100</td><td>10⁸</td><td>≈ 2·10⁷</td><td>tri + dichotomie</td></tr>
<tr><td>k = 10⁶</td><td>10¹²</td><td>≈ 4·10⁷</td><td>tri + dichotomie (×25 000 !)</td></tr>
</table>
${py(`
import math

def recherche_hybride(T, valeurs, c=1.0):
    l, k = len(T), len(valeurs)
    if k <= c * math.log2(max(l, 2)):        # peu de recherches : on ne trie pas
        return [x in T for x in valeurs]           # Θ(k·ℓ)
    S = sorted(T)                                  # Θ(ℓ log ℓ)
    return [dichotomie(S, x) != -1 for x in valeurs]   # Θ(k log ℓ)
`)}
${box("key", "Le seuil c se détermine expérimentalement", "<p>La constante <code>c</code> dépend des constantes cachées des deux algorithmes (le tri natif est en C, très rapide). On la calibre avec la méthodologie du TD 1 : mesurer T₁ et T₂ pour plusieurs (ℓ, k) et repérer le point de croisement.</p>")}
${box("tip", "Pour aller plus loin", "<p>Une <strong>table de hachage</strong> (<code>set(T)</code>) se construit en Θ(ℓ) en moyenne et répond en Θ(1) en moyenne → <strong>Θ(ℓ + k)</strong>. Encore mieux, au prix de Θ(ℓ) de mémoire : nouvel exemple de compromis espace / temps.</p>")}`
        }
      ],
      retenir: [
        "Non trié : Θ(1) au mieux, Θ(n) au pire et en moyenne — optimal.",
        "Trié : dichotomie Θ(log n) au pire, nécessite l'accès direct.",
        "Flottants : comparer avec une tolérance ε.",
        "Booléens triés : présence de True/False en Θ(1) en regardant une extrémité.",
        "k recherches : Θ(kℓ) vs Θ((ℓ+k) log ℓ) → trier si k ≳ log ℓ ; seuil à calibrer expérimentalement.",
        "Hachage : Θ(ℓ + k) en moyenne."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "matrices",
      title: "Matrices : séquentiel et parallèle",
      short: "Somme et produit de matrices réelles / booléennes, mémoire partagée vs distribuée.",
      td: ["TD 2 – Ex 3.1", "TD 2 – Ex 3.2"],
      lead: "Somme et produit de matrices sont parfaits pour illustrer les complexités polynomiales… et pour introduire le parallélisme.",
      sections: [
        {
          id: "somme",
          title: "Somme de matrices",
          html: `
${py(`
def somme_mat(A, B):             # A, B de taille n × m  →  Θ(n·m)
    n, m = len(A), len(A[0])
    return [[A[i][j] + B[i][j] for j in range(m)] for i in range(n)]

def ou_mat(A, B):                # version booléenne : OU logique, même coût
    n, m = len(A), len(A[0])
    return [[A[i][j] or B[i][j] for j in range(m)] for i in range(n)]
`)}
<ul>
<li><strong>Θ(n·m)</strong>, soit Θ(n²) pour des matrices carrées, dans <strong>tous les cas</strong> (réelles ou booléennes).</li>
<li>C'est <strong>optimal</strong> : il faut au minimum écrire les n·m cases du résultat.</li>
<li>Attention : Θ(n²) en fonction de n, mais <strong>linéaire en la taille de l'entrée</strong> (N = n² cases).</li>
</ul>`
        },
        {
          id: "produit",
          title: "Produit de matrices",
          html: `
${py(`
def produit_mat(A, B):           # (n × m) · (m × p)  →  Θ(n·m·p)
    n, m, p = len(A), len(B), len(B[0])
    C = [[0.0] * p for _ in range(n)]
    for i in range(n):
        for j in range(p):
            for k in range(m):
                C[i][j] += A[i][k] * B[k][j]
    return C
`)}
<ul>
<li>Trois boucles imbriquées → <strong>Θ(n·m·p)</strong>, soit <strong>Θ(n³)</strong> pour des matrices carrées, dans tous les cas.</li>
<li>Algorithme de <strong>Strassen</strong> : 7 produits de blocs au lieu de 8 → T(n) = 7T(n/2) + Θ(n²) → <strong>Θ(n^log₂7) ≈ Θ(n^2,81)</strong>. Les meilleurs algorithmes théoriques sont autour de n^2,37. Borne inférieure triviale : Ω(n²).</li>
<li>Astuce pratique : l'ordre de boucles <strong>i-k-j</strong> est plus rapide (accès mémoire contigus, meilleure utilisation du cache) sans changer la complexité.</li>
</ul>
<h3>Produit booléen</h3>
${py(`
def produit_bool(A, B):          # C[i][j] = OU_k (A[i][k] ET B[k][j])
    n = len(A)
    C = [[False] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            for k in range(n):
                if A[i][k] and B[k][j]:
                    C[i][j] = True
                    break        # inutile de continuer : le OU vaut déjà True
    return C
`)}
<ul>
<li><strong>Pire cas</strong> : Θ(n³) (ex : matrices nulles, on ne sort jamais tôt).</li>
<li><strong>Meilleur cas</strong> : Θ(n²) (ex : matrices pleines de True, on sort dès k = 0 pour chaque case).</li>
<li>Avec des mots machine de w bits (bitsets), on traite w cases à la fois → Θ(n³ / w).</li>
</ul>`
        },
        {
          id: "partagee",
          title: "Parallélisme à mémoire partagée",
          html: `
<p>On dispose de <strong>p cœurs</strong> qui accèdent à la <strong>même mémoire</strong> (multi-cœur classique, threads, OpenMP).</p>
<ul>
<li><strong>Somme</strong> : on répartit les n lignes entre les p cœurs (n/p lignes chacun). Chaque case du résultat est indépendante → aucun conflit d'écriture. Temps : <strong>Θ(n²/p)</strong>.</li>
<li><strong>Produit</strong> : chaque cœur calcule un bloc de n/p lignes de C. Lectures partagées de A et B sans problème, écritures disjointes. Temps : <strong>Θ(n³/p)</strong>.</li>
<li>Avec p = n² processeurs (un par case) : somme en <strong>Θ(1)</strong>, produit en <strong>Θ(n)</strong>.</li>
<li>Avec p = n³ processeurs : tous les produits A[i][k]·B[k][j] en Θ(1), puis somme des n termes par <strong>réduction en arbre</strong> → <strong>Θ(log n)</strong>.</li>
</ul>
${box("warn", "Limites", "<p>Le partage de la mémoire crée des goulots d'étranglement (bande passante, cache). Si plusieurs cœurs écrivent dans la <strong>même</strong> case (ex : découper la boucle k), il faut des verrous ou des réductions → surcoût.</p>")}`
        },
        {
          id: "distribuee",
          title: "Parallélisme à mémoire distribuée",
          html: `
<p>Chaque nœud a sa <strong>propre mémoire</strong> ; les données s'échangent par <strong>messages</strong> (réseau, MPI). Le coût total = <strong>calcul + communications</strong>.</p>
<ul>
<li><strong>Somme</strong> : si A et B sont distribuées avec le <strong>même découpage</strong>, chaque nœud somme ses blocs sans communiquer → Θ(n²/p). Sinon, il faut d'abord redistribuer → Θ(n²) données à transférer.</li>
<li><strong>Produit</strong> : pour calculer ses lignes de C, un nœud a besoin de <strong>toute la matrice B</strong> (ou de la faire circuler). Calcul Θ(n³/p), mais communications Θ(n²) par nœud dans l'approche naïve.</li>
<li>Algorithmes de <strong>Cannon</strong> / <strong>Fox</strong> : grille √p × √p, blocs qui « tournent » entre voisins → calcul Θ(n³/p), communications Θ(n²/√p) par nœud.</li>
</ul>
<h3>Mesurer l'efficacité d'un algorithme parallèle</h3>
<span class="formula">Accélération S(p) = T(1) / T(p)     Efficacité E(p) = S(p) / p</span>
<span class="formula">Loi d'Amdahl : S(p) ≤ 1 / ((1 − f) + f / p)   où f = fraction parallélisable</span>
<p>Exemple : si 90 % du code est parallélisable, l'accélération ne dépassera <strong>jamais 10</strong>, même avec une infinité de cœurs.</p>`
        }
      ],
      retenir: [
        "Somme n×m : Θ(nm), optimal, réelle comme booléenne.",
        "Produit naïf : Θ(n³) ; Strassen Θ(n^2,81) ; borne inférieure Ω(n²).",
        "Produit booléen avec arrêt anticipé : meilleur Θ(n²), pire Θ(n³).",
        "Mémoire partagée, p cœurs : somme Θ(n²/p), produit Θ(n³/p) ; avec n³ processeurs, produit en Θ(log n) par réduction.",
        "Mémoire distribuée : ajouter le coût des communications ; Cannon/Fox sur grille √p×√p.",
        "Accélération S = T₁/Tₚ, efficacité S/p, loi d'Amdahl."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "files",
      title: "Files et files de priorité",
      short: "Enfiler, défiler, tête, vacuité : complexités selon l'implantation (liste, tableau circulaire, tas).",
      td: ["TD 2 – Ex 5"],
      lead: "Le TD demande les complexités des opérations sur les files, et surtout d'expliquer les choix d'implantation qui permettent de les obtenir.",
      sections: [
        {
          id: "fifo",
          title: "La file classique (FIFO)",
          html: `
<p>Premier entré, premier sorti. Quatre opérations : <strong>enfiler</strong> (ajout en queue), <strong>défiler</strong> (retrait en tête), <strong>tête</strong> (consultation), <strong>estVide</strong>.</p>
<h3>Implantation 1 : liste chaînée avec pointeurs de tête ET de queue</h3>
${py(`
class Maillon:
    def __init__(self, val):
        self.val = val
        self.suiv = None

class File:
    def __init__(self):
        self.tete = None
        self.queue = None

    def est_vide(self):           # Θ(1)
        return self.tete is None

    def enfiler(self, x):         # Θ(1) grâce au pointeur de queue
        m = Maillon(x)
        if self.queue is None:
            self.tete = m
        else:
            self.queue.suiv = m
        self.queue = m

    def defiler(self):            # Θ(1)
        x = self.tete.val
        self.tete = self.tete.suiv
        if self.tete is None:
            self.queue = None
        return x

    def premier(self):            # Θ(1)
        return self.tete.val
`)}
<h3>Implantation 2 : tableau circulaire</h3>
<p>Un tableau de capacité N, un indice <code>debut</code> et une <code>taille</code>. Enfiler écrit en <code>(debut + taille) % N</code>, défiler avance <code>debut = (debut + 1) % N</code>. Toutes les opérations sont en <strong>Θ(1)</strong> (Θ(1) <em>amorti</em> si on double la capacité quand c'est plein).</p>
${box("warn", "Mauvaise implantation", "<p>Une <code>list</code> Python avec <code>append</code> + <code>pop(0)</code> : défiler coûte <strong>Θ(n)</strong> (tous les éléments sont décalés). Sans pointeur de queue, une liste chaînée a un enfilement en Θ(n). En Python, utiliser <code>collections.deque</code>.</p>")}`
        },
        {
          id: "priorite",
          title: "La file de priorité",
          html: `
<p>On défile toujours l'élément de <strong>plus haute priorité</strong> (par exemple la plus petite clé).</p>
<table>
<tr><th>Implantation</th><th>Enfiler</th><th>Défiler</th><th>Tête</th><th>Vide ?</th></tr>
<tr><td>Liste / tableau <strong>non trié</strong></td><td>Θ(1)</td><td>Θ(n)</td><td>Θ(n)*</td><td>Θ(1)</td></tr>
<tr><td>Liste / tableau <strong>trié</strong></td><td>Θ(n)</td><td>Θ(1)</td><td>Θ(1)</td><td>Θ(1)</td></tr>
<tr><td><strong>Tas binaire</strong></td><td>Θ(log n)</td><td>Θ(log n)</td><td>Θ(1)</td><td>Θ(1)</td></tr>
<tr><td>ABR équilibré</td><td>Θ(log n)</td><td>Θ(log n)</td><td>Θ(log n) ou Θ(1)**</td><td>Θ(1)</td></tr>
</table>
<p style="font-size:14px;color:var(--muted)">* Θ(1) si on maintient un pointeur vers le min, mais défiler reste Θ(n) pour retrouver le nouveau min. ** Θ(1) si on garde un pointeur vers le min.</p>
<p>Le tas offre le <strong>meilleur compromis</strong> : aucune opération n'est linéaire. Pour n opérations : Θ(n log n) avec un tas, contre Θ(n²) avec une liste.</p>`
        },
        {
          id: "tas",
          title: "Le tas binaire en détail",
          html: `
<p>Un <strong>tas-min</strong> est un arbre binaire <strong>presque complet</strong> où chaque nœud est ≤ à ses enfants. Il est stocké dans un <strong>tableau</strong> sans pointeur :</p>
<span class="formula">parent(i) = (i − 1) // 2     gauche(i) = 2i + 1     droite(i) = 2i + 2</span>
${py(`
def enfiler(tas, x):             # Θ(log n) : percolation vers le haut
    tas.append(x)
    i = len(tas) - 1
    while i > 0 and tas[(i - 1) // 2] > tas[i]:
        p = (i - 1) // 2
        tas[i], tas[p] = tas[p], tas[i]
        i = p

def defiler(tas):                # Θ(log n) : percolation vers le bas
    racine = tas[0]
    tas[0] = tas[-1]
    tas.pop()
    i, n = 0, len(tas)
    while True:
        g, d, m = 2 * i + 1, 2 * i + 2, i
        if g < n and tas[g] < tas[m]: m = g
        if d < n and tas[d] < tas[m]: m = d
        if m == i:
            break
        tas[i], tas[m] = tas[m], tas[i]
        i = m
    return racine
`)}
<ul>
<li>Hauteur d'un arbre presque complet : ⌊log₂ n⌋ → percolations en <strong>Θ(log n)</strong>.</li>
<li>Tête = <code>tas[0]</code> → <strong>Θ(1)</strong>.</li>
<li>Construire un tas à partir de n éléments : <strong>Θ(n)</strong> (et non n log n) avec la méthode « tamiser depuis le bas ».</li>
<li>En Python : module <code>heapq</code>.</li>
</ul>`
        },
        {
          id: "hierarchique",
          title: "Files hiérarchiques",
          html: `
<p>Quand le nombre de priorités possibles est <strong>fini et petit</strong> (K niveaux : urgent / normal / bas…), on utilise une <strong>file hiérarchique</strong> : un tableau de K files FIFO, une par niveau.</p>
<ul>
<li><strong>Enfiler</strong> : on ajoute dans la file du niveau de priorité → <strong>Θ(1)</strong>.</li>
<li><strong>Défiler</strong> / <strong>tête</strong> : on cherche la première file non vide en partant du niveau le plus prioritaire → <strong>Θ(K)</strong>, donc Θ(1) si K est une constante.</li>
<li><strong>Vacuité</strong> : Θ(1) en maintenant un compteur global d'éléments.</li>
<li>Bonus : à priorité égale, l'ordre d'arrivée (FIFO) est respecté, ce que le tas ne garantit pas.</li>
</ul>
${box("tip", "Exemple concret", "<p>Ordonnanceur de processus d'un système d'exploitation, gestion des urgences à l'hôpital, file d'impression avec impressions prioritaires, algorithme de Dijkstra avec poids entiers bornés (« bucket queue »).</p>")}`
        }
      ],
      retenir: [
        "File FIFO : toutes les opérations en Θ(1) avec liste chaînée + pointeurs tête/queue, ou tableau circulaire.",
        "list.pop(0) en Python est en Θ(n) : utiliser collections.deque.",
        "File de priorité non triée : enfiler Θ(1), défiler Θ(n). Triée : enfiler Θ(n), défiler Θ(1).",
        "Tas binaire : enfiler et défiler Θ(log n), tête Θ(1), construction Θ(n) ; stocké dans un tableau.",
        "File hiérarchique à K niveaux : enfiler Θ(1), défiler Θ(K)."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "bits-pascal",
      title: "Espace vs temps : nombre de bits et triangle de Pascal",
      short: "Compter les bits à 1 en Θ(log p), pré-calculer le triangle de Pascal.",
      td: ["TD 3 – Ex 1", "TD 3 – Ex 2"],
      lead: "Deux exercices pour comprendre qu'une bonne représentation des données — ou un pré-calcul — change radicalement la complexité.",
      sections: [
        {
          id: "naif",
          title: "Compter les bits à 1 : approches simples",
          html: `
<p>On veut le nombre de bits à 1 (« poids de Hamming », <em>popcount</em>) d'un mot de <strong>p bits</strong>.</p>
${cc(`
// Approche naïve : Θ(p) — on teste les p bits un par un
int popcount_naif(uint32_t x) {
    int c = 0;
    for (int i = 0; i < 32; i++) {
        c += x & 1;      // bit de poids faible
        x >>= 1;         // décalage à droite
    }
    return c;
}

// Astuce de Kernighan : Θ(nombre de bits à 1) — x & (x-1) efface le 1 le plus à droite
int popcount_kernighan(uint32_t x) {
    int c = 0;
    while (x) {
        x &= x - 1;
        c++;
    }
    return c;
}
`)}
<p>Kernighan est meilleur en moyenne, mais reste en <strong>Θ(p)</strong> au pire cas (mot plein de 1).</p>`
        },
        {
          id: "logp",
          title: "La solution en Θ(log p) : diviser pour régner dans un registre",
          html: `
<p>Idée : faire <strong>toutes les additions en parallèle</strong> à l'intérieur du mot, avec des masques. On additionne les bits deux à deux, puis les paires deux à deux, puis les quadruplets… La largeur des champs <strong>double</strong> à chaque étape → <strong>log₂ p étapes</strong>, chacune en Θ(1) (quelques opérations sur le mot entier).</p>
${cc(`
uint32_t popcount_log(uint32_t x) {
    x = (x & 0x55555555) + ((x >> 1)  & 0x55555555);  // 16 champs de 2 bits
    x = (x & 0x33333333) + ((x >> 2)  & 0x33333333);  //  8 champs de 4 bits
    x = (x & 0x0F0F0F0F) + ((x >> 4)  & 0x0F0F0F0F);  //  4 champs de 8 bits
    x = (x & 0x00FF00FF) + ((x >> 8)  & 0x00FF00FF);  //  2 champs de 16 bits
    x = (x & 0x0000FFFF) + ((x >> 16) & 0x0000FFFF);  //  1 champ de 32 bits
    return x;
}
`)}
<table>
<tr><th>Masque</th><th>Motif binaire</th><th>Rôle</th></tr>
<tr><td>0x55555555</td><td>0101…0101</td><td>bits pairs → somme de chaque paire de bits</td></tr>
<tr><td>0x33333333</td><td>0011…0011</td><td>somme de 2 champs de 2 bits</td></tr>
<tr><td>0x0F0F0F0F</td><td>00001111…</td><td>somme de 2 champs de 4 bits</td></tr>
</table>
${sol("Exemple pas à pas sur 8 bits : x = 1101 0110 (5 bits à 1)", "<p>Étape 1 (paires) : 11|01|01|10 → 10|01|01|01 (2,1,1,1).<br>Étape 2 (quadruplets) : 10+01 = 0011 (3), 01+01 = 0010 (2) → 0011 0010.<br>Étape 3 (octet) : 3 + 2 = 0000 0101 = <strong>5</strong>. ✔ 3 étapes = log₂ 8.</p>")}
${box("key", "Pourquoi Θ(log p) ?", "<p>Pour p bits, il y a log₂ p étapes ; chaque étape fait un nombre <strong>constant</strong> d'opérations (2 ET, 1 décalage, 1 addition) sur le mot entier, chacune en Θ(1) dans le modèle du processeur. Total : <strong>Θ(log p)</strong>. Les masques sont des constantes pré-calculées.</p>")}
<h3>La version « table » : le compromis espace / temps</h3>
<p>On pré-calcule une table <code>T[256]</code> donnant le popcount de chaque octet. Un mot de p bits = p/8 octets → <strong>p/8 accès à la table</strong>. On paie Θ(2⁸) d'espace pour gagner un facteur 8. Avec une table de 2¹⁶ entrées : p/16 accès, mais 64 Ko de mémoire. Les processeurs modernes ont en plus une instruction matérielle <code>POPCNT</code>.</p>`
        },
        {
          id: "pascal",
          title: "Triangle de Pascal : structure de données",
          html: `
<span class="formula">C(i, 0) = C(i, i) = 1     C(i, j) = C(i−1, j−1) + C(i−1, j)</span>
<p>Structure : un <strong>tableau triangulaire</strong> (tableau de lignes, la ligne i ayant i+1 cases) → on ne gaspille pas la moitié d'une matrice carrée. Espace : 1 + 2 + … + (N+1) = <strong>(N+1)(N+2)/2 = Θ(N²)</strong>.</p>
${py(`
class Pascal:
    def __init__(self, N):                 # Θ(N²) : optimal
        self.T = []
        for i in range(N + 1):
            ligne = [1] * (i + 1)
            for j in range(1, i):
                ligne[j] = self.T[i - 1][j - 1] + self.T[i - 1][j]
            self.T.append(ligne)

    def C(self, n, k):                     # Θ(1)
        return self.T[n][k]
`)}
<ul>
<li>Initialisation : chaque case est calculée en <strong>Θ(1)</strong> (une addition) à partir de la ligne précédente → <strong>Θ(N²)</strong>.</li>
<li>C'est <strong>optimal</strong> : la structure contient Θ(N²) cases, il faut au moins les écrire toutes.</li>
<li>Variante mémoire : un tableau 1D où C(i, j) est à l'indice <code>i(i+1)/2 + j</code>.</li>
</ul>`
        },
        {
          id: "comparaison",
          title: "Avec ou sans structure : q utilisations",
          html: `
<p>Le TD demande de comparer un programme qui utilise <strong>k fois</strong> des coefficients binomiaux (on note ici ce nombre <strong>q</strong> pour ne pas confondre avec le k de C(n, k)), avec n ≤ N :</p>
<table>
<tr><th>Méthode</th><th>Pré-calcul</th><th>Par requête</th><th>Total pour q requêtes</th><th>Espace</th></tr>
<tr><td>Récursion naïve</td><td>—</td><td>Θ(C(n,k)) jusqu'à Θ(2ⁿ/√n)</td><td>exponentiel</td><td>Θ(n) (pile)</td></tr>
<tr><td>Formule multiplicative</td><td>—</td><td>Θ(min(k, n−k)) = O(N)</td><td><strong>O(q · N)</strong></td><td>Θ(1)</td></tr>
<tr><td>Triangle de Pascal</td><td>Θ(N²)</td><td>Θ(1)</td><td><strong>Θ(N² + q)</strong></td><td>Θ(N²)</td></tr>
</table>
<p>Le triangle est rentable dès que <code>q · N &gt; N² + q</code>, c'est-à-dire quand <strong>q dépasse N</strong> environ. Au prix d'une mémoire Θ(N²) : c'est le <strong>compromis espace / temps</strong>.</p>
${box("warn", "Dépassement de capacité", "<p>Les coefficients binomiaux grandissent vite : C(67, 33) dépasse 2⁶³. En C/C++ avec des entiers 64 bits, le triangle n'est exact que jusqu'à N ≈ 66. Python n'a pas ce problème, mais les additions de très grands entiers ne sont plus en Θ(1).</p>")}`
        }
      ],
      retenir: [
        "Popcount naïf Θ(p) ; Kernighan Θ(nombre de 1) ; méthode des masques Θ(log p).",
        "Masques 0x5555…, 0x3333…, 0x0F0F… : on additionne des champs dont la largeur double à chaque étape.",
        "Table pré-calculée de 256 entrées : p/8 accès, compromis espace/temps.",
        "Triangle de Pascal : stockage triangulaire Θ(N²), initialisation Θ(N²) optimale, requête Θ(1).",
        "q requêtes : O(qN) sans structure vs Θ(N² + q) avec → rentable quand q ≳ N."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "structures",
      title: "Structures linéaires et arbres binaires de recherche",
      short: "Tableau statique vs liste chaînée, triés ou non ; ABR et le piège des données triées.",
      td: ["TD 3 – Ex 3", "TD 3 – Ex 4"],
      lead: "Le choix de la structure de données détermine le coût de chaque opération. Le TD demande l'espace et le temps pour l'ajout, la suppression et l'accès.",
      sections: [
        {
          id: "non-tries",
          title: "Données non triées",
          html: `
<table>
<tr><th>Opération</th><th>Tableau statique</th><th>Liste chaînée</th></tr>
<tr><td>Espace</td><td>Θ(N) (capacité fixée à l'avance, même si n &lt; N)</td><td>Θ(n) + 1 pointeur par élément</td></tr>
<tr><td>Ajout</td><td>Θ(1) en fin (s'il reste de la place)</td><td>Θ(1) en tête</td></tr>
<tr><td>Accès au i-ème</td><td><strong>Θ(1)</strong> (accès direct)</td><td>Θ(i) → Θ(n)</td></tr>
<tr><td>Recherche d'une valeur</td><td>Θ(n)</td><td>Θ(n)</td></tr>
<tr><td>Suppression d'une valeur</td><td>Θ(n) pour la trouver, puis Θ(1) en la remplaçant par le dernier élément</td><td>Θ(n) pour la trouver, puis Θ(1) pour décrocher le maillon</td></tr>
</table>
${box("tip", "Astuce de la suppression en Θ(1)", "<p>Dans un tableau <strong>non trié</strong>, l'ordre n'a pas d'importance : pour supprimer T[i], on écrit <code>T[i] = T[n−1]</code> et on décrémente n. Pas besoin de décaler !</p>")}`
        },
        {
          id: "tries",
          title: "Données triées",
          html: `
<table>
<tr><th>Opération</th><th>Tableau trié</th><th>Liste chaînée triée</th></tr>
<tr><td>Recherche</td><td><strong>Θ(log n)</strong> par dichotomie</td><td>Θ(n) (pas d'accès direct → pas de dichotomie)</td></tr>
<tr><td>Ajout</td><td>Θ(log n) pour trouver la place + <strong>Θ(n) de décalage</strong> → Θ(n)</td><td>Θ(n) pour trouver la place + Θ(1) d'insertion → Θ(n)</td></tr>
<tr><td>Suppression</td><td>Θ(log n) + Θ(n) de décalage → Θ(n)</td><td>Θ(n) + Θ(1) → Θ(n)</td></tr>
<tr><td>Accès au i-ème</td><td>Θ(1)</td><td>Θ(n)</td></tr>
<tr><td>Min / Max</td><td>Θ(1) (T[0], T[n−1])</td><td>Θ(1) min (tête) ; max Θ(1) si pointeur de queue</td></tr>
</table>
${box("key", "Le dilemme", "<p>Le tableau trié cherche vite (log n) mais insère lentement (décalages). La liste chaînée insère vite <em>une fois la place trouvée</em> mais cherche lentement. <strong>Aucune des deux</strong> n'offre tout en log n : c'est la motivation des <strong>arbres binaires de recherche</strong>.</p>")}`
        },
        {
          id: "abr",
          title: "Arbres binaires de recherche (ABR)",
          html: `
${box("def", "Définition", "<p>Un ABR est un arbre binaire où, pour chaque nœud de clé x : toutes les clés du sous-arbre <strong>gauche</strong> sont &lt; x et toutes celles du sous-arbre <strong>droit</strong> sont &gt; x.</p>")}
${py(`
class Noeud:
    def __init__(self, cle):
        self.cle = cle
        self.g = None
        self.d = None

def rechercher(a, x):            # Θ(h)
    while a is not None and a.cle != x:
        a = a.g if x < a.cle else a.d
    return a is not None

def inserer(a, x):               # Θ(h)
    if a is None:
        return Noeud(x)
    if x < a.cle:
        a.g = inserer(a.g, x)
    elif x > a.cle:
        a.d = inserer(a.d, x)
    return a
`)}
<ul>
<li>Recherche, ajout, suppression : <strong>Θ(h)</strong> où h est la <strong>hauteur</strong> de l'arbre.</li>
<li>⌊log₂ n⌋ ≤ h ≤ n − 1.</li>
<li>Arbre construit à partir de données <strong>aléatoires</strong> : hauteur moyenne Θ(log n) → opérations en <strong>Θ(log n) en moyenne</strong>.</li>
<li>Espace : n nœuds × (clé + 2 pointeurs) → Θ(n).</li>
<li>Parcours <strong>infixe</strong> (gauche, racine, droite) → les clés <strong>triées</strong> en Θ(n).</li>
</ul>
<h3>Suppression : 3 cas</h3>
<ol>
<li><strong>Feuille</strong> : on la retire.</li>
<li><strong>Un seul fils</strong> : on remplace le nœud par son fils.</li>
<li><strong>Deux fils</strong> : on remplace la clé par celle du <strong>successeur</strong> (minimum du sous-arbre droit) — ou du prédécesseur — puis on supprime ce successeur (qui a au plus un fils).</li>
</ol>`
        },
        {
          id: "abr-tries",
          title: "Le piège : insérer des données triées",
          html: `
<p>Si on insère 1, 2, 3, …, n dans cet ordre, chaque nouvelle clé va à droite de la précédente : l'arbre <strong>dégénère en liste</strong> (un « peigne »). Hauteur h = n − 1.</p>
<ul>
<li>Chaque opération devient <strong>Θ(n)</strong>.</li>
<li>Construire l'arbre coûte 0 + 1 + … + (n−1) = <strong>Θ(n²)</strong>.</li>
<li>Même problème avec des données triées à l'envers.</li>
</ul>
${box("key", "Les parades", "<ul><li><strong>Arbres auto-équilibrés</strong> (AVL, rouge-noir) : rotations après chaque modification → h = Θ(log n) <strong>garanti</strong>, toutes les opérations en Θ(log n) au pire.</li><li><strong>Mélanger</strong> les données avant insertion → on retrouve le cas moyen Θ(log n).</li><li>Si toutes les données triées sont connues d'avance : construire l'arbre <strong>équilibré directement</strong> en prenant la médiane comme racine, récursivement → <strong>Θ(n)</strong>.</li></ul>")}
${py(`
def abr_depuis_trie(T, g, d):    # Θ(n), arbre de hauteur ⌊log2 n⌋
    if g > d:
        return None
    m = (g + d) // 2
    a = Noeud(T[m])
    a.g = abr_depuis_trie(T, g, m - 1)
    a.d = abr_depuis_trie(T, m + 1, d)
    return a
`)}
<table>
<tr><th>Structure</th><th>Recherche</th><th>Ajout</th><th>Suppression</th></tr>
<tr><td>ABR moyen (données aléatoires)</td><td>Θ(log n)</td><td>Θ(log n)</td><td>Θ(log n)</td></tr>
<tr><td>ABR pire cas (données triées)</td><td>Θ(n)</td><td>Θ(n)</td><td>Θ(n)</td></tr>
<tr><td>AVL / rouge-noir</td><td>Θ(log n)</td><td>Θ(log n)</td><td>Θ(log n)</td></tr>
</table>`
        }
      ],
      retenir: [
        "Tableau : accès Θ(1) ; liste chaînée : accès Θ(n).",
        "Non trié : ajout Θ(1), recherche Θ(n), suppression Θ(n) (dont Θ(1) une fois trouvé).",
        "Tableau trié : recherche Θ(log n) mais ajout/suppression Θ(n) à cause des décalages.",
        "Liste triée : tout en Θ(n), pas de dichotomie possible.",
        "ABR : opérations en Θ(h) ; h = Θ(log n) en moyenne, mais h = n−1 si on insère des données triées.",
        "AVL / rouge-noir garantissent Θ(log n) ; depuis un tableau trié, on peut construire un ABR équilibré en Θ(n)."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "dynamique",
      title: "Programmation dynamique : chemin optimal et Fibonacci",
      short: "Mémoïsation, tabulation, chemin de coût minimal dans une grille, Fibonacci sous toutes ses formes.",
      td: ["TD 3 – Ex 5", "TD 3 – Ex 6"],
      lead: "La programmation dynamique transforme des algorithmes exponentiels en algorithmes polynomiaux en mémorisant les résultats des sous-problèmes.",
      sections: [
        {
          id: "principe",
          title: "Le principe",
          html: `
${box("def", "Programmation dynamique", "<p>Méthode applicable quand un problème possède :</p><ol><li>une <strong>sous-structure optimale</strong> : la solution optimale se construit à partir de solutions optimales de sous-problèmes ;</li><li>des <strong>sous-problèmes qui se chevauchent</strong> : les mêmes sous-problèmes reviennent plusieurs fois.</li></ol><p>On calcule chaque sous-problème <strong>une seule fois</strong> et on stocke le résultat.</p>")}
<table>
<tr><th>Approche</th><th>Principe</th><th>Avantage</th></tr>
<tr><td><strong>Mémoïsation</strong> (descendante, top-down)</td><td>récursion + cache (dictionnaire) : on vérifie si le résultat est déjà connu</td><td>proche de la formule, ne calcule que le nécessaire</td></tr>
<tr><td><strong>Tabulation</strong> (ascendante, bottom-up)</td><td>on remplit un tableau des petits sous-problèmes vers les grands</td><td>pas de récursion, mémoire souvent réductible</td></tr>
</table>
<p>Complexité typique : <strong>(nombre de sous-problèmes) × (coût pour en résoudre un)</strong>.</p>`
        },
        {
          id: "chemin",
          title: "Chemin optimal dans un tableau (Ex 5)",
          html: `
<p>Tableau T de ℓ lignes et c colonnes. Un chemin prend <strong>une case par ligne</strong>, de la ligne 0 à la ligne ℓ−1, et passe de la colonne j à une colonne j' avec <strong>|j' − j| ≤ 1</strong> (en bas à gauche, en bas, en bas à droite). Le coût est la somme des cases. On cherche le chemin de <strong>coût minimal</strong>.</p>
<h3>Force brute</h3>
<p>c choix de départ, puis jusqu'à 3 choix par ligne → jusqu'à c · 3^(ℓ−1) chemins, chacun de longueur ℓ → <strong>exponentiel</strong>.</p>
<h3>Récurrence de programmation dynamique</h3>
<span class="formula">M[0][j] = T[0][j]       M[i][j] = T[i][j] + min( M[i−1][j−1], M[i−1][j], M[i−1][j+1] )</span>
<p>(en ignorant les colonnes hors du tableau). Réponse : <code>min_j M[ℓ−1][j]</code>.</p>
${py(`
def chemin_optimal(T):
    l, c = len(T), len(T[0])
    M = [[0] * c for _ in range(l)]
    P = [[0] * c for _ in range(l)]          # prédécesseur, pour reconstruire le chemin
    M[0] = T[0][:]
    for i in range(1, l):
        for j in range(c):
            best = j
            for jj in (j - 1, j + 1):
                if 0 <= jj < c and M[i - 1][jj] < M[i - 1][best]:
                    best = jj
            M[i][j] = T[i][j] + M[i - 1][best]
            P[i][j] = best
    # reconstruction en remontant
    j = min(range(c), key=lambda x: M[l - 1][x])
    cout = M[l - 1][j]
    chemin = [j]
    for i in range(l - 1, 0, -1):
        j = P[i][j]
        chemin.append(j)
    return cout, chemin[::-1]
`)}
<ul>
<li>ℓ × c sous-problèmes, chacun résolu en Θ(1) (min de 3 valeurs) → <strong>Θ(ℓ · c)</strong> en temps.</li>
<li>Espace Θ(ℓ · c) pour reconstruire le chemin ; <strong>Θ(c)</strong> (deux lignes) si on ne veut que le coût.</li>
<li>C'est optimal : il faut lire les ℓ · c cases.</li>
</ul>
${sol("Exemple à la main : T = [[3,1,4],[1,5,9],[2,6,5]]", "<p>Ligne 0 : M = [3, 1, 4]<br>Ligne 1 : [1+min(3,1), 5+min(3,1,4), 9+min(1,4)] = [2, 6, 10]<br>Ligne 2 : [2+min(2,6), 6+min(2,6,10), 5+min(6,10)] = [4, 8, 11]<br>Coût minimal = <strong>4</strong>, chemin : colonne 1 → 0 → 0 (cases 1 + 1 + 2).</p>")}`
        },
        {
          id: "fibo",
          title: "Fibonacci (Ex 6)",
          html: `
<span class="formula">F(0) = 0,  F(1) = 1,  F(n) = F(n−1) + F(n−2)</span>
<h3>Récursion multiple (double) — exponentielle</h3>
${py(`
def fib_double(n):               # T(n) = T(n-1) + T(n-2) + Θ(1)  →  Θ(φⁿ)
    if n < 2:
        return n
    return fib_double(n - 1) + fib_double(n - 2)
`)}
<ul>
<li>Nombre d'appels : 2·F(n+1) − 1 → <strong>Θ(φⁿ)</strong> avec φ = (1+√5)/2 ≈ 1,618. fib_double(40) fait ≈ 330 millions d'appels.</li>
<li>Cause : F(n−2) est recalculé dans F(n−1) <em>et</em> dans F(n) → sous-problèmes qui se chevauchent.</li>
<li>Espace : Θ(n) (profondeur de pile).</li>
</ul>
<h3>Récursion simple — linéaire</h3>
${py(`
def fib_paire(n):                # renvoie (F(n), F(n-1)) : un seul appel récursif → Θ(n)
    if n == 0:
        return (0, 1)            # convention F(-1) = 1
    a, b = fib_paire(n - 1)      # a = F(n-1), b = F(n-2)
    return (a + b, a)

def fib_acc(n, a=0, b=1):        # récursion terminale avec accumulateurs → Θ(n)
    if n == 0:
        return a
    return fib_acc(n - 1, b, a + b)
`)}
<p>T(n) = T(n−1) + Θ(1) → <strong>Θ(n)</strong> en temps, Θ(n) en espace (pile, Python n'optimise pas la récursion terminale).</p>
<h3>Mémoïsation et version itérative</h3>
${py(`
memo = {0: 0, 1: 1}
def fib_memo(n):                 # Θ(n) temps, Θ(n) espace
    if n not in memo:
        memo[n] = fib_memo(n - 1) + fib_memo(n - 2)
    return memo[n]

def fib_iter(n):                 # Θ(n) temps, Θ(1) espace
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a
`)}
<h3>Bonus : Θ(log n) par exponentiation rapide</h3>
<p>(F(n+1), F(n)) s'obtient par la puissance n-ième de la matrice [[1,1],[1,0]] ; l'exponentiation rapide fait Θ(log n) produits de matrices 2×2. Formules du « fast doubling » : F(2k) = F(k)·(2F(k+1) − F(k)) et F(2k+1) = F(k)² + F(k+1)².</p>
<table>
<tr><th>Version</th><th>Temps</th><th>Espace</th></tr>
<tr><td>Récursion double</td><td>Θ(φⁿ)</td><td>Θ(n)</td></tr>
<tr><td>Récursion simple / accumulateurs</td><td>Θ(n)</td><td>Θ(n) (pile)</td></tr>
<tr><td>Mémoïsation</td><td>Θ(n)</td><td>Θ(n)</td></tr>
<tr><td>Itérative</td><td>Θ(n)</td><td>Θ(1)</td></tr>
<tr><td>Exponentiation matricielle</td><td>Θ(log n)</td><td>Θ(1) itératif</td></tr>
</table>
${box("warn", "Nuance", "<p>F(n) a environ 0,694·n bits : avec des entiers en précision arbitraire, les additions ne sont plus en Θ(1). Le modèle Θ(n) suppose des additions à coût constant.</p>")}`
        }
      ],
      retenir: [
        "Programmation dynamique = sous-structure optimale + sous-problèmes qui se chevauchent → on mémorise.",
        "Mémoïsation (top-down, récursion + cache) vs tabulation (bottom-up, tableau).",
        "Chemin optimal : M[i][j] = T[i][j] + min des 3 voisins de la ligne précédente → Θ(ℓ·c) au lieu d'exponentiel.",
        "Fibonacci double récursion : Θ(φⁿ) ; récursion simple / mémo / itératif : Θ(n) ; matrice : Θ(log n).",
        "L'itératif est en Θ(1) d'espace ; la mémoïsation en Θ(n)."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "texte",
      title: "Dictionnaire en arbre et recherche de mot dans un texte",
      short: "Trie (arbre préfixe), ajout / recherche en Θ(m), recherche de motif séquentielle et distribuée.",
      td: ["TD 3 – Ex 7", "TD 3 – Ex 8"],
      lead: "Dernière partie du TD 3 : des structures et algorithmes pour le texte, avec à nouveau la question du parallélisme.",
      sections: [
        {
          id: "trie",
          title: "Dictionnaire basé sur un arbre général (trie)",
          html: `
<p>Un <strong>trie</strong> (arbre préfixe) stocke des mots lettre par lettre : chaque nœud correspond à un <strong>préfixe</strong>, chaque arête à une lettre, et un booléen indique si un mot se termine à ce nœud. Les mots qui partagent un préfixe partagent le même chemin.</p>
${py(`
class NoeudTrie:
    def __init__(self):
        self.fils = {}            # lettre -> NoeudTrie
        self.fin_de_mot = False

class Dictionnaire:
    def __init__(self):
        self.racine = NoeudTrie()

    def ajouter(self, mot):       # Θ(m), m = len(mot)
        n = self.racine
        for lettre in mot:
            if lettre not in n.fils:
                n.fils[lettre] = NoeudTrie()
            n = n.fils[lettre]
        n.fin_de_mot = True

    def contient(self, mot):      # Θ(m) au pire, indépendant du nombre de mots !
        n = self.racine
        for lettre in mot:
            if lettre not in n.fils:
                return False
            n = n.fils[lettre]
        return n.fin_de_mot       # "car" n'est pas un mot si seul "carte" a été ajouté
`)}
${box("exam", "Le point clé", "<p>Le coût d'un ajout ou d'une recherche dépend de la <strong>longueur m du mot</strong>, et <strong>pas du nombre N de mots</strong> dans le dictionnaire. Ne pas oublier de tester <code>fin_de_mot</code> à la fin de la recherche.</p>")}
<h3>Représenter les fils d'un arbre général</h3>
<table>
<tr><th>Représentation</th><th>Accès à un fils</th><th>Espace par nœud</th></tr>
<tr><td>Tableau de σ cases (σ = 26 lettres)</td><td>Θ(1)</td><td>Θ(σ) — beaucoup de cases vides</td></tr>
<tr><td>Liste chaînée « fils gauche / frère droit »</td><td>Θ(σ) au pire</td><td>Θ(1) : 2 pointeurs</td></tr>
<tr><td>Dictionnaire / table de hachage</td><td>Θ(1) en moyenne</td><td>proportionnel au nombre de fils</td></tr>
</table>
<p>Avec la représentation fils-gauche/frère-droit, la recherche coûte <strong>Θ(m · σ)</strong> au pire — toujours indépendant de N.</p>
<h3>Comparaison avec d'autres dictionnaires (N mots de longueur ≤ m)</h3>
<table>
<tr><th>Structure</th><th>Recherche</th></tr>
<tr><td>Liste non triée de mots</td><td>Θ(N · m)</td></tr>
<tr><td>Tableau trié + dichotomie</td><td>Θ(m · log N)</td></tr>
<tr><td>Table de hachage</td><td>Θ(m) en moyenne</td></tr>
<tr><td><strong>Trie</strong></td><td><strong>Θ(m)</strong> (pire cas, avec accès fils en Θ(1))</td></tr>
</table>
<p>Atouts du trie : recherche par <strong>préfixe</strong> (autocomplétion), mots listés dans l'ordre alphabétique par un parcours en profondeur.</p>`
        },
        {
          id: "motif",
          title: "Recherche d'un mot dans un texte (séquentiel)",
          html: `
<p>Texte de longueur <strong>n</strong>, mot (motif) de longueur <strong>m ≤ n</strong>.</p>
${py(`
def present(texte, mot):                 # arrêt à la première occurrence
    n, m = len(texte), len(mot)
    for i in range(n - m + 1):
        j = 0
        while j < m and texte[i + j] == mot[j]:
            j += 1
        if j == m:
            return True
    return False

def occurrences(texte, mot):             # toutes les positions
    n, m = len(texte), len(mot)
    res = []
    for i in range(n - m + 1):
        j = 0
        while j < m and texte[i + j] == mot[j]:
            j += 1
        if j == m:
            res.append(i)
    return res
`)}
<table>
<tr><th>Fonction</th><th>Meilleur cas</th><th>Pire cas</th></tr>
<tr><td>present</td><td>Θ(m) : le mot est au début du texte</td><td>Θ((n − m + 1) · m) = O(n·m)</td></tr>
<tr><td>occurrences</td><td>Θ(n) : la 1ʳᵉ lettre ne correspond jamais</td><td>Θ((n − m + 1) · m) = O(n·m)</td></tr>
</table>
<p>Pire cas typique : texte = « aaaa…a », mot = « aa…ab » : à chaque position, on compare m caractères avant d'échouer.</p>
${box("tip", "Algorithmes plus efficaces", "<ul><li><strong>Knuth-Morris-Pratt</strong> : pré-traitement du motif en Θ(m), puis Θ(n) → <strong>Θ(n + m)</strong> au pire.</li><li><strong>Boyer-Moore</strong> : compare de droite à gauche et saute ; sous-linéaire en pratique.</li><li><strong>Rabin-Karp</strong> : empreinte (hash) glissante → Θ(n + m) en moyenne.</li></ul>")}`
        },
        {
          id: "distribue",
          title: "Version distribuée",
          html: `
<p>On dispose de <strong>p processeurs</strong>. Idée : découper le texte en p blocs d'environ n/p caractères, chaque processeur cherche dans son bloc.</p>
${box("warn", "Le piège des frontières", "<p>Une occurrence peut être <strong>à cheval</strong> sur deux blocs ! Il faut que chaque bloc <strong>déborde de m − 1 caractères</strong> sur le suivant. Pour éviter les doublons, on n'attribue une occurrence qu'au bloc où elle <strong>commence</strong>.</p>")}
<ol>
<li><strong>Distribution</strong> : envoyer à chaque processeur son bloc de n/p + m − 1 caractères (et le mot) → communications Θ(n + p·m) au total.</li>
<li><strong>Calcul local</strong> : naïf en O((n/p + m) · m) par processeur, en parallèle.</li>
<li><strong>Rassemblement</strong> :
  <ul>
  <li>présence : un OU logique des p résultats (réduction) → Θ(log p) en arbre, Θ(p) séquentiellement ;</li>
  <li>liste des occurrences : chaque processeur convertit ses positions locales en positions globales (<code>début_du_bloc + i</code>), puis on concatène les listes → Θ(p + nombre d'occurrences).</li>
  </ul>
</li>
</ol>
<table>
<tr><th>Version</th><th>Temps (naïf, pire cas)</th></tr>
<tr><td>Séquentielle</td><td>O(n · m)</td></tr>
<tr><td>Distribuée sur p processeurs</td><td>O((n/p + m) · m) + communications + Θ(log p)</td></tr>
</table>
<p>L'accélération est proche de p quand <strong>n/p ≫ m</strong> (blocs bien plus longs que le mot) et que les communications sont négligeables. Si m est grand devant n/p, le recouvrement m − 1 domine et le parallélisme perd son intérêt. Pour <code>present</code>, on peut en plus <strong>arrêter tous les processeurs</strong> dès qu'un trouve (meilleur cas amélioré).</p>`
        }
      ],
      retenir: [
        "Trie : un nœud par préfixe + booléen fin_de_mot ; ajout et recherche en Θ(m), indépendants du nombre de mots.",
        "Fils d'un arbre général : tableau de σ cases (accès Θ(1), espace Θ(σ)) ou fils-gauche/frère-droit (accès Θ(σ)).",
        "Recherche naïve de motif : pire cas Θ((n−m+1)·m) ; KMP Θ(n+m).",
        "Distribué : blocs de n/p qui se recouvrent de m−1 caractères ; temps O((n/p+m)·m) + communications + réduction.",
        "Positions globales = début du bloc + position locale ; une occurrence appartient au bloc où elle commence."
      ]
    }
  ];
})();
