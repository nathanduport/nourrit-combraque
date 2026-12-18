# Révisions · BUT 3 Informatique · S5

Toutes les révisions du semestre 5 au même endroit. Le menu principal (à la racine) présente les matières dans une scène 3D. Chaque matière est **un site à part entière**, avec son propre style, sa progression et ses outils.

| Dossier | Matière | Contenu |
|---|---|---|
| [`optimisation/`](optimisation/) | Optimisation et métaheuristiques (Z. Guessoum) | 11 leçons, 132 questions, 11 audios, 12 algos en pseudo-code, labo TSP |
| [`mr509/`](mr509/) | MR509 · Modélisation mathématique et statistique (F. Blanchard) | 13 leçons, 139 questions, modules interactifs |
| [`mr507/`](mr507/) | MR507A · Données massives et machine learning (F. Blanchard) | 10 leçons, 99 questions, modules interactifs |
| [`mr518/`](mr518/) | MR518 · Qualité algorithmique (TD 1 à 3) | 12 leçons, 168 questions, 12 audios, 29 algos en pseudo-code |
| [`symfony/`](symfony/) | Programmation Web · Symfony For Sale (Symfony 7.4) | 17 chapitres, 218 questions, scène 3D, 11 simulateurs |

## Structure

```
index.html            menu principal
hub/                  styles et scène 3D du menu (Three.js 0.159)
shared/revisions-nav.js
                      liste des matières + bouton « Toutes les matières »
                      ajouté en bas à droite de chaque site
optimisation/ mr509/ mr507/ mr518/ symfony/
                      un site autonome par matière
```

Sites statiques sans étape de build : HTML, CSS et JavaScript. La progression de chaque matière est enregistrée dans le `localStorage` du navigateur (clés séparées par matière). Le menu principal la relit pour afficher l'avancement global.

## Lancer en local

```bash
python -m http.server 8614
```

puis ouvrir http://localhost:8614.
