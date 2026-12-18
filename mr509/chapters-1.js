/* =========================================================
   MR509 · Partie 1 : modélisation mathématique et images
   (sujets de F. Blanchard, fredbl.gitlab.io/modmath)
   ========================================================= */
(function () {
  const { py, sh, box, kid, sol, f, w } = window.KIT;

  CHAPTERS.push(
    /* ------------------------------------------------------------------ */
    {
      id: "images",
      title: "Une image, c'est un tableau de nombres",
      short: "Pixels, canaux, numpy, imread / imsave, accès img[i, j], inverse, extraction, images aléatoires, histogrammes.",
      td: ["TP intro"],
      lead: "Avant de faire des maths sur les images, il faut voir une image comme l'ordinateur la voit : une grande grille de cases, et dans chaque case, des nombres.",
      sections: [
        {
          id: "grille",
          title: "La grille de pixels",
          html: `
${kid(`<p>Prends une feuille de papier quadrillé et colorie chaque petit carré avec <strong>une seule couleur</strong>. Recule-toi : tu vois un dessin. C'est exactement une image numérique ! Chaque petit carré s'appelle un <strong>pixel</strong>. L'ordinateur ne voit pas « un chat » : il voit une grille de cases avec un nombre (ou trois) dans chaque case.</p>`)}
<p>Il existe deux grandes familles d'images :</p>
<table>
<tr><th>Famille</th><th>Principe</th><th>Formats</th></tr>
<tr><td><strong>Matricielle</strong> (bitmap)</td><td>tableau de pixels</td><td>jpeg, png, bmp, tiff</td></tr>
<tr><td><strong>Vectorielle</strong></td><td>des formes décrites par des équations (cercle de centre…, rayon…)</td><td>svg, emf</td></tr>
</table>
<p>Dans ce module on travaille uniquement avec les images <strong>matricielles</strong>. Un pixel est caractérisé par :</p>
<ul><li>sa <strong>position</strong> : <em>ligne</em> puis <em>colonne</em> (par convention) ;</li><li>un <strong>vecteur</strong> qui contient autant de valeurs que l'image a de <strong>canaux</strong> (ou composantes).</li></ul>
${box("def", "Gris ou couleurs", `<ul><li><strong>Niveaux de gris</strong> : 1 seul canal. Un pixel = un réel de [0 ; 1]. 0,0 = noir, 1,0 = blanc, 0,75 = gris clair, 0,25 = gris foncé.</li><li><strong>Couleurs RGB</strong> : 3 canaux. Un pixel p = (r, g, b) ∈ [0 ; 1]³ : l'intensité de lumière <strong>rouge</strong>, <strong>verte</strong> et <strong>bleue</strong>. Noir = (0, 0, 0), blanc = (1, 1, 1), rouge = (1, 0, 0), orange = (1 ; 0,52 ; 0).</li></ul>`)}
<p>Pourquoi rouge, vert et bleu ? C'est la <strong>synthèse additive</strong> : en superposant ces trois lumières avec plus ou moins de force, l'écran fabrique toutes les autres couleurs (on y revient leçon 3).</p>
${w("pixel")}`
        },
        {
          id: "numpy",
          title: "En Python : des arrays numpy",
          html: `
<p>On range l'image dans un <code>array</code> de <strong>numpy</strong>, avec des valeurs <code>float64</code> :</p>
<ul><li>image en gris = array <strong>2D</strong> de forme <code>(hauteur, largeur)</code> ;</li><li>image en couleurs = array <strong>3D</strong> de forme <code>(hauteur, largeur, 3)</code> : la « profondeur » est le nombre de canaux.</li></ul>
${py(`
import numpy as np
import matplotlib.pyplot as plt

# image 2 x 2 en niveaux de gris
img = np.array([[0.98, 0.43],
                [0.11, 0.79]])

# image 2 x 2 en couleurs : chaque pixel est un triplet (r, g, b)
img = np.array([[[0.98, 0.06, 0.18], [0.78, 0.29, 0.91]],
                [[0.49, 0.51, 0.37], [0.53, 0.81, 0.55]]])

img[0, 1]            # pixel ligne 0, colonne 1 -> array([0.78, 0.29, 0.91])
img[0, 1] = [0.0, 1.0, 0.0]   # on le peint en vert
img[0, 1, 0]         # seulement sa composante rouge
`)}
${box("warn", "Ligne d'abord, colonne ensuite", `<p><code>img[i, j]</code> = pixel de la ligne <strong>i</strong> (vers le bas) et de la colonne <strong>j</strong> (vers la droite). Dans <strong>Gimp</strong>, c'est l'inverse : (colonne, ligne). Le pixel (78, 95) de numpy se lit (95, 78) dans la pipette de Gimp.</p>`)}
<h3>Lire, afficher, écrire</h3>
${py(`
img = plt.imread("images/solo-256px.png")     # fichier -> tableau
plt.imsave("images/solo-copie.png", img)      # tableau -> fichier
plt.imshow(img)                               # affichage simple

p = img[78, 95]          # [0.741, 0.663, 0.580]
print("Rouge :", p[0], "Vert :", p[1], "Bleu :", p[2])
`)}
${box("tip", "Le piège du canal alpha", `<p>Un PNG peut avoir <strong>4</strong> canaux : r, g, b et <strong>alpha</strong> (la transparence). Si <code>img.shape</code> affiche <code>(256, 256, 4)</code>, garde seulement les 3 premiers : <code>img = img[:, :, :3]</code>.</p>`)}
<p>Le prof fournit une fonction <code>display(imglist, size, shape)</code> qui affiche une <strong>liste</strong> d'images côte à côte (même pour une seule image : <code>display([img])</code>). Elle utilise <code>imshow</code> avec <code>vmin=0, vmax=1</code> et la palette <code>gray</code> pour les images 2D.</p>`
        },
        {
          id: "echauffement",
          title: "Exercices d'échauffement corrigés",
          html: `
<h3>Inverse (négatif photo)</h3>
<p>Chaque composante devient son <strong>complémentaire à 1</strong> : r′ = 1 − r, g′ = 1 − g, b′ = 1 − b. Le noir devient blanc, le rouge devient cyan.</p>
${sol("Corrigé : inverse(img)", py(`
def inverse(img):
    # version boucles (pour comprendre)
    res = np.copy(img)
    h, w = img.shape[0], img.shape[1]
    for i in range(h):
        for j in range(w):
            res[i, j] = 1 - img[i, j]
    return res

def inverse_rapide(img):
    return 1.0 - img      # numpy le fait sur toutes les cases d'un coup
`))}
<h3>Garder un seul canal</h3>
${sol("Corrigé : keep_red / keep_green / keep_blue", py(`
def keep_channel(img, c):
    res = np.copy(img[:, :, :3])
    for k in range(3):
        if k != c:
            res[:, :, k] = 0     # on éteint les deux autres lumières
    return res

def keep_red(img):   return keep_channel(img, 0)
def keep_green(img): return keep_channel(img, 1)
def keep_blue(img):  return keep_channel(img, 2)
`))}
<h3>Extraire un rectangle</h3>
<p><code>extract(img, l1, c1, l2, c2)</code> garde les pixels entre les lignes l1 et l2 et entre les colonnes c1 et c2. Avec le <em>slicing</em> numpy c'est une ligne :</p>
${sol("Corrigé : extract", py(`
def extract(img, l1, c1, l2, c2):
    return np.copy(img[l1:l2, c1:c2])

img2 = extract(img, 23, 57, 95, 111)   # 72 lignes x 54 colonnes
`))}
<h3>Images aléatoires</h3>
${sol("Corrigé : randimg_gsc / randimg_rgb", py(`
import random

def randimg_gsc(height, width):
    img = np.zeros((height, width))
    for i in range(height):
        for j in range(width):
            img[i, j] = random.random()          # gris au hasard dans [0, 1[
    return img

def randimg_rgb(height, width):
    return np.random.random((height, width, 3)) # version numpy directe
`))}
<h3>Imagettes</h3>
<p>Pour reproduire un damier, des bandes ou un dégradé, on remplit un tableau avec une formule sur (i, j). Exemple : damier → <code>img[i, j] = (i + j) % 2</code> ; dégradé horizontal → <code>img[i, j] = j / (w − 1)</code>. Un damier trop fin affiché en petit fait apparaître des motifs parasites : c'est l'effet de <strong>moiré</strong>.</p>`
        },
        {
          id: "histogrammes",
          title: "Histogrammes",
          html: `
${kid(`<p>Un histogramme, c'est comme ranger des billes par couleur dans 256 boîtes, de la plus sombre à la plus claire, puis regarder quelles boîtes sont les plus remplies. Une photo très sombre a toutes ses billes dans les boîtes de gauche.</p>`)}
<p><code>count_histo_gsc(img)</code> transforme chaque gris (float de [0,1]) en entier de 0 à 255, puis compte combien de fois chaque entier apparaît. C'est bien un histogramme au sens des statistiques descriptives : on découpe [0 ; 1] en 256 intervalles égaux.</p>
${sol("Corrigé : comptage et histogramme RGB", py(`
def count_histo_gsc(img):
    h = [0] * 256
    for v in img.flatten():
        h[int(v * 255)] += 1
    return h

def draw_histo_rgb(img):
    # on réutilise draw_histo sur chaque canal, vu comme une image en gris
    return [draw_histo(img[:, :, c]) for c in range(3)]
`))}`
        }
      ],
      retenir: [
        "Image matricielle = tableau de pixels ; image vectorielle = formes décrites par des équations.",
        "Gris : array 2D de floats dans [0, 1] ; couleur : array 3D (h, w, 3) avec r, g, b.",
        "img[i, j] = ligne i, colonne j (Gimp affiche colonne puis ligne).",
        "plt.imread lit un fichier en tableau, plt.imsave écrit un tableau en fichier ; attention au 4e canal alpha des PNG.",
        "Inverse : p′ = 1 − p sur chaque canal ; travailler sur une copie (np.copy).",
        "Histogramme : on compte les pixels par niveau de gris (256 classes)."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "couleurs",
      title: "Changer les couleurs avec des matrices",
      short: "Pixel = vecteur de ℝ³, transformation linéaire p′ = M·p, clamp, niveaux de gris, sépia, mélange et masque.",
      td: ["TP couleurs · partie 1"],
      lead: "Un pixel couleur est un vecteur à 3 composantes. Le multiplier par une matrice 3×3, c'est mélanger ses lumières rouge, verte et bleue d'une nouvelle façon : on obtient un filtre.",
      sections: [
        {
          id: "vecteur",
          title: "Un pixel, c'est un vecteur",
          html: `
${kid(`<p>Imagine trois robinets : un de peinture rouge, un de verte, un de bleue. La matrice, c'est une <strong>recette</strong> : « pour fabriquer le nouveau rouge, prends 39 % de l'ancien rouge + 77 % de l'ancien vert + 19 % de l'ancien bleu ». Une ligne de la matrice = la recette d'une nouvelle couleur.</p>`)}
<p>Si f est une application linéaire de matrice M (3×3), le pixel transformé est :</p>
${f("p′ = M × p  ⟺  (r′, g′, b′)ᵀ = M · (r, g, b)ᵀ")}
<p>Chaque composante est une <strong>combinaison linéaire</strong> : r′ = m₁₁·r + m₁₂·g + m₁₃·b, etc.</p>
${box("warn", "Sortir de [0, 1]", `<p>Le résultat peut dépasser 1 ou passer sous 0. On le replace dans l'intervalle avec la fonction <code>clamp</code> : tout ce qui est > 1 devient 1, tout ce qui est < 0 devient 0.</p>`)}
${py(`
def clamp(pixel):
    pix = np.copy(pixel)
    for i in range(len(pix)):
        if pix[i] < 0:
            pix[i] = 0
        elif pix[i] > 1:
            pix[i] = 1
    return pix
# équivalent numpy : np.clip(pixel, 0, 1)
`)}
${w("pixel")}`
        },
        {
          id: "gris",
          title: "Passer en niveaux de gris",
          html: `
<p>Le gris d'un pixel, c'est sa <strong>luminance</strong> : à quel point il paraît clair à nos yeux. Notre œil est bien plus sensible au <strong>vert</strong> qu'au bleu, d'où des poids différents :</p>
${f("gris = 0,2126 × r + 0,7152 × g + 0,0722 × b")}
<p>Pour garder une image à 3 canaux, on met ce gris dans r′, g′ et b′ : la matrice a <strong>trois lignes identiques</strong>.</p>
${f("M_gris = [[0,2126  0,7152  0,0722], [0,2126  0,7152  0,0722], [0,2126  0,7152  0,0722]]")}
${box("exam", "Piège classique", `<p>La moyenne (r + g + b)/3 n'est <strong>pas</strong> la formule du sujet. Les poids somment à 1 (0,2126 + 0,7152 + 0,0722 = 1) : un pixel blanc reste blanc, pas besoin de clamp.</p>`)}
${sol("Corrigé : appliquer une matrice + greyscale", py(`
def apply_matrix(img, M):
    h, w = img.shape[0], img.shape[1]
    res = np.zeros((h, w, 3))
    for i in range(h):
        for j in range(w):
            res[i, j] = clamp(M @ img[i, j, :3])   # @ = produit matriciel
    return res

G = np.array([[0.2126, 0.7152, 0.0722],
              [0.2126, 0.7152, 0.0722],
              [0.2126, 0.7152, 0.0722]])

def greyscale(img):
    return apply_matrix(img, G)

# version vectorisée (beaucoup plus rapide) :
# np.clip(img[:, :, :3] @ G.T, 0, 1)
`))}`
        },
        {
          id: "sepia",
          title: "L'effet sépia",
          html: `
<p>Le sépia donne l'aspect des photos du début du XXᵉ siècle (tons bruns). Matrice du sujet :</p>
${f("M_sépia = [[0,393  0,769  0,189], [0,349  0,686  0,168], [0,272  0,534  0,131]]")}
<p>La somme de chaque ligne dépasse 1 (0,393 + 0,769 + 0,189 = 1,351) : un pixel clair donne des valeurs > 1 → <strong>clamp obligatoire</strong>.</p>
${sol("Corrigé : sepia", py(`
S = np.array([[0.393, 0.769, 0.189],
              [0.349, 0.686, 0.168],
              [0.272, 0.534, 0.131]])

def sepia(img):
    return apply_matrix(img, S)   # apply_matrix contient déjà le clamp
`))}
${w("filters", { only: ["orig", "gris", "sepia", "inv", "rouge"] })}`
        },
        {
          id: "melange",
          title: "Mélanger deux images",
          html: `
<h3>Moyenne pondérée (fondu)</h3>
<p>Deux images de même taille, un poids α ∈ [0, 1] :</p>
${f("p′ = α · p₁ + (1 − α) · p₂")}
<p>α = 1 → seulement la première image ; α = 0 → seulement la seconde ; α = 0,5 → moitié-moitié. Comme α + (1 − α) = 1, pas de dépassement.</p>
${sol("Corrigé : mix", py(`
def mix(src1, src2, factor):
    return factor * src1[:, :, :3] + (1 - factor) * src2[:, :, :3]
`))}
<h3>Multiplication par un masque</h3>
${kid(`<p>Un masque noir et blanc, c'est un pochoir : là où le masque est blanc (1), l'image passe ; là où il est noir (0), elle est effacée.</p>`)}
${f("p′ = (r × rₘ, g × gₘ, b × bₘ)")}
${sol("Corrigé : multiply", py(`
def multiply(src, mask):
    return src[:, :, :3] * mask[:, :, :3]   # produit case par case (pas matriciel !)
`))}
${box("tip", "Produit matriciel ou produit case par case ?", `<p><code>M @ p</code> = produit matriciel (filtre de couleur). <code>a * b</code> = produit <strong>terme à terme</strong> (masque). Ne pas confondre.</p>`)}`
        }
      ],
      retenir: [
        "Un pixel couleur est un vecteur de ℝ³ ; un filtre de couleur linéaire est une matrice 3×3 : p′ = M·p.",
        "Gris = 0,2126 r + 0,7152 g + 0,0722 b, copié sur les 3 canaux (3 lignes identiques).",
        "Sépia : lignes (0,393 0,769 0,189), (0,349 0,686 0,168), (0,272 0,534 0,131) ; les sommes > 1 imposent le clamp.",
        "Clamp : ramener chaque composante dans [0, 1].",
        "Fondu : α·p₁ + (1 − α)·p₂ ; masque : produit composante par composante."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "modeles",
      title: "Modèles de couleur : RGB, HSL, CMY, CMYB",
      short: "Synthèse additive, teinte / saturation / luminosité, coloriser, saturer, gradient radial, encre CMYB et cartouche vide.",
      td: ["TP couleurs · partie 5"],
      lead: "RGB est pratique pour un écran mais pas pour décrire une couleur comme un humain (« un bleu un peu terne »). D'autres modèles existent : HSL pour les artistes, CMYB pour les imprimantes.",
      sections: [
        {
          id: "rgb-hsl",
          title: "RGB et HSL",
          html: `
<p><strong>RGB</strong> (Red Green Blue) repose sur la <strong>synthèse additive</strong> : on additionne des lumières. Avec 256 nuances par canal : 256³ = <strong>16 777 216</strong> couleurs.</p>
${kid(`<p>HSL décrit une couleur comme on le ferait à voix haute :</p><ul><li><strong>H</strong> (hue, teinte) : <em>quelle</em> couleur ? Un angle sur une roue : 0° rouge, 120° vert, 240° bleu.</li><li><strong>S</strong> (saturation) : est-elle <em>vive</em> ou <em>délavée</em> ? 0 = gris, 1 = couleur pure.</li><li><strong>L</strong> (lightness, luminosité/« luminance ») : est-elle <em>claire</em> ou <em>sombre</em> ? 0 = noir, 1 = blanc.</li></ul>`)}
<p>Le prof fournit <code>rgb2hsl(pixel)</code> et <code>hsl2rgb(pixel)</code>. Ce qu'il faut comprendre de <code>rgb2hsl</code> :</p>
${f("cmax = max(r,g,b) ; cmin = min(r,g,b) ; Δ = cmax − cmin")}
${f("L = (cmax + cmin)/2 ;  S = Δ / (1 − |2L − 1|) (0 si Δ = 0)")}
<p>et la teinte H dépend de la composante la plus forte : si c'est r, H = 60 × (((g − b)/Δ) mod 6) ; si c'est g, H = 60 × (2 + (b − r)/Δ) ; si c'est b, H = 60 × (4 + (r − g)/Δ).</p>
${w("pixel")}`
        },
        {
          id: "coloriser",
          title: "Coloriser, saturer, gradient radial",
          html: `
<h3>Coloriser</h3>
<p>Donner à toute l'image <strong>une seule teinte</strong> : pour chaque pixel, RGB → HSL, on remplace H par la teinte voulue, puis HSL → RGB. On garde S et L, donc les formes et les ombres restent.</p>
${sol("Corrigé : colorize", py(`
def colorize(src, hue):
    res = np.copy(src[:, :, :3])
    h, w = res.shape[:2]
    for i in range(h):
        for j in range(w):
            H, S, L = rgb2hsl(res[i, j])
            res[i, j] = hsl2rgb([hue, S, L])
    return res

display([colorize(img, 350), colorize(img, 200)])   # rosé, bleu ciel
`))}
<h3>Saturation</h3>
${sol("Corrigé : saturation(src, m)", py(`
def saturation(src, m):
    res = np.copy(src[:, :, :3])
    for i in range(res.shape[0]):
        for j in range(res.shape[1]):
            H, S, L = rgb2hsl(res[i, j])
            res[i, j] = hsl2rgb([H, min(1, S * m), L])   # S reste dans [0, 1]
    return res
`))}
<p>m = 0,5 → image plus terne ; m = 2 → couleurs « pétantes » ; m = 0 → niveaux de gris.</p>
<h3>Gradient radial (effet vignette / projecteur)</h3>
<p>On assombrit les pixels loin d'un centre (x_C, y_C) avec un rayon r :</p>
${f("d = √((x − x_C)² + (y − y_C)²) ; f(d) = max(0 ; 1 − d/r) ; L′ = min(L ; f(d))")}
<p>Au centre f = 1 (rien ne change), à distance r et au-delà f = 0 (noir).</p>
${sol("Corrigé : gradient", py(`
from math import sqrt

def gradient(src, centerx, centery, radius):
    res = np.copy(src[:, :, :3])
    for i in range(res.shape[0]):          # i = ligne  = y
        for j in range(res.shape[1]):      # j = colonne = x
            d = sqrt((j - centerx) ** 2 + (i - centery) ** 2)
            H, S, L = rgb2hsl(res[i, j])
            res[i, j] = hsl2rgb([H, S, min(L, max(0, 1 - d / radius))])
    return res
`))}`
        },
        {
          id: "cmyb",
          title: "CMY et CMYB : le monde des imprimantes",
          html: `
${kid(`<p>Un écran <strong>ajoute</strong> de la lumière sur du noir. Une imprimante <strong>enlève</strong> de la lumière à une feuille blanche avec de l'encre : c'est la synthèse <strong>soustractive</strong>. L'encre cyan « mange » le rouge, le magenta « mange » le vert, le jaune « mange » le bleu.</p>`)}
${f("(C, M, Y) = (1, 1, 1) − (r, g, b)")}
<p>Mélanger C + M + Y donne un noir boueux et gaspille de l'encre : on ajoute une cartouche <strong>noire</strong>. On calcule la part de noir commune :</p>
${f("b = min(C, M, Y)  puis  (c, m, y) = (C − b, M − b, Y − b)   (si b = 1 : c = m = y = 0)")}
<p>Retour vers RGB : r = 1 − (c + b), g = 1 − (m + b), b_bleu = 1 − (y + b).</p>
${sol("Corrigé : rgb2cmyb / cmyb2rgb", py(`
def rgb2cmyb(p):
    C, M, Y = 1 - p[0], 1 - p[1], 1 - p[2]
    k = min(C, M, Y)                     # la part de noir
    if k == 1:
        return [0, 0, 0, 1]
    return [C - k, M - k, Y - k, k]

def cmyb2rgb(q):
    c, m, y, k = q
    return [1 - (c + k), 1 - (m + k), 1 - (y + k)]

rgb2cmyb([0.2, 0.8, 0.6])   # [0.6, 0.0, 0.2, 0.2]
cmyb2rgb([0.6, 0.0, 0.2, 0.2])   # [0.2, 0.8, 0.6]
`))}
<h3>Simuler une cartouche vide</h3>
${sol("Corrigé : empty_cartridge(img, col)", py(`
def empty_cartridge(img, col):    # 0 C, 1 M, 2 Y, 3 noir
    res = np.copy(img[:, :, :3])
    for i in range(res.shape[0]):
        for j in range(res.shape[1]):
            q = rgb2cmyb(res[i, j])
            q[col] = 0                    # l'encre manque
            res[i, j] = cmyb2rgb(q)
    return res
`))}
${box("tip", "Quelle panne se voit le moins ?", `<p>Celle de la cartouche dont l'encre est <strong>la moins utilisée</strong> par l'image. Pour une image chaude (beaucoup de rouges/oranges), le cyan sert peu. Sans cartouche noire, les zones sombres deviennent ternes, mais C+M+Y compense en partie. Il faut tester les 4 et comparer.</p>`)}`
        }
      ],
      retenir: [
        "RGB : synthèse additive (écran), 256³ couleurs en 8 bits par canal.",
        "HSL : teinte (angle en degrés), saturation (vivacité), luminosité (clair/sombre).",
        "Coloriser : RGB→HSL, remplacer H, HSL→RGB. Saturer : S × m (limité à 1).",
        "Gradient radial : L′ = min(L, max(0, 1 − d/r)).",
        "CMY = 1 − RGB (synthèse soustractive) ; noir b = min(C, M, Y) ; CMYB = (C−b, M−b, Y−b, b)."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "flou",
      title: "Flou, bruit et filtre médian",
      short: "Voisinage, filtre moyenneur, filtre séparable et temps de calcul, bruit gaussien, sel et poivre, médian.",
      td: ["TP couleurs · partie 6"],
      lead: "Jusqu'ici un pixel ne regardait que lui-même. Un filtre de voisinage regarde aussi ses voisins : ça permet de flouter, et surtout de nettoyer une image bruitée.",
      sections: [
        {
          id: "moyenneur",
          title: "Le filtre moyenneur (flou)",
          html: `
${kid(`<p>Chaque pixel demande à ses voisins : « vous êtes de quelle couleur ? » puis prend la <strong>moyenne</strong> de tout le monde. Les bords nets se mélangent : l'image devient floue. Plus le groupe de voisins est grand, plus c'est flou.</p>`)}
<p>Le voisinage est un carré centré sur le pixel, de <strong>demi-largeur s</strong> : il contient (2s + 1)² pixels (s = 1 → 3×3 = 9 pixels ; s = 5 → 11×11 = 121).</p>
${sol("Corrigé : blur(src, s)", py(`
def blur(src, s):
    h, w = src.shape[0], src.shape[1]
    dst = np.copy(src)
    for i in range(h):
        for j in range(w):
            # on coupe le voisinage aux bords de l'image
            i0, i1 = max(0, i - s), min(h, i + s + 1)
            j0, j1 = max(0, j - s), min(w, j + s + 1)
            dst[i, j] = np.mean(src[i0:i1, j0:j1], axis=(0, 1))
    return dst
`))}`
        },
        {
          id: "separable",
          title: "Le flou séparable : plus rapide",
          html: `
<p>Le flou moyenneur est <strong>séparable</strong> : flouter horizontalement puis verticalement donne le même résultat qu'un flou carré.</p>
${sol("Corrigé : hblur, vblur, smartblur", py(`
def hblur(src, s):
    h, w = src.shape[0], src.shape[1]
    dst = np.copy(src)
    for i in range(h):
        for j in range(w):
            dst[i, j] = np.mean(src[i, max(0, j - s):min(w, j + s + 1)], axis=0)
    return dst

def vblur(src, s):
    h, w = src.shape[0], src.shape[1]
    dst = np.copy(src)
    for i in range(h):
        for j in range(w):
            dst[i, j] = np.mean(src[max(0, i - s):min(h, i + s + 1), j], axis=0)
    return dst

def smartblur(src, s):
    return hblur(vblur(src, s), s)
`))}
${box("key", "Pourquoi c'est plus rapide", `<p>Par pixel : flou carré = (2s + 1)² additions ; flou séparé = 2 × (2s + 1). Pour s = 10 : 441 contre 42, dix fois moins. Le temps de <code>blur</code> grandit comme <strong>s²</strong>, celui de <code>smartblur</code> comme <strong>s</strong> : c'est ce que montre la courbe rouge (blur) vs verte (smartblur) du sujet, mesurée avec <code>perf_counter()</code>.</p>`)}`
        },
        {
          id: "bruit",
          title: "Le bruit et comment l'enlever",
          html: `
<p>Le <strong>bruit numérique</strong> abîme une image (ex. : photo prise avec une sensibilité ISO élevée).</p>
<h3>Bruit gaussien additif</h3>
<p>On ajoute à chaque composante un nombre tiré dans une loi normale N(0 ; σ²) : petites erreurs partout.</p>
${sol("Corrigé : gaussnoise(src, sd)", py(`
def gaussnoise(src, sd):
    bruit = np.random.randn(*src[:, :, :3].shape) * sd   # N(0, sd^2)
    return np.clip(src[:, :, :3] + bruit, 0, 1)
`))}
${box("warn", "Remarque sur l'astuce du sujet", `<p>Pour tirer X ~ N(m ; σ²), la bonne formule est <code>m + sigma * np.random.randn()</code>. Le sujet écrit <code>(np.random.randn(1) + m) * sigma</code>, qui donne une moyenne m·σ et non m (d'où le −0,0015 affiché alors qu'on attend ≈ 0,5). Pour le bruit, m = 0, donc <code>sd * randn</code> suffit.</p>`)}
<h3>Bruit « sel et poivre »</h3>
<p>Des pixels isolés deviennent noirs (poivre) ou blancs (sel). La fonction <code>saltnpepper(src, density)</code> du sujet en place w·h·density/2 de chaque.</p>
<h3>Le filtre médian</h3>
${kid(`<p>Le flou demande la <strong>moyenne</strong> : un seul voisin tout blanc (un grain de sel) tire la moyenne vers le blanc. Le médian range les voisins du plus sombre au plus clair et prend <strong>celui du milieu</strong> : le grain de sel est tout au bout de la file, il est ignoré !</p>`)}
${sol("Corrigé : medianfilter(src, s)", py(`
def medianfilter(src, s):
    h, w = src.shape[0], src.shape[1]
    dst = np.copy(src)
    for i in range(h):
        for j in range(w):
            zone = src[max(0, i - s):min(h, i + s + 1), max(0, j - s):min(w, j + s + 1)]
            for c in range(3):                     # canal par canal
                dst[i, j, c] = np.median(zone[:, :, c])
    return dst
`))}
${box("exam", "Le bon outil pour le bon bruit", `<ul><li>Bruit <strong>gaussien</strong> → le flou l'atténue un peu, mais au prix de la netteté.</li><li>Bruit <strong>sel et poivre</strong> → le flou étale les points en taches grises ; le <strong>médian</strong> les supprime en gardant les bords nets.</li><li>Le sujet applique le médian <strong>canal par canal</strong> avec <code>np.median</code> : ce n'est pas le « vrai » médian vectoriel, mais c'est ce qui est demandé.</li></ul>`)}
${w("filters", { only: ["gauss", "gaussflou", "sel", "selflou", "selmed", "flou", "orig"] })}`
        }
      ],
      retenir: [
        "Filtre moyenneur : chaque pixel devient la moyenne de son voisinage carré de demi-largeur s ((2s+1)² pixels).",
        "Le flou est séparable : flou horizontal puis vertical, coût 2(2s+1) au lieu de (2s+1)² par pixel.",
        "Bruit gaussien : + N(0, σ²) sur chaque composante, puis clamp.",
        "Sel et poivre : pixels isolés noirs/blancs ; le filtre médian les élimine, le flou les étale.",
        "Toujours lire dans src et écrire dans une copie dst."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "geometrie",
      title: "Transformations géométriques",
      short: "Coordonnées (j, i), recentrage, miroirs, changement d'échelle, rotation, twist, trous et moiré, transformation inverse.",
      td: ["TP géométrie"],
      lead: "Cette fois on ne touche plus à la couleur d'un pixel mais à sa place. Déplacer, retourner, agrandir, tourner : ce sont encore des matrices, mais 2×2, qui agissent sur les coordonnées.",
      sections: [
        {
          id: "recentrer",
          title: "Coordonnées et recentrage",
          html: `
<p>Un pixel a des coordonnées <strong>(j, i)</strong> : j = colonne (l'abscisse), i = ligne (l'ordonnée, qui <em>descend</em>). Toutes les transformations se font autour d'un <strong>centre</strong> (j_C, i_C) :</p>
${kid(`<p>Pour faire tourner une feuille autour d'une punaise, on imagine d'abord que la punaise est l'origine (0, 0) : on <strong>retire</strong> le centre, on tourne, puis on <strong>remet</strong> le centre.</p>`)}
${f("(j′, i′) = M · (j − j_C, i − i_C) + (j_C, i_C)")}
<table>
<tr><th>Transformation</th><th>Matrice M</th></tr>
<tr><td>Symétrie par rapport à l'axe horizontal (miroir haut/bas)</td><td>[[1, 0], [0, −1]]</td></tr>
<tr><td>Symétrie par rapport à l'axe vertical (miroir gauche/droite)</td><td>[[−1, 0], [0, 1]]</td></tr>
<tr><td>Changement d'échelle de rapport λ</td><td>[[λ, 0], [0, λ]]</td></tr>
<tr><td>Rotation d'angle α</td><td>[[cos α, −sin α], [sin α, cos α]]</td></tr>
</table>
${box("tip", "Sens de rotation", `<p>L'axe vertical de l'image est orienté <strong>vers le bas</strong> : le sens trigonométrique « habituel » apparaît donc comme le sens des aiguilles d'une montre.</p>`)}`
        },
        {
          id: "naif",
          title: "Version naïve : on pousse chaque pixel",
          html: `
${sol("Corrigé : une fonction générique + miroirs, zoom, rotation (naïfs)", py(`
from math import cos, sin, pi

def transform(src, cj, ci, M):
    h, w = src.shape[0], src.shape[1]
    dst = np.ones_like(src)                       # fond blanc
    for i in range(h):
        for j in range(w):
            jp, ip = M @ np.array([j - cj, i - ci]) + np.array([cj, ci])
            jp, ip = int(jp), int(ip)              # coordonnées entières
            if 0 <= ip < h and 0 <= jp < w:        # on reste dans l'image
                dst[ip, jp] = src[i, j]
    return dst

def miroirVert(src, cj, ci):  return transform(src, cj, ci, np.array([[1, 0], [0, -1]]))
def miroirHoriz(src, cj, ci): return transform(src, cj, ci, np.array([[-1, 0], [0, 1]]))
def zoom(src, cj, ci, factor): return transform(src, cj, ci, np.array([[factor, 0], [0, factor]]))
def rotate(src, cj, ci, a):
    return transform(src, cj, ci, np.array([[cos(a), -sin(a)], [sin(a), cos(a)]]))
`))}
${box("warn", "Le problème : des trous", `<p>Avec un zoom × 4, les pixels source atterrissent tous les 4 pixels : l'image est « creuse » (3 pixels sur 4 jamais remplis). Avec une rotation, l'arrondi à l'entier fait que certaines cases ne reçoivent jamais de pixel : de jolis motifs de <strong>moiré</strong> apparaissent. Ça vient de la nature <strong>discrète</strong> de la grille.</p>`)}`
        },
        {
          id: "inverse",
          title: "La bonne méthode : la transformation inverse",
          html: `
${kid(`<p>Au lieu que chaque ancien pixel cherche sa nouvelle place (et que certaines places restent vides), on fait l'inverse : chaque case de la <strong>nouvelle</strong> image demande « d'où je viens ? » et va chercher sa couleur dans l'ancienne. Comme chaque case pose la question, <strong>aucune ne reste vide</strong>.</p>`)}
<p>On parcourt les pixels de la <strong>destination</strong> et on applique M⁻¹ pour trouver l'<strong>antécédent</strong> :</p>
<ul><li>inverse d'un zoom λ = zoom 1/λ ;</li><li>inverse d'une rotation α = rotation −α ;</li><li>une symétrie est sa propre inverse.</li></ul>
${sol("Corrigé : smartzoom, smartrotate (transformation inverse)", py(`
def smart_transform(src, cj, ci, M):
    Minv = np.linalg.inv(M)
    h, w = src.shape[0], src.shape[1]
    dst = np.ones_like(src)
    for i in range(h):                 # on parcourt la DESTINATION
        for j in range(w):
            sj, si = Minv @ np.array([j - cj, i - ci]) + np.array([cj, ci])
            sj, si = int(sj), int(si)
            if 0 <= si < h and 0 <= sj < w:
                dst[i, j] = src[si, sj]    # on va chercher l'antécédent
    return dst

def smartzoom(src, cj, ci, factor):
    return smart_transform(src, cj, ci, np.array([[factor, 0], [0, factor]]))

def smartrotate(src, cj, ci, a):
    return smart_transform(src, cj, ci, np.array([[cos(a), -sin(a)], [sin(a), cos(a)]]))
`))}
${w("geo")}`
        },
        {
          id: "twist",
          title: "Le twist (tourbillon)",
          html: `
<p>Une rotation dont l'angle <strong>dépend de la distance au centre</strong> : près du centre on tourne peu, loin on tourne beaucoup. Ce n'est plus une application linéaire (l'angle change d'un pixel à l'autre).</p>
${f("α = ρ · √((j − j_C)² + (i − i_C)²)")}
${sol("Corrigé : twist (version inverse, sans trous)", py(`
from math import sqrt

def twist(src, cj, ci, rho):
    h, w = src.shape[0], src.shape[1]
    dst = np.ones_like(src)
    for i in range(h):
        for j in range(w):
            x, y = j - cj, i - ci
            a = -rho * sqrt(x * x + y * y)   # la rotation conserve la distance :
            sj = int(cos(a) * x - sin(a) * y + cj)   # l'inverse est l'angle opposé
            si = int(sin(a) * x + cos(a) * y + ci)
            if 0 <= si < h and 0 <= sj < w:
                dst[i, j] = src[si, sj]
    return dst
`))}`
        }
      ],
      retenir: [
        "Coordonnées (j, i) = (colonne, ligne) ; l'axe vertical descend.",
        "Recentrer : (j′, i′) = M·(j − j_C, i − i_C) + (j_C, i_C).",
        "Miroir haut/bas [[1,0],[0,−1]], zoom [[λ,0],[0,λ]], rotation [[cos α, −sin α],[sin α, cos α]].",
        "Méthode naïve (source → destination) : trous et moiré à cause des arrondis.",
        "Méthode inverse : parcourir la destination et appliquer M⁻¹ pour trouver l'antécédent → aucun trou.",
        "Twist : rotation d'angle ρ × distance au centre."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "compression",
      title: "Compresser une image avec un changement de base",
      short: "Compression avec perte, paquets de 4 pixels, base canonique, base adaptée B′ (contrastes), matrice de passage.",
      td: ["TP compression · partie 1"],
      lead: "Compresser, c'est garder moins de nombres. Ici on découpe l'image en paquets de 4 pixels et on n'en garde qu'un seul nombre par paquet : la taille est divisée par 4. Tout l'art est de choisir LE bon nombre.",
      sections: [
        {
          id: "naif",
          title: "Compression naïve dans la base canonique",
          html: `
${kid(`<p>Tu dois résumer 4 cases avec un seul nombre. Idée simple : garder la case la plus « marquante » (la plus foncée ou la plus claire) et la recopier 4 fois. Ça marche… mais l'image devient pleine de gros carrés (pixelisée).</p>`)}
<p>On travaille en niveaux de gris, et pour une question de symétrie la luminance passe de [0, 1] à <strong>[−1, 1]</strong> (−1 noir, 1 blanc) : <code>L = 2·g − 1</code>, puis retour <code>g = (L + 1)/2</code>.</p>
<p>Un paquet de 4 pixels est un vecteur de [−1, 1]⁴. Dans la <strong>base canonique</strong> (chaque coordonnée = un pixel) :</p>
<ol><li>transcoder [0,1] → [−1,1] ;</li><li>pour chaque paquet : trouver le pixel de plus grande <strong>valeur absolue</strong>, recopier sa luminance dans les 3 autres ;</li><li>transcoder [−1,1] → [0,1].</li></ol>
${sol("Corrigé : compression(src)", py(`
def compression(src):          # src : image 2D en gris
    L = 2 * src - 1            # [0, 1] -> [-1, 1]
    res = np.copy(L)
    h, w = L.shape
    for i in range(0, h - 1, 2):
        for j in range(0, w - 1, 2):
            bloc = np.array([L[i, j], L[i, j + 1], L[i + 1, j], L[i + 1, j + 1]])
            k = np.argmax(np.abs(bloc))        # pixel prépondérant
            res[i:i + 2, j:j + 2] = bloc[k]    # dupliqué dans les 4
    return (res + 1) / 2       # [-1, 1] -> [0, 1]

img_nb = greyscale(img)[:, :, 0]   # greyscale renvoie 3 canaux identiques
`))}
<p>Si on mettait les 3 autres à 0 (gris moyen), on aurait un « effet dentelle » ; dupliquer l'atténue.</p>`
        },
        {
          id: "base",
          title: "La base adaptée B′",
          html: `
<p>Meilleure idée : décrire le paquet par ses <strong>contrastes</strong>. Avec l'ordre (haut-gauche, haut-droite, bas-gauche, bas-droite) :</p>
<table>
<tr><th>Vecteur de B′</th><th>Signification</th></tr>
<tr><td>(1, 1, 1, 1)</td><td>pas de contraste (luminance moyenne)</td></tr>
<tr><td>(1, 1, −1, −1)</td><td>contraste horizontal (haut ≠ bas)</td></tr>
<tr><td>(1, −1, 1, −1)</td><td>contraste vertical (gauche ≠ droite)</td></tr>
<tr><td>(1, −1, −1, 1)</td><td>contraste diagonal</td></tr>
</table>
${kid(`<p>Au lieu de dire « case 1 claire, case 2 claire, case 3 sombre, case 4 sombre », on dit « c'est un bord horizontal, haut clair, bas sombre ». Un seul nombre décrit bien mieux le paquet !</p>`)}
<p>Algorithme <em>smart</em> :</p>
<ol><li>[0,1] → [−1,1] ;</li><li>pour chaque paquet : <strong>changement de base</strong> B → B′, garder la coordonnée de plus grande valeur absolue, <strong>annuler les 3 autres</strong>, revenir B′ → B ;</li><li>[−1,1] → [0,1].</li></ol>
${box("def", "Matrice de passage", `<p>P a pour <strong>colonnes</strong> les vecteurs de B′. Si x est le paquet dans la base canonique et x′ ses coordonnées dans B′ : <strong>x = P · x′</strong> et donc <strong>x′ = P⁻¹ · x</strong>. Ici les vecteurs de B′ sont orthogonaux et de norme 2, donc P⁻¹ = Pᵀ/4 (on peut aussi utiliser <code>np.linalg.inv(P)</code> ou sa fonction de pivot de Gauss du S1).</p>`)}
${sol("Corrigé : smartcompression(src)", py(`
P = np.array([[1,  1,  1,  1],
              [1,  1, -1, -1],
              [1, -1,  1, -1],
              [1, -1, -1,  1]]).T      # colonnes = vecteurs de B'
Pinv = np.linalg.inv(P)                # = P.T / 4

def smartcompression(src):
    L = 2 * src - 1
    res = np.copy(L)
    h, w = L.shape
    for i in range(0, h - 1, 2):
        for j in range(0, w - 1, 2):
            x = np.array([L[i, j], L[i, j + 1], L[i + 1, j], L[i + 1, j + 1]])
            xp = Pinv @ x                      # coordonnées dans B'
            k = np.argmax(np.abs(xp))
            garde = np.zeros(4)
            garde[k] = xp[k]                   # on n'en garde qu'une
            y = P @ garde                      # retour dans la base canonique
            res[i, j], res[i, j + 1], res[i + 1, j], res[i + 1, j + 1] = y
    return (res + 1) / 2
`))}
${w("block4")}
${box("key", "Pourquoi ça marche mieux", `<p>Dans une image naturelle, un petit paquet est souvent uniforme ou traversé par un bord. B′ est faite pour ça : une seule de ses coordonnées capture l'essentiel. C'est le même principe que le JPEG (qui utilise une autre base, celle de la transformée en cosinus discrète) et que la transformée de Haar.</p>`)}`
        }
      ],
      retenir: [
        "Compression avec perte : on accepte d'altérer l'image pour réduire sa taille (ici ÷4).",
        "Luminance transcodée en [−1, 1] : L = 2g − 1, retour g = (L + 1)/2.",
        "Naïf : garder le pixel de plus grande |valeur| du paquet et le dupliquer → pixelisation.",
        "Base B′ = {(1,1,1,1), (1,1,−1,−1), (1,−1,1,−1), (1,−1,−1,1)} : uniforme, contraste horizontal, vertical, diagonal.",
        "x = P·x′, x′ = P⁻¹·x (P = vecteurs de B′ en colonnes, P⁻¹ = Pᵀ/4).",
        "Smart : passer dans B′, garder la plus grande coordonnée, annuler les autres, revenir."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "quantification",
      title: "Quantification : moins de couleurs",
      short: "Palette, couleur la plus proche, binarisation, reduce_gray, choix de la palette, dithering de Floyd-Steinberg, distance euclidienne, k-means.",
      td: ["TP compression · partie 2"],
      lead: "Quantifier, c'est repeindre l'image avec une boîte de crayons limitée : chaque pixel prend le crayon le plus proche de sa vraie couleur. Ça compresse, ça « postérise », ça segmente.",
      sections: [
        {
          id: "gris",
          title: "Quantifier des niveaux de gris",
          html: `
${kid(`<p>Tu n'as que 2 crayons : noir et blanc. Pour chaque case, tu te demandes : « suis-je plus près du noir ou du blanc ? » Si ton gris est en dessous de 0,5 → noir, sinon → blanc.</p>`)}
<p>Palette (0,0 ; 1,0) : on compare |g − 0| et |g − 1| (ou plus simplement g et 0,5). Avec une palette plus riche, par exemple (0,0 ; 0,4 ; 1,0), on choisit gᵢ qui minimise |g − gᵢ|.</p>
${sol("Corrigé : binarize, reduce_gray", py(`
def binarize(img):
    return np.where(img < 0.5, 0.0, 1.0)

def reduce_gray(src, lgl):
    res = np.copy(src)
    for i in range(src.shape[0]):
        for j in range(src.shape[1]):
            g = src[i, j]
            res[i, j] = min(lgl, key=lambda x: abs(g - x))   # le plus proche
    return res

reduce_gray(img, [0.0, 0.4, 1.0])
`))}
${box("tip", "Choisir la palette", `<p>Une palette <strong>uniforme</strong> (0 ; 0,33 ; 0,66 ; 1) n'est pas forcément la meilleure : si l'image a surtout des gris moyens, mieux vaut des niveaux là où l'<strong>histogramme</strong> est chargé (ex. 0 ; 0,2 ; 0,8 ; 1 selon l'image). Regarder l'histogramme aide à choisir.</p>`)}`
        },
        {
          id: "dithering",
          title: "Digression : le dithering de Floyd-Steinberg",
          html: `
${kid(`<p>Avec seulement du noir et du blanc, comment montrer du gris ? En alternant des points noirs et blancs, comme dans un journal ! Quand on arrondit un pixel, on fait une petite erreur : au lieu de l'oublier, on la <strong>passe aux voisins</strong> qui n'ont pas encore été traités. Ils compensent en s'arrondissant dans l'autre sens.</p>`)}
<p>On parcourt l'image de gauche à droite, de haut en bas. Erreur e = ancienne valeur − nouvelle valeur (0 ou 1), répartie ainsi :</p>
<table><tr><td></td><td><b>pixel</b></td><td>7/16</td></tr><tr><td>3/16</td><td>5/16</td><td>1/16</td></tr></table>
${sol("Corrigé : dithering(src)", py(`
def dithering(src):
    g = np.copy(src).astype(float)
    h, w = g.shape
    for i in range(h):
        for j in range(w):
            old = g[i, j]
            new = 0.0 if old < 0.5 else 1.0
            g[i, j] = new
            e = old - new
            if j + 1 < w:                g[i, j + 1]     += e * 7 / 16
            if i + 1 < h and j > 0:      g[i + 1, j - 1] += e * 3 / 16
            if i + 1 < h:                g[i + 1, j]     += e * 5 / 16
            if i + 1 < h and j + 1 < w:  g[i + 1, j + 1] += e * 1 / 16
    return g
`))}
<p>C'est encore la technique des imprimantes thermiques bon marché (tickets de caisse).</p>`
        },
        {
          id: "couleurs",
          title: "Quantifier des couleurs",
          html: `
<p>Un pixel couleur est un point de l'espace 3D (R, G, B). La « proximité » entre deux couleurs est la <strong>distance euclidienne</strong> :</p>
${f("d(p₁, p₂) = √((r₂ − r₁)² + (v₂ − v₁)² + (b₂ − b₁)²)")}
${sol("Corrigé : dist_eucl, reduce_color", py(`
def dist_eucl(p, q):
    return np.sqrt(np.sum((np.array(p[:3]) - np.array(q[:3])) ** 2))

def reduce_color(img, palette):
    res = np.copy(img[:, :, :3])
    for i in range(res.shape[0]):
        for j in range(res.shape[1]):
            res[i, j] = min(palette, key=lambda c: dist_eucl(res[i, j], c))
    return res
`))}
<h3>Laisser l'ordinateur choisir la palette : k-means</h3>
${kid(`<p>On pose k « aimants » au hasard dans le nuage des couleurs. Chaque pixel colle à l'aimant le plus proche. Puis chaque aimant se déplace au <strong>milieu</strong> de ses pixels. On recommence jusqu'à ce que les aimants ne bougent plus. Les k aimants sont la palette idéale !</p>`)}
<ol><li>choisir k couleurs au hasard parmi celles de l'image (les <strong>centres</strong>) ;</li><li>répéter jusqu'à stabilité : associer chaque pixel au centre le plus proche, puis remplacer chaque centre par la moyenne (des rouges, verts, bleus) de ses pixels ;</li><li>remplacer chaque pixel par la couleur de son centre.</li></ol>
${sol("Corrigé : quantiz_kmeans avec scikit-learn", py(`
from sklearn.cluster import KMeans

def quantiz_kmeans(img, k):
    h, w = img.shape[0], img.shape[1]
    data = np.reshape(img[:, :, :3], (h * w, 3))   # 1 ligne = 1 pixel, 3 colonnes = R, G, B
    km = KMeans(n_clusters=k, n_init=4).fit(data)
    q = km.cluster_centers_[km.labels_]            # chaque pixel -> couleur de son centre
    return np.reshape(q, (h, w, 3))
`))}
${w("filters", { only: ["km4", "km8", "bin", "dith", "orig"] })}
${box("tip", "Pour aller plus loin", `<p>La distance euclidienne en RGB ne correspond pas bien à la perception humaine. L'espace <strong>L*u*v</strong> est plus adapté : on y fait la quantification, puis on revient en RGB.</p>`)}`
        }
      ],
      retenir: [
        "Quantifier = remplacer chaque couleur par la couleur la plus proche d'une palette réduite.",
        "Binariser : g < 0,5 → 0, sinon 1 ; reduce_gray : niveau de la liste qui minimise |g − gᵢ|.",
        "La palette doit coller à l'histogramme ; uniforme n'est pas toujours mieux.",
        "Floyd-Steinberg : diffuser l'erreur aux voisins 7/16 (droite), 3/16, 5/16, 1/16 (ligne du dessous).",
        "Couleurs : distance euclidienne dans l'espace RGB.",
        "k-means : centres au hasard, affecter au plus proche, recalculer les moyennes, répéter ; sklearn.cluster.KMeans attend un tableau (pixels × 3)."
      ]
    }
  );
})();
