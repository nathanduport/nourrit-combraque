/* =========================================================
   MR509 · Modélisation mathématique et statistique (F. Blanchard)
   Configuration de la matière pour le moteur commun (app.js, quiz.js)
   ========================================================= */
window.SITE = {
  key: "mr509",
  name: "MR509 Modélisation",
  prof: "Le prof",
  indexLead: "Chaque leçon reprend un TP du sujet de F. Blanchard, expliqué comme à un enfant : une image simple d'abord, puis les maths, puis le code Python corrigé, les pièges et un résumé.",
  quizLead: "questions sur les 11 TP de MR509 (images, couleurs, géométrie, compression, fractales, son, probabilités, échantillonnage, estimation, tests). Gagne des points, enchaîne les séries, bats tes records.",
  memoPlaceholder: "Filtrer (ex : sépia, rotation, TCL, p-valeur, bootstrap…)",
  home: {
    seed: 2,
    artTitle: "Modélisation",
    artFormula: "p′ = M · p",
    eyebrow: "BUT 3 Informatique · S5 · R509 / R512 · F. Blanchard",
    title: "Les maths, expliquées avec des images.",
    lead: "Tout le sujet de MR509 en 13 leçons : une image n'est qu'un tableau de nombres, une couleur un vecteur, un filtre une matrice. Puis les statistiques : pourquoi un sondage de 30 personnes dit quelque chose de 240, et comment décider avec un test.",
    parts: [
      { title: "Partie 1 · Modélisation mathématique et images", intro: "TP 1 à 7 : l'algèbre linéaire appliquée aux images (couleurs, géométrie, compression), puis fractales, vidéo et son.", ids: ["images", "couleurs", "modeles", "flou", "geometrie", "compression", "quantification", "fractales", "video-son"] },
      { title: "Partie 2 · Statistique inférentielle", intro: "De la Toussaint à Noël : théorèmes limites, échantillonnage, estimation, tests.", ids: ["limites", "echantillonnage", "estimation", "tests"] }
    ],
    method: [
      "Lis une leçon : l'encadré bleu « Expliqué simplement » d'abord",
      "Joue avec le module interactif de la leçon",
      "Refais l'exercice du TP sans regarder, puis ouvre le corrigé",
      "Entraînement ciblé sur la leçon (quiz)",
      "La veille : examen blanc + fiche mémo"
    ],
    side: `<div class="note"><span class="note-title">Sources</span><p>Sujets de TP de F. Blanchard : <a href="https://fredbl.gitlab.io/modmath/" target="_blank" rel="noopener">fredbl.gitlab.io/modmath</a>. Les corrigés Python de ce site sont des propositions, pas les corrigés officiels.</p></div>`,
    after: `<div class="list-head"><h2>Correspondance avec les sujets</h2></div>
      <div class="prose"><table class="ex-table">
        <tr><th>Sujet du prof</th><th>Ce qu'on y fait</th><th>Leçon</th></tr>
        <tr><td><b>TP intro</b></td><td>images en Python, inverse, canaux, extraction, histogrammes</td><td><a href="#/cours/images">1</a></td></tr>
        <tr><td><b>Couleurs</b></td><td>gris, sépia, mélange, masque · HSL, CMYB · flou, bruit, médian</td><td><a href="#/cours/couleurs">2</a>, <a href="#/cours/modeles">3</a>, <a href="#/cours/flou">4</a></td></tr>
        <tr><td><b>Géométrie</b></td><td>miroirs, zoom, rotation, twist, transformation inverse</td><td><a href="#/cours/geometrie">5</a></td></tr>
        <tr><td><b>Compression</b></td><td>bases canonique et adaptée · binarisation, dithering, k-means</td><td><a href="#/cours/compression">6</a>, <a href="#/cours/quantification">7</a></td></tr>
        <tr><td><b>Fractales</b></td><td>dragon de Heighway, fougère de Barnsley</td><td><a href="#/cours/fractales">8</a></td></tr>
        <tr><td><b>Vidéo · Sons</b></td><td>clips image par image, ffmpeg, séquenceur, synthèse, ADSR, temps réel</td><td><a href="#/cours/video-son">9</a></td></tr>
        <tr><td><b>Convergence de v.a.</b></td><td>loi des grands nombres, TCL, ivrogne</td><td><a href="#/cours/limites">10</a></td></tr>
        <tr><td><b>Échantillonnage</b></td><td>fluctuation, biais, intervalle de fluctuation</td><td><a href="#/cours/echantillonnage">11</a></td></tr>
        <tr><td><b>Estimation</b></td><td>intervalle de confiance, bootstrap</td><td><a href="#/cours/estimation">12</a></td></tr>
        <tr><td><b>Tests</b></td><td>démarche, Student, Shapiro, Pearson, χ², A/B testing</td><td><a href="#/cours/tests">13</a></td></tr>
      </table></div>`
  },
  memo: [
    { t: "Image en Python", head: ["Notion", "À savoir"], rows: [
      ["Image matricielle", "tableau de pixels (≠ vectorielle : svg)"],
      ["Gris", "array 2D, un float ∈ [0,1] par pixel"],
      ["Couleur", "array 3D (h, w, 3) : r, g, b ∈ [0,1]"],
      ["Accès", "img[ligne, colonne] → img[i, j]"],
      ["Gimp", "(colonne, ligne) : l'inverse !"],
      ["Lire / écrire", "plt.imread / plt.imsave"],
      ["Inverse", "p′ = 1 − p sur chaque canal"],
      ["Couleurs RGB 8 bits", "256³ = 16 777 216"]
    ] },
    { t: "Couleurs = vecteurs", head: ["Filtre", "Formule"], rows: [
      ["Transformation linéaire", "p′ = M · p (M matrice 3×3)"],
      ["Gris (luminance)", "0,2126 r + 0,7152 g + 0,0722 b"],
      ["Sépia", "lignes (0,393 0,769 0,189) (0,349 0,686 0,168) (0,272 0,534 0,131)"],
      ["Clamp", "< 0 → 0 ; > 1 → 1"],
      ["Mélange", "α·p₁ + (1 − α)·p₂"],
      ["Masque (multiply)", "(r·rₘ, g·gₘ, b·bₘ)"]
    ] },
    { t: "Modèles de couleur", head: ["Modèle", "À savoir"], rows: [
      ["RGB", "synthèse additive (écran)"],
      ["HSL", "teinte (angle °), saturation, luminosité"],
      ["Coloriser", "RGB→HSL, H := teinte, HSL→RGB"],
      ["CMY", "(C,M,Y) = (1,1,1) − (r,g,b)"],
      ["Noir (K/B)", "b = min(C, M, Y)"],
      ["CMYB", "si b = 1 : c=m=y=0 sinon (C−b, M−b, Y−b)"],
      ["Gradient radial", "L′ = min(L, max(0, 1 − d/r))"]
    ] },
    { t: "Flou et bruit", head: ["Notion", "À savoir"], rows: [
      ["Filtre moyenneur", "moyenne du voisinage carré de demi-largeur s"],
      ["Séparable", "flou horizontal puis vertical"],
      ["Coût naïf / séparé", "(2s+1)² vs 2(2s+1) par pixel"],
      ["Bruit gaussien", "+ N(0, σ²) sur chaque canal"],
      ["Sel et poivre", "pixels noirs et blancs isolés"],
      ["Médian", "valeur du milieu du voisinage trié"],
      ["Le bon couple", "sel & poivre → médian"]
    ] },
    { t: "Géométrie", head: ["Transformation", "Matrice (sur (j − j_C, i − i_C))"], rows: [
      ["Symétrie axe horizontal", "[[1, 0], [0, −1]]"],
      ["Changement d'échelle", "[[λ, 0], [0, λ]]"],
      ["Rotation α", "[[cos α, −sin α], [sin α, cos α]]"],
      ["Twist", "rotation d'angle α = ρ · distance au centre"],
      ["Recentrer", "retirer le centre, transformer, rajouter le centre"],
      ["Trous / moiré", "on parcourt la source (naïf)"],
      ["Solution", "parcourir la destination + transformation inverse"]
    ] },
    { t: "Compression · quantification", head: ["Notion", "À savoir"], rows: [
      ["Luminance", "transcodée de [0,1] vers [−1,1]"],
      ["Paquet", "4 pixels = vecteur de [−1,1]⁴"],
      ["Naïf", "garder le pixel de plus grande |valeur|, ×4"],
      ["Base B′", "(1,1,1,1) (1,1,−1,−1) (1,−1,1,−1) (1,−1,−1,1)"],
      ["Smart", "changer de base, garder 1 coordonnée, revenir"],
      ["Gain", "taille divisée par 4"],
      ["Quantifier", "remplacer par la couleur de palette la plus proche"],
      ["Floyd-Steinberg", "erreur diffusée : 7/16, 3/16, 5/16, 1/16"],
      ["k-means", "palette = k centres appris"]
    ] },
    { t: "Fractales · vidéo · son", head: ["Notion", "À savoir"], rows: [
      ["Fractale", "même motif à toutes les échelles"],
      ["IFS", "x ← A·x + b, A tirée au hasard"],
      ["Heighway", "2 transformations, proba ½ chacune"],
      ["Barnsley", "4 transfos : 0,01 / 0,85 / 0,07 / 0,07"],
      ["Vidéo", "suite d'images + ffmpeg"],
      ["Échantillonner", "mesurer le signal à intervalles réguliers"],
      ["44 100 Hz", "qualité CD ; audible 20 Hz – 20 kHz"],
      ["La4", "440 Hz ; octave = fréquence × 2"],
      ["ADSR", "Attack, Decay, Sustain (niveau), Release"],
      ["Temps réel 25 i/s", "< 40 ms par image → OpenCV, vectoriser"]
    ] },
    { t: "Théorèmes limites", head: ["Notion", "À savoir"], rows: [
      ["i.i.d.", "indépendantes + même loi"],
      ["LGN", "X̄ₙ → μ en probabilité"],
      ["TCL", "√n (X̄ₙ − μ)/σ ≈ N(0 ; 1)"],
      ["Bernoulli(p)", "E = p, V = p(1 − p) = pq"],
      ["Fréquentiste", "P(A) = lim fₙ(A)"],
      ["Ivrogne", "E(ε) = 0, V(ε) = 1, Xₙ/√n ≈ N(0 ; 1)"]
    ] },
    { t: "Échantillonnage · estimation", head: ["Notion", "Formule / idée"], rows: [
      ["Statistique vs paramètre", "mesurée sur l'échantillon vs vraie valeur"],
      ["Fluctuation", "la statistique varie d'un échantillon à l'autre"],
      ["Biais", "échantillon non représentatif = erreur systématique"],
      ["Intervalle de fluctuation", "[f − 1/√n ; f + 1/√n] (p connu)"],
      ["Intervalle de confiance", "[p̂ − t/(2√n) ; p̂ + t/(2√n)]"],
      ["t (quantile)", "90 % : 1,645 · 95 % : 1,96 · 99 % : 2,576"],
      ["scipy", "norm.ppf(p) quantile · norm.cdf(x) proba"],
      ["Bootstrap", "B rééchantillonnages AVEC remise de l'échantillon"],
      ["IC bootstrap 95 %", "quantiles 2,5 % et 97,5 %"]
    ] },
    { t: "Tests statistiques", head: ["Test", "scipy.stats"], rows: [
      ["Moyenne vs référence", "ttest_1samp(a, m0)"],
      ["2 échantillons indépendants", "ttest_ind(a, b)"],
      ["2 échantillons appariés", "ttest_rel(a, b)"],
      ["Normalité", "shapiro(x)"],
      ["Corrélation", "pearsonr(x, y)"],
      ["Indépendance (qualitatives)", "chi2_contingency(table)"],
      ["Statistique de Student", "T = √n (m_obs − m₀)/s, n − 1 ddl"],
      ["Décision", "p < α → rejeter H₀"],
      ["α", "risque de rejeter H₀ à tort"]
    ] }
  ],
  traps: [
    "Écrire <b>img[x, y]</b> : en numpy c'est <b>img[ligne, colonne]</b> = img[i, j] (et Gimp donne colonne puis ligne).",
    "Modifier l'image d'origine au lieu d'une <b>copie</b> (np.copy) : on abîme la source pendant qu'on la lit.",
    "Oublier le <b>clamp</b> après sépia : des valeurs > 1 et des couleurs fausses.",
    "Faire le gris avec la moyenne (r+g+b)/3 : le sujet utilise la <b>luminance</b> 0,2126 / 0,7152 / 0,0722.",
    "Rotation ou zoom « naïf » (source → destination) : <b>trous</b>. Il faut parcourir la destination et appliquer la transformation <b>inverse</b>.",
    "Oublier de <b>recentrer</b> (retirer le centre avant, le rajouter après).",
    "Utiliser le flou pour du <b>sel et poivre</b> : c'est le filtre <b>médian</b> qu'il faut.",
    "Confondre intervalle de <b>fluctuation</b> (on connaît p, on prédit f) et de <b>confiance</b> (on connaît p̂, on estime p).",
    "Bootstrap <b>sans remise</b> : on retomberait toujours sur le même échantillon !",
    "Dire « on accepte H₀ » ou « H₀ est vraie » : on dit « on ne rejette pas H₀ ».",
    "Croire que la p-valeur est la probabilité que H₀ soit vraie : c'est P(données aussi extrêmes | H₀ vraie).",
    "Utiliser ttest_ind sur des mesures <b>avant/après</b> des mêmes individus : c'est ttest_rel (appariés)."
  ]
};
