/* =========================================================
   MR509 · fin de la partie 1 (fractales, vidéo, son)
   + partie 2 : statistique inférentielle
   ========================================================= */
(function () {
  const { py, sh, box, kid, sol, f, w } = window.KIT;

  CHAPTERS.push(
    /* ------------------------------------------------------------------ */
    {
      id: "fractales",
      title: "Fractales : dessiner avec le hasard et des matrices",
      short: "Autosimilarité, systèmes de fonctions itérées, dragon de Heighway, passage d'un nuage de points à une image, fougère de Barnsley.",
      td: ["TP fractales"],
      lead: "Une fractale est une poupée russe infinie : chaque morceau ressemble au tout. Pour en dessiner une, on fait sauter un point au hasard selon quelques transformations affines, des milliers de fois.",
      sections: [
        {
          id: "principe",
          title: "Le jeu du point qui saute",
          html: `
${kid(`<p>Tu as un point et deux dés magiques. Chaque dé te dit comment bouger : « tourne d'un huitième de tour et rapproche-toi de moitié », ou « fais pareil, mais depuis l'autre bout ». À chaque tour tu lances une pièce pour choisir le dé. Après 100 000 sauts, les traces du point dessinent… un dragon !</p>`)}
<p>À chaque étape, on tire <strong>au hasard</strong> une transformation <strong>affine</strong> (une matrice A et une translation b) et on l'applique au point courant :</p>
${f("(xₙ₊₁, yₙ₊₁) = A · (xₙ, yₙ) + b")}
<p>On appelle ça un <strong>système de fonctions itérées</strong> (IFS). Ce sont des « contractions » (elles rapprochent les points), donc le nuage converge vers une forme fixe : la fractale.</p>`
        },
        {
          id: "heighway",
          title: "Le dragon de Heighway",
          html: `
<p>On part de O = (0 ; 0). Deux transformations, chacune avec probabilité ½ :</p>
${f("T₁ : A = [[1/2, −1/2], [1/2, 1/2]], b = (0, 0)")}
${f("T₂ : A = [[−1/2, −1/2], [1/2, −1/2]], b = (1, 0)")}
${sol("Corrigé : path_heighway(steps)", py(`
import random
import numpy as np

def path_heighway(steps):
    A1, b1 = np.array([[0.5, -0.5], [0.5, 0.5]]), np.array([0, 0])
    A2, b2 = np.array([[-0.5, -0.5], [0.5, -0.5]]), np.array([1, 0])
    p = np.array([0.0, 0.0])
    path = [[0, 0]]
    for _ in range(steps - 1):
        if random.random() < 0.5:
            p = A1 @ p + b1
        else:
            p = A2 @ p + b2
        path.append(list(p))
    return path

path = path_heighway(100000)
plt.plot([q[0] for q in path], [q[1] for q in path], '.', ms=0.2)
`))}
<h3>Du nuage de points à une image</h3>
<p>Il faut convertir des coordonnées réelles en indices de pixels, pour une image carrée de s pixels :</p>
<ol><li>trouver j_min, j_max (sur x) et i_min, i_max (sur y) ;</li><li>x → ⌊(s − 1)(x − j_min)/(j_max − j_min)⌋ ; y → ⌊(s − 1)(y − i_min)/(j_max − j_min)⌋ (même dénominateur : on garde les <strong>proportions</strong>) ;</li><li>la ligne 0 d'une image est en <strong>haut</strong> alors que y grandit vers le <strong>haut</strong> : on prend le complémentaire (h − 1) − y pour ne pas obtenir l'image retournée.</li></ol>
${sol("Corrigé : path2img(p_list, s)", py(`
def path2img(p_list, s):
    xs = [p[0] for p in p_list]
    ys = [p[1] for p in p_list]
    jmin, jmax, imin = min(xs), max(xs), min(ys)
    img = np.ones((s, s))                       # fond blanc
    for x, y in zip(xs, ys):
        j = int((s - 1) * (x - jmin) / (jmax - jmin))
        i = int((s - 1) * (y - imin) / (jmax - jmin))
        if 0 <= i < s:
            img[(s - 1) - i, j] = 0             # on retourne l'axe vertical
    return img

display([path2img(path_heighway(300000), 256)])
`))}
<p>Ensuite on peut combiner avec les filtres des leçons précédentes (« masque du dragon » : multiply, colorize…).</p>`
        },
        {
          id: "barnsley",
          title: "La fougère de Barnsley",
          html: `
<p>Même principe, mais <strong>4</strong> transformations, tirées avec des probabilités différentes :</p>
<table>
<tr><th>Proba</th><th>Matrice A</th><th>b</th><th>Rôle</th></tr>
<tr><td>0,01</td><td>[[0, 0], [0, 0,16]]</td><td>(0 ; 0)</td><td>la tige</td></tr>
<tr><td>0,85</td><td>[[0,85, 0,04], [−0,04, 0,85]]</td><td>(0 ; 1,6)</td><td>copies de plus en plus petites (le haut)</td></tr>
<tr><td>0,07</td><td>[[0,20, −0,26], [0,23, 0,22]]</td><td>(0 ; 1,6)</td><td>la grande feuille de gauche</td></tr>
<tr><td>0,07</td><td>[[−0,15, 0,28], [0,26, 0,24]]</td><td>(0 ; 0,44)</td><td>la grande feuille de droite</td></tr>
</table>
${sol("Corrigé : path_barnsley(steps)", py(`
T = [(0.01, np.array([[0.0, 0.0], [0.0, 0.16]]),     np.array([0.0, 0.0])),
     (0.85, np.array([[0.85, 0.04], [-0.04, 0.85]]), np.array([0.0, 1.6])),
     (0.07, np.array([[0.20, -0.26], [0.23, 0.22]]), np.array([0.0, 1.6])),
     (0.07, np.array([[-0.15, 0.28], [0.26, 0.24]]), np.array([0.0, 0.44]))]

def path_barnsley(steps):
    p = np.array([0.0, 0.0])
    path = []
    probas = [t[0] for t in T]
    for _ in range(steps):
        _, A, b = random.choices(T, weights=probas)[0]   # tirage NON uniforme
        p = A @ p + b
        path.append(list(p))
    return path
`))}
${w("fractal")}
${box("tip", "À toi d'inventer", `<p>Le sujet montre aussi un « arbre » (<code>path_tree</code>) : c'est un autre IFS, avec d'autres matrices. Change les coefficients et les probabilités pour créer ta propre plante.</p>`)}`
        }
      ],
      retenir: [
        "Fractale : structure similaire à toutes les échelles.",
        "IFS : à chaque pas, transformation affine p ← A·p + b tirée au hasard.",
        "Heighway : 2 transformations, probabilité ½ chacune.",
        "Barnsley : 4 transformations, probabilités 0,01 / 0,85 / 0,07 / 0,07 (tirage non uniforme avec random.choices).",
        "Nuage → image : remettre à l'échelle (même dénominateur pour garder les proportions) et retourner l'axe vertical."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "video-son",
      title: "Vidéo et son : le bouquet final",
      short: "Clip image par image, ffmpeg, séquenceur pas à pas, échantillonnage et aliasing, formes d'onde, bruit blanc, enveloppe ADSR, boîte à rythmes, temps réel avec OpenCV.",
      td: ["TP vidéo", "TP sons (facultatif)"],
      lead: "Une vidéo, c'est une suite d'images ; un son, c'est une suite de nombres. On réutilise tous les filtres pour fabriquer un clip, puis on lui compose une musique avec numpy.",
      sections: [
        {
          id: "clip",
          title: "Un clip image par image",
          html: `
${kid(`<p>Un dessin animé, c'est un carnet où chaque page est un peu différente : en feuilletant vite, ça bouge. Ici on calcule chaque page (une rotation un peu plus grande à chaque fois), on les enregistre, et le logiciel <strong>ffmpeg</strong> les colle en vidéo.</p>`)}
<p>Préparatifs : Python 3, numpy, matplotlib, <strong>ffmpeg</strong> ; un dossier <code>input</code> (images de départ) et un dossier <code>output</code> (images générées).</p>
${py(`
from math import floor, pi

a = 0.0
nb_img = 100
centeri, centerj = floor(len(img) / 2), floor(len(img[0]) / 2)
for i in range(nb_img):
    res = smartrotate(img, centeri, centerj, a)   # leçon 5
    a += 2 * pi / nb_img                          # un tour complet en 100 images
    plt.imsave(f"output/output{i:05}.png", res)   # output00000.png, output00001.png...
`)}
${sh(`ffmpeg -framerate 5 -r 25 -i output/output%05d.png -pix_fmt yuv420p videos/video1.mp4`)}
<ul><li><code>%05d</code> : numéro sur 5 chiffres (comme <code>{i:05}</code> en Python) ;</li><li><code>-framerate 5</code> : 5 images source par seconde ; <code>-r 25</code> : vidéo à 25 i/s ;</li><li>vider le dossier <code>output</code> entre deux vidéos !</li></ul>
<p>Variantes du sujet : déplacer le centre de rotation à chaque image (+1, +1), changer la teinte en même temps (<code>colorize(..., a × 360 / 2π)</code>), mélanger deux images avec un <code>factor</code> qui monte de 0 à 1 puis redescend.</p>`
        },
        {
          id: "sequenceur",
          title: "Un séquenceur pas à pas",
          html: `
<p>On découpe le temps en <strong>pas</strong> réguliers ; un motif rythmique devient une <strong>liste binaire</strong> (1 = on joue le son).</p>
<table><tr><th>Temps</th><th>1</th><th>2</th><th>3</th><th>4</th></tr><tr><td>Grosse caisse</td><td>BOUM</td><td>–</td><td>BOUM-BOUM</td><td>–</td></tr><tr><td>Caisse claire</td><td>–</td><td>TCHAC</td><td>–</td><td>TCHAC</td></tr></table>
<p>Avec 8 pas : grosse caisse (1, 0, 0, 0, 1, 1, 0, 0) et caisse claire (0, 0, 1, 0, 0, 0, 1, 0). Plusieurs pistes forment une <strong>matrice</strong> (une ligne par instrument).</p>
<p>Le prof fournit <code>sequence_to_audio(binary_list, step_time, wav_file_path)</code> (place le <em>sample</em> wav à chaque 1), <code>bind_audio_tracks(track_list)</code> (pistes en colonnes) et <code>create_wav_file(data, sample_rate, path)</code>.</p>
${py(`
pattern_1 = [1, 0, 0, 0, 1, 1, 0, 0]
step_time = 0.25                                  # un pas = 0,25 s
audio = sequence_to_audio(pattern_1, step_time, "samples/kick.wav")
sample_rate = int(len(audio) / (step_time * len(pattern_1)))
create_wav_file(audio, sample_rate, "sounds/pattern_kick.wav")
`)}
${box("warn", "Attention à l'encodage", `<p>Un wav peut contenir des entiers 16 ou 32 bits, ou des flottants entre −1 et 1. Mélanger les deux ne plante pas mais donne un son <strong>muet</strong> ou <strong>saturé</strong>. Vérifier <code>dtype</code> avant de mixer.</p>`)}
${sh(`ffmpeg -i video.mp4 -stream_loop -1 -i audio.wav -c:v copy -shortest -map 0:v -map 1:a -y output.mp4`)}
<p>Cette commande ajoute la piste audio en la bouclant (<code>-stream_loop -1</code>) jusqu'à la fin de la vidéo (<code>-shortest</code>).</p>`
        },
        {
          id: "numerique",
          title: "Le son numérique : échantillonner et quantifier",
          html: `
${kid(`<p>Un son est une vague d'air qui monte et descend. Pour la mettre dans l'ordinateur, on mesure sa hauteur très souvent, comme si on prenait 44 100 photos par seconde d'une balançoire. Si on prend trop peu de photos, on se trompe sur le mouvement (la roue de voiture qui semble tourner à l'envers dans les films) : c'est l'<strong>aliasing</strong>.</p>`)}
<ul><li><strong>Échantillonner</strong> : relever la valeur du signal à intervalles réguliers (fréquence d'échantillonnage, ex. <strong>44 100 Hz</strong>).</li><li><strong>Quantifier</strong> : coder chaque valeur (ex. entier 16 bits).</li><li>L'oreille entend de <strong>20 Hz à 20 000 Hz</strong> ; il faut échantillonner à plus de <strong>2 ×</strong> la plus haute fréquence (théorème de Shannon-Nyquist) : 44 100 > 2 × 20 000.</li></ul>
<p>Caractéristiques d'un son : <strong>fréquence</strong> → hauteur, <strong>amplitude</strong> → intensité, <strong>forme</strong> → timbre. Le La₄ vaut <strong>440 Hz</strong> ; monter d'une octave = doubler la fréquence (La₅ = 880 Hz).</p>
${py(`
from scipy.io import wavfile
SAMPLE_RATE = 44100
t = np.linspace(0., 1., SAMPLE_RATE, endpoint=False)   # 1 seconde
amplitude = np.iinfo(np.int16).max                      # 32767
data = amplitude * np.sin(2. * np.pi * 440 * t)         # La 440 Hz
wavfile.write("sounds/example.wav", SAMPLE_RATE, np.round(data).astype(np.int16))
`)}
${sol("Corrigé : sound_generate (sinus, carré, dent de scie, triangle, bruit blanc)", py(`
from scipy import signal

def sound_generate(kind='sinusoidal', amplitude=0.5, freq=440.0, duration=1.0, sample_rate=44100):
    t = np.linspace(0, duration, int(sample_rate * duration), endpoint=False)
    w = 2 * np.pi * freq * t
    if kind == 'sinusoidal':
        s = np.sin(w)
    elif kind == 'square':
        s = signal.square(w)
    elif kind == 'sawtooth':
        s = signal.sawtooth(w)
    elif kind == 'triangular':
        s = signal.sawtooth(w, width=0.5)
    elif kind == 'whitenoise':
        s = np.random.randn(len(t))
        s = s / np.max(np.abs(s))          # on ramène dans [-1, 1]
    return (amplitude * s).astype(np.float32)
`))}`
        },
        {
          id: "adsr",
          title: "Enveloppe ADSR et boîte à rythmes",
          html: `
<p>Une note de piano ne s'allume pas d'un coup comme un interrupteur : elle « attaque », retombe, tient, puis s'éteint. L'enveloppe <strong>ADSR</strong> multiplie le signal par une courbe :</p>
<ul><li><strong>A</strong>ttack : temps pour monter jusqu'à l'amplitude max ;</li><li><strong>D</strong>ecay : temps de chute après l'attaque ;</li><li><strong>S</strong>ustain : <em>niveau</em> (pas un temps !) tenu ensuite ;</li><li><strong>R</strong>elease : temps pour s'éteindre.</li></ul>
${sol("Corrigé : apply_adsr_envelope", py(`
def apply_adsr_envelope(sig, attack, decay, sustain, release, sample_rate):
    n = len(sig)
    a, d, r = int(attack * sample_rate), int(decay * sample_rate), int(release * sample_rate)
    s = max(0, n - a - d - r)                       # durée du palier
    env = np.concatenate([
        np.linspace(0, 1, a, endpoint=False),         # attack
        np.linspace(1, sustain, d, endpoint=False),   # decay
        np.full(s, sustain),                          # sustain
        np.linspace(sustain, 0, r)])                  # release
    env = np.pad(env, (0, max(0, n - len(env))))[:n]  # même longueur que le signal
    return (sig * env).astype(np.float32)
`))}
<h3>Fabriquer sa batterie</h3>
<table><tr><th>Son</th><th>Recette</th></tr>
<tr><td>Kick (grosse caisse)</td><td>sinusoïde grave (~80 Hz), attaque quasi nulle, decay court</td></tr>
<tr><td>Hi-hat</td><td>bruit blanc, enveloppe qui retombe vite (sustain 0) ; « ouvert » = decay plus long (350 ms)</td></tr>
<tr><td>Snare (caisse claire)</td><td>kick plus aigu (~180 Hz) + bruit blanc</td></tr></table>
${w("sound")}`
        },
        {
          id: "temps-reel",
          title: "Temps réel : pourquoi vectoriser",
          html: `
<p>À <strong>25 images/s</strong>, chaque image doit être traitée en moins de <strong>40 ms</strong>. Mesures du sujet (rotation de teinte + rotation géométrique, image 1200 × 803) :</p>
<table><tr><th>Méthode</th><th>Temps moyen</th><th>vs OpenCV</th></tr>
<tr><td>OpenCV</td><td>17 ms</td><td>×1</td></tr>
<tr><td>PIL / Pillow</td><td>156 ms</td><td>≈ ×9</td></tr>
<tr><td>NumPy vectorisé</td><td>464 ms</td><td>≈ ×27</td></tr>
<tr><td>NumPy avec boucles Python</td><td>29 500 ms</td><td>≈ ×1700</td></tr></table>
${box("key", "La leçon", `<p>Ce n'est pas « utiliser numpy » qui rend rapide, c'est <strong>vectoriser</strong> : appliquer l'opération au tableau entier en une fois (×64 entre les deux versions numpy). Une boucle Python sur un million de pixels exécute un million de fois du code interprété. OpenCV, écrit en C++ compilé, parallélisé et utilisant les instructions vectorielles du processeur, reste la référence pour le temps réel.</p>`)}
${py(`
import cv2
cap = cv2.VideoCapture(0)                      # webcam
while True:
    ret, frame = cap.read()
    if not ret:
        break
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)   # attention : OpenCV est en BGR !
    cv2.imshow('Video Feed', gray)
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break
cap.release()
cv2.destroyAllWindows()
`)}
<p>Pour aller plus loin : <code>cv2.transform(image, M)</code> applique une matrice 3×3 aux couleurs, <code>cv2.getRotationMatrix2D</code> + <code>cv2.warpAffine</code> font une rotation, et la bibliothèque <strong>mediapipe</strong> fournit des modèles pré-entraînés (détection de visages, de poses…).</p>`
        }
      ],
      retenir: [
        "Vidéo = images numérotées (output%05d.png) assemblées par ffmpeg ; vider output entre deux rendus.",
        "Séquenceur : un motif = liste binaire de pas ; plusieurs pistes = matrice.",
        "Son numérique = échantillonnage (44 100 Hz) + quantification (int16 ou float) ; aliasing si on échantillonne trop peu (< 2 × fréquence max).",
        "Hauteur = fréquence (La 440 Hz, octave ×2), intensité = amplitude, timbre = forme (sinus, carré, dent de scie, triangle, bruit blanc).",
        "ADSR : Attack, Decay (temps), Sustain (niveau), Release (temps).",
        "Temps réel à 25 i/s : < 40 ms par image ; vectoriser, et OpenCV (BGR !) pour la vitesse."
      ]
    },

    /* ================================================================== */
    /*                    PARTIE 2 · STATISTIQUE INFÉRENTIELLE            */
    /* ================================================================== */
    {
      id: "limites",
      title: "Loi des grands nombres et théorème central limite",
      short: "Variables i.i.d., loi faible des grands nombres, TCL, définition fréquentiste d'une probabilité, marche de l'ivrogne.",
      td: ["Compléments de probabilités"],
      lead: "Deux théorèmes portent toute la statistique : la moyenne de beaucoup d'essais se rapproche de l'espérance (LGN), et ses écarts autour de l'espérance ont toujours la forme d'une cloche (TCL).",
      sections: [
        {
          id: "iid",
          title: "Des variables i.i.d.",
          html: `
<p>X₁, X₂, …, Xₙ sont <strong>i.i.d.</strong> (indépendantes et identiquement distribuées) quand :</p>
<ul><li>elles sont deux à deux <strong>indépendantes</strong> (le résultat de l'une n'influence pas les autres) ;</li><li>elles suivent toutes la <strong>même loi</strong>.</li></ul>
${kid(`<p>Lancer 100 fois <em>la même</em> pièce, en la relançant proprement à chaque fois : chaque lancer est une Xᵢ. Même pièce = même loi ; les lancers ne se souviennent pas des précédents = indépendants.</p>`)}`
        },
        {
          id: "lgn",
          title: "Loi (faible) des grands nombres",
          html: `
${box("def", "Énoncé", `<p>Soit (Xₙ) une suite de variables i.i.d. d'espérance μ. La moyenne empirique X̄ₙ = (X₁ + … + Xₙ)/n converge en probabilité vers μ : pour tout ε > 0,</p><p style="text-align:center"><strong>lim P(|X̄ₙ − μ| > ε) = 0</strong> quand n → +∞.</p>`)}
${kid(`<p>Plus tu lances la pièce, plus la proportion de « pile » se rapproche de 50 %. Avec 7 lancers tu peux avoir 3/7 ; avec 10 000 lancers tu seras tout près de 0,5.</p>`)}
${sol("Corrigé : pile_ou_face(n) et la moyenne", py(`
import random

def pile_ou_face(n):
    return [1 if random.random() < 0.5 else 0 for _ in range(n)]

for n in [10, 100, 1000, 100000]:
    tirages = pile_ou_face(n)
    print(n, sum(tirages) / n)     # se rapproche de 0,5 quand n grandit
`))}
<p><strong>Application</strong> : on répète n fois une expérience et Xᵢ = 1 si l'événement A se produit (loi de Bernoulli de paramètre p = P(A), espérance p, variance pq). La LGN dit que la fréquence observée converge vers P(A). C'est la <strong>définition fréquentiste</strong> de la probabilité :</p>
${f("P(A) = lim fₙ(A) quand n → ∞")}`
        },
        {
          id: "tcl",
          title: "Théorème central limite (TCL)",
          html: `
${box("def", "Énoncé", `<p>Soit (Xₙ) i.i.d. d'espérance μ et de variance σ² finies, Sₙ = X₁ + … + Xₙ et Zₙ = (Sₙ − nμ)/(σ√n). Alors Zₙ <strong>converge en loi</strong> vers la loi normale centrée réduite N(0 ; 1). Autrement dit, pour n assez grand :</p><p style="text-align:center"><strong>√n · (X̄ₙ − μ)/σ ≈ N(0 ; 1)</strong></p>`)}
${kid(`<p>Quelle que soit la forme de la loi de départ (une pièce, un dé, quelque chose de très bizarre), si tu fais la moyenne de beaucoup de tirages et que tu recommences plein de fois, l'histogramme de ces moyennes dessine toujours <strong>la même cloche</strong>. Et cette cloche est de plus en plus étroite : largeur ≈ σ/√n.</p>`)}
${sol("Corrigé : Zn(n, X, mu, sigma)", py(`
from math import sqrt
import matplotlib.pyplot as plt

def Zn(n, X, mu, sigma):
    s = sum(X() for _ in range(n))          # n tirages de la v.a. X
    return (s - mu * n) / (sigma * sqrt(n))

def X():
    return random.choices([1, 0], [0.5, 0.5])[0]   # pile ou face : mu = 0,5, sigma = 0,5

plt.hist([Zn(10, X, 0.5, 0.5) for _ in range(1000)], bins=15)
plt.hist([Zn(1000, X, 0.5, 0.5) for _ in range(1000)], bins=15)  # belle cloche N(0, 1)
`))}
${w("clt")}`
        },
        {
          id: "ivrogne",
          title: "Exercice : la marche de l'ivrogne",
          html: `
<p>Un ivrogne avance ou recule d'un pas au hasard sur ℤ : X₀ = 0 et Xᵢ₊₁ = Xᵢ + εᵢ, avec P(εᵢ = −1) = P(εᵢ = +1) = 0,5.</p>
${sol("Corrigé : espérance, variance, TCL", `
<p><strong>E(εᵢ)</strong> = (−1)·0,5 + (+1)·0,5 = <strong>0</strong>.</p>
<p><strong>V(εᵢ)</strong> = E(εᵢ²) − E(εᵢ)² = 1 − 0 = <strong>1</strong> (car εᵢ² = 1 toujours).</p>
<p>Xₙ = ε₀ + … + εₙ₋₁ est une somme de n variables i.i.d. d'espérance 0 et de variance 1. Le TCL donne (Xₙ − n·0)/(1·√n) = <strong>Xₙ/√n ≈ N(0 ; 1)</strong>.</p>
<p>Conséquence : après n pas, l'ivrogne est le plus souvent à une distance de l'ordre de √n du départ (environ 95 % du temps entre −2√n et +2√n). Après 10 000 pas : typiquement à moins de 200 pas.</p>
${py(`
def position_atteinte(n):
    return sum(random.choice([-1, 1]) for _ in range(n))

positions = [position_atteinte(100) for _ in range(5000)]
valeurs = sorted(set(positions))
plt.bar(valeurs, [positions.count(v) for v in valeurs])   # diagramme en bâtons : une cloche
# remarque : après 100 pas, la position est toujours PAIRE
`)}`)}`
        }
      ],
      retenir: [
        "i.i.d. = indépendantes + même loi.",
        "LGN : la moyenne empirique X̄ₙ converge en probabilité vers l'espérance μ.",
        "Fréquentiste : P(A) = limite de la fréquence de A sur des répétitions indépendantes.",
        "TCL : √n (X̄ₙ − μ)/σ converge en loi vers N(0 ; 1), quelle que soit la loi de départ (variance finie).",
        "Bernoulli(p) : espérance p, variance p(1 − p) = pq.",
        "Ivrogne : E(ε) = 0, V(ε) = 1, Xₙ/√n ≈ N(0 ; 1) → distance typique √n."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "echantillonnage",
      title: "Échantillonnage : sonder une partie pour connaître le tout",
      short: "Population, échantillon, statistique vs paramètre, fluctuation d'échantillonnage, distribution d'échantillonnage, biais, intervalle de fluctuation.",
      td: ["Échantillonnage"],
      lead: "On ne peut pas interroger tout le monde. On interroge un échantillon et on espère qu'il ressemble à la population. Deux dangers : le hasard (fluctuation) et un échantillon mal choisi (biais).",
      sections: [
        {
          id: "vocabulaire",
          title: "Le vocabulaire",
          html: `
${kid(`<p>Pour savoir si la soupe est assez salée, tu ne bois pas toute la casserole : tu goûtes <strong>une cuillère</strong>. La casserole = la population, la cuillère = l'échantillon. Si tu as bien remué (tirage au hasard), la cuillère a le goût de toute la soupe. Si tu goûtes juste en surface où le sel n'est pas descendu… c'est un <strong>biais</strong>.</p>`)}
<table>
<tr><th>Mot</th><th>Sens</th><th>Exemple du sujet</th></tr>
<tr><td>Individu</td><td>sujet étudié</td><td>un étudiant de BUT info à Reims</td></tr>
<tr><td>Population (taille N)</td><td>tous les individus qu'on voudrait étudier</td><td>les 240 étudiants (N = 240)</td></tr>
<tr><td>Échantillon (taille n)</td><td>la partie qu'on observe</td><td>30 étudiants tirés au hasard (n = 30)</td></tr>
<tr><td>Caractère</td><td>ce qu'on observe</td><td>aimer les maths</td></tr>
<tr><td>Variable</td><td>le résultat codé</td><td>1 = aime, 0 = n'aime pas</td></tr>
<tr><td><strong>Statistique</strong></td><td>mesure faite sur l'<strong>échantillon</strong></td><td>proportion de 1 parmi les 30</td></tr>
<tr><td><strong>Paramètre</strong></td><td>« vraie » valeur sur la <strong>population</strong></td><td>proportion de 1 parmi les 240</td></tr>
</table>`
        },
        {
          id: "fluctuation",
          title: "Fluctuation d'échantillonnage",
          html: `
${sol("Corrigé : sondage et 1 000 sondages", py(`
import random
import numpy as np

with open("./butmaths.txt", "r") as f:
    population = [int(s) for s in f.read().split(' ')]

echantillon = random.sample(population, 30)     # tirage aléatoire SANS remise
print(sum(echantillon), "étudiants interrogés aiment les maths")

p_vraie = sum(population) / len(population)
res = [sum(random.sample(population, 30)) / 30 for _ in range(1000)]
plt.hist(res, bins=20)                          # distribution d'échantillonnage

res2 = [r - p_vraie for r in res]               # les écarts au vrai paramètre
a, b = np.percentile(res, [2.5, 97.5])          # 95 % des proportions entre a et b
`))}
${box("def", "Idées clés", `<ul><li>Les variations de la proportion d'un échantillon à l'autre s'appellent <strong>fluctuations d'échantillonnage</strong>.</li><li>La répartition des valeurs d'une statistique sur de nombreux échantillons est sa <strong>distribution d'échantillonnage</strong> (elle mesure sa variabilité).</li><li>L'<strong>intervalle de fluctuation</strong> est l'intervalle où la proportion d'un échantillon aléatoire a le plus de chances de tomber.</li></ul>`)}
<p>Au lycée, quand on connaît la vraie proportion f de la population :</p>
${f("IF = [ f − 1/√n ; f + 1/√n ]   (≈ 95 % des échantillons de taille n)")}
${box("tip", "Taille de l'échantillon", `<p>La largeur dépend de n et <strong>pas</strong> de N : ×4 sur n divise la largeur par 2. C'est pour ça qu'un sondage national (butmathsfull.txt) n'a pas besoin d'un échantillon gigantesque. Quand on augmente n, l'histogramme se resserre autour de p.</p>`)}`
        },
        {
          id: "biais",
          title: "Le biais d'échantillonnage",
          html: `
<p>Le sujet refait le sondage en ne tirant que parmi les <strong>182 premiers</strong> individus. Or les 94 premiers sont des BUT1, les 88 suivants des BUT2 et les 58 derniers des BUT3 : les BUT3 ne peuvent <strong>jamais</strong> être interrogés.</p>
${sol("Corrigé : mise en évidence du biais", py(`
population_b = population[:182]
res_b = [sum(random.sample(population_b, 30)) / 30 for _ in range(1000)]
print(np.mean(res_b), "contre", p_vraie)     # la moyenne est décalée !

but1, but2, but3 = population[:94], population[94:182], population[182:]
for nom, g in [("BUT1", but1), ("BUT2", but2), ("BUT3", but3)]:
    print(nom, sum(g) / len(g))
# si les BUT3 aiment plus (ou moins) les maths, les exclure décale
# TOUS les sondages dans le même sens : c'est une erreur systématique.
`))}
${box("exam", "Fluctuation ≠ biais", `<ul><li><strong>Fluctuation</strong> : erreur due au hasard, dans un sens ou dans l'autre ; elle diminue quand n augmente.</li><li><strong>Biais</strong> : erreur <strong>systématique</strong> (toujours dans le même sens) car l'échantillon n'est pas représentatif ; augmenter n ne la corrige <strong>pas</strong>.</li></ul><p>Pour limiter les deux : tirages <strong>aléatoires</strong>, en nombre <strong>suffisant</strong>, et répétés si possible.</p>`)}`
        }
      ],
      retenir: [
        "Statistique = calculée sur l'échantillon ; paramètre = vraie valeur sur la population.",
        "Fluctuation d'échantillonnage : la statistique change d'un échantillon à l'autre (erreur aléatoire).",
        "Distribution d'échantillonnage : la répartition de la statistique sur de nombreux échantillons.",
        "Intervalle de fluctuation (p connu) : [f − 1/√n ; f + 1/√n] ; il se resserre quand n augmente.",
        "Biais : échantillon non représentatif → erreur systématique, que la taille ne corrige pas.",
        "random.sample = tirage sans remise ; np.percentile(res, [2.5, 97.5]) pour l'intervalle à 95 %."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "estimation",
      title: "Estimation : intervalle de confiance et bootstrap",
      short: "Estimateur, niveau de confiance, quantiles de la loi normale (scipy), intervalle de confiance d'une proportion, bootstrap.",
      td: ["Estimation"],
      lead: "Cette fois on ne connaît PAS la vraie proportion : on n'a qu'un échantillon. On donne une fourchette, avec un degré de confiance. Et si les formules ne s'appliquent pas, on rééchantillonne : c'est le bootstrap.",
      sections: [
        {
          id: "vocabulaire",
          title: "Vocabulaire et quantiles",
          html: `
<ul><li><strong>Estimateur</strong> : statistique qu'on espère proche du paramètre (ex. p̂, la proportion de l'échantillon).</li><li><strong>Intervalle de confiance</strong> : intervalle dans lequel le vrai paramètre a de bonnes chances de se trouver.</li><li><strong>Confiance</strong> (1 − α) : probabilité associée (90 %, 95 %, 99 %).</li></ul>
<p>Pour la loi normale, on passe de x à p = P(X ≤ x) avec <code>norm.cdf</code> et de p à x (le <strong>quantile</strong>) avec <code>norm.ppf</code> :</p>
${py(`
from scipy.stats import norm
norm.cdf(1.65)              # 0.9505  : P(Z <= 1,65)
norm.ppf(0.90)              # 1.2816  : le x tel que P(Z <= x) = 0,90

alpha = 0.05
q1 = norm.ppf(alpha / 2)          # -1.96
q2 = norm.ppf(1 - alpha / 2)      # +1.96
`)}
<table><tr><th>Confiance</th><th>t (quantile 1 − α/2)</th></tr><tr><td>90 %</td><td>1,645</td></tr><tr><td>95 %</td><td>1,96</td></tr><tr><td>99 %</td><td>2,576</td></tr></table>`
        },
        {
          id: "ic",
          title: "Intervalle de confiance d'une proportion",
          html: `
${kid(`<p>Tu lances un filet pour attraper un poisson invisible (la vraie proportion p). Le filet est centré sur ce que tu as vu (p̂). « Confiance 95 % » veut dire : si 100 personnes lançaient chacune leur filet avec leur propre échantillon, environ <strong>95 filets</strong> attraperaient le poisson. Un filet plus large (99 %) attrape plus souvent, mais il est moins précis.</p>`)}
${f("IC = [ p̂ − t/(2√n) ; p̂ + t/(2√n) ]")}
<p>D'où vient 1/(2√n) ? Par le TCL, p̂ ≈ N(p ; p(1 − p)/n), et p(1 − p) ≤ 1/4, donc l'écart-type est au plus 1/(2√n). (Version plus fine : p̂ ± t·√(p̂(1 − p̂)/n).)</p>
${sol("Corrigé : vérifier ce que veut dire « confiance »", py(`
with open("./butmathsfull.txt") as f:
    population = [int(s) for s in f.read().split()]
p = sum(population) / len(population)     # connu ici car environnement contrôlé
n, alpha = 100, 0.05
q1, q2 = norm.ppf(alpha / 2), norm.ppf(1 - alpha / 2)

ok = 0
for _ in range(10000):
    ech = random.choices(population, k=n)          # tirage AVEC remise
    pc = sum(ech) / n
    if q1 / (2 * n ** 0.5) <= pc - p <= q2 / (2 * n ** 0.5):
        ok += 1
print(ok / 10000)     # au moins 0,95 (la formule majore l'écart-type)
`))}
${w("ci")}
${box("exam", "Fluctuation vs confiance", `<ul><li><strong>Fluctuation</strong> : on connaît p, on prédit où tombera p̂ : [p ± …].</li><li><strong>Confiance</strong> : on connaît p̂, on encadre p : [p̂ ± …]. C'est l'outil utile en pratique.</li><li>Plus la confiance est élevée, plus l'intervalle est <strong>large</strong>. Plus n est grand, plus il est <strong>étroit</strong>.</li></ul>`)}`
        },
        {
          id: "bootstrap",
          title: "Le bootstrap",
          html: `
${kid(`<p>Tu n'as qu'un seul sac de 200 billes, et tu voudrais savoir comment varierait la proportion de billes rouges si tu avais d'autres sacs. Astuce : tu fabriques de « faux nouveaux sacs » en piochant 200 billes dans TON sac, <strong>en remettant chaque bille</strong> après l'avoir notée. Certains faux sacs auront plus de rouges, d'autres moins : leur dispersion imite celle des vrais sacs !</p>`)}
<ol><li>n = taille de l'échantillon ; choisir B (ex. 1 000) ;</li><li>répéter B fois : tirer <strong>avec remise</strong> n éléments dans l'échantillon → échantillon bootstrap ; calculer la statistique ; la stocker ;</li><li>la <strong>moyenne</strong> des B valeurs estime le paramètre ; les quantiles <strong>2,5 % et 97,5 %</strong> donnent un intervalle de confiance à 95 %.</li></ol>
${sol("Corrigé : bootstrap(data, T, b, conf=None)", py(`
def bootstrap(data, T, b, conf=None):
    n = len(data)
    stats = [T(random.choices(data, k=n)) for _ in range(b)]   # AVEC remise
    estimation = np.mean(stats)
    if conf is None:
        return estimation
    alpha = 1 - conf
    ic = list(np.quantile(stats, [alpha / 2, 1 - alpha / 2]))
    return estimation, ic

butmathssample = [int(x) for x in butmathssample]
bootstrap(butmathssample, lambda x: sum(x) / len(x), 150, 0.95)
# (0.2839..., [0.245, 0.32])
`))}
${box("key", "Pourquoi c'est génial", `<p>Aucune formule, aucune hypothèse sur la loi de la population : ça marche pour une proportion, une moyenne, une médiane, un écart-type… n'importe quelle fonction T. Le rééchantillonnage <strong>avec remise</strong> est essentiel : sans remise, chaque « faux sac » serait identique à l'original.</p>`)}`
        }
      ],
      retenir: [
        "Estimateur : statistique qui approche le paramètre ; IC : fourchette qui contient le paramètre avec une confiance 1 − α.",
        "Quantiles normaux : 1,645 (90 %), 1,96 (95 %), 2,576 (99 %) ; norm.ppf donne un quantile, norm.cdf une probabilité.",
        "IC d'une proportion : [p̂ − t/(2√n) ; p̂ + t/(2√n)] (repose sur le TCL).",
        "Confiance ↑ → intervalle plus large ; n ↑ → intervalle plus étroit.",
        "Bootstrap : B rééchantillonnages avec remise, moyenne des statistiques = estimation, quantiles 2,5 % / 97,5 % = IC 95 %."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "tests",
      title: "Tests d'hypothèse : décider avec des données",
      short: "H₀ et H₁, statistique de test, région critique, risque α, p-valeur, test de Student, échantillons indépendants ou appariés, Shapiro-Wilk, Pearson, χ², A/B testing.",
      td: ["Tests statistiques"],
      lead: "Un test, c'est un procès : on suppose l'accusé innocent (H₀) et on ne le condamne que si les preuves sont très fortes. La p-valeur mesure à quel point les données seraient surprenantes s'il était innocent.",
      sections: [
        {
          id: "vocabulaire",
          title: "Le vocabulaire du procès",
          html: `
${kid(`<p>Ton copain dit que sa pièce n'est pas truquée (<strong>H₀</strong>). Il la lance 100 fois : 90 piles ! Si la pièce était normale, ce serait presque impossible (p-valeur minuscule) : tu <strong>rejettes</strong> H₀. S'il avait obtenu 53 piles, rien d'étonnant : tu <strong>ne rejettes pas</strong> H₀… mais tu n'as pas prouvé qu'elle est honnête pour autant.</p>`)}
<table>
<tr><th>Terme</th><th>Sens</th></tr>
<tr><td><strong>H₀</strong> (hypothèse nulle)</td><td>le statu quo : pas d'effet, pas de différence, « m = valeur de référence »</td></tr>
<tr><td><strong>H₁</strong> (alternative)</td><td>ce qui contredit H₀ : il y a un effet / une différence</td></tr>
<tr><td>Statistique de test</td><td>nombre calculé sur l'échantillon qui sert à décider</td></tr>
<tr><td>Région critique</td><td>valeurs de la statistique qui mènent au rejet de H₀</td></tr>
<tr><td><strong>Risque α</strong></td><td>probabilité de rejeter H₀ <strong>à tort</strong> (souvent 5 %)</td></tr>
<tr><td><strong>p-valeur</strong></td><td>probabilité d'obtenir des données au moins aussi extrêmes <strong>si H₀ est vraie</strong></td></tr>
<tr><td>Décision</td><td>p &lt; α → rejeter H₀ ; sinon ne pas rejeter H₀</td></tr>
</table>
${w("pvalue")}`
        },
        {
          id: "demarche",
          title: "La démarche en 7 étapes",
          html: `
<ol><li>Choisir H₀ et H₁.</li><li>Choisir la statistique de test (variable de décision).</li><li>Test <strong>bilatéral</strong> (H₁ : ≠) ou <strong>unilatéral</strong> (H₁ : &lt; ou &gt;) ?</li><li>Calculer la région critique en fonction du risque α.</li><li>Calculer la statistique sur l'échantillon.</li><li>Décider et conclure.</li><li>Éventuellement, calculer la <strong>puissance</strong> du test (capacité à détecter un effet qui existe vraiment).</li></ol>
<p>En pratique : identifier le type de problème, choisir un test dont les <strong>conditions d'application</strong> sont respectées, fixer α, lancer le test, décider.</p>`
        },
        {
          id: "student",
          title: "Comparer une moyenne à une référence (Student)",
          html: `
<p><strong>Conditions</strong> : échantillon i.i.d., distribué selon une loi normale. H₀ : m = m₀ ; H₁ : m ≠ m₀ ; α = 0,05.</p>
${f("T = √n · (m_obs − m₀) / s   suit une loi de Student à n − 1 degrés de liberté")}
<p>où s² = Σ(xᵢ − m_obs)²/(n − 1) est l'estimation <strong>sans biais</strong> de la variance (le sujet écrit m₀ dans la formule ; on utilise en fait la moyenne de l'échantillon, comme scipy). On rejette H₀ si |T| &gt; t₁₋α/₂.</p>
${py(`
from scipy import stats
stats.ttest_1samp(a, popmean, alternative='two-sided')   # 'less' ou 'greater' pour un unilatéral
`)}
${sol("Corrigé de l'exercice : le programme est-il plus performant que le gold standard (3 671 s) ?", `
${py(`
import numpy as np
from scipy import stats
print(len(mesures), np.mean(mesures), np.std(mesures, ddof=1))
# 50 mesures (le sujet dit 30, la liste en contient 50) ; moyenne 3 599,3 s ; s = 158,2 s

stats.shapiro(mesures)        # p = 0,40 > 0,05 : on ne rejette pas la normalité, Student OK
stats.ttest_1samp(mesures, 3671)                       # T = -3,20 ; p = 0,0024 (bilatéral)
stats.ttest_1samp(mesures, 3671, alternative='less')   # p = 0,0012 (unilatéral)
`)}
<p>Ici « plus performant » veut dire un temps plus <strong>court</strong> : H₀ : m = 3 671 ; H₁ : m &lt; 3 671 (unilatéral). p = 0,0012 &lt; 0,05 → on <strong>rejette H₀</strong> : le programme est significativement plus rapide que le gold standard au risque de 5 % (gain moyen ≈ 72 s). Même en bilatéral (p = 0,0024) la conclusion est la même.</p>`)}`
        },
        {
          id: "autres",
          title: "Les autres tests à connaître",
          html: `
<table>
<tr><th>Situation</th><th>H₀</th><th>Fonction scipy.stats</th><th>Conditions</th></tr>
<tr><td>Deux échantillons <strong>indépendants</strong> (avec/sans, groupe témoin)</td><td>m₁ − m₂ = 0</td><td><code>ttest_ind(a, b)</code></td><td>i.i.d., normaux</td></tr>
<tr><td>Deux échantillons <strong>appariés</strong> (mêmes individus, avant/après)</td><td>m₁ − m₂ = 0</td><td><code>ttest_rel(a, b)</code></td><td>i.i.d., normaux</td></tr>
<tr><td>Normalité d'un échantillon</td><td>l'échantillon suit une loi normale</td><td><code>shapiro(x)</code></td><td>(Shapiro-Wilk)</td></tr>
<tr><td>Corrélation linéaire de deux variables <strong>quantitatives</strong></td><td>ρ = 0 (pas de corrélation)</td><td><code>pearsonr(x, y)</code></td><td></td></tr>
<tr><td>Indépendance de deux variables <strong>qualitatives</strong></td><td>X et Y indépendantes</td><td><code>chi2_contingency(table)</code></td><td>effectifs des cellules &gt; 5, total &gt; 50</td></tr>
</table>
${box("exam", "Pièges", `<ul><li><strong>Indépendants vs appariés</strong> : avant/après sur les mêmes personnes → <code>ttest_rel</code>, pas <code>ttest_ind</code>.</li><li>Pour Shapiro, H₀ = « c'est normal » : une <strong>grande</strong> p-valeur est une bonne nouvelle pour pouvoir utiliser Student.</li><li>« Ne pas rejeter H₀ » ≠ « H₀ est vraie ».</li><li>La p-valeur n'est <strong>pas</strong> la probabilité que H₀ soit vraie.</li></ul>`)}`
        },
        {
          id: "ab",
          title: "A/B testing",
          html: `
<p>Le sommaire du prof termine par l'<strong>A/B testing</strong> (page de TP pas encore en ligne) : c'est une application directe des tests.</p>
${kid(`<p>Un site web montre la version A d'un bouton à la moitié des visiteurs (tirés au hasard) et la version B à l'autre moitié. Le bouton B fait-il <em>vraiment</em> plus cliquer, ou est-ce le hasard ?</p>`)}
<ul><li>Deux groupes <strong>indépendants</strong>, affectés <strong>aléatoirement</strong> (sinon biais !).</li><li>Variable « a cliqué » qualitative oui/non → tableau de contingence 2×2 version × clic → <code>chi2_contingency</code> (ou test de comparaison de deux proportions).</li><li>Variable quantitative (panier moyen, temps passé) → <code>ttest_ind</code> si les conditions sont respectées.</li><li>On fixe α et la taille d'échantillon <strong>avant</strong> de regarder les résultats (s'arrêter dès que « ça devient significatif » gonfle le risque d'erreur).</li></ul>
${py(`
from scipy.stats import chi2_contingency
#            clic  pas clic
table = [[120,  880],      # version A
         [160,  840]]      # version B
chi2, p, ddl, attendus = chi2_contingency(table)
print(p)    # p < 0,05 -> la différence de taux de clic est significative
`)}`
        }
      ],
      retenir: [
        "H₀ = statu quo (pas d'effet) ; H₁ = l'effet ; on ne « prouve » jamais H₀, on la rejette ou non.",
        "α = risque de rejeter H₀ à tort ; p-valeur = P(données au moins aussi extrêmes | H₀ vraie) ; p < α → rejet.",
        "Démarche : hypothèses, statistique, uni/bilatéral, région critique, calcul, décision, puissance.",
        "Student 1 échantillon : T = √n (m_obs − m₀)/s, n − 1 ddl ; ttest_1samp (conditions : i.i.d. et normalité, vérifiée avec shapiro).",
        "ttest_ind = indépendants, ttest_rel = appariés, pearsonr = corrélation, chi2_contingency = indépendance de qualitatives.",
        "A/B testing : deux groupes aléatoires, comparer avec χ² (proportions) ou Student (moyennes)."
      ]
    }
  );
})();
