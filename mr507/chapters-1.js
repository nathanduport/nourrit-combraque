/* =========================================================
   MR507A · Données massives : comprendre le ML, k-NN,
   biais-variance, métriques (supports de F. Blanchard)
   ========================================================= */
(function () {
  const { py, sh, box, kid, sol, f, w } = window.KIT;
  const prep = (q) => box("key", "Pour la séance : avoir un avis sur…", "<p>" + q + "</p>");

  CHAPTERS.push(
    /* ------------------------------------------------------------------ */
    {
      id: "histoire",
      title: "Une histoire récente de l'IA",
      short: "Ce que « IA » veut dire, quelques dates, succès (AlphaGo, diagnostic, GPT) et échecs (Tay, recrutement, voiture autonome), supervisé vs non supervisé.",
      td: ["ml0", "Note intro"],
      lead: "Pas de maths ni de code aujourd'hui : on regarde ce que l'IA a vraiment fait ces dernières années, en bien comme en mal. Et on découvre la grande distinction du module : supervisé ou non supervisé.",
      sections: [
        {
          id: "mots",
          title: "IA, IA et IA : trois sens d'un même mot",
          html: `
<p>Le mot « intelligence artificielle » désigne des choses très différentes :</p>
<ul><li>une <strong>discipline scientifique</strong> (un domaine de recherche) ;</li><li>un <strong>objet informatique</strong> : un algorithme, ou un outil « intégré » dans une application ;</li><li>un <strong>objet de science-fiction</strong> (les robots des films).</li></ul>
${kid(`<p>Imagine des poupées russes : la plus grande est l'<strong>IA</strong> (faire faire à une machine des choses « intelligentes »). Dedans, il y a le <strong>machine learning</strong> (la machine apprend à partir d'exemples au lieu qu'on lui écrive toutes les règles). Et dedans encore, le <strong>deep learning</strong> (apprentissage avec de grands réseaux de neurones).</p>`)}
<h3>Quelques repères (raccourcis assumés)</h3>
<table>
<tr><th>Date</th><th>Événement</th></tr>
<tr><td>1956</td><td>Conférence de <strong>Dartmouth</strong> (McCarthy, Minsky, Rochester, Shannon) : point de départ officiel de la recherche en IA</td></tr>
<tr><td>1950 – 1980</td><td>règles formelles et algorithmes de recherche</td></tr>
<tr><td>1980 – 2010</td><td>réseaux de neurones et apprentissage automatique</td></tr>
<tr><td>2022</td><td>« naissance de l'IA » pour le grand public (ChatGPT)</td></tr>
</table>`
        },
        {
          id: "succes",
          title: "Des succès spectaculaires",
          html: `
<ul>
<li><strong>AlphaGo</strong> (DeepMind) bat le champion du monde de Go Lee Sedol en <strong>2016</strong> (réseaux de neurones profonds + recherche arborescente).</li>
<li><strong>AlphaZero</strong> apprend le Go, les échecs et le shogi en jouant contre lui-même, sans connaissances spécifiques au jeu au-delà des règles.</li>
<li><strong>Dermatologie</strong> (2018) : détection de mélanomes, 89 % de bonnes réponses pour les dermatologues, 95 % pour la machine.</li>
<li><strong>Conduite assistée</strong> (Autopilot de Tesla), <strong>GPT / ChatGPT</strong> (modèles de langage), <strong>traduction automatique</strong> (DeepL, Google Traduction).</li>
<li>« IA avocate » : DoNotPay (communication floue, coup de com' ?) et LegiGPT (démontre la faisabilité).</li>
</ul>`
        },
        {
          id: "echecs",
          title: "… et des échecs tout aussi spectaculaires",
          html: `
<ul>
<li><strong>Tay</strong> (Microsoft, 2016) : un chatbot qui apprenait des internautes est devenu raciste en une journée.</li>
<li><strong>Recrutement chez Amazon</strong> : un algorithme qui écartait systématiquement certains profils (il avait appris les biais des recrutements passés).</li>
<li><strong>Voiture autonome d'Uber</strong> impliquée dans un accident mortel (2018).</li>
<li>Les dérapages du chatbot de Bing, des erreurs graves de reconnaissance d'images chez Google, les promesses non tenues de Watson (IBM) en santé.</li>
</ul>
${box("exam", "La leçon à retenir", `<p>Dans presque tous ces échecs, le problème n'est pas un « bug » au sens classique : il vient des <strong>données</strong> utilisées pour entraîner le modèle, ou d'un <strong>manque de tests</strong> avant la mise en service. Tout le reste du module sert à apprendre à construire des modèles… sans reproduire ces erreurs.</p>`)}`
        },
        {
          id: "sup",
          title: "Supervisé ou non supervisé ?",
          html: `
${kid(`<p><strong>Supervisé</strong> : tu montres à un enfant 100 photos en disant « ça c'est un chat, ça c'est un chien ». Ensuite il devine tout seul pour une nouvelle photo. <strong>Non supervisé</strong> : tu lui donnes un tas de photos sans rien dire et tu lui demandes de faire des groupes qui se ressemblent. Il ne connaît pas les noms, mais il trouve une organisation.</p>`)}
<table>
<tr><th></th><th>Supervisé</th><th>Non supervisé</th></tr>
<tr><td>Données</td><td>(abscisse, ordonnée, <strong>couleur</strong>) : on connaît la réponse</td><td>(abscisse, ordonnée) : pas de réponse</td></tr>
<tr><td>But</td><td>prédire la couleur d'une nouvelle donnée (abscisse, ordonnée, ?)</td><td>découvrir des groupes : la « couleur » est une nouvelle caractéristique apprise</td></tr>
<tr><td>Exemples</td><td>antispam, diagnostic médical</td><td>segmentation de clients, détection de fraudes</td></tr>
</table>
${prep("un exemple d'IA entendu récemment (médias, application du quotidien). Problème supervisé ou non supervisé ? Qu'est-ce qui pourrait mal se passer ?")}`
        }
      ],
      retenir: [
        "IA = discipline, objet informatique (algorithme, outil intégré) ou objet de science-fiction ; IA ⊃ machine learning ⊃ deep learning.",
        "1956 : conférence de Dartmouth ; 2016 : AlphaGo bat Lee Sedol ; 2022 : l'IA arrive au grand public.",
        "La plupart des échecs (Tay, recrutement Amazon, voiture autonome) viennent des données ou d'un manque de tests, pas d'un bug.",
        "Supervisé : la bonne réponse est connue à l'entraînement ; non supervisé : elle ne l'est pas, on découvre une structure."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "ml",
      title: "Qu'est-ce que le machine learning ?",
      short: "Définitions (supervisé, non supervisé, renforcement), allégorie des jouets, relation fonctionnelle, f̂_D, entraînement et inférence, classification et régression.",
      td: ["ml1", "Note ml1", "TP k-NN · §1"],
      lead: "Plutôt que d'écrire à la main les règles qui décident si un mail est un spam, on montre à l'algorithme des milliers de mails déjà classés et on le laisse trouver lui-même une fonction qui sépare les deux catégories.",
      sections: [
        {
          id: "definitions",
          title: "Les définitions",
          html: `
${box("def", "Vocabulaire", `<ul><li><strong>Machine learning</strong> (apprentissage automatique) : sous-domaine de l'IA qui permet à un ordinateur d'<strong>apprendre à partir de données</strong>.</li><li><strong>Apprentissage supervisé</strong> : le modèle est appris à partir d'exemples <strong>étiquetés</strong> (entrée / sortie).</li><li><strong>Apprentissage non supervisé</strong> : le modèle révèle des structures, motifs ou relations dans les données, <strong>sans étiquette</strong>.</li><li><strong>Apprentissage par renforcement</strong> : le modèle apprend à partir des <strong>décisions</strong> prises et des <strong>récompenses</strong> reçues.</li></ul>`)}
${kid(`<p>L'allégorie du prof : une maman a trié les jouets en catégories devant son enfant (voitures, peluches, cubes), puis lui demande de ranger un <strong>nouveau</strong> jouet au bon endroit : c'est du <strong>supervisé</strong>. Si elle lui demande de trier les jouets <strong>sans dire</strong> quelles catégories elle attend : c'est du <strong>non supervisé</strong>.</p>`)}`
        },
        {
          id: "fonction",
          title: "Le modèle, c'est une fonction",
          html: `
<p><strong>Hypothèse fondatrice</strong> : il existe une <strong>relation fonctionnelle</strong> entre des données d'entrée et une information cible.</p>
<ul><li>Supervisé : construire un modèle qui <strong>approxime</strong> cette relation à partir d'exemples où la cible est connue, pour la <strong>prédire</strong> sur de nouvelles données.</li><li>Non supervisé : <strong>découvrir</strong> cette information dans les données sans qu'elle ait été fournie.</li></ul>
${f("D  →  A  →  f̂_D        puis        ŷ = f̂_D(x)")}
<table><tr><th>Symbole</th><th>Sens</th></tr>
<tr><td>D</td><td>données avec étiquettes</td></tr>
<tr><td>A</td><td>algorithme d'apprentissage</td></tr>
<tr><td>f̂_D</td><td>modèle « appris », vu comme une fonction</td></tr>
<tr><td>x</td><td>nouvelle donnée (non étiquetée)</td></tr>
<tr><td>ŷ</td><td>étiquette prédite</td></tr></table>
<p>Dans le vocabulaire du TP : les données sont des individus décrits par des <strong>descripteurs</strong> V₁, …, V_p (comme un tableau individus × variables en statistique), et on cherche f telle que <strong>Y = f(V₁, …, V_p)</strong>. En pratique l'ajustement se fait avec une erreur : Ŷ = f(V₁, …, V_p) + err.</p>`
        },
        {
          id: "phases",
          title: "Entraînement puis inférence",
          html: `
${kid(`<p>L'<strong>entraînement</strong>, c'est réviser pour l'examen : on le fait une fois (ou de temps en temps). L'<strong>inférence</strong>, c'est répondre aux questions de l'examen : on le fait à chaque nouvelle question, avec ce qu'on a appris.</p>`)}
<ul><li><strong>Entraînement</strong> : à partir de D et de A on construit f̂_D. Réalisé une fois (ou pour ré-entraîner).</li><li><strong>Inférence</strong> : on utilise le modèle déjà appris pour prédire ŷ pour une nouvelle donnée x. Répété à chaque prédiction.</li></ul>
<h3>Classification ou régression ?</h3>
<table><tr><th>Variable d'intérêt Y</th><th>Type de problème</th><th>Exemple</th></tr>
<tr><td>qualitative (catégorie)</td><td><strong>classification</strong> (analyse discriminante)</td><td>spam / pas spam, espèce d'iris</td></tr>
<tr><td>quantitative (nombre)</td><td><strong>régression</strong></td><td>prix d'un appartement</td></tr></table>
<p>En non supervisé, la variable cherchée est généralement qualitative : l'appartenance à un groupe.</p>
${box("tip", "Exemples du cours", `<ul><li>Supervisé : filtre antispam (contenu, expéditeur…), diagnostic médical à partir de descriptions cliniques.</li><li>Non supervisé : segmentation de clients selon leurs achats, détection de transactions inhabituelles (fraudes).</li></ul><p>Le schéma « choisir son estimateur » de scikit-learn aide à s'orienter, mais le prof met en garde : l'utiliser comme une recette trahit parfois une méconnaissance des mécanismes.</p>`)}
${prep("pour un problème qui te plaît (anti-spam, recommandation de films, diagnostic…), quelle est la variable à prédire, et à partir de quelles données ?")}`
        }
      ],
      retenir: [
        "ML : apprendre à partir de données ; supervisé (étiquettes), non supervisé (sans étiquette), renforcement (récompenses).",
        "Hypothèse : une relation fonctionnelle relie les entrées à la cible ; le modèle f̂_D l'approxime.",
        "D → A → f̂_D ; ŷ = f̂_D(x).",
        "Entraînement = construire f̂_D (une fois) ; inférence = prédire pour chaque nouvelle donnée.",
        "Y qualitative → classification ; Y quantitative → régression."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "knn",
      title: "Les k plus proches voisins (k-NN)",
      short: "Idée, modèle basé-instances, distance euclidienne, vote majoritaire, codage à la main sur les iris, échelle des variables, scikit-learn.",
      td: ["TP k-NN", "Note knn"],
      lead: "Dis-moi qui sont tes voisins, je te dirai qui tu es. Le k-NN est l'algorithme supervisé le plus simple : pas de formule, juste une notion de ressemblance.",
      sections: [
        {
          id: "idee",
          title: "L'idée",
          html: `
${kid(`<p>Un nouvel élève arrive et on veut deviner son sport préféré. On regarde les 5 élèves qui lui ressemblent le plus (même âge, même taille, même quartier…). Si 4 sur 5 font du foot, on parie sur le foot ! C'est tout : <strong>k</strong> = combien de voisins on écoute.</p>`)}
<p>Hypothèse : la valeur de Y pour une donnée x doit être proche des valeurs de Y des données <strong>les plus ressemblantes</strong> (selon les descripteurs).</p>
<ul><li>Y qualitative → on affecte la <strong>catégorie majoritaire</strong> parmi les voisins ;</li><li>Y quantitative → on affecte la <strong>moyenne</strong> des Y des voisins.</li></ul>
<p>Il n'y a pas vraiment de modèle : la fonction s'exprime à l'aide des autres données. On parle de modèle <strong>basé-instances</strong>. Il faut choisir une <strong>distance</strong> (souvent euclidienne) et le <strong>nombre k</strong> de voisins (le bon k dépend des données).</p>
${w("knn")}`
        },
        {
          id: "iris",
          title: "Le coder à la main sur les iris",
          html: `
<p>Le jeu <strong>iris</strong> : 150 fleurs, 4 descripteurs (longueur et largeur des sépales et des pétales) et la variable d'intérêt <em>Species</em> (setosa, versicolor, virginica). Nouvel iris : [5,62 ; 3,14 ; 3,76 ; 1,21].</p>
${sol("Corrigé : dist_eucl, k_smallest, knn_predict", py(`
import numpy as np
import sklearn.datasets
iris = sklearn.datasets.load_iris()

def dist_eucl(new_data, data):
    # distance du nouvel iris à CHAQUE ligne de data (broadcasting numpy)
    return np.sqrt(np.sum((data - np.array(new_data)) ** 2, axis=1))

def k_smallest(d, k):
    return np.argsort(d)[:k]          # positions des k plus petites distances

def knn_predict(new_data, data, target, k):
    voisins = k_smallest(dist_eucl(new_data, data), k)
    classes, comptes = np.unique(target[voisins], return_counts=True)
    return classes[np.argmax(comptes)]   # vote majoritaire

new_iris = [5.62, 3.14, 3.76, 1.21]
k_smallest(dist_eucl(new_iris, iris.data), 5)     # [64 88 95 82 99]
knn_predict(new_iris, iris.data, iris.target, 5)  # 1 -> versicolor
`))}`
        },
        {
          id: "echelle",
          title: "Attention à l'échelle des variables",
          html: `
${kid(`<p>Tu compares deux personnes avec leur taille en <strong>millimètres</strong> (1 700, 1 800) et leur âge en années (20, 60). Une différence de taille de 100 « points » écrase une différence d'âge de 40 : la distance ne regarde presque que la taille, même si l'âge est plus utile !</p>`)}
<p>Une distance calculée sur des variables d'échelles très différentes est <strong>dominée par la variable à la plus grande échelle numérique</strong>, même si elle n'est pas la plus informative. Solution : mettre les variables à la même échelle, par exemple avec un <code>StandardScaler</code> (moyenne 0, écart-type 1) — ce sera indispensable dans le TP projet (leçon 9). Coche « axe ×10 » dans le module ci-dessus pour le voir.</p>`
        },
        {
          id: "sklearn",
          title: "Avec scikit-learn",
          html: `
${py(`
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
wine = sklearn.datasets.load_wine()

X_train, X_test, y_train, y_test = train_test_split(
    wine.data, wine.target, test_size=0.25, random_state=11)

knn = KNeighborsClassifier(n_neighbors=5, metric="euclidean")
knn.fit(X_train, y_train)          # "entraînement" : il mémorise les données
y_pred = knn.predict(X_test)       # inférence : vote des 5 voisins
`)}
<p>Paramètres utiles : <code>n_neighbors</code> (k, 5 par défaut), <code>weights</code> (<code>"uniform"</code> : tous les voisins pèsent pareil ; <code>"distance"</code> : les plus proches pèsent plus), <code>metric</code> / <code>p</code> (minkowski avec p = 2 = euclidienne, p = 1 = manhattan).</p>
${box("key", "k et le compromis biais-variance", `<p><strong>k = 1</strong> : le modèle colle à chaque point, même au bruit (variance élevée, sur-apprentissage). <strong>k très grand</strong> : il prédit presque toujours la classe majoritaire (biais élevé, sous-apprentissage). On choisit k par validation croisée (leçon 6).</p>`)}
${prep("deviner la profession de quelqu'un à partir de ses 3 voisins les plus proches dans son quartier : quelles limites ?")}`
        }
      ],
      retenir: [
        "k-NN : les k données les plus proches votent (classification) ou on moyenne leur Y (régression).",
        "Modèle basé-instances : pas de formule apprise, les données servent directement.",
        "Choisir une distance (euclidienne par défaut) et k (par validation croisée).",
        "Variables d'échelles différentes → la plus grande domine : StandardScaler avant un k-NN.",
        "sklearn : KNeighborsClassifier(n_neighbors, weights, metric).fit(X, y).predict(X_new)."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "biais-variance",
      title: "Biais, variance et entraînement",
      short: "Formulation f : X → Y, sous-apprentissage, sur-apprentissage, biais², variance, bruit, fonction de perte, paramètres θ, régularisation λΩ(θ), inférence et généralisation.",
      td: ["ml2 · principes", "Note ml2"],
      lead: "Un modèle trop simple rate la forme des données ; un modèle trop compliqué apprend aussi le bruit. Entre les deux, il faut trouver le bon compromis : c'est LE dilemme du machine learning.",
      sections: [
        {
          id: "formulation",
          title: "Formulation",
          html: `
<p>Un modèle supervisé approxime une fonction <strong>f : X → Y</strong>, où X est l'ensemble des entrées (<em>features</em>) et Y l'ensemble des sorties (étiquettes, valeurs). On dispose de :</p>
${f("D = {(xᵢ, yᵢ)}, i = 1…n,  avec xᵢ ∈ X et yᵢ ∈ Y")}
<p>Y qualitatif → <strong>classification</strong> ; Y quantitatif (typiquement ℝ) → <strong>régression</strong>. On construit f̂_D telle que :</p>
<ul><li>f̂_D(xᵢ) ≈ yᵢ pour tout i (elle s'<strong>ajuste</strong> aux exemples) ;</li><li>f̂_D(x) ≈ f(x) pour une nouvelle donnée x (elle <strong>généralise</strong>).</li></ul>
<p>Comme toute approximation, le modèle fait des <strong>erreurs</strong>. Deux sources principales : le <strong>biais</strong> et la <strong>variance</strong>.</p>`
        },
        {
          id: "bv",
          title: "Biais et variance",
          html: `
${kid(`<p>Pense à un tireur à l'arc. Le <strong>biais</strong>, c'est quand toutes ses flèches tombent au même endroit… mais à côté du centre (son viseur est mal réglé). La <strong>variance</strong>, c'est quand ses flèches sont éparpillées partout (sa main tremble). Le meilleur tireur a un biais faible ET une variance faible.</p>`)}
${box("def", "Biais", `<p>Erreur <strong>systématique</strong> introduite quand le modèle simplifie la relation entre entrées et cibles. Un modèle à fort biais est trop simple et fait des suppositions trop restrictives → <strong>sous-apprentissage</strong> (<em>underfitting</em>).</p><p style="text-align:center"><strong>Biais(x) = E[f̂_D(x)] − f(x)</strong><br><small>prédiction moyenne du modèle sur différents tirages de D, moins la vraie valeur (inconnue)</small></p>`)}
${box("def", "Variance", `<p><strong>Sensibilité</strong> du modèle aux variations des données d'entraînement. Un modèle à forte variance colle aux particularités de l'entraînement mais devient instable sur de nouvelles données → <strong>sur-apprentissage</strong> (<em>overfitting</em>) : bon en entraînement, mauvais en test, il a mémorisé au lieu de généraliser.</p><p style="text-align:center"><strong>Var(x) = E[(f̂_D(x) − E[f̂_D(x)])²]</strong></p>`)}
${f("Erreur totale = Biais² + Variance + Bruit")}
<p>Le <strong>bruit</strong> est inhérent aux données (erreurs de mesure) : aucun modèle ne peut le supprimer. Le schéma de la <strong>cible</strong> : centre = vraie valeur f(x), chaque point = une prédiction obtenue avec un jeu d'entraînement différent.</p>
<table><tr><th></th><th>Variance faible</th><th>Variance élevée</th></tr><tr><td><strong>Biais faible</strong></td><td>groupé au centre 🎯</td><td>éparpillé autour du centre</td></tr><tr><td><strong>Biais élevé</strong></td><td>groupé, mais à côté</td><td>éparpillé et à côté</td></tr></table>
${w("biasvar")}
<p>Exemples d'algorithmes supervisés : régression linéaire, SVM, arbres de décision, réseaux de neurones.</p>`
        },
        {
          id: "entrainement",
          title: "La phase d'entraînement",
          html: `
<p>On ne connaît pas f : on ne peut pas calculer biais et variance directement. On mesure l'erreur entre la valeur prédite ŷ et la valeur observée y avec une <strong>fonction de perte</strong> L(y, ŷ) (choisie selon le problème et le modèle).</p>
<p>Le modèle f_θ est choisi a priori et dépend de <strong>paramètres</strong> θ ∈ Θ. Entraîner, c'est résoudre un problème d'<strong>optimisation</strong> :</p>
${f("θ* = argmin_θ  (1/n) Σᵢ L(yᵢ, f_θ(xᵢ))  +  λ · Ω(θ)")}
<ul><li>(1/n) Σ L(…) : erreur moyenne sur les données d'entraînement ;</li><li>Ω(θ) : terme de <strong>régularisation</strong>, qui pénalise les modèles trop compliqués (évite le sur-apprentissage) ;</li><li>λ : <strong>hyperparamètre</strong> qui règle l'importance de la régularisation.</li></ul>
${box("tip", "Paramètre ou hyperparamètre ?", `<p>Les <strong>paramètres</strong> θ sont appris par l'algorithme (les coefficients d'une droite). Les <strong>hyperparamètres</strong> sont choisis par nous <em>avant</em> l'entraînement (λ, k du k-NN, profondeur d'un arbre) : on les règle par validation croisée.</p>`)}
<h3>Puis l'inférence</h3>
<p>Le modèle entraîné prédit sur des données jamais vues : <strong>ŷ_new = f_θ*(x_new)</strong>. Ce qui compte, c'est la <strong>généralisation</strong> : bien prédire sur des données nouvelles, sans avoir sur-appris l'entraînement.</p>`
        }
      ],
      retenir: [
        "Supervisé : approximer f : X → Y à partir de D = {(xᵢ, yᵢ)} ; f̂_D(xᵢ) ≈ yᵢ et f̂_D(x) ≈ f(x).",
        "Biais = E[f̂_D(x)] − f(x) : erreur systématique, modèle trop simple, sous-apprentissage.",
        "Variance = E[(f̂_D(x) − E[f̂_D(x)])²] : instabilité, modèle trop complexe, sur-apprentissage.",
        "Erreur totale = biais² + variance + bruit (le bruit est irréductible).",
        "Entraînement : θ* = argmin (1/n) Σ L(yᵢ, f_θ(xᵢ)) + λΩ(θ) ; λ est un hyperparamètre de régularisation.",
        "Inférence : ŷ_new = f_θ*(x_new) ; l'objectif est la généralisation."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "metriques",
      title: "Évaluer un modèle : les métriques",
      short: "Matrice de confusion, VP/FP/VN/FN, précision, rappel, accuracy, spécificité et sensibilité, F1, cas multiclasse, accuracy trompeuse, MSE, RMSE, MAE, R².",
      td: ["ml2 · évaluation", "TP k-NN · §4-5"],
      lead: "Un modèle à 99 % d'accuracy peut être inutile, voire dangereux, selon ce qu'il rate. Chaque métrique répond à une question différente sur les erreurs commises : il faut choisir la bonne.",
      sections: [
        {
          id: "confusion",
          title: "La matrice de confusion",
          html: `
<p>On évalue toujours sur l'<strong>échantillon de test</strong> (données non utilisées pour l'entraînement). En classification binaire, on compte :</p>
<table><tr><th></th><th>Prédit +</th><th>Prédit −</th></tr><tr><th>Réel +</th><td><strong>VP</strong> (vrais positifs)</td><td><strong>FN</strong> (faux négatifs)</td></tr><tr><th>Réel −</th><td><strong>FP</strong> (faux positifs)</td><td><strong>VN</strong> (vrais négatifs)</td></tr></table>
${kid(`<p>Un détecteur de chats. <strong>VP</strong> : c'était un chat, il a dit chat. <strong>FP</strong> : c'était un chien, il a dit chat (fausse alerte). <strong>FN</strong> : c'était un chat, il ne l'a pas vu (raté). <strong>VN</strong> : pas un chat, il a dit « pas chat ».</p>`)}`
        },
        {
          id: "formules",
          title: "Précision, rappel, accuracy, spécificité, F1",
          html: `
<table>
<tr><th>Métrique</th><th>Formule</th><th>Question posée</th></tr>
<tr><td><strong>Précision</strong></td><td>VP / (VP + FP)</td><td>parmi tout ce que j'ai prédit positif, combien l'est vraiment ? (peu de fausses alertes)</td></tr>
<tr><td><strong>Rappel</strong> = sensibilité</td><td>VP / (VP + FN)</td><td>parmi tous les vrais positifs, combien ai-je trouvés ? (peu de ratés)</td></tr>
<tr><td><strong>Accuracy</strong> (exactitude)</td><td>(VP + VN) / (VP + FP + VN + FN)</td><td>quelle proportion de bonnes réponses ? (la diagonale)</td></tr>
<tr><td><strong>Spécificité</strong></td><td>VN / (VN + FP)</td><td>parmi les vrais négatifs, combien ai-je reconnus ? (identifier les sains)</td></tr>
<tr><td><strong>F1-score</strong></td><td>2 × P × R / (P + R) = 2VP / (2VP + FP + FN)</td><td>compromis précision-rappel (moyenne <strong>harmonique</strong>)</td></tr>
</table>
<p>En médecine on parle de <strong>sensibilité</strong> (= rappel) et de <strong>spécificité</strong> : la spécificité y est préférée à la précision car elle mesure la capacité d'un test de dépistage à reconnaître les individus sains.</p>
${box("exam", "L'accuracy trompeuse", `<p>Une maladie rare touche 1 % des gens. Un modèle qui répond <strong>toujours « pas malade »</strong> a 99 % d'accuracy… et un rappel de <strong>0</strong> : il ne détecte personne. Avec des classes déséquilibrées, regarder le rappel, la précision, le F1.</p>`)}
${w("confusion")}`
        },
        {
          id: "multiclasse",
          title: "Plus de deux classes, et en Python",
          html: `
<p>S'il y a plus de deux classes : on calcule rappel et précision <strong>pour chaque classe contre toutes les autres regroupées</strong>, puis on fait la moyenne des rappels et la moyenne des précisions (moyenne « macro »).</p>
${sol("Corrigé du TP (wine) : confusion_matrix, recall, precision à la main", py(`
def confusion_matrix(prediction, reality, positive=1):
    VP = sum(1 for p, r in zip(prediction, reality) if p == positive and r == positive)
    FP = sum(1 for p, r in zip(prediction, reality) if p == positive and r != positive)
    FN = sum(1 for p, r in zip(prediction, reality) if p != positive and r == positive)
    VN = sum(1 for p, r in zip(prediction, reality) if p != positive and r != positive)
    return [[VP, FN], [FP, VN]]          # lignes = réel, colonnes = prédit

def recall(m):    return m[0][0] / (m[0][0] + m[0][1])
def precision(m): return m[0][0] / (m[0][0] + m[1][0])

# binaire : class_0 contre "autre"
y_bin_train = (y_train == 0).astype(int)
y_bin_test = (y_test == 0).astype(int)

# multiclasse : chaque cultivar tour à tour contre les deux autres
R, P = [], []
for c in [0, 1, 2]:
    m = confusion_matrix(list(y_pred == c), list(y_test == c), positive=True)
    R.append(recall(m)); P.append(precision(m))
print(sum(R) / 3, sum(P) / 3)            # rappel et précision moyens (macro)
`))}
${py(`
from sklearn.metrics import confusion_matrix, recall_score, precision_score, f1_score
confusion_matrix(y_test, y_pred, labels=[0, 1, 2])   # lignes = VRAIES classes
recall_score(y_test, y_pred, average=None)           # (y_true, y_pred) : l'ordre compte !
precision_score(y_test, y_pred, average=None)
f1_score(y_test, y_pred, average="macro")
`)}
${box("warn", "L'ordre des arguments", `<p><code>recall_score</code> et <code>precision_score</code> attendent <strong>(y_true, y_pred)</strong>. Si on inverse, rappel et précision sont échangés (le F1, symétrique, ne change pas).</p>`)}`
        },
        {
          id: "regression",
          title: "Cas de la régression",
          html: `
<table>
<tr><th>Métrique</th><th>Formule</th><th>À retenir</th></tr>
<tr><td>MSE (erreur quadratique moyenne)</td><td>(1/n) Σ (yᵢ − ŷᵢ)²</td><td>punit fort les grosses erreurs</td></tr>
<tr><td>RMSE</td><td>√MSE</td><td>dans la même unité que y</td></tr>
<tr><td>MAE (erreur absolue moyenne)</td><td>(1/n) Σ |yᵢ − ŷᵢ|</td><td>moins sensible aux valeurs extrêmes</td></tr>
<tr><td>R² (coefficient de détermination)</td><td>1 − Σ(yᵢ − ŷᵢ)² / Σ(yᵢ − ȳ)²</td><td>1 = parfait ; 0 = pas mieux que prédire la moyenne ȳ ; peut être négatif</td></tr>
</table>
<p>Autres : R² ajusté, MSPE, MAPE (en pourcentage), RMSLE (logarithmique).</p>
${prep("un modèle qui détecte une maladie rare touchant 1 % de la population et qui répond toujours « pas malade » a 99 % d'accuracy. Pourquoi ce chiffre est-il trompeur ?")}`
        }
      ],
      retenir: [
        "Matrice de confusion : VP, FN (ligne réel +), FP, VN (ligne réel −) ; toujours sur le test.",
        "Précision = VP/(VP+FP) (peu de fausses alertes) ; rappel = sensibilité = VP/(VP+FN) (peu de ratés).",
        "Accuracy = (VP+VN)/total ; trompeuse si les classes sont déséquilibrées.",
        "Spécificité = VN/(VN+FP) ; F1 = moyenne harmonique de précision et rappel.",
        "Multiclasse : une classe contre les autres, puis moyenne (macro).",
        "Régression : MSE, RMSE = √MSE, MAE, R² = 1 − SCR/SCT.",
        "sklearn : (y_true, y_pred) dans cet ordre."
      ]
    }
  );
})();
