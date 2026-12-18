/* =========================================================
   MR507A · validation, données, outils, projet, k-means
   ========================================================= */
(function () {
  const { py, sh, yaml, box, kid, sol, f, w } = window.KIT;
  const prep = (q) => box("key", "Pour la séance : avoir un avis sur…", "<p>" + q + "</p>");

  CHAPTERS.push(
    /* ------------------------------------------------------------------ */
    {
      id: "validation",
      title: "Train-test, validation croisée et nested CV",
      short: "Séparer entraînement et test, dépendance au découpage, validation croisée à K plis, StratifiedKFold, comparer des modèles, biais d'optimisme, validation croisée imbriquée.",
      td: ["ml3", "Note ml3", "TP k-NN · §6"],
      lead: "On sait mesurer la performance sur un jeu de test. Reste à s'en servir correctement : c'est là que la plupart des débutants (et pas mal de projets réels) se plantent.",
      sections: [
        {
          id: "train-test",
          title: "Séparer entraînement et test",
          html: `
${kid(`<p>Si le prof donne à l'examen exactement les exercices corrigés en classe, un élève qui a tout appris par cœur aura 20/20 sans rien avoir compris. Pour savoir si tu as <strong>vraiment</strong> compris, il faut des exercices <strong>jamais vus</strong>. Pour un modèle, c'est pareil : on garde des données de côté pour le test.</p>`)}
<p>On <strong>mélange</strong> les données, puis on les coupe en deux : l'<strong>entraînement</strong> (≈ 80 %) sert à ajuster les paramètres ; le <strong>test</strong> (≈ 20 %), jamais montré au modèle, mesure la capacité de <strong>généralisation</strong> en comparant les prédictions à la « vérité terrain ».</p>
${py(`
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score

X, y = load_iris(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=11)
model = LogisticRegression(max_iter=200).fit(X_train, y_train)
print(accuracy_score(y_test, model.predict(X_test)))
`)}
${box("warn", "Le problème", `<p>Le score dépend fortement du <strong>hasard du découpage</strong>. Cas extrême : données triées par classe et non mélangées → le test ne contient que la classe C, que le modèle n'a jamais vue. Cas courant : même modèle, mêmes données mélangées, deux découpages différents → 96 % et 71 %, par pur hasard.</p>`)}`
        },
        {
          id: "cv",
          title: "La validation croisée à K plis",
          html: `
<p>On coupe les données en <strong>K sous-ensembles</strong> (plis, <em>folds</em>). On entraîne et on évalue <strong>K fois</strong> : à chaque tour, un pli différent sert de test et l'union des autres d'entraînement. On obtient K scores : leur <strong>moyenne</strong> est plus fiable, leur <strong>écart-type</strong> estime la variabilité.</p>
${w("cv")}
${py(`
from sklearn.model_selection import cross_val_score
scores = cross_val_score(LogisticRegression(max_iter=200), X, y, cv=5, scoring="accuracy")
print(scores, scores.mean(), scores.std())
`)}
${box("tip", "KFold ou StratifiedKFold ?", `<p><code>KFold</code> découpe sans regarder les classes. <code>StratifiedKFold</code> garde dans <strong>chaque pli les mêmes proportions de classes</strong> que dans tout le jeu : indispensable en classification, surtout si les classes sont déséquilibrées (sinon un pli peut ne presque pas contenir la classe rare). Penser à <code>shuffle=True</code>.</p>`)}
${sol("Corrigé du TP k-NN : choisir k par validation croisée", py(`
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.neighbors import KNeighborsClassifier

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=11)
for k in [1, 5, 10, 15, 20, 25, 30]:
    s = cross_val_score(KNeighborsClassifier(n_neighbors=k), X_train, y_train, cv=cv)
    print(k, round(s.mean(), 3), round(s.std(), 3))
# GridSearchCV fait exactement cette boucle automatiquement
`))}`
        },
        {
          id: "optimisme",
          title: "Comparer, choisir… et le biais d'optimisme",
          html: `
<p>Pour comparer plusieurs modèles, on peut faire une validation croisée pour chacun et comparer les scores moyens. De même pour choisir des <strong>hyperparamètres</strong>.</p>
${box("exam", "Le piège du biais d'optimisme", `<p>Si on annonce ensuite <strong>le meilleur score obtenu</strong> comme performance du modèle choisi, on triche sans le vouloir : ce score a servi à <strong>sélectionner</strong> le gagnant parmi plusieurs candidats, il est donc en partie dû à la <strong>chance</strong> et <strong>surestime</strong> la performance réelle. Même données pour régler ET évaluer = score optimiste.</p>`)}
${kid(`<p>Tu lances 20 pièces 10 fois chacune et tu gardes celle qui a fait le plus de piles (disons 8/10). Si tu annonces « cette pièce fait 80 % de piles », tu te trompes : tu l'as choisie justement parce qu'elle a eu de la chance.</p>`)}`
        },
        {
          id: "nested",
          title: "La validation croisée imbriquée (nested CV)",
          html: `
<p>Solution : une validation croisée <strong>externe</strong> pour évaluer, avec à l'intérieur une validation croisée <strong>interne</strong> pour régler les hyperparamètres.</p>
<ol><li>Diviser les données en K plis (CV externe).</li><li>Pour chaque pli externe :<ul><li>sur les K − 1 plis restants, CV <strong>interne</strong> pour choisir les meilleurs hyperparamètres ;</li><li>entraîner le modèle avec ces hyperparamètres sur les K − 1 plis ;</li><li>l'évaluer sur le pli externe laissé de côté (jamais utilisé pour le réglage).</li></ul></li><li>Moyenne des scores externes = estimation <strong>robuste</strong> de la performance.</li></ol>
${py(`
from sklearn.model_selection import GridSearchCV, cross_val_score
from sklearn.svm import SVC

param_grid = {"C": [0.1, 1, 10], "kernel": ["linear", "rbf"]}
inner_cv = GridSearchCV(estimator=SVC(), param_grid=param_grid, cv=3)  # réglage
outer_scores = cross_val_score(inner_cv, X, y, cv=5)                  # évaluation
print(outer_scores.mean())
`)}
${box("key", "Ce que mesure le nested CV", `<p>Il évalue la <strong>méthode complète</strong> « algorithme + procédure de réglage », sans biais d'optimisme. En pratique on utilise souvent une simple CV plus un jeu de test mis de côté ; le nested CV sert aux évaluations rigoureuses (et dans le TP).</p>`)}
${prep("en réglant les hyperparamètres d'un modèle à partir de son score sur le jeu de test, ce score reste-t-il fiable pour estimer la performance sur de nouvelles données ? (Réponse : non, il est optimiste.)")}`
        }
      ],
      retenir: [
        "Séparer train (≈ 80 %) et test (≈ 20 %) après mélange ; le test ne sert jamais à l'entraînement.",
        "Un seul découpage → score dépendant du hasard ; la validation croisée à K plis moyenne K évaluations.",
        "StratifiedKFold conserve les proportions de classes dans chaque pli.",
        "Biais d'optimisme : annoncer le score qui a servi à choisir (modèle ou hyperparamètres) surestime la performance.",
        "Nested CV : CV interne (GridSearchCV) pour régler, CV externe (cross_val_score) pour évaluer."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "donnees",
      title: "La qualité des données compte plus que l'algorithme",
      short: "Points de défaillance du pipeline, no free lunch, manque de données, représentativité, déséquilibre des classes, bruit et valeurs aberrantes, redondance, hétérogénéité, solutions.",
      td: ["ml4", "Note ml4"],
      lead: "Un modèle sophistiqué entraîné sur de mauvaises données donnera de mauvais résultats, quel que soit l'algorithme. C'est souvent le premier facteur d'échec des projets de ML en entreprise.",
      sections: [
        {
          id: "pipeline",
          title: "Où ça peut mal tourner",
          html: `
<p>Chaque étage du pipeline D → A → f̂_D → ŷ est un point de défaillance : <strong>qualité / quantité des données</strong>, <strong>choix du modèle et des hyperparamètres</strong>, <strong>évaluation</strong>, <strong>généralisation</strong>. Mais surtout la qualité, la quantité, le pré-traitement et l'organisation des données.</p>
${box("def", "Théorème « No free lunch »", `<p>Il n'existe pas d'algorithme qui soit le meilleur sur <strong>tous</strong> les problèmes : un algorithme qui excelle sur un type de données sera moins bon sur un autre. Il faut donc comparer (validation croisée) et, surtout, bien connaître ses données.</p>`)}`
        },
        {
          id: "quantite",
          title: "Quantité : « the more the merrier »",
          html: `
${kid(`<p>Si tu apprends ce qu'est un chien en ne voyant que 3 chiens, tous des caniches blancs, tu risques de croire que « chien = petit, blanc, frisé ». Avec 3 000 chiens différents, tu comprends mieux.</p>`)}
<p>Le manque de données d'entraînement mène au <strong>sur-apprentissage</strong> : le modèle apprend les détails et le bruit, très bon en entraînement, médiocre en test. Et si les données ne sont pas représentatives : <strong>biais de sélection</strong>.</p>
<p><strong>Solutions</strong> : collecter plus de données ; données <strong>synthétiques</strong> ; données annotées par des tiers (<strong>crowdsourcing</strong>) ; utiliser des données non annotées (<strong>semi-supervised learning</strong>) ; réutiliser un modèle appris sur une tâche similaire (<strong>transfer learning</strong>) ; apprendre plusieurs tâches à la fois (<strong>multi-task learning</strong>).</p>`
        },
        {
          id: "qualite",
          title: "Qualité : « garbage in, garbage out »",
          html: `
<table>
<tr><th>Problème</th><th>Ce qui se passe</th><th>Solutions</th></tr>
<tr><td><strong>Non représentatif</strong></td><td>mauvaise généralisation hors du domaine vu à l'entraînement (une extrapolation n'a aucune raison d'être juste)</td><td>couvrir la diversité de la population, <strong>stratifier</strong> la collecte ou le split</td></tr>
<tr><td><strong>Classes déséquilibrées</strong></td><td>950 « A » / 50 « B » : prédire toujours A donne 95 % d'accuracy sans rien apprendre sur B</td><td>sous-échantillonner la majorité / sur-échantillonner la minorité (<strong>SMOTE</strong>), <strong>pondérer</strong> la perte</td></tr>
<tr><td><strong>Erreurs, bruit, manquants, aberrants</strong></td><td>une seule valeur aberrante peut perturber un modèle sensible, surtout avec peu de données</td><td>détection d'<em>outliers</em>, <strong>imputation</strong> ou suppression des manquants, <em>data cleaning</em></td></tr>
<tr><td><strong>Redondance</strong></td><td>taille en cm et taille en m : aucune info nouvelle, optimisation compliquée</td><td><em>feature selection</em>, réduction de dimension (<strong>ACP</strong>)</td></tr>
<tr><td><strong>Non pertinence</strong></td><td>le jour de la semaine pour prédire un âge : du bruit</td><td>sélection de variables</td></tr>
<tr><td><strong>Hétérogénéité</strong></td><td>âge 34, revenu 42 000 (numériques) + profession, ville (catégorielles, sans ordre)</td><td><strong>one-hot encoding</strong> des catégories, <strong>normaliser / standardiser</strong> les nombres</td></tr>
</table>
${box("exam", "Le lien avec les échecs de l'intro", `<p>Recrutement discriminant, chatbot devenu raciste : le problème venait des <strong>données</strong> (passé biaisé, internautes malveillants), pas de l'algorithme. Un modèle reproduit, voire <strong>amplifie</strong>, les déséquilibres de ses données d'entraînement.</p>`)}
${prep("pour un des échecs vus en introduction, le problème venait-il de l'algorithme ou des données d'entraînement ?")}`
        }
      ],
      retenir: [
        "No free lunch : aucun algorithme n'est le meilleur sur tous les problèmes.",
        "Peu de données → sur-apprentissage ; solutions : collecte, données synthétiques, crowdsourcing, semi-supervisé, transfer, multi-task.",
        "Non représentatif → mauvaise généralisation, biais de sélection ; stratifier.",
        "Déséquilibre → modèle qui favorise la majorité ; SMOTE / sous-échantillonnage / pondération.",
        "Bruit, manquants, aberrants → nettoyage, imputation ; redondance → sélection, ACP ; hétérogénéité → one-hot + standardisation.",
        "Garbage in, garbage out : les données comptent plus que l'algorithme."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "pipelines",
      title: "Les Pipelines scikit-learn",
      short: "Fuites de données, Pipeline (nom, estimateur), fit/predict enchaînés, GridSearchCV avec étape__paramètre, ColumnTransformer, OneHotEncoder, sauvegarde joblib.",
      td: ["outils · Pipeline", "Tuto Pipelines"],
      lead: "Un projet de ML ne se résume jamais à model.fit(X, y) : il y a presque toujours un prétraitement. Le Pipeline enchaîne prétraitement et modèle dans un seul objet, et protège contre une erreur sournoise : la fuite de données.",
      sections: [
        {
          id: "fuite",
          title: "Le problème sans Pipeline",
          html: `
${py(`
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)     # transform, PAS fit_transform !
model = KNeighborsClassifier().fit(X_train_scaled, y_train)
y_pred = model.predict(X_test_scaled)
`)}
${kid(`<p>Le scaler calcule une moyenne et un écart-type. S'il les calcule <em>aussi</em> avec les données de test, c'est comme si un élève avait jeté un œil au sujet d'examen avant de réviser : son résultat n'est plus honnête. C'est une <strong>fuite de données</strong> (<em>data leakage</em>).</p>`)}
<p>Deux défauts : il est <strong>facile de se tromper</strong> (écrire <code>fit_transform(X_test)</code>), et ça <strong>ne passe pas à l'échelle</strong> : avec une validation croisée il faudrait refaire ce fit/transform à la main sur chaque pli.</p>`
        },
        {
          id: "pipeline",
          title: "Un premier Pipeline",
          html: `
${py(`
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import KNeighborsClassifier

pipe = Pipeline([
    ("scaler", StandardScaler()),                  # (nom, estimateur)
    ("knn", KNeighborsClassifier(n_neighbors=5)),
])
pipe.fit(X_train, y_train)      # scaler.fit_transform(X_train) puis knn.fit(...)
y_pred = pipe.predict(X_test)   # scaler.transform(X_test) puis knn.predict(...)
`)}
<ul><li>Toutes les étapes sauf la dernière doivent avoir <code>.fit_transform()</code> ; la dernière (l'estimateur final) a <code>.fit()</code> et <code>.predict()</code>.</li><li>Les <strong>noms</strong> ne sont pas décoratifs : ils permettent de cibler une étape.</li><li><code>make_pipeline(...)</code> nomme les étapes automatiquement.</li></ul>
<h3>Régler les hyperparamètres d'une étape</h3>
${py(`
from sklearn.model_selection import GridSearchCV
param_grid = {
    "knn__n_neighbors": [3, 5, 7, 9, 11],      # nom de l'étape + __ + paramètre
    "knn__weights": ["uniform", "distance"],
}
grid = GridSearchCV(pipe, param_grid, cv=5, scoring="accuracy").fit(X_train, y_train)
grid.best_params_, grid.best_score_
`)}
${box("key", "Pourquoi c'est sûr", `<p><code>GridSearchCV</code> <strong>clone</strong> le Pipeline complet et l'ajuste séparément sur chaque pli : le StandardScaler est ré-appris uniquement sur l'entraînement du pli, jamais sur sa validation. Normaliser tout X_train <em>avant</em> la CV aurait laissé chaque pli de validation « voir » ses propres statistiques : une fuite subtile qui rend le score optimiste.</p>`)}`
        },
        {
          id: "column",
          title: "Données hétérogènes : ColumnTransformer",
          html: `
<p>Un StandardScaler plante sur une colonne de texte, et un modèle refuse des chaînes non encodées. <code>ColumnTransformer</code> applique des transformations différentes à des colonnes différentes, puis recolle le tout :</p>
${py(`
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.linear_model import Ridge

preprocessing = ColumnTransformer([
    ("num", StandardScaler(), ["surface_m2", "annee_construction"]),
    ("cat", OneHotEncoder(handle_unknown="ignore"), ["quartier", "type_bien"]),
])
model = Pipeline([("preprocessing", preprocessing), ("regressor", Ridge(alpha=1.0))])
model.fit(biens, prix)
# hyperparamètre imbriqué : "preprocessing__num__with_mean", "regressor__alpha"...
`)}
<ul><li><strong>One-hot</strong> : « centre / périphérie / campagne » devient 3 colonnes de 0 et 1 (pas d'ordre artificiel).</li><li><code>handle_unknown="ignore"</code> : une catégorie jamais vue à l'entraînement est encodée par des zéros au lieu de faire planter la prédiction.</li><li>Avec 10 lignes et 5 plis, le R² obtenu (−34) n'a aucun sens statistique : seule la mécanique compte dans cet exemple.</li></ul>
<h3>Sauvegarder</h3>
${py(`
import joblib
joblib.dump(model, "model_immobilier.joblib")     # prétraitement + modèle ensemble
model_recharge = joblib.load("model_immobilier.joblib")
`)}
${sol("Corrigé de l'activité (wine, ColumnTransformer + GridSearchCV)", py(`
from sklearn.datasets import load_wine
from sklearn.preprocessing import MinMaxScaler
from sklearn.svm import SVC

X, y = load_wine(return_X_y=True, as_frame=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=11, stratify=y)
cols = list(X.columns)
moitie = len(cols) // 2
prep = ColumnTransformer([
    ("std", StandardScaler(), cols[:moitie]),
    ("mm", MinMaxScaler(), cols[moitie:]),
])
pipe = Pipeline([("prep", prep), ("clf", SVC())])
grid = GridSearchCV(pipe, {"clf__C": [0.1, 1, 10], "clf__kernel": ["linear", "rbf"]}, cv=5)
grid.fit(X_train, y_train)
print(grid.best_params_, grid.best_score_)
`))}
<p>Pour aller plus loin : <code>make_column_transformer</code>, <code>FunctionTransformer</code> (une fonction Python comme étape), <code>Pipeline(..., memory=...)</code> pour mettre en cache les étapes coûteuses.</p>`
        }
      ],
      retenir: [
        "Fuite de données : laisser le prétraitement voir le test (fit_transform sur X_test, ou normaliser avant la CV).",
        "Pipeline([(nom, estimateur), …]) : un seul fit, un seul predict ; dernière étape = estimateur final.",
        "Hyperparamètre d'une étape : \"etape__parametre\" (double underscore) dans la grille de GridSearchCV.",
        "GridSearchCV clone le Pipeline et ré-ajuste le scaler sur chaque pli : pas de fuite.",
        "ColumnTransformer : StandardScaler sur les numériques, OneHotEncoder(handle_unknown=\"ignore\") sur les catégorielles.",
        "joblib.dump / joblib.load sauvegardent prétraitement et modèle ensemble."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "projet",
      title: "Un vrai projet de ML : de main.py à l'API",
      short: "Projet uv, nested CV avec Pipeline, plusieurs modèles, config.yaml et importlib, MLflow (experiment, run, runs imbriqués, ui, search_runs), pydantic, FastAPI, Prefect.",
      td: ["TP projet ML", "Tuto MLflow", "outils", "Note mlc"],
      lead: "Dans un vrai poste, on ne demande jamais seulement « d'entraîner un modèle » : on attend un code reproductible, traçable et réutilisable par d'autres. Ce TP fait le pont entre « faire du ML » et « livrer un projet de ML ».",
      sections: [
        {
          id: "main",
          title: "Étape 1 : un main.py tout-en-un",
          html: `
${sh(`
uv init supml_project
cd supml_project
uv add fastapi uvicorn scikit-learn pandas numpy joblib pyyaml mlflow
mkdir data models          # data/data.csv : Pima Indians Diabetes, cible "Outcome"
`)}
<p>Le script : charge le CSV, construit un <strong>Pipeline</strong> (StandardScaler + k-NN), fait une <strong>nested CV</strong> (externe <code>StratifiedKFold(5)</code>, interne <code>GridSearchCV</code> sur 3 plis), compte quel jeu d'hyperparamètres gagne le plus souvent (le <strong>mode</strong>), réentraîne sur tout le dataset et sauve <code>models/final_model.joblib</code>.</p>
${py(`
outer_cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
for fold_idx, (train_idx, test_idx) in enumerate(outer_cv.split(X, y)):
    X_train, X_test = X.iloc[train_idx], X.iloc[test_idx]
    y_train, y_test = y.iloc[train_idx], y.iloc[test_idx]
    inner_cv = StratifiedKFold(n_splits=3, shuffle=True, random_state=42 + fold_idx)
    grid = GridSearchCV(pipeline, param_grid, scoring="accuracy", cv=inner_cv, n_jobs=-1)
    grid.fit(X_train, y_train)                        # réglage (CV interne)
    acc = accuracy_score(y_test, grid.best_estimator_.predict(X_test))   # évaluation
    # on compte grid.best_params_ pour choisir les hyperparamètres "globaux"
`)}
${box("tip", "Discussion du TP : le « mode » des hyperparamètres", `<p>Prendre le jeu le plus souvent gagnant est une option ; l'alternative courante est de relancer un seul GridSearchCV sur toutes les données une fois la méthode validée. En cas d'égalité de fréquence, il faut une règle ; et le plus fréquent n'est pas forcément le meilleur en moyenne.</p>`)}
<h3>Plusieurs modèles</h3>
<p>On décrit chaque modèle par un nom, une classe, <code>needs_scaling</code> et une grille. KNN et SVC sont sensibles à l'échelle (Pipeline avec StandardScaler) ; une <strong>RandomForest</strong> est invariante par changement d'échelle monotone (pas besoin). Un Pipeline à une seule étape garde le code homogène. On fait la nested CV pour chacun et on garde le meilleur score externe moyen (dans l'exemple du sujet : RandomForest, ≈ 0,771).</p>`
        },
        {
          id: "config",
          title: "Étape 2 : un fichier de configuration YAML",
          html: `
<p>Changer un paramètre ne doit plus obliger à modifier le code :</p>
${yaml(`
experiment:
  name: "nested_cv_baseline"
  random_seed: 42
  n_outer_splits: 5
  n_inner_splits: 3
  scoring: "accuracy"
data:
  path: "data/data.csv"
  target: "Outcome"
models:
  - name: "RandomForest"
    class_path: "sklearn.ensemble.RandomForestClassifier"
    needs_scaling: false
    param_grid:
      n_estimators: [50, 100, 200]
      max_depth: [null, 5, 10]
`)}
${py(`
import yaml, importlib

with open("config.yaml") as f:
    config = yaml.safe_load(f)

def get_estimator(class_path: str):
    module_path, class_name = class_path.rsplit(".", 1)   # "sklearn.ensemble", "RandomForestClassifier"
    module = importlib.import_module(module_path)
    return getattr(module, class_name)                     # la classe, non instanciée

for m in config["models"]:
    Est = get_estimator(m["class_path"])
    steps = [("scaler", StandardScaler())] if m["needs_scaling"] else []
    pipe = Pipeline(steps + [("model", Est())])
    grid = {"model__" + k: v for k, v in m["param_grid"].items()}   # préfixe d'étape
`)}`
        },
        {
          id: "mlflow",
          title: "Étape 3 : suivre ses expériences avec MLflow",
          html: `
${kid(`<p>Sans carnet, après 30 essais tu ne sais plus lequel avait quels réglages et quel score (« model_v3_final_vraiment_final.joblib »…). MLflow est ce carnet de laboratoire automatique.</p>`)}
<ul><li><strong>experiment</strong> : regroupement logique de runs (ex. <code>nested_cv_baseline</code>) ;</li><li><strong>run</strong> : une exécution, avec des paramètres (<code>log_param</code>), des métriques (<code>log_metric</code>) et des artefacts (<code>log_model</code>) ;</li><li><strong>run imbriqué</strong> : un run enfant d'un autre → un run parent par modèle, un run enfant par pli externe.</li></ul>
${py(`
import mlflow, mlflow.sklearn
mlflow.set_tracking_uri("sqlite:///mlflow.db")      # (le TP utilise "file:./mlruns", ancien mode)
mlflow.set_experiment("nested_cv_baseline")

for model_cfg in config["models"]:
    with mlflow.start_run(run_name=model_cfg["name"]):              # run parent
        scores = []
        for fold_idx, (tr, te) in enumerate(outer_cv.split(X, y)):
            with mlflow.start_run(run_name=f"fold_{fold_idx+1}", nested=True):   # run enfant
                # ... GridSearchCV + évaluation ...
                mlflow.log_params(best_params)
                mlflow.log_metric("external_accuracy", acc)
                scores.append(acc)
        mlflow.log_metric("mean_external_accuracy", sum(scores) / len(scores))
        mlflow.sklearn.log_model(final_pipeline, name="model", serialization_format="cloudpickle")
`)}
${sh(`mlflow ui --backend-store-uri sqlite:///mlflow.db      # http://127.0.0.1:5000`)}
${py(`
runs = mlflow.search_runs(order_by=["metrics.mean_external_accuracy DESC"])   # DataFrame pandas
modele = mlflow.sklearn.load_model(f"runs:/{run_id}/model")                  # recharger par l'id du run
mlflow.sklearn.autolog()       # logging automatique pour les cas simples
`)}
<p>Notes du tuto : depuis MLflow 3, le backend « fichiers » est en maintenance au profit d'une base (SQLite le plus simple, serveur partagé en équipe) ; <code>log_model</code> utilise par défaut <code>skops</code>, qui refuse certains objets des forêts aléatoires, d'où <code>serialization_format="cloudpickle"</code> pour un modèle de confiance.</p>`
        },
        {
          id: "api",
          title: "Étape 4 : servir le modèle (pydantic + FastAPI)",
          html: `
<p><strong>pydantic</strong> décrit la forme attendue des données avec une classe et des annotations de type, et <strong>valide, convertit ou rejette</strong> ce qui n'y correspond pas. Sans validation, deux scénarios : une erreur (gênant mais visible) ou, pire, <strong>aucune erreur</strong> et une prédiction fausse silencieuse (valeurs dans le mauvais ordre ou mauvais type).</p>
${py(`
from fastapi import FastAPI
from pydantic import BaseModel
import joblib, pandas as pd

model = joblib.load("../models/final_model.joblib")

class PredictionInput(BaseModel):     # noms = EXACTEMENT ceux des colonnes d'entraînement
    Pregnancies: float
    Glucose: float
    BloodPressure: float
    SkinThickness: float
    Insulin: float
    BMI: float
    DiabetesPedigreeFunction: float
    Age: float

app = FastAPI(title="ML Model API", version="1.0")

@app.post("/predict")
def predict(input_data: PredictionInput):          # déjà validé par FastAPI + pydantic
    df = pd.DataFrame([input_data.model_dump()])   # model_dump remplace dict() (pydantic v2)
    if hasattr(model, "feature_names_in_"):
        df = df[model.feature_names_in_]           # même ordre de colonnes qu'à l'entraînement
    pred = model.predict(df)[0]
    proba = float(model.predict_proba(df).max(axis=1)[0]) if hasattr(model, "predict_proba") else None
    return {"prediction": int(pred), "probability": proba}
`)}
${sol("Corrigé : un schéma construit depuis config.yaml (create_model)", py(`
from pydantic import create_model
import yaml

config = yaml.safe_load(open("../config.yaml"))
colonnes = [c for c in pd.read_csv("../" + config["data"]["path"]).columns
            if c != config["data"]["target"]]
# (ou une liste "features" ajoutée dans config.yaml)
PredictionInput = create_model("PredictionInput", **{c: (float, ...) for c in colonnes})
# (float, ...) = type float, champ obligatoire
`))}
${sh(`
uvicorn serve:app --reload
curl -X POST http://127.0.0.1:8000/predict -H "Content-Type: application/json" \\
  -d '{"Pregnancies": 2, "Glucose": 120, "BloodPressure": 70, "SkinThickness": 20, "Insulin": 80, "BMI": 28.5, "DiabetesPedigreeFunction": 0.4, "Age": 33}'
`)}`
        },
        {
          id: "prefect",
          title: "Bonus : orchestrer avec Prefect",
          html: `
<p>Partie facultative. <strong>Prefect</strong> découpe le pipeline en tâches (<code>@task</code>) enchaînées dans un flux (<code>@flow</code>), avec dépendances, reprises sur erreur, planification. Prefect (orchestration) et MLflow (traçabilité) sont <strong>complémentaires</strong>.</p>
<p>Découpage proposé : <code>io_tasks.py</code> (load_config, load_data, save_model), <code>cv_tasks.py</code> (prepare_experiment), <code>model_tasks.py</code> (get_estimator, tune_hyperparameters, evaluate_model, select_best_model, train_final_model), <code>main.py</code> (le flow). Le prof autorise l'IA pour ce bonus, à condition de savoir <strong>expliquer à l'oral</strong> chaque tâche.</p>
${prep("dans un code déjà écrit (projets, TP), qu'est-ce qui ne serait pas reproductible si quelqu'un d'autre devait le relancer dans six mois ? (graine aléatoire, chemins en dur, paramètres dans le code, versions des bibliothèques, résultats non tracés…)")}`
        }
      ],
      retenir: [
        "Projet reproductible : uv pour les dépendances, données dans data/, modèle sérialisé dans models/ (joblib).",
        "Nested CV : CV interne (GridSearchCV) pour régler, CV externe (StratifiedKFold) pour évaluer ; puis entraînement final sur tout le dataset.",
        "needs_scaling : Pipeline avec StandardScaler pour KNN/SVC, inutile pour RandomForest.",
        "config.yaml + importlib (rsplit, import_module, getattr) : changer d'expérience sans toucher au code.",
        "MLflow : experiment / run / run imbriqué ; log_param(s), log_metric, log_model ; mlflow ui ; search_runs ; load_model(\"runs:/id/model\").",
        "pydantic + FastAPI : schéma validé, champs identiques aux colonnes d'entraînement, POST /predict ; create_model pour un schéma dynamique.",
        "Prefect (bonus) : @task et @flow pour orchestrer."
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "kmeans",
      title: "Apprentissage non supervisé : le k-means",
      short: "Clustering sans étiquette, algorithme des k-means pas à pas, inertie, choix de k, sensibilité à l'initialisation et à l'échelle, scikit-learn.",
      td: ["Non supervisé · k-means"],
      lead: "Plus de bonnes réponses à imiter : on demande à la machine de faire elle-même des groupes de données qui se ressemblent. Le k-means est l'algorithme le plus connu pour ça.",
      sections: [
        {
          id: "idee",
          title: "Faire des groupes sans étiquette",
          html: `
${box("warn", "À propos de cette leçon", `<p>La page du prof « Activité de découverte : clustering par k-means » n'était pas encore en ligne au moment de la rédaction. Cette leçon s'appuie sur l'algorithme décrit dans le TP de quantification de MR509 (même prof) et sur les notions classiques ; vérifie le sujet quand il sera publié.</p>`)}
${kid(`<p>Tu vides une boîte de bonbons sur la table et tu dois faire 3 tas « qui se ressemblent », sans savoir à l'avance quels tas sont attendus. Le k-means fait ça avec des nombres : il place 3 « aimants » et chaque bonbon va vers l'aimant le plus proche.</p>`)}
<p>Données : (x₁, …, x_p) <strong>sans</strong> Y. But : partitionner les données en <strong>k groupes</strong> (clusters) homogènes. La « couleur » du groupe est une nouvelle caractéristique <strong>apprise</strong> (exemples : segmentation de clients, quantification de couleurs, détection d'anomalies).</p>`
        },
        {
          id: "algo",
          title: "L'algorithme pas à pas",
          html: `
<ol><li>Choisir k <strong>centres</strong> au hasard (par exemple k données tirées au hasard).</li><li>Répéter jusqu'à ce que les centres ne bougent plus :<ul><li><strong>affectation</strong> : chaque donnée rejoint le centre le plus proche (distance euclidienne) ;</li><li><strong>mise à jour</strong> : chaque centre devient la <strong>moyenne</strong> des données de son groupe.</li></ul></li></ol>
${w("kmeans")}
<p>À chaque tour, l'<strong>inertie</strong> (somme des distances² de chaque point à son centre) diminue ou reste stable : l'algorithme converge toujours… mais vers un minimum <strong>local</strong>.</p>
${sol("Corrigé : k-means codé à la main", py(`
import numpy as np

def kmeans(X, k, n_iter=100, seed=0):
    rng = np.random.default_rng(seed)
    centres = X[rng.choice(len(X), k, replace=False)]          # k données au hasard
    for _ in range(n_iter):
        d = np.linalg.norm(X[:, None, :] - centres[None, :, :], axis=2)   # distances (n, k)
        labels = np.argmin(d, axis=1)                            # affectation
        nouveaux = np.array([X[labels == c].mean(axis=0) if np.any(labels == c) else centres[c]
                             for c in range(k)])                 # mise à jour
        if np.allclose(nouveaux, centres):
            break                                                # plus rien ne bouge
        centres = nouveaux
    return labels, centres
`))}`
        },
        {
          id: "pratique",
          title: "En pratique",
          html: `
${py(`
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline

model = make_pipeline(StandardScaler(), KMeans(n_clusters=3, n_init=10, random_state=0))
labels = model.fit_predict(X)                 # pas de y !
inertie = model[-1].inertia_
`)}
<table><tr><th>Difficulté</th><th>Réponse</th></tr>
<tr><td>Choisir k</td><td>tracer l'inertie en fonction de k et chercher le « coude » ; ou le score de silhouette</td></tr>
<tr><td>Résultat dépendant du tirage initial</td><td>relancer plusieurs fois (<code>n_init</code>) et garder la meilleure inertie ; initialisation k-means++</td></tr>
<tr><td>Échelle des variables</td><td>comme pour le k-NN, la distance euclidienne est dominée par la plus grande échelle → standardiser</td></tr>
<tr><td>Formes des groupes</td><td>k-means suppose des groupes « ronds » de tailles comparables</td></tr></table>
${box("key", "k-NN ≠ k-means", `<p><strong>k-NN</strong> : supervisé, k = nombre de <strong>voisins</strong> qui votent pour prédire une étiquette connue. <strong>k-means</strong> : non supervisé, k = nombre de <strong>groupes</strong> à découvrir. Les deux utilisent une distance, d'où le même besoin de mise à l'échelle.</p>`)}`
        }
      ],
      retenir: [
        "Clustering : regrouper des données sans étiquette ; le groupe est une caractéristique apprise.",
        "k-means : centres au hasard, affecter chaque point au centre le plus proche, centres = moyennes, répéter jusqu'à stabilité.",
        "L'inertie diminue à chaque itération ; convergence vers un minimum local (dépend de l'initialisation → n_init).",
        "Choisir k : méthode du coude (inertie) ou silhouette ; standardiser les variables.",
        "k-NN (supervisé, k voisins) ≠ k-means (non supervisé, k groupes)."
      ]
    }
  );
})();
