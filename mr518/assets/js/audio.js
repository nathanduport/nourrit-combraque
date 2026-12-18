/* Résumés audio « expliqué comme à un enfant », un par chapitre.
   Généré par gen_audio.py (voix fr-FR-HenriNeural). */
window.AUDIO = {
 "bases": {
  "src": "assets/audio/bases.mp3",
  "duration": 194,
  "text": [
   "Salut ! Aujourd'hui, on parle de complexité. Imagine que tu dois ranger ta chambre. Si tu as dix jouets, ça va vite. Mais si tu en as mille ? La question, ce n'est pas « combien de secondes ça prend », mais « comment le travail grandit quand il y a plus de jouets ». C'est ça, la complexité.",
   "La complexité en temps, c'est le nombre d'opérations simples que fait un programme, en fonction de la taille des données, qu'on appelle n. Une opération simple, c'est par exemple une addition, une comparaison, ou lire une case d'un tableau. Attention au piège en Python : chercher si un élément est dans une liste, ou retirer le premier élément d'une liste, ce n'est pas une opération simple. Ça coûte n opérations, parce qu'il faut parcourir toute la liste.",
   "On ne compte pas en secondes, parce que ça dépend de l'ordinateur. On compte un ordre de grandeur. Pour ça, on a trois notations. Grand O, c'est un plafond : le programme ne grandit pas plus vite que ça. Grand Oméga, c'est un plancher : il grandit au moins aussi vite. Et Grand Thêta, c'est l'ordre exact : à la fois plafond et plancher. À l'examen, donne un Thêta quand tu peux.",
   "Deux règles faciles : on garde le terme le plus gros, et on oublie les constantes. Trois n carré plus cinq n plus deux, c'est Thêta de n carré.",
   "Pour une même taille, le coût peut changer selon les données. Le meilleur cas, c'est la situation la plus favorable. Le pire cas, la plus défavorable. Le cas moyen, c'est la moyenne. Par exemple, si tu cherches ton doudou dans une rangée de boîtes : s'il est dans la première, c'est le meilleur cas ; s'il n'est nulle part, tu ouvres toutes les boîtes, c'est le pire cas. Attention : le meilleur cas, ce n'est pas « n petit ». C'est la disposition des données la plus favorable.",
   "Il faut connaître l'ordre des familles, de la plus rapide à la plus lente : constant, logarithme de n, racine de n, n, n log n, n au carré, n au cube, deux puissance n, et factorielle de n. Un bon truc : si tu doubles la taille, un algorithme linéaire prend deux fois plus de temps, un quadratique quatre fois plus, un cubique huit fois plus.",
   "Pour calculer : dans une boucle, on additionne le coût de chaque tour. Deux boucles imbriquées, ça fait souvent n carré, mais pas toujours ! Si la boucle intérieure double sa variable à chaque tour, ça fait n log n. Il faut compter, pas deviner.",
   "Enfin, la complexité en espace, c'est la mémoire en plus. Et attention : une fonction récursive qui s'appelle n fois de suite utilise n cases dans la pile.",
   "Ce qu'il faut retenir. La complexité, c'est le nombre d'opérations en fonction de n. Toujours préciser le paramètre, le cas, et justifier. Thêta, c'est l'ordre exact ; O, le plafond ; Oméga, le plancher. Connais l'ordre des familles par cœur. Et la pile de récursion compte dans l'espace."
  ]
 },
 "experimental": {
  "src": "assets/audio/experimental.mp3",
  "duration": 173,
  "text": [
   "Imagine que tu veux savoir si ton vélo roule plus vite en descente. Tu ne fais pas de calcul : tu chronomètres ! C'est l'idée du TD un : estimer la complexité d'un programme en le chronométrant.",
   "Le TD donne trois petits outils. Le premier dessine un nuage de points. Le deuxième mesure le temps d'exécution pour plusieurs tailles n, avec process time, qui compte le temps de calcul du processeur, sans compter les autres programmes. Le troisième trace la meilleure droite à travers les points : c'est la régression linéaire. Petit piège : il manque des imports dans les fichiers fournis, import time et import numpy.",
   "Ensuite, il faut reconnaître la forme des courbes. Et l'astuce géniale, c'est de changer les axes pour transformer les courbes en droites, parce qu'une droite, c'est facile à reconnaître.",
   "En échelle semi-log, où seul l'axe vertical est en logarithme, ce sont les exponentielles qui deviennent des droites. En échelle log-log, où les deux axes sont en logarithme, ce sont les puissances de n qui deviennent des droites. Et voici la règle d'or : en log-log, un algorithme en n puissance k donne une droite de pente k. Pente un, c'est linéaire. Pente deux, quadratique. Pente trois, cubique. Et si la pente est un tout petit peu plus grande que un, c'est souvent du n log n.",
   "Pour bien mesurer, il faut quelques bonnes habitudes. Prendre de grandes valeurs de n, parce que pour les petites, le bruit domine. Faire grandir n en doublant à chaque fois. Répéter les mesures, et garder la moyenne, la médiane ou le minimum. Et surtout, construire les données en dehors du chronomètre ! Sinon, fabriquer une liste de n éléments, qui coûte n, cache par exemple une recherche dichotomique, qui ne coûte que log n.",
   "Pour juger si une droite colle bien aux points, on utilise le coefficient R deux. Plus il est proche de un, mieux la droite explique les données. Mais attention : un R deux de zéro virgule quatre-vingt-dix-huit ne prouve rien tout seul. n et n log n donnent tous les deux de très bons R deux. Il faut comparer plusieurs modèles.",
   "La méthode la plus élégante : tracer le logarithme du temps en fonction du logarithme de n. La pente donne directement l'exposant. Et n'oublie pas : l'expérience confirme le calcul théorique, elle ne le remplace pas.",
   "Ce qu'il faut retenir. On mesure avec process time, on trace, puis on ajuste une droite. En semi-log, les exponentielles deviennent des droites ; en log-log, les puissances de n deviennent des droites de pente k. R deux proche de un, c'est un bon ajustement, mais il faut comparer. Et on mesure proprement : grands n, répétitions, et données préparées hors du chronomètre."
  ]
 },
 "iteratif": {
  "src": "assets/audio/iteratif.mp3",
  "duration": 162,
  "text": [
   "Imagine que tu dois additionner tous les nombres de un à cent. Tu peux les ajouter un par un : cent additions. Ou tu peux faire comme le petit Gauss à l'école : cent fois cent un, divisé par deux. Une seule petite formule ! C'est tout l'esprit de cette leçon.",
   "Pour la somme des entiers de a à b, il y a n nombres, avec n égal b moins a plus un. Avec une boucle, on fait n additions : c'est Thêta de n. Avec la formule de Gauss, c'est un nombre fixe d'opérations : Thêta de un.",
   "Subtilité appréciée : la boucle dépend de la valeur des nombres, pas de leur taille en mémoire. Si a et b sont écrits avec k bits, la différence peut être énorme, jusqu'à deux puissance k. On dit que c'est pseudo-polynomial.",
   "Pour le produit des entiers de a à b, il n'y a pas de formule magique simple. Il faut n multiplications : Thêta de n. Petite astuce : si zéro est entre a et b, le résultat vaut zéro, et on peut le voir tout de suite. Attention aussi : en Python, les nombres deviennent gigantesques, et chaque multiplication coûte de plus en plus cher. En C, ça déborde dès factorielle vingt et un.",
   "Les arrangements, A de n parmi k, c'est n fois n moins un fois n moins deux, et ainsi de suite, k fois. On fait donc k multiplications : Thêta de k. C'est bien mieux que de calculer deux factorielles entières.",
   "Les combinaisons, C de n parmi k, c'est le nombre de façons de choisir k objets parmi n. Deux astuces. D'abord la symétrie : choisir k objets, c'est pareil que choisir les n moins k qu'on laisse. On prend donc le plus petit des deux. Ensuite, la formule multiplicative, qui avance pas à pas avec des divisions toujours exactes. Résultat : Thêta du minimum entre k et n moins k. Le pire cas, c'est k égal n sur deux.",
   "Mais attention à la version récursive avec le triangle de Pascal sans mémoire ! Elle recalcule les mêmes choses des milliers de fois, et devient exponentielle. On corrigera ça plus tard avec la programmation dynamique.",
   "Ce qu'il faut retenir. Somme de a à b : Thêta de n avec une boucle, Thêta de un avec Gauss. Produit : Thêta de n, attention aux grands nombres. Arrangements : Thêta de k. Combinaisons : symétrie et formule multiplicative, Thêta du minimum de k et n moins k. La récursion de Pascal sans mémoire est exponentielle. Et une boucle qui dépend de la valeur d'un nombre est pseudo-polynomiale."
  ]
 },
 "recursif": {
  "src": "assets/audio/recursif.mp3",
  "duration": 173,
  "text": [
   "Imagine des poupées russes. Pour ouvrir la grande poupée, tu dois ouvrir la poupée un peu plus petite à l'intérieur, et ainsi de suite, jusqu'à la toute petite qui ne s'ouvre pas. C'est la récursivité : une fonction qui s'appelle elle-même sur un problème plus petit, jusqu'à un cas de base.",
   "Pour mesurer le coût d'une fonction récursive, on écrit une équation de récurrence : T de n égale le coût des appels récursifs, plus le travail fait sur place. Sans oublier le cas de base.",
   "Il y a quelques formes à reconnaître tout de suite, comme des visages familiers. T de n moins un, plus un : ça donne n. C'est la factorielle. T de n moins un, plus n : ça donne n carré. T de n sur deux, plus un : ça donne log n. C'est la recherche dichotomique. Deux T de n sur deux, plus n : ça donne n log n. C'est le tri fusion. Deux T de n moins un, plus un : ça donne deux puissance n. Ce sont les tours de Hanoï. Et T de n moins un, plus T de n moins deux : ça donne phi puissance n, avec phi environ un virgule six. C'est Fibonacci récursif.",
   "Pour les problèmes qui coupent en morceaux, il existe un outil magique : le théorème maître. La récurrence s'écrit : a fois T de n sur b, plus n puissance d. On compare d avec le logarithme de a en base b. Si d est plus grand, c'est le travail du haut qui domine : n puissance d. S'ils sont égaux, chaque étage coûte pareil : n puissance d, fois log n. Si d est plus petit, ce sont les feuilles qui dominent : n puissance logarithme de a en base b. Exemple : pour le tri fusion, a égale deux, b égale deux, d égale un. Le logarithme de deux en base deux vaut un, égal à d. Donc n log n.",
   "Quand le théorème ne marche pas, on dessine l'arbre des appels, et on additionne le coût de chaque étage. Ou alors, on déroule la formule à la main.",
   "Et la mémoire ? Chaque appel en cours prend une place dans la pile. L'espace, c'est la profondeur maximale de l'arbre. Factorielle récursive : profondeur n. Dichotomie : profondeur log n. Et en Python, la profondeur est limitée à environ mille. Pour les grands n, préfère les versions avec des boucles.",
   "Ce qu'il faut retenir. T de n égale les appels récursifs plus le travail local, avec un cas de base. Les formes classiques : n, n carré, log n, n log n, deux puissance n, phi puissance n. Le théorème maître compare d et le logarithme de a en base b. Et l'espace d'une récursion, c'est la profondeur de la pile."
  ]
 },
 "tris": {
  "src": "assets/audio/tris.mp3",
  "duration": 162,
  "text": [
   "Imagine que tu dois ranger des cartes dans l'ordre. Il y a plein de façons de faire, plus ou moins rapides. Ce sont les algorithmes de tri, un grand classique d'examen.",
   "Le tri bulle : on compare les voisins deux à deux, et on les échange s'ils sont mal rangés. Les grosses valeurs remontent comme des bulles. Au pire, n carré. Mais si le tableau est déjà trié, avec un petit drapeau qui détecte qu'aucun échange n'a eu lieu, un seul passage suffit : n.",
   "Le tri par sélection : on cherche la plus petite carte, on la met au début, puis on recommence avec le reste. Il fait toujours le même nombre de comparaisons : n carré, dans tous les cas. Mais il fait peu d'échanges.",
   "Le tri par insertion : comme quand tu tiens des cartes en main, tu glisses chaque nouvelle carte à sa place. Si c'est déjà trié, chaque carte est déjà bien placée : n. Au pire, trié à l'envers : n carré. Il est excellent pour des données presque triées.",
   "Le tri fusion : on coupe le paquet en deux, on trie chaque moitié, puis on fusionne. Toujours n log n. Mais il a besoin de mémoire en plus, de l'ordre de n.",
   "Le tri rapide, ou quicksort : on choisit une carte pivot, on met les plus petites à gauche et les plus grandes à droite, et on recommence de chaque côté. En moyenne, n log n, et très rapide en pratique. Mais au pire, n carré ! Par exemple, sur un tableau déjà trié si on prend toujours le premier élément comme pivot. La parade : un pivot au hasard, ou la médiane de trois.",
   "Deux mots savants. Un tri stable garde l'ordre des éléments égaux : bulle, insertion et fusion sont stables. Un tri en place n'utilise presque pas de mémoire en plus.",
   "Et un résultat important : aucun tri qui compare des éléments ne peut faire mieux que n log n au pire cas. Pourquoi ? Il y a factorielle de n façons de ranger n cartes, et il faut au moins log de factorielle de n comparaisons pour les distinguer, ce qui fait n log n. Le tri fusion est donc optimal. Mais pour trier des booléens, on ne compare pas : on compte les faux, puis on réécrit le tableau. Ça se fait en n.",
   "Ce qu'il faut retenir. Bulle : n carré, ou n au mieux avec le drapeau. Sélection : toujours n carré. Insertion : n au mieux, n carré au pire. Fusion : toujours n log n, avec n de mémoire. Quicksort : n log n en moyenne, n carré au pire. Et aucun tri par comparaisons ne fait mieux que n log n."
  ]
 },
 "recherche": {
  "src": "assets/audio/recherche.mp3",
  "duration": 151,
  "text": [
   "Imagine que tu cherches ton ami dans une file d'enfants. Si la file est en désordre, tu dois regarder les enfants un par un. Mais si elle est rangée par ordre alphabétique, tu peux être beaucoup plus malin !",
   "Dans un tableau non trié, on regarde les cases une par une. Meilleur cas : l'élément est dans la première case, Thêta de un. Pire cas : il est absent ou tout au bout, Thêta de n. En moyenne, on regarde la moitié du tableau, donc aussi Thêta de n. Et on ne peut pas faire mieux sans ordre.",
   "Pour les nombres à virgule, attention : on ne teste pas l'égalité exacte, à cause des petites erreurs d'arrondi. Zéro virgule un plus zéro virgule deux ne fait pas exactement zéro virgule trois pour l'ordinateur ! On vérifie plutôt que la différence est très petite.",
   "Dans un tableau trié, on utilise la recherche dichotomique. C'est comme chercher un mot dans le dictionnaire : tu ouvres au milieu, et tu sais tout de suite si ton mot est avant ou après. À chaque fois, tu élimines la moitié. Résultat : Thêta de log n. Pour un million de cases, une vingtaine d'essais suffisent ! Mais il faut pouvoir aller directement au milieu, donc ça ne marche pas bien sur une liste chaînée.",
   "Piège rigolo avec les booléens triés : le tableau ressemble à des faux, puis des vrais. Pour savoir s'il y a au moins un vrai, il suffit de regarder la dernière case. Thêta de un ! Répondre log n, c'est une erreur classique.",
   "Maintenant, l'exercice d'hybridation. Tu dois chercher k éléments dans un tableau de longueur l. Première stratégie : k recherches une par une, ça coûte k fois l. Deuxième stratégie : trier d'abord, en l log l, puis faire k dichotomies, en k log l. Laquelle est la meilleure ? Si tu cherches très peu d'éléments, chercher un par un suffit. Mais dès que k dépasse à peu près log l, trier d'abord devient gagnant. Et la vraie limite se mesure en chronométrant, comme dans le TD un.",
   "Ce qu'il faut retenir. Non trié : Thêta de un au mieux, Thêta de n au pire et en moyenne. Trié : dichotomie en log n, avec accès direct. Les nombres à virgule se comparent avec une tolérance. Les booléens triés : on regarde une extrémité, Thêta de un. Et pour k recherches, il vaut mieux trier quand k dépasse environ log l."
  ]
 },
 "matrices": {
  "src": "assets/audio/matrices.mp3",
  "duration": 158,
  "text": [
   "Imagine un grand quadrillage, comme une grille de bataille navale. C'est une matrice. Aujourd'hui, on additionne et on multiplie des matrices, et on apprend à se faire aider par plusieurs ordinateurs à la fois.",
   "Pour additionner deux matrices de n lignes et m colonnes, on additionne case par case. Ça fait n fois m opérations, donc n carré pour une matrice carrée. Et c'est le mieux possible, parce qu'il faut de toute façon écrire toutes les cases du résultat.",
   "Pour multiplier deux matrices carrées, il y a trois boucles imbriquées : n cube. Il existe des méthodes plus malines, comme celle de Strassen, qui fait sept petits produits au lieu de huit, et descend à environ n puissance deux virgule quatre-vingt-un. Pour le produit de booléens, on peut s'arrêter dès qu'on trouve un vrai : au mieux n carré, au pire n cube.",
   "Maintenant, le parallélisme. Imagine que tu dois colorier une immense fresque. Si tu es seul, c'est long. Si vous êtes p enfants, chacun colorie un morceau, et ça va p fois plus vite.",
   "Avec la mémoire partagée, tous les processeurs lisent et écrivent dans la même mémoire. On donne à chacun un paquet de lignes. Pour la somme, ça prend n carré divisé par p. Pour le produit, n cube divisé par p. Il n'y a pas de bagarre, parce que chacun écrit dans des cases différentes.",
   "Avec la mémoire distribuée, chaque ordinateur a sa propre mémoire, et ils s'envoient des messages par le réseau. Le calcul est réparti pareil, mais il faut ajouter le temps de communication. Pour le produit, chacun a besoin de beaucoup de morceaux de l'autre matrice. Des méthodes comme celles de Cannon et Fox organisent les ordinateurs en grille et font tourner les blocs entre voisins, pour réduire les messages.",
   "Pour juger un algorithme parallèle, on calcule l'accélération : le temps avec un processeur, divisé par le temps avec p processeurs. Et la loi d'Amdahl nous rappelle une limite : si une partie du programme ne peut pas être partagée, on ne gagne jamais au-delà. Par exemple, si quatre-vingt-dix pour cent du code est parallélisable, on ne va jamais plus de dix fois plus vite, même avec mille processeurs.",
   "Ce qu'il faut retenir. Somme : n fois m, et c'est optimal. Produit naïf : n cube ; Strassen : environ n puissance deux virgule quatre-vingt-un. Mémoire partagée avec p cœurs : n carré sur p pour la somme, n cube sur p pour le produit. Mémoire distribuée : il faut ajouter les communications. Et la loi d'Amdahl limite l'accélération."
  ]
 },
 "files": {
  "src": "assets/audio/files.mp3",
  "duration": 156,
  "text": [
   "Imagine la file d'attente à la cantine. Le premier arrivé est le premier servi. C'est une file, qu'on appelle aussi FIFO : premier entré, premier sorti.",
   "Une file a quatre opérations : enfiler, c'est-à-dire ajouter au bout ; défiler, c'est-à-dire retirer celui de devant ; regarder la tête ; et savoir si la file est vide. Avec une bonne construction, tout se fait en Thêta de un, instantanément.",
   "Deux bonnes constructions. Une liste chaînée, avec un pointeur vers le début et un pointeur vers la fin. Ou un tableau circulaire, qui tourne en rond comme un manège : quand on arrive au bout, on recommence au début. Attention au piège en Python : une liste où l'on retire le premier élément avec pop zéro coûte n, parce que tout le monde doit avancer d'une case. Utilise plutôt deque.",
   "Maintenant, la file de priorité. C'est comme aux urgences de l'hôpital : on ne passe pas dans l'ordre d'arrivée, mais selon la gravité. On sort toujours l'élément le plus prioritaire.",
   "Avec une liste en désordre, ajouter est facile, en Thêta de un, mais trouver le plus prioritaire coûte n. Avec une liste triée, c'est l'inverse : retirer coûte un, mais ajouter coûte n. Le meilleur compromis, c'est le tas binaire : ajouter et retirer coûtent log n, et regarder le premier coûte un.",
   "Un tas, c'est un arbre où chaque parent est plus petit que ses enfants. Le plus petit est donc toujours en haut. Et on le range dans un simple tableau : les enfants de la case i sont aux cases deux i plus un et deux i plus deux. Construire un tas à partir de n éléments coûte seulement n. En Python, c'est le module heapq.",
   "Enfin, s'il n'y a que quelques niveaux de priorité, par exemple urgent, normal et bas, on utilise une file hiérarchique : une petite file pour chaque niveau. Ajouter coûte un. Pour retirer, on regarde les files de la plus urgente à la moins urgente : ça coûte le nombre de niveaux, qui est une petite constante. Et bonus : à priorité égale, l'ordre d'arrivée est respecté.",
   "Ce qu'il faut retenir. File FIFO : tout en Thêta de un, avec une liste chaînée à deux pointeurs ou un tableau circulaire. En Python, pop zéro coûte n : utilise deque. File de priorité : non triée, ajouter un et retirer n ; triée, l'inverse. Tas binaire : ajouter et retirer en log n, tête en un. Et file hiérarchique à K niveaux : ajouter en un, retirer en K."
  ]
 },
 "bits-pascal": {
  "src": "assets/audio/bits-pascal.mp3",
  "duration": 156,
  "text": [
   "Cette leçon montre une grande idée : bien ranger ses données, ou préparer des choses à l'avance, peut tout changer.",
   "Premier exercice : compter les bits à un dans un nombre écrit en binaire. Imagine une rangée de p ampoules, allumées ou éteintes, et tu veux savoir combien sont allumées. La méthode simple : regarder les ampoules une par une. Ça coûte p. La méthode de Kernighan éteint une ampoule allumée à chaque tour : elle coûte autant de tours qu'il y a d'ampoules allumées. Mieux en moyenne, mais toujours p au pire, quand tout est allumé.",
   "La méthode géniale, en log p, utilise des masques. On additionne les bits deux par deux, puis les paires deux par deux, puis les groupes de quatre, et ainsi de suite. Comme un tournoi où les équipes fusionnent à chaque tour. La taille des groupes double à chaque étape, donc il n'y a que log p étapes. Pour trente-deux bits, cinq étapes suffisent ! Les masques s'écrivent en hexadécimal : cinq cinq cinq cinq, trois trois trois trois, zéro F zéro F.",
   "Autre astuce : préparer à l'avance un tableau de deux cent cinquante-six cases, qui donne le nombre de bits à un pour chaque octet possible. Ensuite, on regarde le nombre octet par octet. On dépense de la mémoire pour gagner du temps.",
   "Deuxième exercice : le triangle de Pascal. Chaque case est la somme des deux cases au-dessus d'elle, et les bords valent un. On peut le ranger dans un tableau en forme de triangle, où la ligne i a i plus une cases, pour ne pas gaspiller la moitié d'un carré. Il faut de l'ordre de N carré cases, et on remplit chacune avec une seule addition : N carré en tout. C'est le mieux possible, puisqu'il faut écrire toutes les cases.",
   "Et quand est-ce que ça vaut le coup ? Sans triangle, chaque calcul de C de n parmi k coûte jusqu'à N. Avec le triangle, on paie N carré une fois au début, puis chaque question coûte un. Si tu poses plus d'environ N questions, le triangle devient gagnant. C'est le compromis espace contre temps. Attention aussi aux très grands nombres : en C avec soixante-quatre bits, on déborde vers la ligne soixante-sept.",
   "Ce qu'il faut retenir. Compter les bits : p avec la méthode simple, le nombre de un avec Kernighan, log p avec les masques. Une table de deux cent cinquante-six cases échange de la mémoire contre du temps. Le triangle de Pascal se range en triangle, se remplit en N carré, et répond ensuite en un. Il devient rentable dès qu'on pose plus d'environ N questions."
  ]
 },
 "structures": {
  "src": "assets/audio/structures.mp3",
  "duration": 168,
  "text": [
   "Imagine deux façons de ranger tes livres. Une étagère avec des places numérotées : c'est un tableau. Ou une chaîne de livres, où chaque livre te dit lequel vient après : c'est une liste chaînée. Chaque rangement a ses forces et ses faiblesses.",
   "Avec le tableau, on va directement à la case numéro i : Thêta de un. Avec la liste chaînée, il faut suivre la chaîne depuis le début : Thêta de n.",
   "Si les données ne sont pas triées, ajouter est facile : en un. Chercher coûte n. Et pour supprimer dans un tableau non trié, il y a une astuce : on met le dernier élément à la place de celui qu'on enlève. Pas besoin de tout décaler !",
   "Si les données sont triées, le tableau permet la dichotomie : chercher coûte log n. Mais ajouter ou supprimer coûte n, parce qu'il faut décaler tous les éléments suivants. Et la liste chaînée triée ne permet pas la dichotomie : tout coûte n. Aucune des deux ne fait tout en log n. C'est pour ça qu'on invente les arbres.",
   "Un arbre binaire de recherche, c'est un arbre où, pour chaque nœud, tout ce qui est à gauche est plus petit, et tout ce qui est à droite est plus grand. Pour chercher, on descend à gauche ou à droite, comme dans un jeu de « plus petit, plus grand ». Le coût dépend de la hauteur h de l'arbre. Avec des données mélangées, la hauteur est environ log n. Et si on parcourt l'arbre gauche, racine, droite, on obtient toutes les clés triées.",
   "Pour supprimer un nœud, trois cas. Une feuille : on l'enlève. Un seul enfant : l'enfant prend sa place. Deux enfants : on le remplace par le plus petit élément de droite, son successeur, puis on supprime ce successeur.",
   "Et voici le grand piège ! Si on ajoute des nombres déjà triés, un, deux, trois, quatre… chaque nombre va à droite du précédent. L'arbre devient une longue ligne, comme un peigne. Sa hauteur vaut n moins un, et tout coûte n. Construire l'arbre coûte même n carré. Les parades : des arbres qui s'équilibrent tout seuls, comme les AVL ou les arbres rouge-noir, qui garantissent log n. Ou mélanger les données avant. Ou, si on a déjà un tableau trié, prendre le milieu comme racine, et recommencer de chaque côté.",
   "Ce qu'il faut retenir. Tableau : accès en un ; liste chaînée : accès en n. Non trié : ajout en un, recherche en n. Tableau trié : recherche en log n, mais ajout et suppression en n. Arbre binaire de recherche : tout en hauteur h, environ log n en moyenne, mais n si on insère des données triées. Et les AVL et rouge-noir garantissent log n."
  ]
 },
 "dynamique": {
  "src": "assets/audio/dynamique.mp3",
  "duration": 161,
  "text": [
   "Imagine que ton professeur te demande combien font sept plus huit. Tu calcules : quinze. Une minute plus tard, il te redemande la même chose. Tu ne recalcules pas : tu t'en souviens ! C'est exactement l'idée de la programmation dynamique : ne jamais refaire deux fois le même calcul.",
   "Elle marche quand deux conditions sont réunies. Un : la meilleure solution se construit à partir des meilleures solutions de petits problèmes. Deux : les mêmes petits problèmes reviennent plusieurs fois. Alors on calcule chaque petit problème une seule fois, et on range le résultat.",
   "Il y a deux façons de faire. La mémoïsation : on garde la récursion, mais avec un carnet de notes. Avant de calculer, on regarde si la réponse est déjà dans le carnet. Et la tabulation : on remplit un tableau, des petits problèmes vers les grands, sans récursion. Le coût, c'est le nombre de petits problèmes fois le coût de chacun.",
   "Premier exemple : le chemin optimal dans un tableau. Imagine que tu descends une grille, une ligne à la fois, et à chaque ligne tu peux aller en bas à gauche, tout droit, ou en bas à droite. Chaque case a un coût, et tu veux le chemin le moins cher. Essayer tous les chemins, c'est jusqu'à trois puissance le nombre de lignes : exponentiel. Avec la programmation dynamique, le meilleur coût pour arriver dans une case, c'est son coût plus le minimum des trois cases au-dessus. On remplit le tableau ligne par ligne. Ça coûte le nombre de lignes fois le nombre de colonnes. Énorme différence !",
   "Deuxième exemple : Fibonacci. Chaque nombre est la somme des deux précédents. La version récursive double recalcule tout, encore et encore : pour quarante, elle fait environ trois cent trente millions d'appels ! Sa complexité, c'est phi puissance n, avec phi environ un virgule six. Avec un carnet de notes, ou avec une simple boucle qui garde les deux derniers nombres, ça devient n. La boucle n'utilise presque pas de mémoire. Et il existe même une méthode en log n, avec des puissances de matrices et l'exponentiation rapide.",
   "Ce qu'il faut retenir. Programmation dynamique : une sous-structure optimale, des sous-problèmes qui se répètent, et on mémorise. Mémoïsation, c'est la récursion avec un cache ; tabulation, c'est un tableau rempli du petit vers le grand. Chemin optimal : chaque case prend son coût plus le minimum des trois voisins du dessus, pour un coût lignes fois colonnes. Et Fibonacci passe de phi puissance n à n, voire à log n."
  ]
 },
 "texte": {
  "src": "assets/audio/texte.mp3",
  "duration": 165,
  "text": [
   "Imagine un grand arbre de lettres. Au départ, une racine. Si tu veux écrire « chat », tu descends par la branche C, puis H, puis A, puis T, et tu poses un petit drapeau pour dire : ici, un mot se termine. Le mot « chien » partage le début C H, puis part sur une autre branche. C'est un trie, ou arbre préfixe.",
   "Sa grande force : pour ajouter ou chercher un mot, le coût dépend seulement de la longueur du mot, qu'on appelle m. Pas du nombre de mots dans le dictionnaire ! Même avec un million de mots, chercher « chat » prend quatre étapes. Et n'oublie pas, à la fin, de vérifier le drapeau de fin de mot. Sinon, « cha » serait trouvé à tort.",
   "Pour ranger les enfants de chaque nœud, plusieurs choix. Un tableau de vingt-six cases, une par lettre : on accède à un enfant en un, mais il y a plein de cases vides. Ou la représentation fils gauche, frère droit, avec seulement deux pointeurs par nœud : ça prend peu de place, mais trouver un enfant peut coûter jusqu'à vingt-six étapes. Ou un dictionnaire, en un en moyenne.",
   "Deuxième partie : chercher un mot dans un texte. Le texte a n lettres, le mot en a m. La méthode simple : on pose le mot à chaque position du texte, et on compare lettre par lettre. Au pire, ça fait environ n fois m comparaisons. Par exemple, si le texte est « a a a a a » et le mot « a a a b », on compare presque tout le mot à chaque position avant d'échouer. Il existe des méthodes plus malines, comme Knuth Morris Pratt, en n plus m.",
   "Et pour aller plus vite, on peut partager le travail entre p ordinateurs. On coupe le texte en p morceaux, et chacun cherche dans le sien. Mais attention au piège des frontières ! Le mot peut être coupé en deux, à cheval sur deux morceaux. La solution : chaque morceau déborde de m moins une lettres sur le suivant. Et pour ne pas compter deux fois la même trouvaille, une occurrence appartient au morceau où elle commence. À la fin, on rassemble les réponses. Pour la position réelle dans le texte, on ajoute le début du morceau à la position trouvée dans le morceau.",
   "Ce qu'il faut retenir. Un trie : un nœud par début de mot, avec un drapeau de fin ; ajouter et chercher coûtent m, peu importe le nombre de mots. Recherche simple d'un mot : environ n fois m au pire ; Knuth Morris Pratt : n plus m. En distribué, les morceaux se chevauchent de m moins une lettres. Et la position globale, c'est le début du morceau plus la position locale. Bonne révision, et bon courage pour l'examen !"
  ]
 }
};
