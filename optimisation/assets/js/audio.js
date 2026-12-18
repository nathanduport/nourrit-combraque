/* Résumés audio « expliqué comme à un enfant », un par chapitre.
   Généré par gen_audio.py (voix fr-FR-DeniseNeural). */
window.AUDIO = {
 "intro": {
  "src": "assets/audio/intro.mp3",
  "duration": 192,
  "text": [
   "Salut ! Aujourd'hui, on parle d'optimisation. Optimiser, c'est chercher la meilleure solution possible. Imagine que tu ranges tes jouets dans un coffre et que tu veux en mettre le plus possible : tu cherches le meilleur rangement. Ça, c'est un problème d'optimisation.",
   "Un problème d'optimisation, c'est trois choses. Un : toutes les solutions possibles, qu'on appelle l'espace de recherche. Deux : les règles à respecter, ce sont les contraintes. Par exemple, le coffre ne doit pas déborder. Trois : une note pour chaque solution, c'est la fonction objectif. On veut la rendre la plus grande possible, ou la plus petite possible.",
   "Le souci, c'est qu'il y a souvent beaucoup trop de solutions. Pour un voyageur qui doit visiter vingt villes, il y a environ soixante millions de milliards de chemins ! Même un ordinateur ne peut pas tous les essayer. On dit que ces problèmes sont NP-difficiles. Le voyageur de commerce et le sac à dos en font partie.",
   "Alors on a trois familles d'outils. Les méthodes exactes trouvent à coup sûr la meilleure réponse, mais elles sont lentes, ou réservées à certains problèmes. L'algorithme hongrois en fait partie : retiens bien que ce n'est pas une métaheuristique. Les heuristiques, ce sont des astuces rapides pour un seul problème, comme : je vais toujours à la ville la plus proche. Et les métaheuristiques, ce sont des stratégies générales, qui marchent sur plein de problèmes, et qui trouvent de très bonnes solutions rapidement, sans promettre que ce soit la meilleure.",
   "Maintenant, imagine que tu cherches le point le plus bas d'une montagne, dans le brouillard. Tu fais des petits pas autour de toi : ce sont les voisins de ta position. Si tu descends toujours, tu finis au fond d'un petit creux. Mais ce n'est peut-être pas la vallée la plus basse ! Ce petit creux, c'est un optimum local. La vallée la plus basse de toute la montagne, c'est l'optimum global. La méthode qui descend toujours s'appelle la descente, et elle reste coincée dans le premier creux. Toutes les métaheuristiques du cours servent à sortir de ces creux.",
   "Pour ça, il faut équilibrer deux envies. L'intensification : fouiller tout près des bons endroits déjà trouvés. Et la diversification : partir explorer des endroits nouveaux. Trop fouiller, et on reste coincé. Trop explorer, et on se promène au hasard sans jamais finir.",
   "Dernière chose : il y a deux grandes familles. Les méthodes à trajectoire déplacent une seule solution, pas à pas : la recherche tabou et le recuit simulé. Les méthodes à population font avancer tout un groupe de solutions : les algorithmes génétiques, les fourmis et les essaims.",
   "Ce qu'il faut retenir. Un problème d'optimisation, c'est des solutions, des contraintes et une note. Un optimum local n'est pas forcément l'optimum global. Le hongrois est une méthode exacte, pas une métaheuristique. Et tout l'art, c'est d'équilibrer fouiller et explorer."
  ]
 },
 "tsp": {
  "src": "assets/audio/tsp.mp3",
  "duration": 157,
  "text": [
   "Imagine un facteur qui doit passer dans toutes les maisons du village, une seule fois chacune, puis rentrer à la poste. Il veut marcher le moins possible. C'est le problème du voyageur de commerce, qu'on appelle aussi T S P.",
   "Comment écrire une solution ? C'est très simple : c'est la liste des villes dans l'ordre de visite. Par exemple : zéro, trois, un, quatre, deux, puis retour à zéro. Cette liste, c'est une permutation. Et le grand avantage, c'est que n'importe quelle permutation est une tournée valable : chaque ville y apparaît une seule fois.",
   "Combien y a-t-il de tournées ? Pour n villes, on fixe la ville de départ, et le sens de parcours ne compte pas. Ça donne : n moins un, factorielle, divisé par deux. Pour cinq villes, ça fait seulement douze tournées. Mais pour vingt villes, c'est des dizaines de millions de milliards. Impossible de tout essayer.",
   "Pour noter une tournée, on additionne les distances entre les villes qui se suivent, sans oublier le retour au départ. Astuce importante : au début, on calcule une fois pour toutes un tableau avec la distance entre chaque paire de villes. C'est la matrice des distances. Après, mesurer une tournée devient très rapide.",
   "Ensuite, il faut savoir faire des petits changements : ce sont les voisins. Il y en a trois classiques. Le swap : on échange la place de deux villes. L'insertion : on retire une ville et on la remet ailleurs. Et le champion, le deux-opt : on enlève deux routes, et on retourne tout le morceau qui se trouve entre les deux. Le deux-opt est génial, parce qu'il démêle les routes qui se croisent. Et une tournée qui se croise n'est jamais la meilleure !",
   "Enfin, il faut une tournée de départ. On peut la tirer au hasard, ou utiliser une astuce gourmande : le plus proche voisin. Depuis la ville où tu es, tu vas toujours à la ville la plus proche que tu n'as pas encore visitée. C'est rapide, et en général on tombe à vingt ou vingt-cinq pour cent de la meilleure tournée.",
   "Ce qu'il faut retenir. Une solution du T S P est une permutation, toujours valable. Il y a n moins un factorielle sur deux tournées. On calcule la matrice des distances une seule fois, au début. Les voisins sont le swap, l'insertion et le deux-opt, qui supprime les croisements. Et on démarre au hasard, ou avec le plus proche voisin."
  ]
 },
 "tabou": {
  "src": "assets/audio/tabou.mp3",
  "duration": 169,
  "text": [
   "Imagine que tu te promènes dans un labyrinthe pour trouver la sortie. Si tu ne te souviens pas d'où tu viens, tu risques de tourner en rond pendant des heures. Alors tu laisses des petits cailloux : par là, je suis déjà passé, c'est interdit pour l'instant. C'est exactement l'idée de la recherche tabou.",
   "Voilà comment ça marche. On part d'une solution. À chaque tour, on regarde tous ses voisins. On choisit le meilleur voisin qui n'est pas interdit. Et attention, c'est le point clé : on y va même s'il est moins bon que là où on est ! C'est ça qui permet de sortir d'un petit creux, d'un optimum local.",
   "Mais si on remonte d'un creux, au tour suivant on aurait envie de redescendre tout de suite dedans. On tournerait en rond. C'est pour ça qu'il y a la liste tabou : une petite mémoire des derniers mouvements, qui restent interdits pendant un moment.",
   "Dans cette liste, on ne range pas des solutions entières, ce serait trop lourd. On range des mouvements, par exemple : j'ai échangé la ville trois et la ville cinq. La liste a une taille fixe, qu'on appelle la durée tabou. Quand elle est pleine, le plus vieux mouvement sort, comme dans une file d'attente : premier entré, premier sorti.",
   "Si la liste est trop petite, on retombe dans les mêmes solutions : on fait des cycles. Si elle est trop grande, presque tout est interdit et on rate de bonnes solutions. En général, on prend une taille entre sept et vingt.",
   "Il y a une exception très importante : le critère d'aspiration. Si un mouvement interdit mène à une solution meilleure que tout ce qu'on a jamais trouvé, on l'autorise quand même. C'est logique : un nouveau record, ça ne peut pas être un retour en arrière.",
   "Autre réflexe à avoir : comme la solution courante peut devenir moins bonne, on garde toujours de côté la meilleure solution rencontrée. C'est elle qu'on rend à la fin, pas la dernière.",
   "On s'arrête après un certain nombre de tours, ou quand on ne s'améliore plus depuis longtemps, ou quand on a trouvé une solution parfaite.",
   "Enfin, le cours insiste sur une bonne organisation du code. Le moteur tabou, c'est-à-dire la boucle, la liste et l'arrêt, est générique : il marche pour n'importe quel problème. Ce qui change d'un problème à l'autre, c'est la solution de départ, la note, et la façon de fabriquer les voisins.",
   "Ce qu'il faut retenir. On prend le meilleur voisin non tabou, même s'il est moins bon. La liste tabou est une mémoire courte de mouvements. Trop petite, on fait des cycles ; trop grande, on bride l'exploration. L'aspiration autorise un mouvement tabou s'il bat le record. Et on garde toujours la meilleure solution de côté."
  ]
 },
 "edt": {
  "src": "assets/audio/edt.mp3",
  "duration": 178,
  "text": [
   "Imagine que tu es le directeur d'une école, et que tu dois faire l'emploi du temps. Il y a trois profs, qu'on appelle e un, e deux et e trois, et trois classes : g un, g deux et g trois. Chaque classe doit avoir deux cours de deux heures avec chaque prof. Ça fait six cours par classe, et dix-huit cours en tout.",
   "On a deux jours, et chaque jour quatre créneaux : huit heures, dix heures, quatorze heures et seize heures. Donc huit créneaux en tout. Et chaque prof a des moments où il n'est pas disponible.",
   "Pour résoudre ça, on réutilise la recherche tabou. Une solution, c'est simplement : pour chacun des dix-huit cours, quel créneau on lui donne.",
   "Il y a trois règles. Une classe ne peut pas avoir deux cours en même temps. Un prof ne peut pas être à deux endroits en même temps. Et un prof ne fait pas cours quand il n'est pas disponible.",
   "La note, ici, c'est le nombre de règles qu'on casse. On veut le plus petit nombre possible. Et si on arrive à zéro, bravo : l'emploi du temps est parfait, on peut s'arrêter !",
   "Pour fabriquer un voisin, on prend un cours et on le déplace sur un autre créneau. Dix-huit cours fois sept autres créneaux, ça fait cent vingt-six voisins. On peut aussi échanger les créneaux de deux cours d'une même classe.",
   "Certaines règles comptent plus que d'autres. Les règles dures doivent absolument être respectées. Les règles souples sont des préférences. Le cours dit que l'ordre des règles donne leur importance : la première peut être relâchée plus facilement que la dernière. On met donc des poids dans la note : casser une règle importante coûte plus cher.",
   "Petit piège rigolo : l'exemple d'emploi du temps du poly contient une erreur ! Le deuxième jour, de quatorze à seize heures, la classe g trois a cours avec e un, alors que e un n'est pas disponible à ce moment-là. Il faut toujours vérifier, règle par règle.",
   "Et maintenant, la question deux, celle qui tombe souvent. On dit que e deux ne peut plus faire cours de huit à dix heures. Il ne lui reste alors que quatre créneaux. Mais il doit faire six cours ! Six cours dans quatre créneaux, c'est impossible. Il n'existe aucune solution parfaite. La recherche tabou ne trouvera jamais zéro, et surtout, elle ne te dira pas que c'est impossible. C'est à toi de compter et de raisonner. Il faut alors relâcher des règles, ou ajouter des créneaux.",
   "Ce qu'il faut retenir. Dix-huit cours, huit créneaux. La note, c'est le nombre de règles cassées, et zéro veut dire parfait. Un voisin, c'est déplacer un cours. L'ordre des règles donne leur poids. Et avec e deux indisponible le matin, il y a six cours pour quatre créneaux : c'est impossible, il faut relâcher des règles."
  ]
 },
 "genetique": {
  "src": "assets/audio/genetique.mp3",
  "duration": 198,
  "text": [
   "Imagine une grande famille de lapins. Les lapins les plus rapides échappent au renard, ils ont des bébés, et les bébés héritent d'un peu de papa et d'un peu de maman. De temps en temps, un bébé naît avec une petite différence surprise. Génération après génération, les lapins deviennent de plus en plus rapides. C'est l'évolution, et c'est exactement ce que copie un algorithme génétique.",
   "Il repose sur quatre piliers. La population : il faut plusieurs individus, un lapin tout seul n'évolue pas. La diversité : les individus doivent être différents. L'hérédité : les enfants ressemblent à leurs parents. Et la sélection : les meilleurs ont plus de chances d'avoir des enfants.",
   "Un peu de vocabulaire. Un individu, ou chromosome, c'est une solution codée, par exemple une liste de zéros et de uns. Un gène, c'est une case de cette liste. La fitness, c'est la note de l'individu, et on veut la rendre la plus grande possible. Une génération, c'est un tour de l'algorithme.",
   "Le cycle se déroule ainsi. On crée une population au hasard. On donne une note à chacun. On choisit des parents. On les croise pour faire des enfants. On fait quelques mutations. On note les enfants. On choisit qui reste dans la population. Et on recommence, jusqu'à ce qu'on décide de s'arrêter.",
   "Pour choisir les parents, il y a la roulette : chacun reçoit une part de la roue proportionnelle à sa note. Avec des notes de dix, vingt, trente et quarante, les chances sont de dix, vingt, trente et quarante pour cent. Il y a aussi le tournoi : on tire quelques individus au hasard, et le meilleur gagne.",
   "Le croisement, c'est mélanger deux parents. Par exemple, on coupe les deux au même endroit et on échange les morceaux. Ça arrive souvent : entre soixante et quatre-vingt-dix pour cent du temps. La mutation, c'est changer un tout petit détail au hasard, comme inverser un bit. Elle est rare, entre un et dix pour cent, mais elle garde de la diversité.",
   "Avec l'élitisme, on recopie toujours le meilleur individu dans la génération suivante. Comme ça, on ne perd jamais le champion.",
   "Pour le voyageur de commerce, attention au piège ! Un individu est une liste de villes. Si on coupe et on recolle deux listes, une ville peut apparaître deux fois et une autre disparaître. L'individu n'est plus valable. On utilise donc un croisement spécial, appelé O X : on garde un morceau du premier parent, puis on complète avec les villes manquantes, dans l'ordre du deuxième parent. Et la note, c'est un divisé par la longueur de la tournée, pour que plus court veuille dire meilleur.",
   "Ce qu'il faut retenir. Quatre piliers : population, diversité, hérédité, sélection. Sélection par roulette ou par tournoi. Le croisement est fréquent, la mutation est rare et garde la diversité. L'élitisme protège le meilleur. Et pour le T S P, on code avec une permutation et on croise avec O X."
  ]
 },
 "sacados": {
  "src": "assets/audio/sacados.mp3",
  "duration": 170,
  "text": [
   "Imagine que tu pars en randonnée avec un sac à dos qui peut porter au maximum trente kilos. Devant toi, il y a quatre objets. Chacun a un poids et une valeur. Tu veux emporter la plus grande valeur possible, sans dépasser trente kilos. C'est le problème du sac à dos.",
   "Voici les objets du poly. L'objet un vaut sept, et pèse treize kilos. L'objet deux vaut quatre, et pèse douze kilos. L'objet trois vaut trois, et pèse huit kilos. L'objet quatre vaut trois, et pèse dix kilos.",
   "Chaque objet est soit dans le sac, soit pas dans le sac. Avec quatre objets, ça fait deux puissance quatre, donc seize possibilités. Assez peu pour toutes les vérifier à la main.",
   "Et la meilleure réponse, c'est : les objets un et deux. Valeur onze, pour vingt-cinq kilos. Retiens bien ce nombre : onze.",
   "Attention au piège ! Si tu fais le gourmand et que tu prends d'abord l'objet qui rapporte le plus par kilo, tu prends l'objet un, puis l'objet trois. Tu as vingt et un kilos, et plus rien d'autre ne rentre. Valeur dix seulement. L'astuce gourmande n'est pas la meilleure ici.",
   "Pour l'algorithme génétique, on code une solution avec des zéros et des uns : un si l'objet est dans le sac, zéro sinon. Un, un, zéro, zéro, ça veut dire : objets un et deux. C'est notre solution optimale !",
   "Avec ce codage, le croisement simple, et la mutation qui inverse un bit, marchent directement. Contrairement au voyageur de commerce, il n'y a pas de doublons à craindre.",
   "Mais il y a un souci : un enfant peut avoir un sac trop lourd. Trois solutions. La peine de mort : un sac trop lourd reçoit la note zéro. C'est simple, mais on jette des solutions presque bonnes. La pénalité : on enlève des points selon le nombre de kilos en trop. Et la réparation : on retire des objets jusqu'à ce que le sac ne soit plus trop lourd.",
   "Pourquoi le poly donne-t-il un exemple si petit ? Exprès ! On connaît la bonne réponse, onze, donc on peut vérifier que notre programme la retrouve. Ensuite seulement, on essaie avec cent ou mille objets, là où tout essayer devient impossible.",
   "Ce qu'il faut retenir. On maximise la valeur sans dépasser le poids. Dans le poly, la meilleure réponse est un, un, zéro, zéro : valeur onze, vingt-cinq kilos. Le gourmand ne trouve que dix. Le codage binaire permet le croisement simple et la mutation. Et pour un sac trop lourd : peine de mort, pénalité ou réparation."
  ]
 },
 "fourmis": {
  "src": "assets/audio/fourmis.mp3",
  "duration": 172,
  "text": [
   "As-tu déjà vu une file de fourmis qui marchent toutes sur le même chemin, jusqu'à une miette de gâteau ? Elles n'ont pas de carte, et aucune fourmi n'est le chef. Pourtant, elles trouvent le chemin le plus court. Comment font-elles ?",
   "Au début, les fourmis se promènent au hasard. Quand une fourmi trouve à manger, elle rentre à la maison en laissant derrière elle une odeur : la phéromone. Les autres fourmis aiment cette odeur. Elles suivent la piste, et la renforcent en ajoutant leur propre odeur.",
   "Sur un chemin court, les fourmis font l'aller-retour plus vite. Donc la piste courte reçoit plus d'odeur, plus vite. En plus, l'odeur s'évapore petit à petit. Les chemins longs, moins visités, sentent de moins en moins, et finissent par disparaître.",
   "Résultat : le chemin le plus court apparaît tout seul. C'est de l'intelligence collective. Le mot savant, c'est la stigmergie : on communique en laissant des traces dans l'environnement.",
   "Dans le poly, la quantité de phéromone d'une case change à chaque tour ainsi : on garde ce qui ne s'est pas évaporé, on ajoute ce que les fourmis ont déposé, et on ajoute un peu d'odeur venue des cases voisines : c'est la diffusion. Par exemple, avec deux de phéromone, dix pour cent d'évaporation, un dépôt de zéro virgule cinq et une diffusion de zéro virgule deux, on obtient deux virgule cinq.",
   "L'évaporation est très importante. Sans elle, les premières pistes, souvent mauvaises, resteraient fortes pour toujours. Elle permet d'oublier les mauvais chemins : elle sert à la diversification.",
   "Pour le voyageur de commerce, chaque fourmi construit une tournée complète, ville par ville. Pour choisir la ville suivante, elle regarde deux choses. La phéromone sur la route, qui est la mémoire de toute la colonie. Et la visibilité, qui vaut un divisé par la distance, parce qu'une ville proche est plus attirante. Deux réglages, alpha et bêta, disent quelle importance donner à chacune. Puis la fourmi tire au sort, comme avec une roulette.",
   "Quand toutes les fourmis ont fini, l'odeur s'évapore un peu partout. Puis chaque fourmi dépose de l'odeur sur sa tournée. Plus sa tournée est courte, plus elle en dépose. Les bonnes routes sont donc renforcées.",
   "Ce qu'il faut retenir. Les fourmis déposent des phéromones, et les chemins courts sont renforcés plus vite. L'évaporation fait oublier les mauvaises pistes. Le choix de la ville suivante dépend de la phéromone et de la visibilité, un sur la distance. Plus la tournée est courte, plus le dépôt est grand. Et c'est une méthode à population, où chaque fourmi construit sa propre solution."
  ]
 },
 "recuit": {
  "src": "assets/audio/recuit.mp3",
  "duration": 173,
  "text": [
   "Imagine un forgeron qui fabrique une épée. Il chauffe le métal très fort, puis il le laisse refroidir doucement. Pendant ce refroidissement lent, les petits atomes du métal ont le temps de bien se ranger, et le métal devient solide et parfait. Si on le plongeait d'un coup dans l'eau froide, les atomes resteraient en désordre. C'est cette idée qu'utilise le recuit simulé.",
   "Dans notre algorithme, l'énergie du métal, c'est la note de la solution, qu'on veut rendre la plus petite possible. Et la température, c'est notre tolérance aux mauvais choix.",
   "Voilà comment ça marche. On part d'une solution, avec une température élevée. On tire un voisin au hasard. S'il est meilleur, on le prend toujours. S'il est moins bon, on peut quand même le prendre, avec une certaine chance. Cette chance vaut : e puissance moins delta E sur T. Delta E, c'est de combien le voisin est moins bon. T, c'est la température. C'est la règle de Metropolis.",
   "Ce qu'il faut comprendre : plus le voisin est mauvais, moins on a de chances de l'accepter. Et plus il fait chaud, plus on accepte facilement. Par exemple, pour un voisin moins bon de dix : à une température de cent, on l'accepte environ quatre-vingt-dix fois sur cent. À une température de dix, environ trente-sept fois sur cent. Et à une température de un, presque jamais.",
   "Au début, quand il fait chaud, on se promène un peu partout : c'est l'exploration. À la fin, quand il fait froid, on ne fait plus que descendre : c'est l'exploitation.",
   "Pour refroidir, on fait plusieurs essais à chaque température : c'est un palier. Puis on multiplie la température par un nombre, alpha, compris entre zéro virgule huit et zéro virgule quatre-vingt-dix-neuf. Plus alpha est proche de un, plus on refroidit lentement : le résultat est meilleur, mais c'est plus long. On s'arrête quand la température est presque nulle.",
   "Et comme toujours, on garde de côté la meilleure solution jamais trouvée.",
   "Petite comparaison qui tombe souvent à l'examen. Le recuit tire un seul voisin au hasard, et il n'a pas de mémoire. La recherche tabou regarde tous les voisins et prend le meilleur, et elle a une mémoire : la liste tabou. Mais les deux acceptent parfois une solution moins bonne, pour sortir des creux.",
   "Ce qu'il faut retenir. Le recuit s'inspire du refroidissement lent des métaux. Un voisin meilleur est toujours accepté ; un voisin moins bon est accepté avec la chance e puissance moins delta E sur T. Quand il fait chaud, on explore ; quand il fait froid, on exploite. On refroidit en multipliant par alpha. Et on garde toujours la meilleure solution."
  ]
 },
 "hongrois": {
  "src": "assets/audio/hongrois.mp3",
  "duration": 182,
  "text": [
   "Imagine que tu es le chef d'un atelier. Tu as cinq tâches à faire et cinq machines. Chaque machine fait une seule tâche, et chaque tâche va sur une seule machine. Mais selon la machine, une tâche coûte plus ou moins cher. Tu veux que le coût total soit le plus petit possible. C'est le problème d'affectation.",
   "Si on essayait toutes les possibilités, pour cinq tâches, il y en aurait cent vingt. Pour vingt tâches, des milliards de milliards. Heureusement, il existe une méthode maligne : l'algorithme hongrois.",
   "Retiens bien ceci : l'algorithme hongrois n'est pas une métaheuristique. C'est une méthode exacte. Il trouve à coup sûr la meilleure réponse, et rapidement : on dit qu'il est en n au cube.",
   "Son secret est tout simple. Si tu enlèves le même nombre à toute une ligne du tableau des coûts, la meilleure affectation ne change pas, parce que chaque affectation utilise exactement une case par ligne. C'est pareil pour une colonne. Alors on enlève des nombres pour faire apparaître des zéros. Et quand on arrive à choisir un zéro dans chaque ligne et dans chaque colonne, on a gagné.",
   "Voici les étapes. Un : dans chaque ligne, on enlève le plus petit nombre de la ligne. Deux : dans chaque colonne, on enlève le plus petit nombre de la colonne. Trois : on barre tous les zéros avec le moins de traits possible, des lignes ou des colonnes. Quatre : s'il faut autant de traits qu'il y a de lignes, c'est fini, on peut choisir nos zéros. Sinon, étape cinq : on cherche le plus petit nombre qui n'est pas barré. On l'enlève à toutes les cases non barrées, et on l'ajoute aux cases barrées deux fois, là où deux traits se croisent. Les cases barrées une seule fois ne bougent pas. Puis on retourne à l'étape trois.",
   "Dans l'exercice sept, après les réductions, on arrive à barrer tous les zéros avec seulement quatre traits, alors qu'il en faudrait cinq. Le plus petit nombre non barré vaut cinq. Après l'ajustement, on trouve cinq zéros bien placés. Le résultat : la tâche un va sur la machine un, la tâche deux sur la machine trois, la tâche trois sur la machine quatre, la tâche quatre sur la machine deux, et la tâche cinq sur la machine cinq. Coût total minimal : vingt-neuf.",
   "Deux astuces encore. Si on veut le plus grand gain au lieu du plus petit coût, on remplace chaque nombre par : le plus grand nombre du tableau, moins ce nombre. Puis on minimise. Et si le tableau n'est pas carré, on ajoute des lignes ou des colonnes imaginaires, remplies de zéros.",
   "Ce qu'il faut retenir. Le hongrois est exact et rapide : ce n'est pas une métaheuristique. On réduit les lignes, puis les colonnes, on barre les zéros avec le moins de traits possible, et on ajuste avec le plus petit nombre non barré. Et pour l'exercice sept, le coût minimal est vingt-neuf."
  ]
 },
 "tournoi": {
  "src": "assets/audio/tournoi.mp3",
  "duration": 152,
  "text": [
   "Imagine que tu organises un tournoi de foot entre plusieurs équipes. Chaque équipe doit jouer une fois contre chacune des autres. C'est un tournoi toutes rondes.",
   "Combien de matchs ? Avec n équipes, il y a n fois n moins un, divisé par deux, matchs. Avec six équipes : six fois cinq, divisé par deux, ça fait quinze matchs.",
   "Combien de journées ? Si le nombre d'équipes est pair, toutes les équipes jouent à chaque journée, et il faut n moins une journées. Six équipes, cinq journées, avec trois matchs par journée. Si le nombre d'équipes est impair, il y a toujours une équipe qui se repose. On ajoute une équipe imaginaire, et celle qui joue contre elle est au repos. Il faut alors n journées.",
   "Il existe une jolie astuce pour faire un calendrier sans problème : la méthode du cercle. On place les équipes autour d'un cercle. On garde la première équipe à sa place, et on fait tourner toutes les autres d'un cran à chaque journée. Ça donne un calendrier sans conflit. C'est une excellente solution de départ.",
   "Ensuite, on améliore le calendrier avec la recherche tabou. La solution, c'est la journée de chaque match. La note compte les problèmes. Une équipe qui joue deux fois le même jour, c'est très grave, alors on lui donne un gros poids. On peut aussi compter les déséquilibres, comme une équipe qui joue trop souvent à domicile, ou deux matchs à domicile d'affilée.",
   "Pour fabriquer un voisin, on déplace un match vers une autre journée, ou on échange deux matchs, ou deux journées entières. La liste tabou garde les matchs qu'on vient de déplacer, pour ne pas revenir sur des calendriers déjà essayés. On s'arrête quand il n'y a plus aucun problème, ou quand on ne progresse plus.",
   "Et voici le message important de cet exercice : on utilise exactement le même moteur de recherche tabou que pour le voyageur de commerce et pour l'emploi du temps. Seules trois choses changent : la façon d'écrire une solution, la note, et les voisins. C'est tout l'intérêt d'un code générique.",
   "Ce qu'il faut retenir. Il y a n fois n moins un sur deux matchs. Avec un nombre pair d'équipes, n moins une journées ; avec un nombre impair, n journées et une équipe au repos à chaque fois. La méthode du cercle donne un bon calendrier de départ. Et le même moteur tabou sert pour tous les problèmes."
  ]
 },
 "synthese": {
  "src": "assets/audio/synthese.mp3",
  "duration": 190,
  "text": [
   "Pour finir, imagine une nuée d'oiseaux qui cherche le meilleur coin pour manger. Chaque oiseau continue un peu dans sa direction, se souvient du meilleur endroit qu'il a trouvé lui-même, et regarde aussi le meilleur endroit trouvé par tout le groupe. C'est l'optimisation par essaims particulaires.",
   "Chaque oiseau, qu'on appelle une particule, a une position et une vitesse. Sa nouvelle vitesse mélange trois envies. L'inertie : continuer tout droit. Le souvenir personnel : revenir vers son meilleur endroit, qu'on appelle p best. Et l'envie sociale : aller vers le meilleur endroit du groupe, qu'on appelle g best. Cette méthode marche surtout pour des nombres à virgule, ce qu'on appelle des problèmes continus.",
   "Maintenant, faisons le tour de toutes les méthodes, comme des petites cartes d'identité.",
   "La recherche tabou : inspirée de la mémoire. Une seule solution. Elle prend le meilleur voisin non interdit, même s'il est moins bon, et se souvient grâce à la liste tabou.",
   "Le recuit simulé : inspiré du métal qui refroidit. Une seule solution. Il tire un voisin au hasard, et accepte parfois un moins bon, selon la température. Il n'a pas de mémoire.",
   "L'algorithme génétique : inspiré de l'évolution. Une population. Il utilise la sélection, le croisement et la mutation.",
   "Les fourmis : une population, et leur mémoire, ce sont les phéromones, qui se déposent et s'évaporent.",
   "Les essaims : une population, et chaque particule se souvient de p best et de g best.",
   "Et l'algorithme hongrois, lui, est à part : c'est une méthode exacte, pas une métaheuristique.",
   "Pour résoudre un problème avec une métaheuristique, suis toujours la même recette. Un : décide comment écrire une solution. Deux : écris la note, et décide si on la veut grande ou petite. Trois : gère les règles, avec une bonne écriture, des pénalités ou une réparation. Quatre : définis les voisins, ou le croisement et la mutation. Cinq : choisis une solution de départ. Six : règle les paramètres, et quand s'arrêter. Sept : vérifie sur un petit exemple dont tu connais la réponse.",
   "Et voici les pièges à éviter à l'examen. Le recuit n'accepte pas toujours les mauvaises solutions : seulement avec une certaine chance. En tabou, n'oublie pas l'aspiration, et range des mouvements, pas des solutions entières. Ne fais pas un croisement simple sur une liste de villes : ça crée des doublons. Ne range pas le hongrois parmi les métaheuristiques. L'évaporation sert à explorer, le dépôt sert à creuser. Et rends toujours la meilleure solution trouvée, pas la dernière.",
   "Ce qu'il faut retenir. Une métaheuristique trouve de très bonnes solutions, mais ne garantit pas la meilleure. Le hongrois, lui, la garantit. Bonne révision, et bon courage pour l'examen !"
  ]
 }
};
