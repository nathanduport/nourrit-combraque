/* =========================================================
   But5 — Optimisation (Z. Guessoum) : contenu des chapitres
   ========================================================= */
(function () {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const KW = "def|return|for|in|range|if|elif|else|while|import|from|as|and|or|not|class|None|True|False|lambda|break|continue|pass|yield|with|is|tant|que|faire|fin|si|alors|sinon|pour|chaque|retourner|répéter|jusqu|arrêter|dans|vrai|faux";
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
  const py = (s) => '<pre data-lang="python"><code>' + hl(s) + "</code></pre>";
  const algo = (s) => '<pre data-lang="pseudo-code"><code>' + hl(s) + "</code></pre>";
  const box = (kind, title, html) => '<div class="box ' + kind + '"><span class="box-title">' + title + "</span>" + html + "</div>";
  const sol = (title, html) => '<details class="solution"><summary>' + title + '</summary><div class="sol-body">' + html + "</div></details>";
  const lab = (algoId, label) => '<div class="lab-cta"><span>🧪 Vois-le tourner en direct :</span> <a class="btn btn-cyan" href="#/labo/' + algoId + '">' + label + "</a></div>";
  window.__hl = hl;

  window.CHAPTERS = [
    /* ------------------------------------------------------------------ */
    {
      id: "intro",
      title: "Introduction à l'optimisation et aux métaheuristiques",
      short: "Problème d'optimisation, optimum local / global, voisinage, exploration vs exploitation, familles de métaheuristiques.",
      td: ["Section 1 du poly"],
      lead: "Avant de coder un tabou ou un algorithme génétique, il faut maîtriser le vocabulaire commun : fonction objectif, espace de recherche, voisinage, optimum local, intensification et diversification.",
      sections: [
        {
          id: "definition",
          title: "Qu'est-ce qu'un problème d'optimisation ?",
          html: `
<p>L'<strong>optimisation</strong> cherche la <strong>meilleure solution possible</strong> à un problème : maximiser une valeur (un gain, un profit), minimiser un coût (une distance, un temps, un nombre de conflits) ou trouver un équilibre optimal.</p>
${box("def", "Définition formelle", "<p>Un problème d'optimisation est la donnée :</p><ul><li>d'un <strong>espace de recherche</strong> S (l'ensemble des solutions candidates) ;</li><li>de <strong>contraintes</strong> qui définissent les solutions <strong>réalisables</strong> (admissibles) ;</li><li>d'une <strong>fonction objectif</strong> f : S → ℝ (aussi appelée fonction de coût, d'évaluation ou <em>fitness</em>).</li></ul><p>On cherche s* ∈ S réalisable telle que f(s*) ≤ f(s) pour tout s réalisable (minimisation), ou ≥ (maximisation).</p>")}
<p>Maximiser f revient à minimiser −f : on peut toujours se ramener à une minimisation.</p>
<h3>Exemples du poly</h3>
<table>
<tr><th>Problème</th><th>Solution</th><th>Objectif</th><th>Contraintes</th></tr>
<tr><td>Voyageur de commerce (TSP)</td><td>un ordre de visite des villes</td><td>minimiser la longueur du tour</td><td>chaque ville visitée une fois, retour au départ</td></tr>
<tr><td>Sac à dos (KP)</td><td>un sous-ensemble d'objets</td><td>maximiser la valeur totale</td><td>poids total ≤ W</td></tr>
<tr><td>Emploi du temps</td><td>un créneau par séance</td><td>minimiser les contraintes violées</td><td>disponibilités, pas de double réservation</td></tr>
<tr><td>Affectation (hongrois)</td><td>une tâche par machine</td><td>minimiser le coût total</td><td>bijection tâches ↔ machines</td></tr>
<tr><td>Tournoi sportif</td><td>une journée par match</td><td>équilibre, pas de conflits</td><td>chaque équipe joue une fois par journée</td></tr>
</table>`
        },
        {
          id: "difficile",
          title: "Pourquoi c'est difficile : l'explosion combinatoire",
          html: `
<p>Beaucoup de ces problèmes sont <strong>NP-difficiles</strong> (leur version « décision » est NP-complète) : on ne connaît aucun algorithme qui garantit l'optimum en temps polynomial. L'énumération de toutes les solutions devient vite impossible :</p>
<table>
<tr><th>Problème</th><th>Taille de l'espace</th><th>n = 10</th><th>n = 20</th></tr>
<tr><td>TSP symétrique (n villes)</td><td>(n − 1)! / 2 tours</td><td>181 440</td><td>≈ 6 · 10¹⁶</td></tr>
<tr><td>Sac à dos (n objets)</td><td>2ⁿ sous-ensembles</td><td>1 024</td><td>≈ 10⁶</td></tr>
<tr><td>Affectation n × n</td><td>n! affectations</td><td>3 628 800</td><td>≈ 2,4 · 10¹⁸</td></tr>
</table>
${box("key", "Trois familles de méthodes", "<ul><li><strong>Méthodes exactes</strong> : garantissent l'optimum (énumération, séparation et évaluation / branch &amp; bound, programmation dynamique, simplexe, <strong>algorithme hongrois</strong>). Coûteuses ou spécifiques.</li><li><strong>Heuristiques</strong> : règles simples et rapides, <strong>spécifiques</strong> à un problème (ex : « aller à la ville la plus proche »). Pas de garantie.</li><li><strong>Métaheuristiques</strong> : stratégies <strong>génériques</strong> d'exploration, applicables à de nombreux problèmes, qui donnent de <strong>bonnes solutions en temps raisonnable</strong>, sans garantie d'optimalité.</li></ul>")}
${box("exam", "À ne pas confondre", "<p>L'algorithme hongrois est une méthode <strong>exacte et polynomiale</strong> (O(n³)) : ce n'est <strong>pas</strong> une métaheuristique. Le problème d'affectation n'est pas NP-difficile, contrairement au TSP et au sac à dos.</p>")}`
        },
        {
          id: "voisinage",
          title: "Voisinage, optimum local et optimum global",
          html: `
${box("def", "Voisinage", "<p>Le <strong>voisinage</strong> N(s) d'une solution s est l'ensemble des solutions obtenues en appliquant à s une petite modification appelée <strong>mouvement</strong> (échanger deux villes, déplacer un cours, inverser un bit…).</p>")}
<ul>
<li><strong>Optimum global</strong> : meilleure solution de tout l'espace S.</li>
<li><strong>Optimum local</strong> : solution meilleure que tous ses voisins (mais pas forcément meilleure que tout S).</li>
</ul>
<h3>La descente (hill climbing) et son défaut</h3>
${algo(`
s = solution initiale
tant que il existe s' dans N(s) meilleur que s faire
    s = meilleur voisin de s
fin tant que
retourner s          # c'est un optimum LOCAL
`)}
<p>La descente s'arrête au <strong>premier optimum local</strong> rencontré : elle est « piégée ». Toutes les métaheuristiques du cours sont des façons de <strong>sortir des optima locaux</strong> :</p>
<ul>
<li><strong>recherche tabou</strong> : on accepte le meilleur voisin <em>même s'il est moins bon</em>, et une mémoire (liste tabou) empêche de revenir en arrière ;</li>
<li><strong>recuit simulé</strong> : on accepte parfois une dégradation, avec une probabilité qui diminue avec la température ;</li>
<li><strong>algorithmes génétiques, fourmis, essaims</strong> : on fait évoluer une <strong>population</strong> de solutions qui explorent plusieurs régions à la fois.</li>
</ul>`
        },
        {
          id: "exploration",
          title: "Intensification et diversification",
          html: `
<p>Toute métaheuristique doit équilibrer deux forces contraires :</p>
<table>
<tr><th></th><th>Intensification (exploitation)</th><th>Diversification (exploration)</th></tr>
<tr><td>But</td><td>creuser autour des bonnes solutions déjà trouvées</td><td>visiter de nouvelles régions de l'espace</td></tr>
<tr><td>Risque si trop fort</td><td>convergence prématurée vers un optimum local</td><td>marche aléatoire, pas de convergence</td></tr>
<tr><td>Tabou</td><td>choisir le meilleur voisin</td><td>liste tabou longue, redémarrages</td></tr>
<tr><td>Recuit</td><td>température basse</td><td>température haute</td></tr>
<tr><td>Génétique</td><td>sélection forte, élitisme, croisement</td><td>mutation, grande population</td></tr>
<tr><td>Fourmis</td><td>dépôt de phéromones, β élevé</td><td>évaporation, aléa du choix</td></tr>
</table>`
        },
        {
          id: "familles",
          title: "Panorama des métaheuristiques du cours",
          html: `
<table>
<tr><th>Métaheuristique</th><th>Inspiration</th><th>Type</th><th>Idée clé</th></tr>
<tr><td><strong>Recherche tabou</strong></td><td>mémoire humaine</td><td>trajectoire (1 solution)</td><td>liste de mouvements interdits</td></tr>
<tr><td><strong>Recuit simulé</strong></td><td>refroidissement des métaux (métallurgie)</td><td>trajectoire, stochastique</td><td>accepter une dégradation avec probabilité e^(−ΔE/T)</td></tr>
<tr><td><strong>Algorithme génétique</strong></td><td>évolution naturelle (Darwin)</td><td>population</td><td>sélection, croisement, mutation</td></tr>
<tr><td><strong>Colonies de fourmis</strong></td><td>fourragement des fourmis</td><td>population, constructive</td><td>phéromones déposées et évaporées</td></tr>
<tr><td><strong>Essaims particulaires</strong></td><td>vols d'oiseaux, bancs de poissons</td><td>population</td><td>chaque particule suit sa meilleure position et celle du groupe</td></tr>
</table>
${box("tip", "Méthodes à trajectoire vs à population", "<p>Une méthode <strong>à trajectoire</strong> fait évoluer <strong>une seule solution</strong> de voisin en voisin (tabou, recuit, descente). Une méthode <strong>à population</strong> fait évoluer <strong>un ensemble de solutions</strong> qui échangent de l'information (AG, fourmis, essaims).</p>")}`
        }
      ],
      retenir: [
        "Problème d'optimisation = espace de recherche + contraintes + fonction objectif à minimiser ou maximiser.",
        "TSP et sac à dos sont NP-difficiles : (n−1)!/2 tours, 2ⁿ sous-ensembles.",
        "Méthodes exactes (dont le hongrois) vs heuristiques spécifiques vs métaheuristiques génériques.",
        "Voisinage = solutions atteignables par un mouvement ; la descente s'arrête au premier optimum local.",
        "Intensification (exploiter) vs diversification (explorer) : tout l'art est de les équilibrer.",
        "Trajectoire : tabou, recuit. Population : génétique, fourmis, essaims."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "tsp",
      title: "Modéliser le problème du voyageur de commerce",
      short: "Représentation par permutation, matrice des distances, voisinages swap / 2-opt / insertion, heuristique du plus proche voisin.",
      td: ["Exercices 1, 3, 5"],
      lead: "Le TSP sert de fil rouge : on le résout avec la recherche tabou (Ex 1), un algorithme génétique (Ex 3) et les fourmis (Ex 5). Autant bien le modéliser une fois pour toutes.",
      sections: [
        {
          id: "probleme",
          title: "Le problème",
          html: `
<p>Un voyageur doit visiter <strong>n villes</strong>, chacune <strong>une seule fois</strong>, et <strong>revenir à la ville de départ</strong>, en minimisant la distance totale parcourue.</p>
<h3>Représentation d'une solution</h3>
<p>Une solution est une <strong>permutation</strong> des villes : <code>[0, 3, 1, 4, 2]</code> signifie 0 → 3 → 1 → 4 → 2 → 0. Cette représentation garantit automatiquement que chaque ville est visitée une fois : <strong>toute permutation est réalisable</strong>.</p>
<h3>Nombre de solutions</h3>
<span class="formula">n! permutations · on fixe la ville de départ → (n−1)! · sens de parcours indifférent → (n−1)! / 2</span>
<p>Pour 5 villes : 4!/2 = <strong>12 tours</strong> distincts. Pour 20 villes : ≈ 6 · 10¹⁶. D'où l'intérêt des métaheuristiques.</p>
${py(`
import math, random

def generer_villes(n, taille=100):
    return [(random.uniform(0, taille), random.uniform(0, taille)) for _ in range(n)]

def matrice_distances(villes):
    n = len(villes)
    return [[math.dist(villes[i], villes[j]) for j in range(n)] for i in range(n)]

def longueur(tour, D):            # fonction objectif, Θ(n)
    n = len(tour)
    return sum(D[tour[i]][tour[(i + 1) % n]] for i in range(n))   # le % n ferme le cycle
`)}
${box("tip", "Pré-calculer la matrice des distances", "<p>Le poly le suggère : « calculer la distance entre chaque paire de villes » au début. On paie Θ(n²) une fois, puis chaque distance coûte Θ(1) — l'évaluation d'un tour est en Θ(n).</p>")}`
        },
        {
          id: "voisinages",
          title: "Les voisinages classiques",
          html: `
<table>
<tr><th>Mouvement</th><th>Effet</th><th>Taille du voisinage</th></tr>
<tr><td><strong>Swap</strong> (échange)</td><td>échanger les positions de deux villes</td><td>n(n−1)/2</td></tr>
<tr><td><strong>2-opt</strong></td><td>retirer 2 arêtes et reconnecter en <strong>inversant</strong> le segment entre elles</td><td>n(n−1)/2</td></tr>
<tr><td><strong>Insertion</strong> (déplacement)</td><td>retirer une ville et la réinsérer ailleurs</td><td>≈ n²</td></tr>
</table>
${py(`
def voisins_swap(tour):
    for i in range(1, len(tour) - 1):            # on garde la ville de départ fixe
        for j in range(i + 1, len(tour)):
            s = tour[:]
            s[i], s[j] = s[j], s[i]
            yield s, (min(tour[i], tour[j]), max(tour[i], tour[j]))   # (voisin, mouvement)

def voisins_2opt(tour):
    for i in range(1, len(tour) - 1):
        for j in range(i + 1, len(tour)):
            s = tour[:i] + tour[i:j + 1][::-1] + tour[j + 1:]        # inversion du segment
            yield s, (i, j)
`)}
${box("key", "Pourquoi 2-opt est le meilleur voisinage pour le TSP", "<p>Un 2-opt supprime les <strong>croisements</strong> d'arêtes : un tour qui se croise n'est jamais optimal (dans le plan euclidien). De plus, il ne modifie que 2 arêtes, donc on peut calculer le gain en Θ(1) : Δ = d(a,c) + d(b,d) − d(a,b) − d(c,d).</p>")}
${sol("Exemple : appliquer un 2-opt (i=1, j=3) au tour [A, B, C, D, E]", "<p>On inverse le segment des positions 1 à 3 : [B, C, D] → [D, C, B]. Nouveau tour : <strong>[A, D, C, B, E]</strong>. Les arêtes A–B et D–E sont remplacées par A–D et B–E.</p>")}`
        },
        {
          id: "glouton",
          title: "Une solution initiale : le plus proche voisin",
          html: `
<p>Les métaheuristiques à trajectoire partent d'une <strong>solution initiale</strong>. Elle peut être aléatoire, ou construite par une heuristique gloutonne :</p>
${py(`
def plus_proche_voisin(D, depart=0):       # Θ(n²)
    n = len(D)
    tour, restantes = [depart], set(range(n)) - {depart}
    while restantes:
        derniere = tour[-1]
        suivante = min(restantes, key=lambda v: D[derniere][v])
        tour.append(suivante)
        restantes.remove(suivante)
    return tour
`)}
<p>Rapide (Θ(n²)) et en général à 20-25 % de l'optimum. Une bonne solution initiale accélère la convergence, mais peut réduire la diversité (risque d'intensifier trop tôt).</p>
${lab("glouton", "Plus proche voisin & 2-opt dans le Labo")}`
        }
      ],
      retenir: [
        "Solution du TSP = permutation des villes ; toute permutation est réalisable.",
        "(n−1)!/2 tours distincts pour n villes symétriques (12 pour n = 5).",
        "Objectif : longueur(tour) = Σ D[tour[i]][tour[i+1 mod n]], en Θ(n) avec la matrice pré-calculée.",
        "Voisinages : swap, 2-opt (inversion d'un segment, supprime les croisements), insertion.",
        "Solution initiale : aléatoire ou plus proche voisin (glouton, Θ(n²))."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "tabou",
      title: "La recherche tabou",
      short: "Algorithme, liste tabou, durée tabou, critère d'aspiration, critères d'arrêt, implémentation réutilisable et TSP.",
      td: ["Section 2", "Exercice 1"],
      lead: "La recherche tabou explore le voisinage en prenant toujours le meilleur mouvement autorisé, même s'il dégrade la solution. La liste tabou l'empêche de tourner en rond.",
      sections: [
        {
          id: "algorithme",
          title: "L'algorithme (Algorithm 1 du poly)",
          html: `
${algo(`
Initialiser une solution initiale s ; meilleure = s
Définir la liste tabou (vide)
tant que le critère d'arrêt n'est pas atteint faire
    Générer la liste des mouvements possibles à partir de s
    Sélectionner le MEILLEUR mouvement qui n'est PAS dans la liste tabou
    Appliquer le mouvement à s                  # même si s devient moins bonne !
    Ajouter le mouvement à la liste tabou       # (et retirer le plus ancien)
    si f(s) < f(meilleure) alors meilleure = s
fin tant que
Retourner meilleure
`)}
${box("key", "Les deux idées essentielles", "<ol><li>On se déplace vers le <strong>meilleur voisin non tabou</strong>, <strong>même s'il est moins bon</strong> que la solution courante : c'est ce qui permet de <strong>sortir d'un optimum local</strong>.</li><li>Sans mémoire, on reviendrait immédiatement à l'optimum local au pas suivant (cycle). La <strong>liste tabou</strong> interdit les mouvements récents.</li></ol>")}
${box("warn", "Il faut mémoriser la meilleure solution", "<p>Comme la solution courante peut se dégrader, il faut garder séparément <code>meilleure</code>. C'est elle qu'on retourne, pas la solution courante.</p>")}`
        },
        {
          id: "liste",
          title: "La liste tabou",
          html: `
<ul>
<li><strong>Que stocke-t-on ?</strong> En pratique, rarement des solutions complètes (coûteux à comparer), mais des <strong>attributs de mouvements</strong> : la paire de villes échangées, l'arête supprimée, « la séance X ne doit pas revenir au créneau Y »…</li>
<li><strong>Durée tabou</strong> (taille de la liste, <em>tenure</em>) : un mouvement reste interdit pendant k itérations. On utilise une <strong>file FIFO de taille fixe</strong> (<code>collections.deque(maxlen=k)</code>).</li>
<li><strong>k trop petit</strong> → risque de <strong>cycles</strong> (on retombe dans les mêmes solutions).</li>
<li><strong>k trop grand</strong> → trop de mouvements interdits, on rate de bonnes solutions (exploration bridée).</li>
<li>Valeurs typiques : entre 7 et 20, ou ≈ √n ; parfois tirée aléatoirement dans un intervalle.</li>
</ul>
${box("def", "Critère d'aspiration", "<p>Un mouvement tabou est <strong>quand même autorisé</strong> s'il mène à une solution <strong>meilleure que la meilleure trouvée jusqu'ici</strong>. Interdire un mouvement sert à éviter les cycles ; s'il conduit à un nouveau record, il ne peut pas s'agir d'un cycle.</p>")}
<h3>Critères d'arrêt possibles</h3>
<ul>
<li>nombre maximal d'itérations ;</li>
<li>nombre d'itérations <strong>sans amélioration</strong> de la meilleure solution ;</li>
<li>temps de calcul ;</li>
<li>solution de coût connu atteinte (ex : 0 conflit pour un emploi du temps) ;</li>
<li>voisinage entièrement tabou.</li>
</ul>`
        },
        {
          id: "generique",
          title: "Une implémentation réutilisable (Ex 1)",
          html: `
<p>Le poly demande de réfléchir à la <strong>décomposition en fonctions génériques</strong> (indépendantes du problème) et <strong>spécifiques</strong> (dépendantes du contexte). Le moteur tabou ne connaît rien au TSP : il reçoit des fonctions en paramètres.</p>
<table>
<tr><th>Générique (moteur)</th><th>Spécifique (problème)</th></tr>
<tr><td>boucle principale, liste tabou, aspiration, critère d'arrêt, mémorisation de la meilleure solution</td><td>représentation d'une solution, solution initiale, fonction de coût, génération des voisins et des mouvements</td></tr>
</table>
${py(`
from collections import deque

def recherche_tabou(sol_init, voisins, cout, taille_tabou=10,
                    max_iter=1000, max_sans_amelioration=200):
    """Moteur GÉNÉRIQUE : voisins(s) génère des couples (solution, mouvement)."""
    courante = sol_init
    meilleure, c_meilleure = courante, cout(courante)
    tabou = deque(maxlen=taille_tabou)          # FIFO : le plus ancien sort tout seul
    sans_amelioration = 0
    for _ in range(max_iter):
        candidats = []
        for s, mvt in voisins(courante):
            c = cout(s)
            if mvt not in tabou or c < c_meilleure:     # critère d'aspiration
                candidats.append((c, s, mvt))
        if not candidats:
            break                                       # tout le voisinage est tabou
        c, courante, mvt = min(candidats, key=lambda x: x[0])   # meilleur, même si pire
        tabou.append(mvt)
        if c < c_meilleure:
            meilleure, c_meilleure = courante, c
            sans_amelioration = 0
        else:
            sans_amelioration += 1
            if sans_amelioration >= max_sans_amelioration:
                break
    return meilleure, c_meilleure
`)}
<h3>Utilisation pour le TSP</h3>
${py(`
villes = generer_villes(30)
D = matrice_distances(villes)
init = plus_proche_voisin(D)           # ou : random.sample(range(30), 30)

meilleur_tour, dist = recherche_tabou(
    init,
    voisins=voisins_2opt,              # spécifique
    cout=lambda t: longueur(t, D),     # spécifique
    taille_tabou=15,
)
print(meilleur_tour, round(dist, 2))
`)}
${box("tip", "Complexité d'une itération", "<p>Le voisinage 2-opt a n(n−1)/2 voisins, chacun évalué en Θ(n) naïvement → Θ(n³) par itération. Avec le calcul incrémental du gain d'un 2-opt (seulement 4 arêtes changent), on descend à Θ(n²).</p>")}
${lab("tabou", "Recherche tabou dans le Labo")}`
        }
      ],
      retenir: [
        "Tabou : on va vers le meilleur voisin NON tabou, même s'il est moins bon → on sort des optima locaux.",
        "Liste tabou = mémoire à court terme (FIFO de taille k) de mouvements interdits ; on stocke des attributs de mouvements.",
        "k trop petit → cycles ; k trop grand → exploration bridée.",
        "Aspiration : un mouvement tabou est permis s'il bat la meilleure solution connue.",
        "On mémorise toujours la meilleure solution rencontrée séparément de la solution courante.",
        "Moteur générique (boucle, tabou, arrêt) vs fonctions spécifiques (coût, voisins, solution initiale)."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "edt",
      title: "Emploi du temps par recherche tabou",
      short: "Modéliser enseignants, groupes et créneaux, fonction de coût par violations, voisinage, contraintes relâchables.",
      td: ["Exercice 2"],
      lead: "L'exercice 2 réutilise le moteur tabou de l'exercice 1 sur un problème de satisfaction de contraintes : construire un emploi du temps sur deux jours.",
      sections: [
        {
          id: "donnees",
          title: "Les données de l'exercice",
          html: `
<ul>
<li><strong>Créneaux</strong> de 2 h : P1 = 8h-10h, P2 = 10h-12h, P3 = 14h-16h, P4 = 16h-18h, sur 2 jours j1 et j2 → <strong>8 créneaux</strong>.</li>
<li><strong>3 enseignants</strong> e1, e2, e3, chacun enseigne une matière.</li>
<li><strong>3 groupes</strong> g1, g2, g3 ; chaque groupe suit <strong>2 séances de 2 h avec chaque enseignant</strong> → 6 séances = 12 h par groupe, <strong>18 séances</strong> au total.</li>
<li>Une salle par groupe (pas de gestion des salles), aucune contrainte relâchable (version simplifiée).</li>
</ul>
<table>
<tr><th>Enseignant</th><th>Indisponibilités</th></tr>
<tr><td>e1</td><td>j1 16h-18h (j1-P4) · j2 14h-16h (j2-P3)</td></tr>
<tr><td>e2</td><td>j2 10h-12h (j2-P2) · j1 16h-18h (j1-P4)</td></tr>
<tr><td>e3</td><td>j1 14h-16h (j1-P3) · j2 8h-10h (j2-P1)</td></tr>
</table>
<h3>La solution de la figure 1 du poly</h3>
<table>
<tr><th>Créneau</th><th>g1 (j1)</th><th>g2 (j1)</th><th>g3 (j1)</th><th>g1 (j2)</th><th>g2 (j2)</th><th>g3 (j2)</th></tr>
<tr><td>8h-10h</td><td>e1</td><td>e3</td><td>e2</td><td>e1</td><td>e2</td><td></td></tr>
<tr><td>10h-12h</td><td>e3</td><td>e2</td><td>e1</td><td></td><td>e1</td><td>e3</td></tr>
<tr><td>14h-16h</td><td>e2</td><td>e1</td><td></td><td>e2</td><td>e3</td><td>e1</td></tr>
<tr><td>16h-18h</td><td></td><td></td><td>e3</td><td>e3</td><td></td><td>e2</td></tr>
</table>
<p>Chaque groupe a bien 2 × e1, 2 × e2, 2 × e3, et aucun enseignant n'est à deux endroits sur un même créneau.</p>
${box("exam", "Œil de lynx : la figure contient une erreur", "<p>Vérifie les indisponibilités : le jour j2 de 14h à 16h, le groupe g3 a cours avec <strong>e1</strong>… or e1 ne peut pas enseigner j2 de 14h à 16h ! La figure 1 viole donc une contrainte. Savoir <strong>vérifier une solution</strong> contrainte par contrainte est exactement ce que fait ta fonction de coût.</p>")}
${sol("Une solution réellement valide (trouvée et vérifiée par programme)", `
<table>
<tr><th>Créneau</th><th>g1 (j1)</th><th>g2 (j1)</th><th>g3 (j1)</th><th>g1 (j2)</th><th>g2 (j2)</th><th>g3 (j2)</th></tr>
<tr><td>8h-10h</td><td>e1</td><td>e2</td><td>e3</td><td>e2</td><td></td><td>e1</td></tr>
<tr><td>10h-12h</td><td>e1</td><td>e3</td><td>e2</td><td></td><td>e1</td><td>e3</td></tr>
<tr><td>14h-16h</td><td>e2</td><td>e1</td><td></td><td></td><td>e3</td><td>e2</td></tr>
<tr><td>16h-18h</td><td>e3</td><td></td><td></td><td>e3</td><td>e2</td><td>e1</td></tr>
</table>
<p>0 conflit de groupe, 0 conflit d'enseignant, 0 indisponibilité violée : coût = 0.</p>`)}`
        },
        {
          id: "modele",
          title: "Modélisation pour la recherche tabou",
          html: `
<h3>Solution</h3>
<p>Les 18 séances sont fixées (couples <code>(groupe, enseignant)</code>, deux fois chacun). Une solution = <strong>un créneau pour chaque séance</strong> : un dictionnaire <code>séance → (jour, période)</code>.</p>
<h3>Contraintes</h3>
<ul>
<li><strong>C1</strong> : un groupe n'a pas deux séances sur le même créneau.</li>
<li><strong>C2</strong> : un enseignant n'a pas deux séances sur le même créneau.</li>
<li><strong>C3</strong> : un enseignant n'enseigne pas sur un créneau où il est indisponible.</li>
</ul>
<h3>Fonction de coût</h3>
<p>On ne cherche pas à maximiser un gain, mais à <strong>minimiser le nombre (pondéré) de violations</strong>. Un coût de <strong>0</strong> = emploi du temps valide → critère d'arrêt naturel.</p>
${py(`
JOURS, PERIODES = ["j1", "j2"], ["P1", "P2", "P3", "P4"]
CRENEAUX = [(j, p) for j in JOURS for p in PERIODES]          # 8 créneaux
INDISPO = {"e1": {("j1", "P4"), ("j2", "P3")},
           "e2": {("j2", "P2"), ("j1", "P4")},
           "e3": {("j1", "P3"), ("j2", "P1")}}
SEANCES = [(g, e, k) for g in ["g1", "g2", "g3"] for e in ["e1", "e2", "e3"] for k in (1, 2)]

def cout(edt):                         # edt : dict séance -> créneau
    violations = 0
    occupes_g, occupes_e = {}, {}
    for (g, e, k), c in edt.items():
        occupes_g[(g, c)] = occupes_g.get((g, c), 0) + 1
        occupes_e[(e, c)] = occupes_e.get((e, c), 0) + 1
        if c in INDISPO[e]:
            violations += 1                                    # C3
    violations += sum(n - 1 for n in occupes_g.values())       # C1
    violations += sum(n - 1 for n in occupes_e.values())       # C2
    return violations

def voisins(edt):
    for s in SEANCES:                  # mouvement : déplacer UNE séance vers un autre créneau
        for c in CRENEAUX:
            if c != edt[s]:
                v = dict(edt)
                v[s] = c
                yield v, (s, c)        # tabou : interdire de remettre s sur c (ou d'y revenir)

init = {s: random.choice(CRENEAUX) for s in SEANCES}
meilleur, nb_violations = recherche_tabou(init, voisins, cout, taille_tabou=10)
`)}
<p>Le voisinage contient 18 × 7 = <strong>126 voisins</strong>. Autre voisinage possible : <strong>échanger les créneaux de deux séances d'un même groupe</strong> (préserve automatiquement C1 si la solution initiale la respecte).</p>
${box("tip", "Contraintes dures et contraintes souples", "<p>Les contraintes <strong>dures</strong> doivent absolument être respectées (pas de double réservation). Les contraintes <strong>souples</strong> sont des préférences. Le poly précise que l'<strong>ordre</strong> dans la liste de contraintes d'un acteur donne son importance : la <strong>première</strong> peut être relâchée plus facilement que la <strong>dernière</strong>. On traduit cela par des <strong>poids</strong> dans la fonction de coût : la violation de la i-ème contrainte coûte par exemple wᵢ = i (ou 2ⁱ pour une hiérarchie stricte).</p>")}`
        },
        {
          id: "question2",
          title: "Question 2 : e2 ne peut plus enseigner de 8h à 10h",
          html: `
<p>On ajoute deux indisponibilités pour e2 : j1-P1 et j2-P1.</p>
${sol("Que se passe-t-il ? (à chercher avant d'ouvrir)", `
<p>e2 est désormais indisponible sur j1-P1, j1-P4, j2-P1, j2-P2 : il ne lui reste que <strong>4 créneaux</strong> (j1-P2, j1-P3, j2-P3, j2-P4).</p>
<p>Or e2 doit assurer 2 séances pour chacun des 3 groupes = <strong>6 séances</strong>, et il ne peut pas être dans deux groupes à la fois. <strong>6 &gt; 4 : le problème n'a plus de solution</strong> respectant toutes les contraintes.</p>
<p>Conséquences :</p>
<ul>
<li>la recherche tabou ne trouvera jamais de coût 0 : toute solution viole <strong>au moins 2 contraintes</strong> (2 séances de e2 tombent forcément sur une indisponibilité ou en conflit) → il faut un critère d'arrêt autre que « coût = 0 » (nombre d'itérations, stagnation) ;</li>
<li>il faut <strong>relâcher des contraintes</strong> : c'est exactement le rôle de l'ordre d'importance des contraintes (relâcher d'abord les moins importantes), via des poids dans la fonction de coût ;</li>
<li>autres pistes : ajouter un jour, autoriser un créneau supplémentaire (12h-14h), ou faire assurer certaines séances par un autre enseignant.</li>
</ul>`)}
${box("exam", "Pourquoi c'est une excellente question d'examen", "<p>Elle teste si tu as compris qu'une métaheuristique <strong>ne prouve pas</strong> l'infaisabilité : elle retourne simplement la meilleure solution trouvée. C'est à toi de raisonner (ici par un simple comptage) pour savoir si le coût 0 est atteignable.</p>")}`
        }
      ],
      retenir: [
        "8 créneaux (2 jours × 4 périodes), 3 groupes × 3 enseignants × 2 séances = 18 séances.",
        "Solution = créneau de chaque séance ; coût = nombre (pondéré) de contraintes violées ; 0 = valide.",
        "Contraintes : pas de double réservation (groupe, enseignant), respect des indisponibilités.",
        "Voisinage : déplacer une séance (18 × 7 = 126 voisins) ou échanger deux séances d'un groupe.",
        "Ordre des contraintes = importance → poids dans le coût, les premières sont relâchées en priorité.",
        "Avec e2 indisponible de 8h à 10h, il ne lui reste que 4 créneaux pour 6 séances : infaisable, il faut relâcher."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "genetique",
      title: "Les algorithmes génétiques",
      short: "Les 4 piliers, l'organigramme, codage, fitness, sélection (roulette, tournoi), croisement, mutation, remplacement, TSP.",
      td: ["Section 3", "Exercice 3"],
      lead: "Inspirés de l'évolution naturelle (Holland, 1975), les algorithmes génétiques font évoluer une population de solutions par sélection, croisement et mutation.",
      sections: [
        {
          id: "piliers",
          title: "Les quatre piliers de l'évolution",
          html: `
<table>
<tr><th>Pilier</th><th>Biologie</th><th>Dans l'algorithme</th></tr>
<tr><td><strong>Population</strong></td><td>au moins deux individus : un organisme seul n'évolue pas</td><td>un ensemble de solutions candidates</td></tr>
<tr><td><strong>Diversité</strong></td><td>les individus diffèrent</td><td>solutions variées (initialisation aléatoire, mutation)</td></tr>
<tr><td><strong>Hérédité</strong></td><td>les caractères se transmettent à la descendance</td><td>le <strong>croisement</strong> combine les gènes des parents</td></tr>
<tr><td><strong>Sélection</strong></td><td>seuls certains se reproduisent</td><td>les meilleurs (fitness élevée) ont plus de chances d'être parents</td></tr>
</table>
<h3>Vocabulaire</h3>
<ul>
<li><strong>Individu / chromosome</strong> : une solution codée (liste de bits, permutation…).</li>
<li><strong>Gène</strong> : un élément du chromosome ; <strong>allèle</strong> : sa valeur.</li>
<li><strong>Génotype</strong> (codage) vs <strong>phénotype</strong> (solution décodée).</li>
<li><strong>Fitness</strong> (adaptation) : la qualité de l'individu, à <strong>maximiser</strong>.</li>
<li><strong>Génération</strong> : une itération de l'algorithme.</li>
</ul>`
        },
        {
          id: "organigramme",
          title: "L'organigramme (figure 2 du poly)",
          html: `
<div class="flow">
  <div class="flow-step">Initialisation aléatoire de la population</div><div class="flow-arrow">↓</div>
  <div class="flow-step round">Évaluation des individus</div><div class="flow-arrow">↓</div>
  <div class="flow-row"><div class="flow-step">Sélection pour reproduction</div><span>→</span><div class="flow-step hex">Croisements</div><span>→</span><div class="flow-step hex">Mutations</div></div><div class="flow-arrow">↓</div>
  <div class="flow-row"><div class="flow-step diamond">Arrêt ?</div><span>←</span><div class="flow-step">Sélection pour remplacement</div><span>←</span><div class="flow-step round">Évaluation des enfants</div></div>
  <div class="flow-note">Non → retour à la sélection pour reproduction · Oui → on retourne le meilleur individu</div>
</div>
${algo(`
population = initialisation_aleatoire(N)
evaluer(population)
tant que critère d'arrêt non atteint faire
    parents  = selection_reproduction(population)
    enfants  = croisement(parents)        # avec probabilité pc
    enfants  = mutation(enfants)          # avec probabilité pm par gène
    evaluer(enfants)
    population = selection_remplacement(population, enfants)
fin tant que
retourner le meilleur individu
`)}`
        },
        {
          id: "operateurs",
          title: "Les opérateurs",
          html: `
<h3>Sélection pour la reproduction</h3>
<ul>
<li><strong>Roulette</strong> (proportionnelle) : P(i) = fᵢ / Σ fⱼ. Fitness 10, 20, 30, 40 → probabilités 10 %, 20 %, 30 %, 40 %. Défaut : un « super-individu » peut monopoliser la reproduction (convergence prématurée) ; nécessite des fitness positives.</li>
<li><strong>Tournoi</strong> : on tire k individus au hasard et on garde le meilleur. k règle la pression de sélection (k grand = forte pression). Simple et très utilisé.</li>
<li><strong>Rang</strong> : probabilité selon le classement, pas selon la valeur brute.</li>
</ul>
<h3>Croisement (taux pc ≈ 0,6 à 0,9)</h3>
<ul>
<li><strong>Un point</strong> : on coupe les deux parents au même endroit et on échange les queues. <code>1100|10</code> × <code>0011|01</code> → <code>1100|01</code> et <code>0011|10</code>.</li>
<li><strong>Deux points</strong>, <strong>uniforme</strong> (chaque gène vient de l'un ou l'autre parent au hasard).</li>
<li>Pour les <strong>permutations</strong> (TSP), ces croisements créent des doublons → on utilise des croisements spécifiques : <strong>OX</strong> (order crossover), <strong>PMX</strong>.</li>
</ul>
<h3>Mutation (taux pm faible, ≈ 0,01 à 0,1)</h3>
<ul>
<li>Binaire : inverser un bit (bit-flip).</li>
<li>Permutation : échanger deux gènes (swap), inverser un segment, déplacer un gène.</li>
<li>Rôle : maintenir la <strong>diversité</strong> et pouvoir atteindre n'importe quelle solution.</li>
</ul>
<h3>Remplacement</h3>
<ul>
<li><strong>Générationnel</strong> : les enfants remplacent tous les parents.</li>
<li><strong>Stationnaire</strong> (steady-state) : seuls quelques individus sont remplacés à chaque fois.</li>
<li><strong>Élitisme</strong> : on recopie systématiquement le(s) meilleur(s) dans la génération suivante → la meilleure fitness ne régresse jamais.</li>
</ul>
<h3>Critères d'arrêt</h3>
<p>Nombre de générations, stagnation de la meilleure fitness, perte de diversité (population trop homogène), temps, fitness cible atteinte.</p>`
        },
        {
          id: "tsp-ag",
          title: "Le TSP avec un algorithme génétique (Ex 3)",
          html: `
<ul>
<li><strong>Codage</strong> : un chromosome = une permutation des villes.</li>
<li><strong>Fitness</strong> : à maximiser, donc <code>1 / longueur(tour)</code> (ou on minimise directement la longueur en adaptant la sélection).</li>
<li><strong>Croisement</strong> : OX, pour que l'enfant reste une permutation valide.</li>
<li><strong>Mutation</strong> : swap ou inversion d'un segment (2-opt aléatoire).</li>
</ul>
${py(`
def croisement_ox(p1, p2):
    """Order crossover (variante simple) : l'enfant reste une permutation."""
    n = len(p1)
    a, b = sorted(random.sample(range(n), 2))
    enfant = [None] * n
    enfant[a:b + 1] = p1[a:b + 1]                      # segment hérité de p1
    reste = [v for v in p2 if v not in enfant[a:b + 1]]  # ordre relatif de p2
    trous = [i for i in range(n) if enfant[i] is None]
    for i, v in zip(trous, reste):
        enfant[i] = v
    return enfant

def mutation_swap(tour, pm=0.05):
    tour = tour[:]
    if random.random() < pm:
        i, j = random.sample(range(len(tour)), 2)
        tour[i], tour[j] = tour[j], tour[i]
    return tour

def tournoi(pop, D, k=3):
    return min(random.sample(pop, k), key=lambda t: longueur(t, D))

def ag_tsp(D, taille_pop=100, generations=500, pm=0.05):
    n = len(D)
    pop = [random.sample(range(n), n) for _ in range(taille_pop)]
    for _ in range(generations):
        elite = min(pop, key=lambda t: longueur(t, D))      # élitisme
        nouvelle = [elite]
        while len(nouvelle) < taille_pop:
            enfant = croisement_ox(tournoi(pop, D), tournoi(pop, D))
            nouvelle.append(mutation_swap(enfant, pm))
        pop = nouvelle
    meilleur = min(pop, key=lambda t: longueur(t, D))
    return meilleur, longueur(meilleur, D)
`)}
${sol("Exemple OX : p1 = [1,2,3,4,5,6,7,8], p2 = [3,7,5,1,6,8,2,4], segment des positions 3 à 5", "<p>On copie le segment de p1 : [_, _, _, 4, 5, 6, _, _].<br>On parcourt p2 en sautant 4, 5, 6 : 3, 7, 1, 8, 2.<br>On remplit les trous dans l'ordre : <strong>[3, 7, 1, 4, 5, 6, 8, 2]</strong> — une permutation valide.</p>")}
${box("warn", "Erreur classique", "<p>Utiliser un croisement à un point sur des permutations : [1,2,3|4,5] × [5,4,3|2,1] → [1,2,3,2,1] : les villes 1 et 2 apparaissent deux fois, 4 et 5 jamais. L'individu est <strong>invalide</strong>.</p>")}
${lab("genetique", "Algorithme génétique dans le Labo")}`
        }
      ],
      retenir: [
        "4 piliers : population, diversité, hérédité, sélection.",
        "Cycle : initialisation → évaluation → sélection → croisement → mutation → évaluation → remplacement → arrêt ?",
        "Sélection par roulette (P = fᵢ/Σf) ou par tournoi (meilleur de k tirés au hasard).",
        "Croisement (pc élevé) = exploitation/hérédité ; mutation (pm faible) = diversité.",
        "Élitisme : le meilleur passe toujours à la génération suivante.",
        "TSP : codage permutation, fitness 1/longueur, croisement OX, mutation swap/inversion."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "sacados",
      title: "Le sac à dos avec un algorithme génétique",
      short: "Modélisation binaire, gestion de la contrainte de poids (pénalité, réparation), résolution de l'instance du poly.",
      td: ["Exercice 4"],
      lead: "Le sac à dos (KP, Knapsack Problem) est le cas d'école du codage binaire. L'exercice 4 fournit une petite instance qui permet de vérifier son implémentation.",
      sections: [
        {
          id: "probleme",
          title: "Le problème et l'instance du poly",
          html: `
<p>On dispose de n objets ; l'objet i a une <strong>valeur pᵢ</strong> (profit) et un <strong>poids wᵢ</strong>. On veut <strong>maximiser la valeur totale</strong> des objets pris, sous la contrainte que le <strong>poids total ne dépasse pas W</strong>.</p>
<span class="formula">maximiser Σ pᵢ xᵢ   sous   Σ wᵢ xᵢ ≤ W,   xᵢ ∈ {0, 1}</span>
<table>
<tr><th>Objet</th><th>1</th><th>2</th><th>3</th><th>4</th></tr>
<tr><td>pᵢ (valeur)</td><td>7</td><td>4</td><td>3</td><td>3</td></tr>
<tr><td>wᵢ (poids, kg)</td><td>13</td><td>12</td><td>8</td><td>10</td></tr>
</table>
<p>Capacité <strong>W = 30 kg</strong>, n = 4 → 2⁴ = <strong>16</strong> sous-ensembles possibles. Le problème est NP-complet en général (d'où l'AG), mais ici on peut tout énumérer pour vérifier.</p>
${sol("Solution optimale de l'instance (à chercher d'abord !)", `
<table>
<tr><th>Objets</th><th>Poids</th><th>Valeur</th><th>Réalisable ?</th></tr>
<tr><td><strong>{1, 2}</strong></td><td>25</td><td><strong>11</strong></td><td>✔ <strong>optimum</strong></td></tr>
<tr><td>{2, 3, 4}</td><td>30</td><td>10</td><td>✔</td></tr>
<tr><td>{1, 4}</td><td>23</td><td>10</td><td>✔</td></tr>
<tr><td>{1, 3}</td><td>21</td><td>10</td><td>✔</td></tr>
<tr><td>{1, 3, 4}</td><td>31</td><td>13</td><td>✘ (31 &gt; 30)</td></tr>
<tr><td>{1, 2, 3}</td><td>33</td><td>14</td><td>✘</td></tr>
</table>
<p>Chromosome optimal : <strong>1100</strong> (objets 1 et 2), valeur <strong>11</strong>, poids 25 kg. Remarque : la solution gloutonne « meilleur rapport valeur/poids d'abord » (objet 1 : 0,54 ; objet 3 : 0,375 ; objet 2 : 0,33 ; objet 4 : 0,3) prend 1 puis 3 (21 kg), puis ne peut plus ajouter 2 ni 4 → valeur 10 : le glouton n'est <strong>pas</strong> optimal.</p>`)}`
        },
        {
          id: "codage",
          title: "Codage et gestion de la contrainte",
          html: `
<ul>
<li><strong>Codage binaire</strong> : un chromosome de n bits, le bit i vaut 1 si l'objet i est dans le sac. <code>1010</code> = objets 1 et 3.</li>
<li>Croisement à un point et mutation bit-flip <strong>conviennent</strong> (contrairement au TSP).</li>
<li>Problème : un enfant peut <strong>dépasser W</strong>. Trois stratégies :</li>
</ul>
<table>
<tr><th>Stratégie</th><th>Principe</th><th>Avantage / inconvénient</th></tr>
<tr><td><strong>Peine de mort</strong></td><td>fitness = 0 si poids &gt; W</td><td>simple, mais perd de l'information</td></tr>
<tr><td><strong>Pénalité</strong></td><td>fitness = valeur − λ · (poids − W)</td><td>garde les individus « presque bons », λ à régler</td></tr>
<tr><td><strong>Réparation</strong></td><td>retirer des objets (ex : pire rapport p/w) jusqu'à respecter W</td><td>tous les individus sont réalisables</td></tr>
</table>`
        },
        {
          id: "code",
          title: "Implémentation",
          html: `
${py(`
import random

p = [7, 4, 3, 3]          # valeurs
w = [13, 12, 8, 10]       # poids
W = 30

def fitness(ind):
    poids = sum(wi for wi, g in zip(w, ind) if g)
    valeur = sum(pi for pi, g in zip(p, ind) if g)
    return valeur if poids <= W else 0          # « peine de mort »

def tournoi(pop, k=3):
    return max(random.sample(pop, k), key=fitness)

def croisement_1pt(p1, p2):
    c = random.randint(1, len(p1) - 1)
    return p1[:c] + p2[c:], p2[:c] + p1[c:]

def mutation(ind, pm=0.1):
    return [1 - g if random.random() < pm else g for g in ind]

def ag_sac(n_pop=20, n_gen=50, pc=0.8, pm=0.1):
    pop = [[random.randint(0, 1) for _ in range(len(p))] for _ in range(n_pop)]
    for _ in range(n_gen):
        nouvelle = [max(pop, key=fitness)]                  # élitisme
        while len(nouvelle) < n_pop:
            p1, p2 = tournoi(pop), tournoi(pop)
            e1, e2 = croisement_1pt(p1, p2) if random.random() < pc else (p1[:], p2[:])
            nouvelle += [mutation(e1, pm), mutation(e2, pm)]
        pop = nouvelle[:n_pop]
    best = max(pop, key=fitness)
    return best, fitness(best)

print(ag_sac())      # attendu : ([1, 1, 0, 0], 11)
`)}
${box("tip", "Valider avant de passer à l'échelle", "<p>Le poly donne une instance minuscule <strong>exprès</strong> : on connaît l'optimum (11) par énumération, donc on peut vérifier que l'AG le retrouve. Ensuite seulement on teste sur 100 ou 1000 objets, où l'énumération (2ⁿ) est impossible.</p>")}
${sol("Exemple de croisement à un point sur cette instance", "<p>Parents <code>10|11</code> (objets 1, 3, 4 : 31 kg, invalide) et <code>01|00</code> (objet 2 : 12 kg, valeur 4), coupure après le 2ᵉ gène :<br>enfants <code>10|00</code> (objet 1 : valeur 7) et <code>01|11</code> (objets 2, 3, 4 : 30 kg, valeur 10). Un parent invalide a produit un enfant valide de bonne qualité.</p>")}`
        }
      ],
      retenir: [
        "KP : maximiser Σ pᵢxᵢ sous Σ wᵢxᵢ ≤ W, xᵢ ∈ {0,1} ; NP-complet.",
        "Instance du poly (W = 30) : optimum {1, 2}, chromosome 1100, valeur 11, poids 25.",
        "Le glouton par rapport valeur/poids donne 10 : il n'est pas optimal.",
        "Codage binaire → croisement un point et mutation bit-flip directement utilisables.",
        "Contrainte de poids : peine de mort, pénalité ou réparation."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "fourmis",
      title: "L'optimisation par colonies de fourmis (ACO)",
      short: "Phéromones, évaporation, diffusion, règle de choix probabiliste, mise à jour, application au TSP.",
      td: ["Section 4", "Exercice 5"],
      lead: "Les fourmis réelles trouvent le plus court chemin vers la nourriture sans chef ni carte, grâce aux phéromones. ACO (Dorigo, 1992) transpose ce mécanisme en algorithme.",
      sections: [
        {
          id: "principe",
          title: "Le principe biologique",
          html: `
<ol>
<li>Au départ, les fourmis explorent les environs <strong>au hasard</strong>.</li>
<li>Une fourmi qui trouve de la nourriture rentre à la colonie en <strong>déposant des phéromones</strong>.</li>
<li>Les autres fourmis sont <strong>attirées</strong> par les pistes de phéromones et les renforcent à leur tour.</li>
<li>Sur un chemin court, les allers-retours sont plus rapides : la piste est <strong>renforcée plus vite</strong>.</li>
<li>Les phéromones <strong>s'évaporent</strong> : les pistes longues ou abandonnées disparaissent.</li>
</ol>
<p>Résultat : le chemin le plus court émerge, sans qu'aucune fourmi ne le connaisse. C'est un exemple d'<strong>intelligence collective</strong> et de <strong>stigmergie</strong> (communication indirecte par modification de l'environnement).</p>`
        },
        {
          id: "algo2",
          title: "L'algorithme 2 du poly et la mise à jour des phéromones",
          html: `
${algo(`
Initialisation des pistes de phéromone
tant que critère d'arrêt non atteint faire
    pour chaque fourmi f faire
        si f ne porte pas de nourriture : explorer la zone environnante (aléatoire)
        sinon : retourner à la colonie en laissant une piste de phéromones
    Mettre à jour les phéromones dans tout l'environnement :
        f_ij(t+1) = (1 - evap) * f_ij(t) + depot(t) + diff
fin tant que
`)}
<span class="formula">f_ij(t + 1) = (1 − evap) · f_ij(t) + depot(t) + diff</span>
<table>
<tr><th>Terme</th><th>Signification</th></tr>
<tr><td>f_ij(t)</td><td>quantité de phéromone dans la cellule (i, j) à l'instant t</td></tr>
<tr><td>evap ∈ [0, 1]</td><td>facteur d'<strong>évaporation</strong> : une fraction evap disparaît à chaque pas</td></tr>
<tr><td>depot(t)</td><td>quantité <strong>déposée</strong> par les fourmis passées sur la cellule</td></tr>
<tr><td>diff</td><td>quantité <strong>diffusée</strong> par les cellules <strong>voisines</strong> (seulement les nœuds voisins)</td></tr>
</table>
${sol("Calcul : f = 2, evap = 0,1, depot = 0,5, diff = 0,2", "<p>f(t+1) = 0,9 × 2 + 0,5 + 0,2 = 1,8 + 0,7 = <strong>2,5</strong>.<br>Sans aucun dépôt ni diffusion, la phéromone décroît géométriquement : f(t) = 0,9ᵗ · f(0). Après 10 pas : 0,9¹⁰ ≈ 0,35 → il reste 35 % de la piste.</p>")}
${box("key", "Rôle de l'évaporation", "<p>Sans évaporation, les premières pistes (souvent mauvaises) seraient renforcées indéfiniment → <strong>convergence prématurée</strong>. L'évaporation permet d'<strong>oublier</strong> les mauvais chemins : c'est un mécanisme de <strong>diversification</strong>.</p>")}`
        },
        {
          id: "tsp",
          title: "ACO pour le TSP (Ex 5) : l'Ant System",
          html: `
<p>Sur un graphe, chaque fourmi <strong>construit</strong> un tour complet ville par ville. Depuis la ville i, elle choisit la ville suivante j (non encore visitée) avec la probabilité :</p>
<span class="formula">p_ij = [τ_ij]^α · [η_ij]^β / Σ_{l non visitée} [τ_il]^α · [η_il]^β     avec η_ij = 1 / d_ij</span>
<ul>
<li>τ_ij : phéromone sur l'arête (i, j) — la mémoire collective ;</li>
<li>η_ij = 1/d_ij : <strong>visibilité</strong> (information heuristique : les villes proches sont attirantes) ;</li>
<li>α : poids de la phéromone ; β : poids de la visibilité (α = 0 → glouton probabiliste ; β = 0 → que la phéromone).</li>
</ul>
<p>Quand toutes les fourmis ont fini leur tour :</p>
<span class="formula">τ_ij ← (1 − ρ) · τ_ij + Σ_k Δτ_ij^k     avec Δτ_ij^k = Q / L_k si la fourmi k a emprunté (i, j), 0 sinon</span>
<p>Plus le tour L_k est court, plus la fourmi dépose : les bonnes arêtes sont renforcées.</p>
${py(`
def aco_tsp(D, n_fourmis=20, n_iter=200, alpha=1, beta=3, rho=0.1, Q=100):
    n = len(D)
    tau = [[1.0] * n for _ in range(n)]
    eta = [[0 if i == j else 1 / D[i][j] for j in range(n)] for i in range(n)]
    meilleur, L_meilleur = None, float("inf")
    for _ in range(n_iter):
        tours = []
        for _ in range(n_fourmis):
            tour = [random.randrange(n)]
            while len(tour) < n:
                i = tour[-1]
                cand = [j for j in range(n) if j not in tour]
                poids = [tau[i][j] ** alpha * eta[i][j] ** beta for j in cand]
                tour.append(random.choices(cand, weights=poids)[0])   # roulette
            L = longueur(tour, D)
            tours.append((tour, L))
            if L < L_meilleur:
                meilleur, L_meilleur = tour, L
        for i in range(n):                         # évaporation
            for j in range(n):
                tau[i][j] *= (1 - rho)
        for tour, L in tours:                      # dépôt
            for k in range(n):
                a, b = tour[k], tour[(k + 1) % n]
                tau[a][b] += Q / L
                tau[b][a] += Q / L
    return meilleur, L_meilleur
`)}
${box("tip", "Paramètres typiques", "<p>α = 1, β = 2 à 5, ρ = 0,1 à 0,5, nombre de fourmis ≈ nombre de villes. Une itération coûte Θ(m · n²) pour m fourmis et n villes.</p>")}
${lab("fourmis", "Colonie de fourmis dans le Labo")}`
        }
      ],
      retenir: [
        "Les fourmis déposent des phéromones ; les chemins courts sont renforcés plus vite ; c'est de la stigmergie.",
        "Poly : f_ij(t+1) = (1 − evap)·f_ij(t) + depot(t) + diff (diffusion aux seuls voisins).",
        "L'évaporation fait oublier les mauvaises pistes et évite la convergence prématurée.",
        "Choix probabiliste : p_ij ∝ τ_ij^α · η_ij^β, avec η = 1/d (visibilité).",
        "Dépôt Q/L_k : plus le tour est court, plus il est renforcé.",
        "ACO est une méthode à population et constructive (chaque fourmi construit une solution)."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "recuit",
      title: "Le recuit simulé",
      short: "Analogie métallurgique, critère de Metropolis, température, palier, refroidissement géométrique.",
      td: ["Section 5", "Exercice 6"],
      lead: "Le recuit simulé (Kirkpatrick, 1983) accepte parfois une solution moins bonne, avec une probabilité qui diminue au fil du « refroidissement ».",
      sections: [
        {
          id: "analogie",
          title: "L'analogie avec la métallurgie",
          html: `
<p>Pour obtenir un métal sans défaut, on le chauffe puis on le <strong>refroidit lentement</strong> : les atomes ont le temps de trouver une configuration d'<strong>énergie minimale</strong> (cristal parfait). Un refroidissement brutal (trempe) fige des défauts : un minimum local.</p>
<table>
<tr><th>Physique</th><th>Optimisation</th></tr>
<tr><td>état du système</td><td>solution s</td></tr>
<tr><td>énergie E</td><td>fonction de coût f(s)</td></tr>
<tr><td>température T</td><td>paramètre de contrôle (tolérance aux dégradations)</td></tr>
<tr><td>refroidissement lent</td><td>diminution progressive de T</td></tr>
<tr><td>état fondamental (cristal)</td><td>optimum global</td></tr>
</table>`
        },
        {
          id: "algorithme",
          title: "L'algorithme 3 du poly (version propre)",
          html: `
${algo(`
T = T0 ; s = solution initiale ; meilleure = s
tant que T > Tmin faire
    répéter N fois                       # palier de température
        générer une solution voisine s' de s
        ΔE = f(s') - f(s)
        si ΔE < 0 ou random() < exp(-ΔE / T) alors
            s = s'                       # on accepte
            si f(s) < f(meilleure) alors meilleure = s
    T = α × T                            # α ∈ [0.8, 0.99]
fin tant que
retourner meilleure
`)}
${box("def", "Critère de Metropolis", "<ul><li>Si ΔE &lt; 0 (amélioration) : on accepte <strong>toujours</strong>.</li><li>Si ΔE ≥ 0 (dégradation) : on accepte avec la probabilité <strong>P = e^(−ΔE / T)</strong>.</li></ul><p>Plus la dégradation ΔE est grande, plus P est faible. Plus la température T est grande, plus P est proche de 1.</p>")}
<div class="metropolis" data-metropolis></div>
${sol("Calculs à savoir faire (ΔE = 10)", "<table><tr><th>T</th><th>P = e^(−10/T)</th></tr><tr><td>100</td><td>e^(−0,1) ≈ <strong>0,905</strong> (on accepte presque tout)</td></tr><tr><td>10</td><td>e^(−1) ≈ <strong>0,368</strong></td></tr><tr><td>1</td><td>e^(−10) ≈ <strong>0,000045</strong> (on n'accepte quasiment plus)</td></tr></table><p>À haute température, le recuit est une <strong>marche aléatoire</strong> (exploration). À basse température, c'est une <strong>descente</strong> (exploitation).</p>")}`
        },
        {
          id: "parametres",
          title: "Les paramètres et le schéma de refroidissement",
          html: `
<ul>
<li><strong>T0</strong> (température initiale) : assez haute pour accepter ~80 % des dégradations au début. On peut l'estimer à partir de la moyenne des ΔE de quelques mouvements aléatoires : T0 = −ΔE_moyen / ln(0,8).</li>
<li><strong>α</strong> (refroidissement géométrique T ← α·T) : entre 0,8 et 0,99. Proche de 1 = lent = meilleur résultat mais plus long.</li>
<li><strong>N</strong> (longueur du palier) : nombre de voisins testés à chaque température, souvent proportionnel à la taille du voisinage.</li>
<li><strong>Tmin</strong> : arrêt quand plus aucune dégradation n'est acceptée en pratique.</li>
</ul>
${sol("Combien de paliers pour T0 = 100, Tmin = 0,001, α = 0,95 ?", "<p>On cherche k tel que 100 × 0,95ᵏ ≤ 0,001 ⇔ k ≥ ln(10⁻⁵) / ln(0,95) = −11,51 / −0,0513 ≈ 224,5 → <strong>225 paliers</strong>. Avec N = 100 voisins par palier : 22 500 évaluations.</p>")}
${py(`
import math, random

def recuit_simule(s, cout, voisin, T0=100, Tmin=1e-3, alpha=0.95, N=100):
    T = T0
    meilleure, c_meilleure = s, cout(s)
    c = c_meilleure
    while T > Tmin:
        for _ in range(N):                       # palier
            s2 = voisin(s)
            c2 = cout(s2)
            dE = c2 - c
            if dE < 0 or random.random() < math.exp(-dE / T):
                s, c = s2, c2
                if c < c_meilleure:
                    meilleure, c_meilleure = s, c
        T *= alpha                               # refroidissement géométrique
    return meilleure, c_meilleure

# TSP : un voisin = un 2-opt aléatoire
def voisin_2opt_aleatoire(tour):
    i, j = sorted(random.sample(range(1, len(tour)), 2))
    return tour[:i] + tour[i:j + 1][::-1] + tour[j + 1:]
`)}
${box("exam", "Recuit vs tabou", "<p>Le recuit est <strong>stochastique</strong> (tire <strong>un</strong> voisin au hasard et décide de l'accepter), <strong>sans mémoire</strong>. Le tabou est <strong>déterministe</strong> dans sa version de base (examine <strong>tout</strong> le voisinage et prend le meilleur), <strong>avec mémoire</strong> (liste tabou). Les deux acceptent des dégradations pour sortir des optima locaux.</p>")}
${lab("recuit", "Recuit simulé dans le Labo")}`
        }
      ],
      retenir: [
        "Inspiré du refroidissement lent des métaux : énergie = coût, température = tolérance.",
        "Metropolis : ΔE < 0 → accepté ; sinon accepté avec probabilité e^(−ΔE/T).",
        "T haute → exploration (marche aléatoire) ; T basse → exploitation (descente).",
        "Refroidissement géométrique T ← α·T, α ∈ [0,8 ; 0,99] ; N essais par palier ; arrêt à Tmin.",
        "Toujours mémoriser la meilleure solution rencontrée.",
        "Recuit : stochastique, sans mémoire, un voisin à la fois. Tabou : tout le voisinage, avec mémoire."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "hongrois",
      title: "L'algorithme hongrois (problème d'affectation)",
      short: "Méthode de Kuhn-Munkres pas à pas, couverture des zéros, résolution complète de l'exercice 7.",
      td: ["Section 6", "Exercice 7"],
      lead: "Contrairement aux métaheuristiques, l'algorithme hongrois est une méthode exacte et polynomiale : il trouve à coup sûr l'affectation de coût minimal.",
      sections: [
        {
          id: "probleme",
          title: "Le problème d'affectation",
          html: `
<p>n tâches, n machines, un coût c_ij pour affecter la tâche i à la machine j. On veut affecter <strong>chaque tâche à une machine différente</strong> (bijection) en <strong>minimisant le coût total</strong>. En termes de graphes : un <strong>couplage parfait de poids minimum dans un graphe biparti</strong> valué.</p>
<ul>
<li>Énumération : n! affectations (5! = 120 ; 20! ≈ 2,4·10¹⁸).</li>
<li>Algorithme hongrois (Kuhn 1955, Munkres 1957) : <strong>O(n³)</strong>, résultat <strong>optimal garanti</strong>.</li>
</ul>
${box("key", "Le principe", "<p>Soustraire une même constante à toute une ligne (ou colonne) ne change pas l'affectation optimale (chaque affectation utilise exactement une case par ligne et par colonne, donc son coût baisse de la même constante). On crée ainsi des <strong>zéros</strong> jusqu'à pouvoir choisir <strong>n zéros indépendants</strong> (un par ligne et par colonne) : c'est une affectation de coût réduit 0, donc optimale.</p>")}`
        },
        {
          id: "etapes",
          title: "Les étapes",
          html: `
<ol>
<li><strong>Réduction des lignes</strong> : soustraire à chaque ligne son minimum.</li>
<li><strong>Réduction des colonnes</strong> : soustraire à chaque colonne son minimum.</li>
<li><strong>Couvrir tous les zéros</strong> avec le <strong>minimum</strong> de lignes et de colonnes.</li>
<li>Si le nombre de traits = n : on peut choisir n zéros indépendants → <strong>affectation optimale</strong>. Fin.</li>
<li>Sinon : soit m le <strong>plus petit élément non couvert</strong>. On <strong>soustrait m</strong> à tous les éléments non couverts et on <strong>ajoute m</strong> aux éléments couverts <strong>deux fois</strong> (intersections). Les éléments couverts une seule fois ne changent pas. Retour à l'étape 3.</li>
</ol>
${box("tip", "Variante « maximisation »", "<p>Pour maximiser un gain, on remplace chaque c_ij par (M − c_ij) où M est le plus grand coefficient, puis on minimise.</p>")}
${box("warn", "Matrice non carrée", "<p>Si le nombre de tâches ≠ nombre de machines, on ajoute des lignes ou colonnes <strong>fictives</strong> de coût 0 pour obtenir une matrice carrée.</p>")}`
        },
        {
          id: "exercice7",
          title: "Exercice 7 résolu pas à pas",
          html: `
<h3>Matrice des coûts (figure 3)</h3>
<table class="mat">
<tr><th></th><th>m1</th><th>m2</th><th>m3</th><th>m4</th><th>m5</th></tr>
<tr><th>t1</th><td>15</td><td>40</td><td>5</td><td>20</td><td>20</td></tr>
<tr><th>t2</th><td>22</td><td>33</td><td>9</td><td>16</td><td>20</td></tr>
<tr><th>t3</th><td>40</td><td>6</td><td>28</td><td>0</td><td>26</td></tr>
<tr><th>t4</th><td>8</td><td>0</td><td>7</td><td>25</td><td>60</td></tr>
<tr><th>t5</th><td>10</td><td>10</td><td>60</td><td>15</td><td>5</td></tr>
</table>
${sol("Étape 1 — réduction des lignes (minimums : 5, 9, 0, 0, 5)", `
<table class="mat">
<tr><th></th><th>m1</th><th>m2</th><th>m3</th><th>m4</th><th>m5</th></tr>
<tr><th>t1</th><td>10</td><td>35</td><td class="z">0</td><td>15</td><td>15</td></tr>
<tr><th>t2</th><td>13</td><td>24</td><td class="z">0</td><td>7</td><td>11</td></tr>
<tr><th>t3</th><td>40</td><td>6</td><td>28</td><td class="z">0</td><td>26</td></tr>
<tr><th>t4</th><td>8</td><td class="z">0</td><td>7</td><td>25</td><td>60</td></tr>
<tr><th>t5</th><td>5</td><td>5</td><td>55</td><td>10</td><td class="z">0</td></tr>
</table>`)}
${sol("Étape 2 — réduction des colonnes (minimums : 5, 0, 0, 0, 0)", `
<p>Seule la colonne m1 change (−5).</p>
<table class="mat">
<tr><th></th><th>m1</th><th>m2</th><th>m3</th><th>m4</th><th>m5</th></tr>
<tr><th>t1</th><td>5</td><td>35</td><td class="z">0</td><td>15</td><td>15</td></tr>
<tr><th>t2</th><td>8</td><td>24</td><td class="z">0</td><td>7</td><td>11</td></tr>
<tr><th>t3</th><td>35</td><td>6</td><td>28</td><td class="z">0</td><td>26</td></tr>
<tr><th>t4</th><td>3</td><td class="z">0</td><td>7</td><td>25</td><td>60</td></tr>
<tr><th>t5</th><td class="z">0</td><td>5</td><td>55</td><td>10</td><td class="z">0</td></tr>
</table>
<p>Réduction totale jusqu'ici : 5 + 9 + 0 + 0 + 5 + 5 = <strong>24</strong> (borne inférieure du coût optimal).</p>`)}
${sol("Étape 3 — couverture des zéros : 4 traits < 5", `
<p>Les zéros sont en (t1,m3), (t2,m3), (t3,m4), (t4,m2), (t5,m1), (t5,m5). t1 et t2 n'ont tous deux qu'un zéro, dans la <strong>même colonne m3</strong> : on ne peut pas affecter les deux. On couvre tous les zéros avec <strong>4 traits</strong> : la colonne <strong>m3</strong> et les lignes <strong>t3, t4, t5</strong>. 4 &lt; 5 → pas encore optimal.</p>
<p>Éléments non couverts (lignes t1, t2 × colonnes m1, m2, m4, m5) : 5, 35, 15, 15, 8, 24, 7, 11. Minimum <strong>m = 5</strong>.</p>`)}
${sol("Étape 4 — ajustement : −5 sur les non couverts, +5 aux intersections", `
<table class="mat">
<tr><th></th><th>m1</th><th>m2</th><th>m3</th><th>m4</th><th>m5</th></tr>
<tr><th>t1</th><td class="sel">0</td><td>30</td><td class="z">0</td><td>10</td><td>10</td></tr>
<tr><th>t2</th><td>3</td><td>19</td><td class="sel">0</td><td>2</td><td>6</td></tr>
<tr><th>t3</th><td>35</td><td>6</td><td>33</td><td class="sel">0</td><td>26</td></tr>
<tr><th>t4</th><td>3</td><td class="sel">0</td><td>12</td><td>25</td><td>60</td></tr>
<tr><th>t5</th><td class="z">0</td><td>5</td><td>60</td><td>10</td><td class="sel">0</td></tr>
</table>
<p>Les intersections (t3,m3), (t4,m3), (t5,m3) passent de 28, 7, 55 à 33, 12, 60. On trouve maintenant <strong>5 zéros indépendants</strong> (en vert) : t2 → m3 (seul zéro de t2), donc t1 → m1, t3 → m4, t4 → m2, t5 → m5.</p>`)}
${box("key", "Résultat de l'exercice 7", "<table><tr><th>Tâche</th><th>t1</th><th>t2</th><th>t3</th><th>t4</th><th>t5</th></tr><tr><td>Machine</td><td>m1</td><td>m3</td><td>m4</td><td>m2</td><td>m5</td></tr><tr><td>Coût</td><td>15</td><td>9</td><td>0</td><td>0</td><td>5</td></tr></table><p><strong>Coût minimal = 15 + 9 + 0 + 0 + 5 = 29</strong>. C'est l'unique affectation optimale (vérifiée par énumération des 120 permutations).</p>")}
<p>Remarque : le glouton « chaque tâche prend sa machine la moins chère » donnerait t1 → m3 (5) et t2 → m3 (9) : conflit. Le hongrois résout justement ces conflits de façon optimale.</p>`
        }
      ],
      retenir: [
        "Affectation = couplage parfait de poids minimum dans un graphe biparti ; n! solutions.",
        "Hongrois (Kuhn-Munkres) : exact, O(n³) — ce n'est pas une métaheuristique.",
        "Étapes : réduire lignes, réduire colonnes, couvrir les zéros avec un minimum de traits, ajuster de m.",
        "Ajustement : −m aux non couverts, +m aux intersections, inchangé ailleurs.",
        "Optimal quand n traits sont nécessaires (n zéros indépendants).",
        "Exercice 7 : t1→m1, t2→m3, t3→m4, t4→m2, t5→m5, coût minimal 29."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "tournoi",
      title: "Planifier un tournoi sportif par recherche tabou",
      short: "Round-robin, nombre de matchs et de journées, méthode du cercle, modélisation tabou.",
      td: ["Exercice 8"],
      lead: "Dernier exercice : générer un calendrier où chaque équipe rencontre toutes les autres, sans conflit et de façon équilibrée.",
      sections: [
        {
          id: "denombrement",
          title: "Dénombrement",
          html: `
<p>Tournoi « toutes rondes » (round-robin) simple à n équipes : chaque paire d'équipes se rencontre <strong>une fois</strong>.</p>
<span class="formula">nombre de matchs = C(n, 2) = n(n − 1) / 2</span>
<ul>
<li>n <strong>pair</strong> : chaque journée compte n/2 matchs (toutes les équipes jouent) → <strong>n − 1 journées</strong>.</li>
<li>n <strong>impair</strong> : on ajoute une équipe fictive « exempt » → <strong>n journées</strong>, une équipe au repos par journée.</li>
</ul>
<table>
<tr><th>n</th><th>Matchs</th><th>Journées</th><th>Matchs par journée</th></tr>
<tr><td>4</td><td>6</td><td>3</td><td>2</td></tr>
<tr><td>6</td><td>15</td><td>5</td><td>3</td></tr>
<tr><td>8</td><td>28</td><td>7</td><td>4</td></tr>
<tr><td>5</td><td>10</td><td>5</td><td>2 (+1 exempt)</td></tr>
</table>
${box("tip", "La méthode du cercle (solution constructive)", "<p>Pour n pair, on fixe l'équipe 1 et on fait <strong>tourner</strong> les autres d'un cran à chaque journée ; on apparie la position k avec la position n−1−k. Elle produit un calendrier sans conflit en Θ(n²) — c'est une excellente <strong>solution initiale</strong> pour le tabou, qui optimisera ensuite les critères d'équilibre.</p>")}`
        },
        {
          id: "modele",
          title: "Modélisation pour la recherche tabou",
          html: `
<ul>
<li><strong>Solution</strong> : une journée attribuée à chaque match.</li>
<li><strong>Coût</strong> (à minimiser, pondéré) :
  <ul>
  <li>conflits : une équipe qui joue deux fois la même journée (contrainte <strong>dure</strong>, poids fort) ;</li>
  <li>déséquilibre domicile / extérieur de chaque équipe ;</li>
  <li>« breaks » : deux matchs consécutifs à domicile (ou à l'extérieur) ;</li>
  <li>contraintes d'horaires (stade indisponible, match télévisé…).</li>
  </ul></li>
<li><strong>Voisinage</strong> : déplacer un match vers une autre journée, <strong>échanger</strong> deux matchs de journées différentes, échanger deux journées entières, inverser domicile/extérieur d'un match.</li>
<li><strong>Liste tabou</strong> : les matchs récemment déplacés (ou le couple (match, ancienne journée)) pour éviter de « générer des horaires déjà explorés ».</li>
<li><strong>Arrêt</strong> : coût 0 atteint, ou nombre d'itérations sans amélioration.</li>
</ul>
${py(`
from itertools import combinations

def cout_tournoi(calendrier, equipes):       # calendrier : dict match -> journée
    conflits = 0
    for j in set(calendrier.values()):
        joue = [e for m, jj in calendrier.items() if jj == j for e in m]
        conflits += len(joue) - len(set(joue))   # équipes présentes 2 fois
    return 100 * conflits                        # + termes d'équilibre éventuels

def voisins_tournoi(calendrier, n_journees):
    for m in calendrier:
        for j in range(n_journees):
            if j != calendrier[m]:
                v = dict(calendrier)
                v[m] = j
                yield v, (m, j)

equipes = ["A", "B", "C", "D", "E", "F"]
matchs = list(combinations(equipes, 2))          # 15 matchs
init = {m: random.randrange(5) for m in matchs}  # 5 journées
cal, c = recherche_tabou(init, lambda s: voisins_tournoi(s, 5),
                         lambda s: cout_tournoi(s, equipes))
`)}
${box("key", "Le message de l'exercice", "<p>On réutilise <strong>exactement le même moteur tabou</strong> qu'aux exercices 1 et 2 : seules la représentation, la fonction de coût et le voisinage changent. C'est tout l'intérêt de la décomposition générique / spécifique.</p>")}`
        }
      ],
      retenir: [
        "Round-robin à n équipes : n(n−1)/2 matchs.",
        "n pair : n−1 journées de n/2 matchs ; n impair : n journées avec une équipe exempte.",
        "Méthode du cercle : calendrier sans conflit, bonne solution initiale.",
        "Tabou : solution = journée de chaque match ; coût = conflits (poids fort) + déséquilibres ; voisinage = déplacer / échanger des matchs.",
        "Même moteur tabou générique que pour le TSP et l'emploi du temps."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "synthese",
      title: "Essaims particulaires et synthèse comparative",
      short: "PSO, tableau comparatif des métaheuristiques, comment choisir et régler, méthodologie d'examen.",
      td: ["Section 1", "Révision"],
      lead: "Le poly cite les essaims particulaires dans l'introduction. Ce chapitre les présente puis compare toutes les méthodes : c'est la meilleure préparation aux questions de cours.",
      sections: [
        {
          id: "pso",
          title: "Les essaims particulaires (PSO)",
          html: `
<p>Inspirés des vols d'oiseaux et des bancs de poissons (Kennedy et Eberhart, 1995). Chaque <strong>particule</strong> a une position x (une solution) et une vitesse v. Elle se souvient de sa meilleure position personnelle <strong>pbest</strong> et connaît la meilleure position du groupe <strong>gbest</strong>.</p>
<span class="formula">v ← w·v + c₁·r₁·(pbest − x) + c₂·r₂·(gbest − x)      x ← x + v</span>
<ul>
<li>w : <strong>inertie</strong> (continuer dans la même direction) ;</li>
<li>c₁ : composante <strong>cognitive</strong> (attirance vers sa propre expérience) ;</li>
<li>c₂ : composante <strong>sociale</strong> (attirance vers le meilleur du groupe) ;</li>
<li>r₁, r₂ : aléas uniformes dans [0, 1].</li>
</ul>
<p>Naturellement adapté aux problèmes <strong>continus</strong> (variables réelles) ; pour le TSP il faut des versions discrètes.</p>`
        },
        {
          id: "comparatif",
          title: "Tableau comparatif",
          html: `
<table>
<tr><th></th><th>Tabou</th><th>Recuit</th><th>Génétique</th><th>Fourmis</th><th>Essaims</th></tr>
<tr><td>Inspiration</td><td>mémoire</td><td>métallurgie</td><td>évolution</td><td>fourmis</td><td>oiseaux</td></tr>
<tr><td>Solutions</td><td>1 (trajectoire)</td><td>1 (trajectoire)</td><td>population</td><td>population</td><td>population</td></tr>
<tr><td>Aléatoire ?</td><td>non (version de base)</td><td>oui</td><td>oui</td><td>oui</td><td>oui</td></tr>
<tr><td>Mémoire</td><td>liste tabou</td><td>aucune</td><td>la population</td><td>phéromones</td><td>pbest, gbest</td></tr>
<tr><td>Sortir d'un optimum local</td><td>meilleur voisin non tabou même si pire</td><td>accepter avec e^(−ΔE/T)</td><td>croisement + mutation</td><td>choix probabiliste + évaporation</td><td>inertie + aléa</td></tr>
<tr><td>Paramètres clés</td><td>taille tabou, voisinage</td><td>T0, α, N, Tmin</td><td>N, pc, pm, sélection</td><td>α, β, ρ, Q, m</td><td>w, c₁, c₂</td></tr>
<tr><td>Exercices</td><td>1, 2, 8</td><td>6</td><td>3, 4</td><td>5</td><td>—</td></tr>
</table>`
        },
        {
          id: "methode",
          title: "Méthodologie pour résoudre un problème avec une métaheuristique",
          html: `
<ol>
<li><strong>Représenter</strong> une solution (permutation, vecteur binaire, affectation…).</li>
<li>Écrire la <strong>fonction objectif</strong> (et décider : minimiser ou maximiser).</li>
<li>Gérer les <strong>contraintes</strong> : représentation qui les garantit, pénalités pondérées ou réparation.</li>
<li>Définir le <strong>voisinage</strong> (méthodes à trajectoire) ou les <strong>opérateurs</strong> (croisement, mutation).</li>
<li>Choisir une <strong>solution initiale</strong> (aléatoire ou gloutonne).</li>
<li>Fixer les <strong>paramètres</strong> et le <strong>critère d'arrêt</strong>.</li>
<li><strong>Valider</strong> sur une petite instance dont on connaît l'optimum (comme le sac à dos du poly), puis comparer plusieurs exécutions (méthodes stochastiques → moyenne et écart-type).</li>
</ol>
${box("exam", "Pièges fréquents à l'examen", "<ul><li>Dire que le recuit « accepte toujours » les mauvaises solutions : non, avec probabilité e^(−ΔE/T).</li><li>Oublier l'aspiration en tabou, ou stocker des solutions entières au lieu de mouvements.</li><li>Croisement à un point sur une permutation (doublons).</li><li>Classer le hongrois parmi les métaheuristiques.</li><li>Confondre évaporation (diversification) et dépôt (intensification).</li><li>Retourner la solution courante au lieu de la meilleure rencontrée.</li></ul>")}`
        }
      ],
      retenir: [
        "PSO : v ← w·v + c₁r₁(pbest − x) + c₂r₂(gbest − x) ; inertie, cognitif, social.",
        "Trajectoire : tabou (mémoire, déterministe), recuit (stochastique, sans mémoire).",
        "Population : génétique (sélection/croisement/mutation), fourmis (phéromones), essaims (pbest/gbest).",
        "Méthode : représentation → objectif → contraintes → voisinage/opérateurs → initialisation → paramètres → validation.",
        "Une métaheuristique ne garantit pas l'optimum ; le hongrois, si (exact, O(n³))."
      ]
    }
  ];
})();
