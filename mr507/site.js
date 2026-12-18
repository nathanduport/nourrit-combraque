/* =========================================================
   MR507A · Données massives (F. Blanchard)
   Configuration de la matière pour le moteur commun (app.js, quiz.js)
   ========================================================= */
window.SITE = {
  key: "mr507",
  name: "MR507A Données massives",
  prof: "Le prof",
  indexLead: "Chaque leçon reprend un support du module (slides ml0 à ml4, outils, TP k-NN, TP projet ML, tutoriels Pipelines et MLflow, notes de préparation), expliqué comme à un enfant puis avec le vrai vocabulaire et le code corrigé.",
  quizLead: "questions sur tout MR507A : histoire de l'IA, définition du ML, k-NN, biais-variance, métriques, validation croisée, qualité des données, pipelines, MLflow, API, k-means. Gagne des points, enchaîne les séries, bats tes records.",
  memoPlaceholder: "Filtrer (ex : rappel, F1, nested, StandardScaler, MLflow…)",
  home: {
    seed: 5,
    artTitle: "Machine learning",
    artFormula: "ŷ = f̂_D(x)",
    eyebrow: "BUT 3 Informatique · S5 · R507 · F. Blanchard",
    title: "Apprendre à une machine, sans se faire avoir.",
    lead: "Tout le module en 10 leçons : ce qu'est vraiment un modèle, le k-NN codé à la main, le compromis biais-variance, les bonnes métriques, la validation croisée (et ses pièges), la qualité des données, puis un vrai projet avec Pipeline, MLflow et une API FastAPI.",
    parts: [
      { title: "Comprendre le machine learning", intro: "Introduction (ml0, ml1) et première activité : le classifieur k-NN.", ids: ["histoire", "ml", "knn"] },
      { title: "Apprentissage supervisé : principes et méthodologie", intro: "Slides ml2 à ml4 : biais, variance, métriques, validation, données.", ids: ["biais-variance", "metriques", "validation", "donnees"] },
      { title: "Outils pratiques et projet", intro: "Slides « outils », tutoriels Pipelines et MLflow, TP « mise en place d'un pipeline ML ».", ids: ["pipelines", "projet"] },
      { title: "Non supervisé", intro: "Clustering par k-means.", ids: ["kmeans"] }
    ],
    method: [
      "Avant chaque séance, lis la note de préparation (encadré « Pour la séance »)",
      "Lis la leçon et joue avec le module interactif",
      "Refais le code du TP sans regarder, puis compare au corrigé",
      "Entraînement ciblé sur la leçon (quiz)",
      "La veille : examen blanc + fiche mémo"
    ],
    side: `<div class="note"><span class="note-title">Sources</span><p>Supports de F. Blanchard : <a href="https://fredbl.gitlab.io/donnees-massives/" target="_blank" rel="noopener">fredbl.gitlab.io/donnees-massives</a> (édition révisée 2025). Les corrigés sont des propositions, pas les corrigés officiels.</p></div>`,
    after: `<div class="list-head"><h2>Correspondance avec les supports</h2></div>
      <div class="prose"><table class="ex-table">
        <tr><th>Support du prof</th><th>Contenu</th><th>Leçon</th></tr>
        <tr><td><b>ml0</b> + note intro</td><td>histoire de l'IA, succès et échecs, supervisé / non supervisé</td><td><a href="#/cours/histoire">1</a></td></tr>
        <tr><td><b>ml1</b> + note ml1</td><td>définition, entraînement / inférence, exemples</td><td><a href="#/cours/ml">2</a></td></tr>
        <tr><td><b>TP k-NN</b> + note knn</td><td>k-NN à la main, iris, wine, matrice de confusion, validation croisée, scikit-learn</td><td><a href="#/cours/knn">3</a>, <a href="#/cours/metriques">5</a></td></tr>
        <tr><td><b>ml2</b> + note ml2</td><td>formulation, biais, variance, perte, régularisation, métriques</td><td><a href="#/cours/biais-variance">4</a>, <a href="#/cours/metriques">5</a></td></tr>
        <tr><td><b>ml3</b> + note ml3</td><td>train-test, validation croisée, comparaison, nested CV</td><td><a href="#/cours/validation">6</a></td></tr>
        <tr><td><b>ml4</b> + note ml4</td><td>no free lunch, quantité et qualité des données</td><td><a href="#/cours/donnees">7</a></td></tr>
        <tr><td><b>outils</b> + tuto Pipelines</td><td>Pipeline, ColumnTransformer, fuites de données</td><td><a href="#/cours/pipelines">8</a></td></tr>
        <tr><td><b>TP projet ML</b> + tuto MLflow + note mlc</td><td>nested CV, YAML, MLflow, pydantic, FastAPI, Prefect</td><td><a href="#/cours/projet">9</a></td></tr>
        <tr><td><b>Non supervisé</b></td><td>clustering par k-means</td><td><a href="#/cours/kmeans">10</a></td></tr>
      </table></div>`
  },
  memo: [
    { t: "Vocabulaire", head: ["Terme", "Sens"], rows: [
      ["Machine learning", "apprendre une fonction à partir de données"],
      ["Supervisé", "exemples étiquetés (x, y) : on connaît la bonne réponse"],
      ["Non supervisé", "pas d'étiquette : découvrir une structure"],
      ["Renforcement", "apprendre par décisions et récompenses"],
      ["Classification", "Y qualitative (catégorie)"],
      ["Régression", "Y quantitative (nombre)"],
      ["Descripteurs / features", "X, les variables d'entrée"],
      ["f̂_D", "modèle appris sur D par l'algorithme A"],
      ["Entraînement", "construire f̂_D (une fois, ou de temps en temps)"],
      ["Inférence", "ŷ = f̂_D(x) à chaque nouvelle donnée"]
    ] },
    { t: "k plus proches voisins", head: ["Élément", "À savoir"], rows: [
      ["Principe", "les k données les plus ressemblantes votent"],
      ["Classification", "classe majoritaire des voisins"],
      ["Régression", "moyenne de Y des voisins"],
      ["Modèle", "basé-instances (pas de vraie phase d'apprentissage)"],
      ["Distance", "euclidienne (ou manhattan, minkowski p)"],
      ["Échelle", "variable à grande échelle domine → StandardScaler"],
      ["k petit / grand", "variance élevée / biais élevé"],
      ["sklearn", "KNeighborsClassifier(n_neighbors=5)"]
    ] },
    { t: "Biais · variance · entraînement", head: ["Notion", "Formule / idée"], rows: [
      ["Biais(x)", "E[f̂_D(x)] − f(x) : erreur systématique"],
      ["Variance(x)", "E[(f̂_D(x) − E[f̂_D(x)])²] : sensibilité aux données"],
      ["Erreur totale", "biais² + variance + bruit"],
      ["Biais élevé", "modèle trop simple → sous-apprentissage"],
      ["Variance élevée", "trop complexe → sur-apprentissage"],
      ["Perte", "L(y, ŷ) mesure l'erreur d'une prédiction"],
      ["Entraînement", "θ* = argmin (1/n) Σ L(yᵢ, f_θ(xᵢ)) + λ Ω(θ)"],
      ["λ", "hyperparamètre de régularisation"]
    ] },
    { t: "Métriques (classification)", head: ["Métrique", "Formule"], rows: [
      ["Précision", "VP / (VP + FP)"],
      ["Rappel = sensibilité", "VP / (VP + FN)"],
      ["Spécificité", "VN / (VN + FP)"],
      ["Accuracy", "(VP + VN) / total"],
      ["F1", "2·P·R / (P + R) = 2VP / (2VP + FP + FN)"],
      ["Précision ↑", "peu de fausses alertes (FP)"],
      ["Rappel ↑", "peu de cas ratés (FN)"],
      ["Multiclasse", "une classe contre les autres, puis moyenne (macro)"],
      ["Matrice sklearn", "confusion_matrix(y_true, y_pred) : lignes = vrai"]
    ] },
    { t: "Métriques (régression)", head: ["Métrique", "Formule"], rows: [
      ["MSE", "(1/n) Σ (yᵢ − ŷᵢ)²"],
      ["RMSE", "√MSE (même unité que y)"],
      ["MAE", "(1/n) Σ |yᵢ − ŷᵢ|"],
      ["R²", "1 − Σ(yᵢ − ŷᵢ)² / Σ(yᵢ − ȳ)²"],
      ["R² = 1", "prédiction parfaite ; 0 = pas mieux que la moyenne"]
    ] },
    { t: "Validation", head: ["Méthode", "À savoir"], rows: [
      ["Train / test", "80 % / 20 % après mélange"],
      ["Problème", "score dépend du hasard du découpage"],
      ["Validation croisée K plis", "chaque pli sert de test une fois ; moyenne des K scores"],
      ["StratifiedKFold", "garde les proportions de classes dans chaque pli"],
      ["Biais d'optimisme", "réutiliser le score qui a servi à choisir"],
      ["Nested CV", "CV interne = réglage, CV externe = évaluation"],
      ["sklearn", "cross_val_score(GridSearchCV(...), X, y, cv=5)"]
    ] },
    { t: "Qualité des données", head: ["Problème", "Solution"], rows: [
      ["Pas assez de données", "collecter, synthétiques, crowdsourcing, semi-supervisé, transfer, multi-task"],
      ["Non représentatif", "couvrir la population, stratifier"],
      ["Classes déséquilibrées", "under/oversampling (SMOTE), pondérer la perte"],
      ["Bruit, manquants, aberrants", "détection d'outliers, imputation, nettoyage"],
      ["Redondant / non pertinent", "sélection de variables, ACP"],
      ["Hétérogène", "one-hot pour catégories, standardiser les nombres"],
      ["No free lunch", "aucun algorithme n'est le meilleur partout"]
    ] },
    { t: "Outils", head: ["Outil", "Rôle"], rows: [
      ["Pipeline", "prétraitement + modèle en un objet, sans fuite"],
      ["\"knn__n_neighbors\"", "cibler le paramètre d'une étape (double _)"],
      ["ColumnTransformer", "transformations différentes par colonnes"],
      ["OneHotEncoder(handle_unknown=\"ignore\")", "catégorie inconnue → zéros"],
      ["joblib.dump / load", "sauver / recharger le modèle"],
      ["MLflow", "experiment, run, run imbriqué ; log_param/metric/model"],
      ["mlflow ui", "interface web, http://127.0.0.1:5000"],
      ["pydantic", "valider les données reçues (BaseModel)"],
      ["FastAPI", "servir le modèle : POST /predict"],
      ["Prefect", "orchestration : @task, @flow (bonus)"]
    ] }
  ],
  traps: [
    "Évaluer un modèle sur les données qui ont servi à l'entraîner : le score est flatteur et ne dit rien de la généralisation.",
    "Croire qu'une accuracy de 99 % est bonne : sur une maladie rare (1 %), « toujours négatif » fait 99 % et ne détecte personne.",
    "Confondre précision (parmi les prédits positifs) et rappel (parmi les vrais positifs).",
    "Inverser les arguments : recall_score(y_true, y_pred), dans cet ordre, sinon rappel et précision s'échangent.",
    "Lancer un k-NN sans mettre les variables à l'échelle : la variable au plus grand ordre de grandeur décide seule.",
    "Faire scaler.fit_transform(X_test) : fuite d'information du test vers l'entraînement (il faut transform).",
    "Normaliser tout X avant la validation croisée : fuite subtile ; le Pipeline ré-ajuste le scaler sur chaque pli.",
    "Régler les hyperparamètres ET annoncer la performance avec la même validation croisée : biais d'optimisme → nested CV.",
    "Utiliser KFold sans mélanger sur des données triées par classe : des plis avec une seule classe.",
    "Penser qu'un meilleur algorithme sauvera de mauvaises données : garbage in, garbage out.",
    "Dans l'API, des champs pydantic qui ne correspondent pas exactement aux colonnes d'entraînement : prédictions fausses sans erreur.",
    "Biais (erreur systématique, modèle trop simple) ≠ variance (instabilité, modèle trop complexe)."
  ]
};
