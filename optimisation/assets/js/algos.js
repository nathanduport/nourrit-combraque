/* =========================================================
   Onglet « Algos » : chaque algorithme du cours en pseudo-code
   court, avec l'idée en une phrase et ce qu'il faut retenir.
   ========================================================= */
(function () {
  const FAMILIES = {
    base: "Les bases",
    traj: "Trajectoire",
    pop: "Population",
    exact: "Méthode exacte"
  };

  window.ALGOS = [
    {
      id: "descente", fam: "base", ch: "intro", title: "La descente (hill climbing)",
      idea: "On descend toujours vers le meilleur voisin… jusqu'à rester coincé dans le premier creux.",
      code: `
s = solution_initiale()
tant que vrai faire
    v = meilleur voisin de s          # on regarde tout N(s)
    si f(v) < f(s) alors s = v        # on descend
    sinon arrêter                     # aucun voisin n'est meilleur
fin tant que
retourner s                           # optimum LOCAL seulement`,
      keys: [
        "N(s) = solutions obtenues par un petit mouvement.",
        "S'arrête au premier optimum local : c'est son défaut.",
        "Toutes les métaheuristiques servent à sortir de ce piège."
      ],
      meta: [["Type", "trajectoire, déterministe"]]
    },
    {
      id: "ppv", fam: "base", ch: "tsp", lab: "glouton", title: "Plus proche voisin (glouton TSP)",
      idea: "Depuis la ville où l'on est, on va toujours à la ville non visitée la plus proche.",
      code: `
tour = [départ]
restantes = toutes les villes sauf départ
tant que restantes n'est pas vide faire
    v = ville de restantes la plus proche de la dernière de tour
    ajouter v à tour
    retirer v de restantes
fin tant que
retourner tour                        # puis retour au départ`,
      keys: [
        "Heuristique gloutonne, spécifique au TSP.",
        "Rapide, en général à 20-25 % de l'optimum.",
        "Bonne solution initiale pour un tabou ou un recuit."
      ],
      meta: [["Complexité", "Θ(n²)"]]
    },
    {
      id: "2opt", fam: "base", ch: "tsp", lab: "glouton", title: "Amélioration 2-opt",
      idea: "On retire deux routes et on retourne le morceau entre elles : ça démêle les croisements.",
      code: `
répéter
    amélioré = faux
    pour chaque paire de positions i < j faire
        # arêtes (a,b) et (c,d) remplacées par (a,c) et (b,d)
        gain = d(a,b) + d(c,d) - d(a,c) - d(b,d)
        si gain > 0 alors
            inverser le segment tour[i..j]
            amélioré = vrai
    fin pour
jusqu'à amélioré = faux               # plus aucun croisement`,
      keys: [
        "Voisinage 2-opt : n(n−1)/2 voisins.",
        "Gain calculé en Θ(1) : seules 4 arêtes changent.",
        "Un tour qui se croise n'est jamais optimal."
      ],
      meta: [["Exemple", "[A,B,C,D,E], i=1, j=3 → [A,D,C,B,E]"]]
    },
    {
      id: "tabou", fam: "traj", ch: "tabou", lab: "tabou", title: "Recherche tabou",
      idea: "On prend le meilleur voisin non interdit, même s'il est pire, et une mémoire empêche de revenir en arrière.",
      code: `
s = solution_initiale() ; meilleure = s
tabou = file vide de taille k         # FIFO : le plus ancien sort
tant que non critere_arret() faire
    candidats = []
    pour chaque (v, mvt) dans voisins(s) faire
        si mvt pas dans tabou ou f(v) < f(meilleure) alors   # aspiration
            ajouter (v, mvt) à candidats
    (s, mvt) = meilleur de candidats  # même s'il est PIRE que s
    ajouter mvt à tabou
    si f(s) < f(meilleure) alors meilleure = s
fin tant que
retourner meilleure                   # pas la solution courante !`,
      keys: [
        "La liste tabou stocke des mouvements, pas des solutions.",
        "k trop petit → cycles ; k trop grand → exploration bridée (souvent 7 à 20).",
        "Aspiration : un mouvement tabou est permis s'il bat le record.",
        "Moteur générique ; seuls f, voisins et s initial changent (Ex 1, 2, 8)."
      ],
      meta: [["Arrêt", "itérations, stagnation, coût 0, voisinage tout tabou"], ["Type", "trajectoire, avec mémoire"]]
    },
    {
      id: "recuit", fam: "traj", ch: "recuit", lab: "recuit", title: "Recuit simulé",
      idea: "On tire un voisin au hasard ; s'il est pire, on l'accepte parfois, de moins en moins en « refroidissant ».",
      code: `
s = solution_initiale() ; meilleure = s ; T = T0
tant que T > Tmin faire
    répéter N fois                    # un palier de température
        v = voisin_aleatoire(s)
        ΔE = f(v) - f(s)
        si ΔE < 0 ou random() < exp(-ΔE / T) alors   # Metropolis
            s = v
            si f(s) < f(meilleure) alors meilleure = s
    T = α × T                         # α entre 0.8 et 0.99
fin tant que
retourner meilleure`,
      keys: [
        "Amélioration : toujours acceptée. Dégradation : probabilité e^(−ΔE/T).",
        "T haute → exploration ; T basse → descente.",
        "ΔE = 10 : P ≈ 0,905 à T=100 ; 0,368 à T=10 ; 0,000045 à T=1.",
        "Stochastique, sans mémoire, un seul voisin à la fois."
      ],
      meta: [["Paramètres", "T0, α, N, Tmin"], ["Paliers", "k ≥ ln(Tmin/T0) / ln(α)"]]
    },
    {
      id: "genetique", fam: "pop", ch: "genetique", lab: "genetique", title: "Algorithme génétique",
      idea: "Une population évolue : les meilleurs se reproduisent, les enfants mélangent les parents, et quelques mutations ajoutent de la nouveauté.",
      code: `
population = N individus aléatoires
evaluer(population)                   # fitness, à MAXIMISER
tant que non critere_arret() faire
    nouvelle = [meilleur(population)] # élitisme
    tant que taille(nouvelle) < N faire
        p1 = selection(population)
        p2 = selection(population)
        si random() < pc alors e = croisement(p1, p2)
        sinon e = copie(p1)
        e = mutation(e, pm)           # pm faible
        ajouter e à nouvelle
    population = nouvelle
    evaluer(population)
fin tant que
retourner meilleur(population)`,
      keys: [
        "4 piliers : population, diversité, hérédité, sélection.",
        "Croisement fréquent (pc ≈ 0,6 à 0,9) ; mutation rare (pm ≈ 0,01 à 0,1).",
        "Élitisme : la meilleure fitness ne régresse jamais.",
        "TSP : permutation, fitness 1/longueur, croisement OX."
      ],
      meta: [["Paramètres", "N, pc, pm, type de sélection"]]
    },
    {
      id: "selection", fam: "pop", ch: "genetique", title: "Sélection : roulette et tournoi",
      idea: "Deux façons de choisir un parent : proportionnellement à sa note, ou le meilleur d'un petit groupe tiré au hasard.",
      code: `
# Roulette : P(i) = f(i) / somme des f
r = random() × somme des f
cumul = 0
pour chaque individu i faire
    cumul = cumul + f(i)
    si cumul ≥ r alors retourner i

# Tournoi de taille k
groupe = k individus tirés au hasard
retourner le meilleur de groupe`,
      keys: [
        "Roulette : fitness 10, 20, 30, 40 → 10 %, 20 %, 30 %, 40 %.",
        "Roulette : un super-individu peut tout monopoliser ; fitness positives.",
        "Tournoi : k grand = forte pression de sélection."
      ],
      meta: []
    },
    {
      id: "ox", fam: "pop", ch: "genetique", title: "Croisement OX (permutations)",
      idea: "On garde un morceau du premier parent et on complète avec les villes manquantes dans l'ordre du second.",
      code: `
choisir deux positions a ≤ b au hasard
enfant[a..b] = p1[a..b]               # segment copié de p1
reste = villes de p2, dans l'ordre, absentes de enfant
remplir les cases vides de enfant avec reste, dans l'ordre
retourner enfant                      # toujours une permutation valide`,
      keys: [
        "Un croisement à un point sur une permutation crée des doublons.",
        "p1=[1..8], p2=[3,7,5,1,6,8,2,4], segment 3 à 5 → [3,7,1,4,5,6,8,2].",
        "Sac à dos (binaire) : le croisement à un point suffit."
      ],
      meta: []
    },
    {
      id: "fourmis", fam: "pop", ch: "fourmis", lab: "fourmis", title: "Colonies de fourmis (Ant System)",
      idea: "Chaque fourmi construit un tour en suivant l'odeur des phéromones ; les tours courts sont plus renforcés, et l'odeur s'évapore.",
      code: `
τ = 1 sur toutes les arêtes
η(i,j) = 1 / d(i,j)                   # visibilité
tant que non critere_arret() faire
    pour chaque fourmi k faire
        tour = [ville au hasard]
        tant que tour incomplet faire
            i = dernière ville de tour
            choisir j non visitée avec P ∝ τ(i,j)^α × η(i,j)^β
            ajouter j à tour
        L(k) = longueur(tour)
    τ = (1 - ρ) × τ                   # évaporation partout
    pour chaque fourmi k et chaque arête (i,j) de son tour faire
        τ(i,j) = τ(i,j) + Q / L(k)    # dépôt : court = plus fort
fin tant que
retourner le meilleur tour vu`,
      keys: [
        "Poly : f(t+1) = (1 − evap)·f(t) + dépôt(t) + diff.",
        "Évaporation = diversification ; dépôt = intensification.",
        "α = 0 → glouton probabiliste ; β = 0 → phéromone seule.",
        "Méthode à population et constructive."
      ],
      meta: [["Typique", "α = 1, β = 2 à 5, ρ = 0,1 à 0,5"], ["Coût", "Θ(m·n²) par itération"]]
    },
    {
      id: "pso", fam: "pop", ch: "synthese", title: "Essaims particulaires (PSO)",
      idea: "Chaque particule garde son élan, revient vers son meilleur souvenir et vers le meilleur du groupe.",
      code: `
pour chaque particule : x aléatoire, v aléatoire, pbest = x
gbest = meilleure des pbest
tant que non critere_arret() faire
    pour chaque particule faire
        v = w·v + c1·r1·(pbest - x) + c2·r2·(gbest - x)
        x = x + v
        si f(x) meilleur que f(pbest) alors pbest = x
        si f(x) meilleur que f(gbest) alors gbest = x
fin tant que
retourner gbest`,
      keys: [
        "w : inertie ; c1 : cognitif (soi) ; c2 : social (groupe).",
        "r1, r2 tirés au hasard dans [0, 1].",
        "Adapté aux variables continues."
      ],
      meta: [["Paramètres", "w, c1, c2"]]
    },
    {
      id: "hongrois", fam: "exact", ch: "hongrois", title: "Algorithme hongrois",
      idea: "On fait apparaître des zéros en soustrayant, jusqu'à pouvoir choisir un zéro par ligne et par colonne.",
      code: `
pour chaque ligne : soustraire son minimum
pour chaque colonne : soustraire son minimum
tant que vrai faire
    couvrir tous les zéros avec le MINIMUM de traits
    si nombre de traits = n alors
        choisir n zéros indépendants (1 par ligne et par colonne)
        retourner cette affectation   # optimale
    m = plus petit élément NON couvert
    soustraire m aux éléments non couverts
    ajouter m aux éléments couverts DEUX fois   # intersections
fin tant que                          # couverts une fois : inchangés`,
      keys: [
        "Exact et polynomial : ce n'est PAS une métaheuristique.",
        "Maximisation : remplacer c par (M − c), puis minimiser.",
        "Matrice non carrée : lignes ou colonnes fictives à 0.",
        "Ex 7 : t1→m1, t2→m3, t3→m4, t4→m2, t5→m5, coût 29."
      ],
      meta: [["Complexité", "O(n³)"]]
    },
    {
      id: "cercle", fam: "base", ch: "tournoi", title: "Méthode du cercle (tournoi)",
      idea: "On fixe une équipe et on fait tourner les autres : chaque journée, la position k joue contre la position opposée.",
      code: `
# n pair, équipes rangées en cercle : e[0..n-1]
pour journée = 1 à n - 1 faire
    pour k = 0 à n/2 - 1 faire
        match(e[k], e[n - 1 - k])
    garder e[0] fixe, tourner e[1..n-1] d'un cran
fin pour
# n impair : ajouter une équipe fictive « exempt »`,
      keys: [
        "n(n−1)/2 matchs ; n pair → n−1 journées de n/2 matchs.",
        "Calendrier sans conflit : bonne solution initiale pour le tabou.",
        "Le tabou optimise ensuite les équilibres (domicile, breaks)."
      ],
      meta: [["Complexité", "Θ(n²)"]]
    }
  ];

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const chTitle = (id) => { const c = (window.CHAPTERS || []).find((x) => x.id === id); return c ? c.title : ""; };
  const chNum = (id) => (window.CHAPTERS || []).findIndex((x) => x.id === id) + 1;

  window.renderAlgos = function (app, focus) {
    const fams = Object.keys(FAMILIES);
    app.innerHTML = `
      <div class="container wide">
        <div class="chapter-head">
          <div class="kicker">Révision</div>
          <h1>Les algos en pseudo-code</h1>
          <p class="lead">Chaque algorithme du cours en quelques lignes : l'idée en une phrase, le pseudo-code à savoir réécrire, et les points qui tombent à l'examen.</p>
        </div>
        <div class="algo-toolbar">
          <div class="algo-filters" role="tablist" aria-label="Familles">
            <button type="button" class="on" data-fam="all">Tous <span>${ALGOS.length}</span></button>
            ${fams.map((f) => `<button type="button" data-fam="${f}">${FAMILIES[f]} <span>${ALGOS.filter((a) => a.fam === f).length}</span></button>`).join("")}
          </div>
          <label class="algo-train"><input type="checkbox" data-train> <span>Mode entraînement</span><small>masque le code</small></label>
        </div>
        <nav class="algo-index" aria-label="Algorithmes">${ALGOS.map((a) => `<a href="#/algos/${a.id}" data-fam="${a.fam}">${esc(a.title)}</a>`).join("")}</nav>
        <div class="algo-list">
          ${ALGOS.map((a, i) => `
          <article class="algo" id="algo-${a.id}" data-fam="${a.fam}">
            <header class="algo-head">
              <span class="algo-num">${String(i + 1).padStart(2, "0")}</span>
              <div class="algo-title"><span class="algo-fam fam-${a.fam}">${FAMILIES[a.fam]}</span><h2>${esc(a.title)}</h2></div>
            </header>
            <p class="algo-idea">${esc(a.idea)}</p>
            <div class="algo-body">
              <div class="algo-code">
                <pre data-lang="pseudo-code"><code>${window.__hl(a.code)}</code></pre>
                <button type="button" class="algo-reveal" data-reveal>Afficher le code</button>
              </div>
              <aside class="algo-keys">
                <b>À retenir</b>
                <ul>${a.keys.map((k) => `<li>${esc(k)}</li>`).join("")}</ul>
                ${a.meta.length ? `<dl>${a.meta.map((m) => `<dt>${esc(m[0])}</dt><dd>${esc(m[1])}</dd>`).join("")}</dl>` : ""}
                <div class="algo-links">
                  <a href="#/cours/${a.ch}">Leçon ${chNum(a.ch)} · ${esc(chTitle(a.ch))}</a>
                  ${a.lab ? `<a href="#/labo/${a.lab}">Voir dans le Labo →</a>` : ""}
                </div>
              </aside>
            </div>
          </article>`).join("")}
        </div>
      </div>`;

    const list = app.querySelector(".algo-list"), index = app.querySelector(".algo-index");
    app.querySelectorAll("[data-fam]").forEach((btn) => {
      if (btn.tagName !== "BUTTON") return;
      btn.addEventListener("click", () => {
        const f = btn.dataset.fam;
        app.querySelectorAll(".algo-filters button").forEach((b) => b.classList.toggle("on", b === btn));
        list.querySelectorAll(".algo").forEach((el) => { el.hidden = f !== "all" && el.dataset.fam !== f; });
        index.querySelectorAll("a").forEach((el) => { el.hidden = f !== "all" && el.dataset.fam !== f; });
      });
    });
    const train = app.querySelector("[data-train]");
    try { train.checked = localStorage.getItem("guessoum-algos-train") === "1"; } catch (e) {}
    const applyTrain = () => {
      list.classList.toggle("training", train.checked);
      list.querySelectorAll(".algo").forEach((el) => el.classList.remove("revealed"));
      try { localStorage.setItem("guessoum-algos-train", train.checked ? "1" : "0"); } catch (e) {}
    };
    train.addEventListener("change", applyTrain);
    applyTrain();
    list.querySelectorAll("[data-reveal]").forEach((b) => b.addEventListener("click", () => b.closest(".algo").classList.add("revealed")));

    const target = focus && document.getElementById("algo-" + focus);
    if (target) setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
    else window.scrollTo({ top: 0 });
  };
})();
