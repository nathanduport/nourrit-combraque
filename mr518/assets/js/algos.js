/* =========================================================
   Onglet « Algos » : les algorithmes à connaître, rangés par TD,
   en pseudo-code court avec ce qu'il faut retenir.
   ========================================================= */
(function () {
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const KW = "fonction|si|alors|sinon|tant|que|pour|chaque|de|faire|fin|retourner|répéter|jusqu|vrai|faux|et|ou|non|dans|arrêter|vide";
  const RE = new RegExp("(#.*$)|\\b(" + KW + ")\\b|\\b(0x[0-9A-Fa-f]+|\\d+(?:\\.\\d+)?)\\b|([A-Za-z_]\\w*)(?=\\()", "gm");
  function hl(src) {
    let out = "", last = 0, m;
    src = src.replace(/^\n/, "").replace(/\s+$/, "");
    RE.lastIndex = 0;
    while ((m = RE.exec(src))) {
      out += esc(src.slice(last, m.index));
      const t = esc(m[0]);
      out += '<span class="' + (m[1] ? "tok-c" : m[2] ? "tok-k" : m[3] ? "tok-n" : "tok-f") + '">' + t + "</span>";
      last = m.index + m[0].length;
    }
    return out + esc(src.slice(last));
  }

  const FAMILIES = { td1: "TD 1 · Mesurer", td2: "TD 2 · Analyser", td3: "TD 3 · Structurer" };

  window.ALGOS = [
    /* ================= TD 1 ================= */
    {
      id: "chrono", fam: "td1", ex: "TD 1 · Ex 2", ch: "experimental", title: "Chronométrer une fonction",
      idea: "Comme quand on chronomètre une course : on lance la fonction pour des tailles n de plus en plus grandes, et on note le temps à chaque fois.",
      code: `
fonction create_time_data(n_start, n_end)
    X = liste vide ; Y = liste vide
    pour n de n_start à n_end faire
        donnees = preparer(n)          # on prépare AVANT de chronométrer
        t0 = process_time()
        function_to_test(donnees)
        t1 = process_time()
        ajouter n à X ; ajouter t1 - t0 à Y
    fin pour
    retourner X, Y`,
      keys: [
        "process_time compte seulement le travail de ton programme, pas celui des autres.",
        "Si tu prépares les données pendant le chrono, tu mesures la préparation au lieu de l'algo.",
        "Petit piège du TD : il manque import time et import numpy dans le code fourni."
      ],
      meta: [["Sert à", "obtenir les points (n, temps)"]]
    },
    {
      id: "regression", fam: "td1", ex: "TD 1 · Ex 3", ch: "experimental", title: "Deviner la complexité avec une droite",
      idea: "Une courbe, c'est dur à reconnaître ; une droite, c'est facile. On change les axes pour que la courbe devienne droite, puis on mesure sa pente.",
      code: `
X = log(n) pour chaque n
Y = log(temps) pour chaque temps
(pente, origine, R2) = linear_regression(X, Y)
# pente ≈ 1 → linéaire     pente ≈ 2 → quadratique
# pente ≈ 3 → cubique      pente un peu > 1 → n log n
si R2 est proche de 1 alors la droite colle bien aux points`,
      keys: [
        "Axes log-log : les nᵏ deviennent des droites, et la pente donne k.",
        "Axe vertical en log seulement : ce sont les exponentielles qui deviennent droites.",
        "Un R² proche de 1 ne prouve pas tout : compare plusieurs modèles."
      ],
      meta: [["Pente", "= l'exposant k"], ["R²", "proche de 1 = bon"]]
    },

    /* ================= TD 2 ================= */
    {
      id: "somme", fam: "td2", ex: "TD 2 · Ex 0", ch: "iteratif", title: "Somme et produit de a à b",
      idea: "Pour additionner de a à b, tu peux tout ajouter un par un… ou utiliser l'astuce du petit Gauss qui donne la réponse d'un coup.",
      code: `
fonction somme(a, b)                   # n = b - a + 1 tours
    s = 0
    pour i de a à b faire s = s + i
    retourner s

fonction somme_gauss(a, b)             # une seule formule
    retourner (b - a + 1) * (a + b) / 2

fonction produit(a, b)                 # pas de formule magique ici
    p = 1
    pour i de a à b faire p = p * i
    retourner p`,
      keys: [
        "Boucle : n tours, donc Θ(n). Gauss : toujours pareil, Θ(1).",
        "Le produit n'a pas d'astuce : Θ(n). Si 0 est entre a et b, la réponse est 0 tout de suite.",
        "Attention : les produits deviennent énormes très vite."
      ],
      meta: [["Somme boucle", "Θ(n)"], ["Gauss", "Θ(1)"], ["Produit", "Θ(n)"]]
    },
    {
      id: "binomial", fam: "td2", ex: "TD 2 · Ex 0", ch: "iteratif", title: "Arrangements et combinaisons",
      idea: "Aₙᵏ, c'est le nombre de façons de ranger k objets choisis parmi n ; Cₙᵏ, le nombre de façons de les choisir sans s'occuper de l'ordre.",
      code: `
fonction arrangement(n, k)             # n × (n-1) × … , k fois
    a = 1
    pour i de 0 à k - 1 faire a = a * (n - i)
    retourner a

fonction combinaison(n, k)
    si k > n - k alors k = n - k       # choisir k = laisser n - k
    c = 1
    pour i de 0 à k - 1 faire
        c = c * (n - i) / (i + 1)      # la division tombe toujours juste
    retourner c`,
      keys: [
        "Arrangement : k multiplications, donc Θ(k).",
        "Combinaison : on prend le plus petit entre k et n − k, donc Θ(min(k, n−k)).",
        "Le pire cas, c'est k = n/2."
      ],
      meta: [["Aₙᵏ", "Θ(k)"], ["Cₙᵏ", "Θ(min(k, n−k))"]]
    },
    {
      id: "bulle", fam: "td2", ex: "TD 2 · Ex 1", ch: "tris", title: "Tri bulle",
      idea: "On compare les voisins deux par deux et on les échange s'ils sont mal rangés : les grands remontent comme des bulles.",
      code: `
fonction tri_bulle(T)
    pour dernier de n - 1 à 1 faire
        echange = faux
        pour i de 0 à dernier - 1 faire
            si T[i] > T[i + 1] alors
                échanger T[i] et T[i + 1] ; echange = vrai
        fin pour
        si non echange alors arrêter   # rien n'a bougé : c'est trié
    fin pour`,
      keys: [
        "Déjà trié : un seul passage grâce au drapeau, Θ(n).",
        "Trié à l'envers : on compare presque tout avec tout, Θ(n²).",
        "Ne prend pas de place en plus."
      ],
      meta: [["Meilleur", "Θ(n)"], ["Pire", "Θ(n²)"], ["Moyen", "Θ(n²)"]]
    },
    {
      id: "selection", fam: "td2", ex: "TD 2 · Ex 1", ch: "tris", title: "Tri par sélection",
      idea: "On cherche le plus petit, on le met en premier ; puis on cherche le plus petit du reste, et ainsi de suite.",
      code: `
fonction tri_selection(T)
    pour i de 0 à n - 2 faire
        m = i
        pour j de i + 1 à n - 1 faire
            si T[j] < T[m] alors m = j
        fin pour
        échanger T[i] et T[m]
    fin pour`,
      keys: [
        "Il fait toujours le même nombre de comparaisons : Θ(n²) dans tous les cas.",
        "Mais il fait très peu d'échanges : au plus n − 1."
      ],
      meta: [["Tous les cas", "Θ(n²)"]]
    },
    {
      id: "insertion", fam: "td2", ex: "TD 2 · Ex 1", ch: "tris", title: "Tri par insertion",
      idea: "Comme avec des cartes en main : tu prends la carte suivante et tu la glisses à sa place parmi celles déjà rangées.",
      code: `
fonction tri_insertion(T)
    pour i de 1 à n - 1 faire
        x = T[i] ; j = i - 1
        tant que j >= 0 et T[j] > x faire
            T[j + 1] = T[j]            # on pousse vers la droite
            j = j - 1
        fin tant que
        T[j + 1] = x
    fin pour`,
      keys: [
        "Déjà trié : chaque carte est déjà à sa place, Θ(n).",
        "Trié à l'envers : chaque carte doit traverser tout le paquet, Θ(n²).",
        "Très bon quand les données sont presque triées."
      ],
      meta: [["Meilleur", "Θ(n)"], ["Pire", "Θ(n²)"], ["Moyen", "Θ(n²)"]]
    },
    {
      id: "fusion", fam: "td2", ex: "TD 2 · Ex 1", ch: "tris", title: "Tri fusion",
      idea: "On coupe le paquet en deux, on trie chaque moitié, puis on mélange les deux paquets triés en prenant toujours la plus petite carte du dessus.",
      code: `
fonction tri_fusion(T)
    si taille(T) <= 1 alors retourner T
    G = tri_fusion(première moitié de T)
    D = tri_fusion(seconde moitié de T)
    retourner fusion(G, D)

fonction fusion(G, D)
    R = liste vide
    tant que G et D ne sont pas vides faire
        enlever le plus petit des deux premiers et l'ajouter à R
    ajouter à R ce qui reste
    retourner R`,
      keys: [
        "Toujours Θ(n log n), quelles que soient les données.",
        "Il a besoin d'un deuxième tableau : Θ(n) de place en plus."
      ],
      meta: [["Tous les cas", "Θ(n log n)"], ["Place", "Θ(n)"]]
    },
    {
      id: "quicksort", fam: "td2", ex: "TD 2 · Ex 1", ch: "tris", title: "Tri rapide",
      idea: "On choisit une carte « pivot » : les plus petites vont à gauche, les plus grandes à droite, et on recommence de chaque côté.",
      code: `
fonction quicksort(T, g, d)
    si g >= d alors retourner
    p = partition(T, g, d)             # le pivot est à sa place p
    quicksort(T, g, p - 1)
    quicksort(T, p + 1, d)

fonction partition(T, g, d)
    pivot = T[d] ; i = g
    pour j de g à d - 1 faire
        si T[j] < pivot alors échanger T[i] et T[j] ; i = i + 1
    échanger T[i] et T[d]
    retourner i`,
      keys: [
        "Si le pivot coupe bien en deux : Θ(n log n).",
        "Si le pivot est toujours le plus petit ou le plus grand (tableau déjà trié) : Θ(n²)."
      ],
      meta: [["Moyen", "Θ(n log n)"], ["Pire", "Θ(n²)"]]
    },
    {
      id: "tri_bool", fam: "td2", ex: "TD 2 · Ex 1", ch: "tris", title: "Trier des booléens",
      idea: "Avec seulement vrai et faux, pas besoin de comparer : on compte les faux, puis on réécrit le tableau.",
      code: `
fonction tri_booleens(T)
    nb_faux = 0
    pour chaque x dans T faire
        si x == faux alors nb_faux = nb_faux + 1
    pour i de 0 à n - 1 faire
        si i < nb_faux alors T[i] = faux sinon T[i] = vrai`,
      keys: [
        "Deux passages sur le tableau : Θ(n).",
        "Plus rapide que n log n, car on ne compare pas les éléments."
      ],
      meta: [["Tous les cas", "Θ(n)"]]
    },
    {
      id: "sequentielle", fam: "td2", ex: "TD 2 · Ex 2", ch: "recherche", title: "Recherche dans un tableau non trié",
      idea: "Le tableau est en désordre : on regarde les cases une par une, comme quand on cherche son ami dans une file.",
      code: `
fonction recherche(T, x)
    pour i de 0 à n - 1 faire
        si T[i] == x alors retourner i
    retourner -1                       # pas trouvé
# nombres à virgule : tester abs(T[i] - x) < epsilon`,
      keys: [
        "Trouvé dans la première case : Θ(1). Absent : on regarde tout, Θ(n).",
        "Nombres à virgule : on ne teste pas l'égalité exacte, à cause des arrondis.",
        "Booléens au hasard : on trouve en moyenne après 2 essais."
      ],
      meta: [["Meilleur", "Θ(1)"], ["Pire", "Θ(n)"], ["Moyen", "Θ(n)"]]
    },
    {
      id: "dichotomie", fam: "td2", ex: "TD 2 · Ex 2", ch: "recherche", title: "Recherche dans un tableau trié (dichotomie)",
      idea: "Comme dans un dictionnaire : tu ouvres au milieu, tu vois si c'est avant ou après, et tu jettes la moitié inutile.",
      code: `
fonction dichotomie(T, x)
    g = 0 ; d = n - 1
    tant que g <= d faire
        m = (g + d) // 2
        si T[m] == x alors retourner m
        sinon si T[m] < x alors g = m + 1
        sinon d = m - 1
    fin tant que
    retourner -1`,
      keys: [
        "On divise par deux à chaque tour : Θ(log n).",
        "Booléens triés : pour savoir s'il y a un vrai, il suffit de regarder la dernière case, Θ(1)."
      ],
      meta: [["Meilleur", "Θ(1)"], ["Pire", "Θ(log n)"]]
    },
    {
      id: "matrice_somme", fam: "td2", ex: "TD 2 · Ex 3", ch: "matrices", title: "Somme de matrices",
      idea: "Deux grilles de même taille : on additionne case par case, comme deux tableaux de bataille navale superposés.",
      code: `
fonction somme_mat(A, B)               # n lignes, m colonnes
    C = matrice n × m
    pour i de 0 à n - 1 faire
        pour j de 0 à m - 1 faire
            C[i][j] = A[i][j] + B[i][j]     # booléens : A OU B
    retourner C`,
      keys: [
        "n × m cases, donc Θ(n·m), soit Θ(n²) si la grille est carrée.",
        "Impossible de faire mieux : il faut bien écrire toutes les cases.",
        "Même coût en version booléenne."
      ],
      meta: [["Tous les cas", "Θ(n·m)"]]
    },
    {
      id: "matrice_produit", fam: "td2", ex: "TD 2 · Ex 3", ch: "matrices", title: "Produit de matrices",
      idea: "Chaque case du résultat, c'est une ligne de A multipliée par une colonne de B, puis tout additionné.",
      code: `
fonction produit_mat(A, B)             # n×m fois m×p
    C = matrice n × p remplie de 0
    pour i de 0 à n - 1 faire
        pour j de 0 à p - 1 faire
            pour k de 0 à m - 1 faire
                C[i][j] = C[i][j] + A[i][k] * B[k][j]
    retourner C
# booléens : C[i][j] = vrai dès qu'un A[i][k] ET B[k][j] est vrai`,
      keys: [
        "Trois boucles : Θ(n³) pour des grilles carrées.",
        "Version booléenne : on peut s'arrêter dès qu'on trouve un vrai. Au mieux Θ(n²), au pire Θ(n³)."
      ],
      meta: [["Réels", "Θ(n³)"], ["Booléens", "Θ(n²) à Θ(n³)"]]
    },
    {
      id: "matrice_parallele", fam: "td2", ex: "TD 2 · Ex 3", ch: "matrices", title: "Matrices avec plusieurs processeurs",
      idea: "Pour colorier une grande fresque plus vite, on la partage : avec p enfants, chacun fait un paquet de lignes.",
      code: `
# p processeurs, chacun reçoit n/p lignes
pour chaque processeur q en parallèle faire
    pour chaque ligne i de son paquet faire
        calculer la ligne i de C       # somme ou produit
# mémoire partagée : tout le monde lit A et B, écrit ses lignes
# mémoire distribuée : il faut d'abord ENVOYER les morceaux`,
      keys: [
        "Mémoire partagée : somme en Θ(n²/p), produit en Θ(n³/p).",
        "Chacun écrit dans ses propres cases : pas de bagarre.",
        "Mémoire distribuée : il faut ajouter le temps d'envoi des messages."
      ],
      meta: [["Somme", "Θ(n²/p)"], ["Produit", "Θ(n³/p)"]]
    },
    {
      id: "hybride", fam: "td2", ex: "TD 2 · Ex 4", ch: "recherche", title: "k recherches : trier d'abord ou pas ?",
      idea: "Si tu cherches une seule chose, tu fouilles. Si tu cherches plein de choses, ça vaut le coup de tout ranger d'abord.",
      code: `
fonction recherche_hybride(T, valeurs, c)    # T de longueur l
    k = nombre de valeurs
    si k > c * log(l) alors
        trier(T)                               # Θ(l log l), une fois
        pour chaque x dans valeurs faire dichotomie(T, x)
    sinon
        pour chaque x dans valeurs faire recherche(T, x)`,
      keys: [
        "Une par une : Θ(k·l).",
        "Trier puis dichotomie : Θ((l + k)·log l).",
        "Trier gagne quand k dépasse environ log l ; le seuil c se mesure comme au TD 1."
      ],
      meta: [["Sans tri", "Θ(k·l)"], ["Avec tri", "Θ((l+k)·log l)"]]
    },
    {
      id: "fifo", fam: "td2", ex: "TD 2 · Ex 5", ch: "files", title: "File d'attente (premier arrivé, premier servi)",
      idea: "Comme la file de la cantine : on entre par le bout, on sort par le devant. Avec un pointeur sur chaque bout, tout est instantané.",
      code: `
# liste chaînée avec tete et queue
fonction enfiler(x)
    m = nouveau maillon(x)
    si file vide alors tete = m sinon queue.suivant = m
    queue = m

fonction defiler()
    x = tete.valeur
    tete = tete.suivant
    si tete est vide alors queue = vide
    retourner x`,
      keys: [
        "Enfiler, défiler, regarder la tête, tester si c'est vide : tout en Θ(1).",
        "Sans pointeur de queue, enfiler coûterait Θ(n).",
        "En Python, liste.pop(0) coûte Θ(n) : utiliser collections.deque."
      ],
      meta: [["Toutes les opérations", "Θ(1)"]]
    },
    {
      id: "priorite", fam: "td2", ex: "TD 2 · Ex 5", ch: "files", title: "File de priorité (tas)",
      idea: "Comme aux urgences : on ne sert pas le premier arrivé mais le plus urgent. Le tas garde toujours le plus urgent tout en haut.",
      code: `
# tableau : parent(i) = (i-1)//2, enfants 2i+1 et 2i+2
fonction enfiler(tas, x)
    ajouter x à la fin
    tant que x est plus petit que son parent faire
        échanger x et son parent       # il remonte

fonction defiler(tas)
    mini = tas[0]
    mettre le dernier élément à la place de tas[0]
    tant qu'il est plus grand qu'un de ses enfants faire
        l'échanger avec le plus petit enfant   # il descend
    retourner mini`,
      keys: [
        "L'arbre a une hauteur log n : enfiler et défiler en Θ(log n).",
        "Le plus urgent est toujours en tas[0] : le voir coûte Θ(1).",
        "Liste en désordre : enfiler Θ(1), défiler Θ(n). Liste triée : c'est l'inverse."
      ],
      meta: [["Enfiler", "Θ(log n)"], ["Défiler", "Θ(log n)"], ["Tête", "Θ(1)"]]
    },
    {
      id: "hierarchique", fam: "td2", ex: "TD 2 · Ex 5", ch: "files", title: "File hiérarchique",
      idea: "S'il n'y a que quelques niveaux (urgent, normal, pas pressé), on fait une petite file par niveau.",
      code: `
# F[0..K-1] : une file FIFO par niveau, 0 = le plus urgent
fonction enfiler(x, niveau)
    enfiler x dans F[niveau]

fonction defiler()
    pour niveau de 0 à K - 1 faire
        si F[niveau] n'est pas vide alors
            retourner defiler dans F[niveau]`,
      keys: [
        "Enfiler : Θ(1).",
        "Défiler : on regarde les K niveaux, Θ(K), donc Θ(1) si K est petit et fixe.",
        "À urgence égale, le premier arrivé reste le premier servi."
      ],
      meta: [["Enfiler", "Θ(1)"], ["Défiler", "Θ(K)"]]
    },

    /* ================= TD 3 ================= */
    {
      id: "bits_naif", fam: "td3", ex: "TD 3 · Ex 1", ch: "bits-pascal", title: "Compter les bits à 1, un par un",
      idea: "Un nombre en binaire, c'est une rangée de p ampoules. On regarde chaque ampoule et on compte celles qui sont allumées.",
      code: `
fonction popcount_naif(x)
    c = 0
    pour i de 1 à p faire
        c = c + (x & 1)                # l'ampoule de droite est-elle allumée ?
        x = x >> 1                     # on décale pour voir la suivante
    retourner c`,
      keys: [
        "On regarde les p bits : Θ(p)."
      ],
      meta: [["Temps", "Θ(p)"]]
    },
    {
      id: "bits_masques", fam: "td3", ex: "TD 3 · Ex 1", ch: "bits-pascal", title: "Compter les bits à 1 en log p",
      idea: "Comme un tournoi : on additionne les bits par 2, puis les paires par 4, puis par 8… La taille des groupes double à chaque étape.",
      code: `
fonction popcount32(x)
    x = (x & 0x55555555) + ((x >> 1) & 0x55555555)   # par 2
    x = (x & 0x33333333) + ((x >> 2) & 0x33333333)   # par 4
    x = (x & 0x0F0F0F0F) + ((x >> 4) & 0x0F0F0F0F)   # par 8
    x = (x & 0x00FF00FF) + ((x >> 8) & 0x00FF00FF)   # par 16
    x = (x & 0x0000FFFF) + ((x >> 16) & 0x0000FFFF)  # par 32
    retourner x`,
      keys: [
        "Pour 32 bits, seulement 5 étapes : log₂ 32.",
        "Chaque étape travaille sur tout le mot d'un coup : Θ(log p)."
      ],
      meta: [["Temps", "Θ(log p)"]]
    },
    {
      id: "pascal", fam: "td3", ex: "TD 3 · Ex 2", ch: "bits-pascal", title: "Triangle de Pascal rangé à l'avance",
      idea: "On remplit le triangle une bonne fois : chaque case est la somme des deux cases du dessus. Ensuite, on lit les réponses directement.",
      code: `
fonction construire(N)
    P = tableau de N + 1 lignes        # ligne i : i + 1 cases
    pour i de 0 à N faire
        P[i][0] = 1 ; P[i][i] = 1
        pour j de 1 à i - 1 faire
            P[i][j] = P[i-1][j-1] + P[i-1][j]
    retourner P
# ensuite : C(n, k) = P[n][k]`,
      keys: [
        "Construire coûte Θ(N²) en temps et en place.",
        "Ensuite, chaque question coûte Θ(1).",
        "Ça devient rentable si on pose plus d'environ N questions."
      ],
      meta: [["Construire", "Θ(N²)"], ["Question", "Θ(1)"]]
    },
    {
      id: "lineaire", fam: "td3", ex: "TD 3 · Ex 3-4", ch: "structures", title: "Tableau ou liste chaînée",
      idea: "Le tableau, c'est une étagère numérotée : on va direct à la bonne place. La liste chaînée, c'est un jeu de piste : il faut suivre les flèches.",
      code: `
# tableau NON trié de n éléments
fonction ajouter(x)
    T[n] = x ; n = n + 1               # Θ(1)

fonction supprimer(x)
    i = recherche(T, x)                # Θ(n) pour le trouver
    T[i] = T[n - 1] ; n = n - 1        # on bouche le trou avec le dernier

# tableau TRIÉ : recherche par dichotomie Θ(log n),
# mais ajouter ou supprimer oblige à décaler : Θ(n)`,
      keys: [
        "Tableau : aller à la case i coûte Θ(1). Liste chaînée : Θ(n).",
        "Non trié : ajouter Θ(1), chercher Θ(n).",
        "Trié : chercher vite (log n) mais ajouter lentement (n)."
      ],
      meta: [["Accès tableau", "Θ(1)"], ["Accès liste", "Θ(n)"]]
    },
    {
      id: "abr", fam: "td3", ex: "TD 3 · Ex 3-4", ch: "structures", title: "Arbre binaire de recherche",
      idea: "Comme le jeu « plus petit, plus grand » : à chaque nœud, plus petit on va à gauche, plus grand on va à droite.",
      code: `
fonction rechercher(a, x)
    tant que a n'est pas vide faire
        si x == a.cle alors retourner vrai
        sinon si x < a.cle alors a = a.gauche
        sinon a = a.droite
    retourner faux

fonction inserer(a, x)
    si a est vide alors retourner nouveau noeud(x)
    si x < a.cle alors a.gauche = inserer(a.gauche, x)
    sinon a.droite = inserer(a.droite, x)
    retourner a`,
      keys: [
        "Le coût dépend de la hauteur h : Θ(h).",
        "Données mélangées : h ≈ log n.",
        "Données déjà triées : l'arbre devient une longue ligne, h = n − 1, donc Θ(n)."
      ],
      meta: [["Moyen", "Θ(log n)"], ["Pire", "Θ(n)"]]
    },
    {
      id: "chemin", fam: "td3", ex: "TD 3 · Ex 5", ch: "dynamique", title: "Chemin le moins cher dans un tableau",
      idea: "Tu descends une grille ligne par ligne. Pour chaque case, tu retiens le prix le moins cher pour y arriver, au lieu de tout réessayer.",
      code: `
fonction chemin_optimal(T)             # l lignes, c colonnes
    M[0][j] = T[0][j] pour chaque j
    pour i de 1 à l - 1 faire
        pour j de 0 à c - 1 faire
            M[i][j] = T[i][j] + min(M[i-1][j-1], M[i-1][j], M[i-1][j+1])
            # on oublie les voisins qui sortent du tableau
    retourner le minimum de la dernière ligne de M`,
      keys: [
        "Tout essayer : jusqu'à 3 choix par ligne, c'est exponentiel.",
        "En retenant les résultats : l × c cases, chacune en Θ(1), donc Θ(l·c).",
        "C'est l'idée de la programmation dynamique : ne jamais refaire deux fois le même calcul."
      ],
      meta: [["Temps", "Θ(l·c)"]]
    },
    {
      id: "fibo", fam: "td3", ex: "TD 3 · Ex 6", ch: "dynamique", title: "Fibonacci : double ou simple",
      idea: "Chaque nombre est la somme des deux d'avant. La version « double » recalcule sans arrêt les mêmes nombres ; la version simple avance d'un pas à la fois.",
      code: `
fonction fib_double(n)                 # récursion multiple
    si n < 2 alors retourner n
    retourner fib_double(n - 1) + fib_double(n - 2)

fonction fib_iter(n)                   # on garde les deux derniers
    a = 0 ; b = 1
    pour i de 1 à n faire
        (a, b) = (b, a + b)
    retourner a`,
      keys: [
        "Double : le nombre d'appels explose, Θ(φⁿ) avec φ ≈ 1,618.",
        "Simple ou boucle : n étapes, Θ(n).",
        "La boucle n'utilise presque pas de place : Θ(1)."
      ],
      meta: [["Double", "Θ(φⁿ)"], ["Simple", "Θ(n)"]]
    },
    {
      id: "trie", fam: "td3", ex: "TD 3 · Ex 7", ch: "texte", title: "Dictionnaire en arbre",
      idea: "Un arbre de lettres : pour écrire « chat », on descend C, puis H, puis A, puis T, et on plante un petit drapeau « fin de mot ».",
      code: `
fonction ajouter(racine, mot)
    noeud = racine
    pour chaque lettre dans mot faire
        si noeud n'a pas d'enfant pour lettre alors en créer un
        noeud = enfant(noeud, lettre)
    noeud.fin_de_mot = vrai

fonction contient(racine, mot)
    noeud = racine
    pour chaque lettre dans mot faire
        si noeud n'a pas d'enfant pour lettre alors retourner faux
        noeud = enfant(noeud, lettre)
    retourner noeud.fin_de_mot         # sans ça, « cha » serait trouvé !`,
      keys: [
        "Le coût dépend de la longueur m du mot : Θ(m).",
        "Il ne dépend PAS du nombre de mots dans le dictionnaire.",
        "Les mots qui commencent pareil partagent le même chemin."
      ],
      meta: [["Ajouter", "Θ(m)"], ["Chercher", "Θ(m)"]]
    },
    {
      id: "motif", fam: "td3", ex: "TD 3 · Ex 8", ch: "texte", title: "Chercher un mot dans un texte",
      idea: "On pose le mot à chaque position du texte et on compare lettre par lettre, jusqu'à une différence.",
      code: `
fonction occurrences(texte, mot)       # n lettres, m lettres
    R = liste vide
    pour i de 0 à n - m faire
        j = 0
        tant que j < m et texte[i + j] == mot[j] faire j = j + 1
        si j == m alors ajouter i à R
    retourner R`,
      keys: [
        "Au pire, environ n × m comparaisons : Θ((n − m + 1)·m).",
        "Exemple de pire cas : texte « aaaa…a » et mot « aa…ab ».",
        "Pour savoir seulement si le mot est présent, on s'arrête à la première trouvaille."
      ],
      meta: [["Pire", "Θ((n−m+1)·m)"]]
    },
    {
      id: "distribue", fam: "td3", ex: "TD 3 · Ex 8", ch: "texte", title: "Chercher un mot avec p processeurs",
      idea: "On coupe le texte en p morceaux, un par processeur. Mais un mot peut être coupé en deux à la frontière, alors les morceaux se chevauchent un peu.",
      code: `
taille = n / p
pour chaque processeur q en parallèle faire
    debut = q * taille
    bloc = texte[debut .. debut + taille + m - 1]   # déborde de m-1 lettres
    pour chaque position i trouvée dans bloc faire
        si i < taille alors                         # le mot COMMENCE dans ce bloc
            envoyer debut + i                       # position dans le vrai texte
rassembler toutes les positions`,
      keys: [
        "Chaque bloc déborde de m − 1 lettres pour ne rater aucun mot.",
        "Un mot appartient au bloc où il commence : pas de doublon.",
        "Position réelle = début du bloc + position dans le bloc."
      ],
      meta: [["Calcul", "O((n/p + m)·m) par processeur"]]
    }
  ];

  const chIdx = (id) => CHAPTERS.findIndex((c) => c.id === id);

  window.renderAlgos = function (app, focus) {
    const fams = Object.keys(FAMILIES);
    let n = 0;
    app.innerHTML = `
      <div class="container wide">
        <div class="chapter-head">
          <div class="kicker">Révision</div>
          <h1>Les algos des TD en pseudo-code</h1>
          <p class="lead">Tous les algos des TD, dans l'ordre : TD 1, puis TD 2, puis TD 3. Pour chacun, l'idée expliquée simplement, un pseudo-code court à savoir réécrire, et ce qu'il faut retenir.</p>
        </div>
        <div class="algo-toolbar">
          <div class="algo-filters" aria-label="Filtrer par TD">
            <button type="button" class="on" data-fam="all">Tous <span>${ALGOS.length}</span></button>
            ${fams.map((f) => `<button type="button" data-fam="${f}">${FAMILIES[f].split(" · ")[0]} <span>${ALGOS.filter((a) => a.fam === f).length}</span></button>`).join("")}
          </div>
          <label class="algo-train"><input type="checkbox" data-train> <span>Mode entraînement</span><small>masque le code</small></label>
        </div>
        <nav class="algo-index" aria-label="Algorithmes">${ALGOS.map((a) => `<a href="#/algos/${a.id}" data-fam="${a.fam}">${esc(a.title)}</a>`).join("")}</nav>
        <div class="algo-list">
          ${fams.map((f) => `
          <section class="algo-group" data-fam="${f}">
            <h2 class="algo-group-title">${FAMILIES[f]}</h2>
            ${ALGOS.filter((a) => a.fam === f).map((a) => { n++; const ci = chIdx(a.ch); return `
            <article class="algo" id="algo-${a.id}">
              <header class="algo-head">
                <span class="algo-num">${String(n).padStart(2, "0")}</span>
                <div class="algo-title"><span class="algo-ex">${esc(a.ex)}</span><h3>${esc(a.title)}</h3></div>
              </header>
              <p class="algo-idea">${esc(a.idea)}</p>
              <div class="algo-code">
                <pre data-lang="pseudo-code"><code>${hl(a.code)}</code></pre>
                <button type="button" class="algo-reveal" data-reveal>Afficher le code</button>
              </div>
              <div class="algo-keys">
                <ul>${a.keys.map((k) => `<li>${esc(k)}</li>`).join("")}</ul>
                <dl>${a.meta.map((m) => `<div><dt>${esc(m[0])}</dt><dd>${esc(m[1])}</dd></div>`).join("")}</dl>
                ${ci >= 0 ? `<a class="algo-link" href="#/cours/${a.ch}">Leçon ${String(ci + 1).padStart(2, "0")} · ${esc(CHAPTERS[ci].title)} →</a>` : ""}
              </div>
            </article>`; }).join("")}
          </section>`).join("")}
        </div>
      </div>`;

    const list = app.querySelector(".algo-list"), index = app.querySelector(".algo-index");
    app.querySelectorAll(".algo-filters button").forEach((btn) => {
      btn.addEventListener("click", () => {
        const f = btn.dataset.fam;
        app.querySelectorAll(".algo-filters button").forEach((b) => b.classList.toggle("on", b === btn));
        list.querySelectorAll(".algo-group").forEach((el) => { el.hidden = f !== "all" && el.dataset.fam !== f; });
        index.querySelectorAll("a").forEach((el) => { el.hidden = f !== "all" && el.dataset.fam !== f; });
      });
    });
    const train = app.querySelector("[data-train]");
    try { train.checked = localStorage.getItem("mr518-algos-train") === "1"; } catch (e) {}
    const applyTrain = () => {
      list.classList.toggle("training", train.checked);
      list.querySelectorAll(".algo").forEach((el) => el.classList.remove("revealed"));
      try { localStorage.setItem("mr518-algos-train", train.checked ? "1" : "0"); } catch (e) {}
    };
    train.addEventListener("change", applyTrain);
    applyTrain();
    list.querySelectorAll("[data-reveal]").forEach((b) => b.addEventListener("click", () => b.closest(".algo").classList.add("revealed")));

    const target = focus && document.getElementById("algo-" + focus);
    if (target) setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
    else window.scrollTo({ top: 0 });
  };
})();
