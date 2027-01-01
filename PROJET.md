# Calculîles · la chasse au trésor des maths

Mini-jeu web pour apprendre les maths du collège (5e → 4e → 3e), construit sur le moteur commun **Archipel** (dépôt `ebann/Archipel`, copié dans `moteur/`).
Joueuse visée : une fille de 12 ans, qui pourra y jouer jusqu'en 3e.

La clé de sauvegarde (`calculiles.v1`) et le nom du cache hors-ligne (`calculiles-*`) sont propres au jeu : ArchiPerles est publié sur la même origine `ebann.github.io` et partage donc le même stockage local et les mêmes caches.

---

## 1. Thème et ton

- **Chasse au trésor**, exploration d'un archipel. Pas de forbans ni de sabres.
- Style **kawaii** : or, bijoux, pierres précieuses, couleurs douces, animations rebondies.
- La joueuse est une petite exploratrice. Chaque île cache un trésor ; chaque exercice réussi révèle un **morceau de la carte au trésor**.
- **Boss** de chaque île = un **coffre à digicode** : la bonne réponse est le code ; le coffre s'ouvre et libère des pierres brutes.

### Mascotte
**Pépite**, une petite pépite d'or, toute bosselée, avec des yeux et des joues roses.

Elle se présente en 3 bulles à la première visite, puis demande le prénom.

Son dessin vit dans `pepite` (`game.js`). `VISAGES` contient ses quatre humeurs : `normal`, `happy`, `sad` et `oh`. En pion sur la carte et le chemin, elle porte un contour blanc.

### Récompenses
| ArchiPerles | Calculîles |
|---|---|
| ★ étoiles | 🪙 pièces d'or (toujours 3 par exercice) |
| 👑 couronne du boss | 👑 diadème (`crowns` dans la sauvegarde) |
| 💎 coffret (atomes, molécules, réactions) | 💍 **écrin à bijoux** : une pierre par notion maîtrisée, ramassée brute, puis taillée et sertie en gagnant ses défis |

---

## 2. Les îles

Une île par grand domaine du programme. Dans chaque île, les **étapes montent de la 5e à la 3e**, et l'aide diminue d'étape en étape. Le boss de chaque île est un défi de niveau 3e, avec chrono.

| Île | Domaine | Étape 5e | Étape 4e | Étape 3e | Trésor |
|---|---|---|---|---|---|
| 💎 La Crique des Nombres | nombres | relatifs (+ et −), fractions (comparer, + et −), priorités, multiples et diviseurs, carrés et cubes | relatifs et fractions (× et ÷), puissances d'exposant positif, racine carrée (définition, encadrement) | fractions irréductibles, facteurs premiers, exposants négatifs et notation scientifique, équations x² = a | rubis |
| 🗿 Les Ruines des Lettres | calcul littéral | motifs, formules, écrire et remplacer une lettre, réduire, développer et factoriser avec des nombres simples, tester une égalité, équations ax = c et x + b = c | développer, factoriser, équations ax + b = c et ax + b = cx + d | double distributivité, identités remarquables, équations produit nul, inéquations | émeraudes |
| ⚖️ Le Marché des Proportions | proportions, fonctions | proportionnalité, pourcentages, échelles, vitesse moyenne, tableaux de valeurs, formules simples écrites avec des mots, graphiques faits de points | ratios, quatrième proportionnelle, hausses et baisses en %, formules avec une lettre et courbes d'une grandeur en fonction d'une autre | image et antécédent, fonctions linéaires et affines | saphirs |
| 📐 Les Pyramides des Formes | géométrie | repérage, angles et parallèles, triangles, symétrie centrale, parallélogrammes, aires, volumes et unités | Pythagore, droite des milieux, translations, pyramides et cônes | Thalès, trigonométrie (cosinus, sinus, tangente), vecteurs, boule | diamants |
| 🎡 La Fête du Hasard | données, hasard | diagrammes en barres et circulaires, effectifs, fréquences, moyenne, issues et évènements, premières probabilités, expériences répétées | moyenne pondérée, médiane, étendue, probabilités (évènement contraire, deux épreuves) | quartiles, boites à moustaches, probabilités (réunion et intersection) | améthystes |
| 🗼 Le Phare des Algorithmes (bonus) | algorithmique | blocs façon Scratch à remettre dans l'ordre, boucles « répéter n fois », lire une donnée saisie, calculs en blocs | conditions, variables | conditions composées, boucles « répéter jusqu'à » | le collier final |

Le tableau suit le [programme de mathématiques du cycle 4](https://www.education.gouv.fr/bo/2026/Hebdo10/MENE2602912A) (annexe 2, Bulletin officiel n° 10 du 5 mars 2026) pour les trois classes. Une notion absente du programme n'y entre pas : ni PGCD, ni homothéties.

### Notions de la Crique, étape 5e

À revoir (rubrique « Automatismes » du programme) :
- Fractions égales.
- Fraction simple d'une quantité.
- Fraction lue sur une droite graduée, ou écrite comme un entier plus une fraction plus petite que 1.
- Fractions simples en écriture décimale.

Nombres relatifs :
- Reconnaitre un nombre positif ou négatif, dans une température ou une altitude par exemple.
- Trouver l'opposé et la valeur absolue d'un nombre.
- Lire et placer un relatif sur une droite graduée.
- Comparer et ranger des relatifs, entiers ou décimaux.
- Additionner deux relatifs, puis plusieurs.
- Soustraire un relatif.
- Enchainer additions et soustractions, et enlever les parenthèses inutiles.

Fractions :
- Comparer deux fractions.
- Additionner et soustraire des fractions, même de dénominateurs différents.

Opérations :
- Diviser par un nombre décimal.
- Respecter les priorités et les parenthèses.
- Écrire un problème ou un programme de calcul en une seule expression.
- Nommer un calcul : somme ou produit, termes ou facteurs.
- Utiliser la distributivité sur des nombres.
- Utiliser multiples et diviseurs, et les critères de divisibilité par 3 et par 9.

Carrés et cubes :
- Lire et écrire une puissance 2 ou 3.
- Connaitre les carrés de 0 à 12 et le cube de 10.
- Calculer une expression qui contient un carré ou un cube.

Pas en 5e : multiplier ou diviser des relatifs, multiplier ou diviser des fractions (4e).

### Notions des Ruines, étape 5e

- Continuer un motif, et trouver une étape lointaine.
- Utiliser une formule, puis écrire une expression avec une lettre.
- Remplacer une lettre par sa valeur, avec un carré aussi.
- Dire si une expression est une somme ou un produit.
- Réduire une expression.
- Développer (« distribuer ») et factoriser (« mettre en facteur »), avec des nombres simples : le programme de 5e le demande.
- Tester si une égalité est vraie.
- Trouver x dans x + b = c et ax = c, en défaisant l'opération. Les fiches disent « la soustraction défait l'addition », jamais « on passe de l'autre côté ».
- Mettre un problème en équation.

Pas en 5e : les équations ax + b = c (4e).

### Notions du Marché, étape 5e

- Passer d'une quantité à une autre avec × 2, × 3 ou une addition.
- Reconnaitre une situation proportionnelle, dans une phrase ou dans des prix affichés.
- Passer par la valeur pour 1, puis utiliser le coefficient.
- Prendre un pourcentage d'un nombre, et trouver un pourcentage.
- Utiliser l'échelle d'une carte, dans les deux sens.
- Calculer une vitesse moyenne ou une distance, avec des demi-heures aussi.
- Remplir un tableau de valeurs avec une formule simple, et reconnaitre la bonne formule. Le programme de 5e le demande déjà. L'île s'ouvre en même temps que les Ruines : la formule s'écrit avec des mots (prix = 5 + 2 × tours), jamais avec une lettre.
- Lire et placer un point dans un graphique.
- Reconnaitre la proportionnalité sur un graphique : les points sont alignés avec 0.

Les nombres tombent juste et se calculent de tête : aucune question ne demande de produit en croix.

Pas en 5e : la quatrième proportionnelle, les ratios, les hausses et les baisses en % (4e), les fonctions linéaires (3e).

### Notions des Pyramides, étape 5e

- Lire et placer un point avec ses deux coordonnées, abscisse d'abord.
- Trouver l'image d'un point par un demi-tour (symétrie centrale) : le centre est le milieu.
- Reconnaitre des angles alternes-internes et correspondants, et dire si deux droites sont parallèles.
- Utiliser la somme des angles d'un triangle, et voir pourquoi elle fait 180°.
- Placer une hauteur et une médiane, et calculer l'aire d'un triangle.
- Compléter un parallélogramme avec ses côtés opposés ou ses diagonales, et reconnaitre un rectangle, un losange ou un carré.
- Calculer l'aire d'un parallélogramme et celle d'un disque.
- Calculer le volume d'un pavé droit, d'un prisme droit et d'un cylindre.
- Convertir des mètres cubes en litres.

π vaut toujours 3,14, et l'énoncé le dit. Une figure est à la bonne mesure : ses angles et ses longueurs sont ceux de l'énoncé. Seule exception : un solide dessiné en perspective.

Pas en 5e : le théorème de Pythagore, la droite des milieux, les translations, les pyramides et les cônes (4e).

### Notions de la Fête, étape 5e

- Lire un diagramme en barres : d'abord ce que vaut une graduation, puis la hauteur de la barre.
- Compter des effectifs, et retrouver un effectif qui manque.
- Calculer une fréquence en fraction, en nombre décimal ou en %, et comparer deux fréquences dont les totaux sont différents.
- Lire un diagramme circulaire, et trouver l'angle d'une part.
- Calculer une moyenne comme un partage égal, et retrouver un total à partir d'une moyenne.
- Nommer les issues d'une expérience, et compter celles qui réalisent un évènement.
- Placer une probabilité entre impossible (0) et certain (1), et comparer des chances.
- Calculer une probabilité quand toutes les issues ont la même chance.
- Répéter une expérience : la fréquence dit ce qui est arrivé, la probabilité ne change pas.

Une probabilité suppose des chances égales, et l'énoncé le dit : « équilibré », « secteurs égaux », « au hasard ». Jamais d'argent, de mise ni de gain : on gagne des billes, des tickets de manège ou des ours en peluche.

Pas en 5e : la moyenne pondérée, la médiane, l'étendue et les expériences à deux épreuves (4e). On ne demande donc jamais la moyenne d'un diagramme ou d'un tableau d'effectifs.

### Notions du Phare, étape 5e

- Ranger des instructions dans l'ordre.
- Tourner à droite ou à gauche : la droite de Pépite, pas celle de la joueuse.
- Prévoir où mène un programme.
- Répéter une instruction, puis plusieurs, un nombre de fois connu.
- Changer un nombre d'un programme pour changer son résultat.
- Reconnaitre l'entrée et la sortie. Le mot « réponse » contient ce qu'on a tapé : on le lit, on ne le change jamais.
- Calculer un bloc emboité, et choisir le bloc qui traduit une formule.

Une lanterne du phare s'allume aux questions A01, A02, A03, A11 et A13. A20 allume la grande lampe. Un décor de `blocs` ne montre rien qui ressemble à un obstacle : seuls les rochers arrêtent Pépite.

Pas en 5e : créer ou modifier une variable, les conditions (4e), « répéter jusqu'à » (3e).

### Classe à l'accueil

L'accueil demande le prénom, pas la classe : tout le monde commence en 5e.

### Types d'exercices pensés pour le thème
- **Équations** : une balance de bijoux.
- **Relatifs** : un sentier gradué qui monte et descend dans la grotte.
- **Fractions** : partager les pièces d'or entre amis.
- **Coordonnées** : placer le « X » du trésor sur la carte.
- **Calcul mental** : le chrono du boss.
- **Premières fractions** : guidage pas à pas (comme la 1re fabrication d'atome d'ArchiPerles).
- **Boss** : taper le code du coffre avant la fin du chrono.

---

## 3. Le moteur et le jeu

Le jeu tourne sur **Archipel**, le moteur commun, copié dans `moteur/`. Son contrat est dans [moteur/MOTEUR.md](moteur/MOTEUR.md), la façon de le mettre à jour dans [CONTRIBUTING.md](CONTRIBUTING.md).

Le moteur fait : la carte et le brouillard, le chemin d'une île, l'écran d'exercice, les pièces, le boss, l'aide, les tutos, la victoire, les sons, la sauvegarde, l'accueil et le prénom, le hors-ligne et la mise à jour.

Le jeu apporte, dans `game.js` :

- **Les dessins** : la carte en parchemin aux bords abîmés (`DESSIN_CARTE`, `parchemin`), à l'encre (`ENCRE`), avec boussole et galion. Une île ouverte est en couleurs, une île fermée reste couleur papier. Routes en tirets rouges, pâles vers une île fermée ; X rouge sur la dernière île ; noms sur des rubans. Et Pépite (`pepite`).
- **Le contrat** (`Archipel.create`) : les textes, les couleurs, les tutos et les `hooks`.
- **L'écrin** : les pierres (`pierre`), `gagnePierres`, la fiche (`openCoffret`) et les défis (`startDefi`, `winDefi`). `decouverte` dit au moteur quoi montrer pour une nouvelle pierre.
- **`selfTest`** : les vérifications propres au jeu, en plus de celles du moteur.

Règles du jeu à connaître :

- **Pièces** : 3 − indice payant − (2 erreurs ou plus), minimum 1. Dans la sauvegarde, elles s'appellent `stars`.
- **Boss** : un chrono, un diadème, jamais de défaite.
- **Une île dont l'étape `after` n'a pas encore de question** garde sa route, pâle : `levels.js` lui donne `from`, l'île de départ.
- **Mise à jour** : **changer `CACHE` de `sw.js` à chaque publication**, c'est ce qui la signale. La progression reste. Une sauvegarde illisible est copiée dans `calculiles.v1.secours`.
- **`style.css`** se charge après `moteur/archipel.css` et le corrige : une règle commune aux jeux n'y est pas répétée.
- **Debug** 🐞 visible seulement en localhost : tout marquer comme réalisé. `?all` dans l'URL ouvre tout.

## 4. Les îles et les questions dans le code

- `levels.js` contient les notions (`NOTIONS`), les questions (`QUESTIONS`), les îles (`ISLANDS`) et les étapes (`STAGES` : `5e`, `4e`, `3e`).
- L'id d'une étape est `<île>-<classe>` (`nombres-5e`), celui d'une question `<île>-<classe>-<numéro>` (`nombres-5e-01`).
- Chaque question a un `code` court, une lettre et deux chiffres, affiché en haut de l'écran pour la nommer dans un signalement. La lettre est celle de l'île (N, L, P, F, H, A). Les défis prennent D, un code par recette : D01 à D99 et D600 à D699 pour la Crique des Nombres, puis trois chiffres et une centaine par île (D100 à D199 pour les Ruines des Lettres, D200 à D299 pour le Marché des Proportions, D300 à D399 pour les Pyramides des Formes, D400 à D499 pour la Fête du Hasard, D500 à D599 pour le Phare des Algorithmes). Un code est permanent et jamais réutilisé.
- Une île s'ouvre quand l'étape `after` est finie. Une île sans question reste sous les nuages, même avec `?all`.
- Le boss est la dernière question de l'étape 3e. Une île sans étape 3e n'a pas de boss.
- Un boss est une question `nombre` dont la réponse est un entier positif : `selfTest` signale les autres. `types/nombre.js` montre un coffre et un digicode, avec une case par chiffre à l'écran et un voyant : rouge si le code est faux, vert s'il est bon. Le digicode n'a que des chiffres.
- `coffre: true` donne le même coffre à une question `nombre` ordinaire : ni chrono, ni diadème, ni 👑 sur le chemin.
- Le total affiché ne compte que les questions qui existent.
- Une notion : `{ id, ile, nom, coupe, teinte, fiche, exemple }`. Son id est permanent. La fiche tient en deux ou trois phrases, avec un exemple résolu. Chaque question porte `notion: '<id>'`.
- La première question d'une notion se manipule ou part d'une scène dessinée. Un choix ou un calcul convient quand aucun geste ne s'y prête.
- `RAPPELS` range le rappel des notions dont toutes les questions prennent le même.
- Une lettre qui tient la place d'un nombre s'écrit en italique, pour ne pas confondre x et ×. `calcul('3n + 2')` le fait seul ; dans une phrase, on écrit `<i>n</i>`. Un nom de question ou de notion et un `fact` n'acceptent pas de HTML : la lettre y reste droite.
- Les dessins de la Crique sont dans `dessins.js`. Ceux de chaque autre île ont leur fichier et leur style dans `dessins/` (`lettres`, `proportions`, `formes`, `hasard` et `algo`, en `.js` et en `.css`) : ils complètent `DESSINS.table` avec les petites fonctions de `DESSINS.aides`.
- Quand toutes les questions d'une notion sont réussies, sa pierre est notée dans `save.collection`. L'écrin écrit le nom de la notion sous la pierre. Elle ne se perd jamais, même si la notion reçoit d'autres questions.
- Chaque notion a sa pierre : `coupe` donne la forme, `teinte` la couleur (`#rrggbb`). Une coupe ne sert qu'une fois par île, et les teintes d'une île restent dans la même famille. `PIERRES` donne le nom de la pierre de chaque île (des topazes pour le Phare).
- Une pierre a trois états, notés dans `save.collection[<notion>]` : 1 brute, 2 taillée, 3 sertie. L'état ne baisse jamais. Le jeu emploie partout ces trois mots (`ETATS`).
- On ne ramasse que des pierres brutes. À chaque état, la pierre grossit et s'embellit (`pierre`, dans `game.js`) :
  - brute : petite et abîmée. `BRUTES` donne à chaque coupe sa propre forme : galet, éclat, cristal cassé, gangue fendue… ;
  - taillée : plus grosse, avec des facettes nettes (`COUPES` et `DESSINS`) ;
  - sertie : polie, montée sur un pendentif en or (`monture`), avec des reflets, dans un étui de velours.
- Une pierre grossit et s'embellit aussi avec l'avancement dans le niveau (`AVANCEMENT`) : la première est terne et très fêlée, la dernière plus grosse, plus vive et plus nette. Le rang vient de l'ordre des questions : rien à régler dans une nouvelle île.
- `TAILLES` donne la plus petite et la plus grosse pierre de chaque état. La plus belle pierre d'un état reste plus petite et moins belle que la première de l'état suivant.
- Une pierre sans défi est ramassée telle quelle : le jeu ne parle ni de son état, ni d'un défi à venir.
- `selfTest` signale une question ou un défi mal écrit, un code absent ou en double, une question rangée dans aucune île ou dans deux, sans notion ou de notion inconnue, une notion sans question, et une pierre sans dessin ou déjà prise dans l'île.
- Dans `game.js` : `MAP` et `LINKS` placent les îles, `DECOR` dessine leur décor sur la carte, `PATH_DECO` celui de leur chemin. Le nom et le décor d'une île ont toujours un rapport avec ses maths.

### Les défis

- La taille ne s'apprend qu'à la quatrième pierre (`AVANT_TAILLE`, dans `game.js`) : avant, ni proposition ni défi.
- Le chemin fait découvrir une notion et donne la pierre brute. Le défi moyen la taille, le défi difficile la polit et la sertit.
- Ils se lancent depuis la fiche de la pierre, dans l'écrin. La fiche dit quoi faire (`SUITES`). Dès qu'on gagne une pierre brute ou taillée, le jeu propose le défi suivant, maintenant ou plus tard, et attend la réponse (`decouverte`). Ils sont facultatifs et ne bloquent rien. Le difficile s'ouvre quand la pierre est taillée.
- Un défi se gagne avec une bonne réponse du premier coup, sans indice (`SERIE`). Le rappel est permis. Une question ratée se termine, ne compte pas, et une autre arrive.
- Les défis ne donnent pas de pièces : les pièces récompensent la justesse sur le chemin, la pierre montre la maîtrise.
- `window.DEFIS` range les recettes par notion puis par niveau (`moyen`, `difficile`). `defis.js` (D01 à D21) et `defis/nombres.js` (D600 à D683) contiennent celles de la Crique des Nombres, et `defis.js` les outils communs (`window.OUTILS_DEFIS`). Chaque autre île a son fichier dans `defis/`, chargé après `defis.js` et avant `game.js`, et ajouté à `FILES` dans `sw.js`. Une recette tire ses nombres au hasard et renvoie une question. Il en faut au moins 3 par niveau, toutes différentes : une série les utilise toutes avant d'en reprendre une.
- L'énoncé ne donne jamais la méthode. Moyen : le même savoir, sans dessin, sauf une figure qui fait partie de l'énoncé, comme un tableau ou un graphique à lire. Difficile : à l'envers, ou en plusieurs étapes.
- Le titre et le rappel viennent de la notion. Le type est `nombre`, sauf mention.
- Dans `defis/formes.js`, `figure(code, haut, lu, contenu)` trace une figure avec les nombres tirés, à la bonne échelle et avec ses vrais angles. Elle prend dans `DESSINS.table` la place de la précédente du même défi, sous le nom `defi-<code>`. `lu` est ce que dit un lecteur d'écran. `defis/hasard.js` fait de même pour ses dés, ses disques, ses roues et ses sacs de billes, et `defis/nombres.js` pour ses droites graduées, où seuls deux nombres sont écrits.
- Dans `defis/algo.js`, `range(texte, modele, indices, { regards, rochers, enTrop })` tire un défi `blocs` à ranger. `modele()` tire un programme ; Pépite part au hasard et le X est là où il l'emmène. On retire si elle sort de la grille ou repasse par le départ ou le X, si un programme plus court suffit, si la réserve est déjà dans un ordre juste, ou si les rochers ne barrent aucun autre chemin. `solutions` (`programme.js`) le vérifie à chaque tirage.
- « Plus à droite » et « plus bas » se lisent sur la carte ; « tourner à droite » dans un bloc, c'est la droite de Pépite. Un nombre caché ou à changer est entouré dans le programme (`'entoure'`).
- Les fichiers de `defis/` prennent `mesures` et `formes` dans `OUTILS_DEFIS` : un nombre reste collé à son unité, et `nombre` et `choix` écrivent les deux formes de question.
- Un défi `choix` mélange ses choix à chaque tirage, et `ok` suit la bonne réponse. Un choix faux peut avoir son message (`pieges`) : dans `defis/nombres.js`, chacun en a un.
- Un piège égal à la bonne réponse est ignoré. Un piège à virgule ne sert que si le pavé a la touche `,`. Dans `defis/nombres.js`, `defis/formes.js` et `defis/algo.js`, un piège négatif ne sert que si le pavé a la touche `-`. Calculer les décimaux en dixièmes entiers, et diviser à la fin. Un piège en fraction s'écrit avec `fraction(n, d)` (`OUTILS_DEFIS`), qui simplifie : il ne sert que si le pavé a la touche `/`.
- Une lettre qui remplace un nombre s'écrit en italique, dans l'énoncé comme dans les choix. Dans le Marché des Proportions, une formule s'écrit avec des mots : prix = 5 + 2 × tours.
- Toutes les notions de l'étape 5e des six îles ont leurs défis.
- Fête du Hasard : ni argent, ni mise. Une probabilité suppose des chances égales, et l'énoncé le dit (« équilibré », « secteurs égaux », « au hasard »). Dans `defis/hasard.js`, `quotient` pose une question dont la réponse est une fraction : le pavé a `/` et `,`, et une valeur arrondie ou un pourcentage ont leur message.

## 5. Plan de travail conseillé

1. **Les types d'exercices** se branchent tous de la même façon. Un type = un fichier dans `types/`, chargé entre `moteur/archipel.js` et `game.js` dans `index.html`, et ajouté à `FILES` dans `sw.js` :
   ```js
   window.TYPES.monType = jeu => ({
     icone,             // emoji de la pierre sur le chemin
     label(q),          // texte sous la pierre
     build(zone, q),    // dessine l'exercice dans la zone de jeu (#exercice)
     check(),           // → { ok, msg, neutre } ; msg = ce que dit la mascotte
     rappel(q),         // → { t, x, h } pour la fenêtre 💡 : titre, dessin, liste de phrases
     hint(step),        // → le texte de l'indice numéro step, à partir de 0
     winText(q),        // la réponse, en une ligne, dans la fenêtre de victoire
     winScene(q),       // le dessin de la fenêtre de victoire
     tuto,              // 1 ou 2 bulles, au format des tutos du moteur
     verifie(q),        // → un message d'erreur si la question est fausse, sinon null
   });
   ```
   - `jeu` contient `$`, `$$`, `say`, `Sound`, `FX`, `shake`, `esc` et `etat()`, l'état de la question en cours (`q`, `busy`, `wrong`…). Rien d'autre ne passe par des variables globales.
   - `check` renvoie `neutre: true` quand la réponse n'est pas acceptée mais ne compte pas comme une erreur (rien de choisi, saisie incomplète…).
   - Le moteur garde ce qui est commun : erreurs, sons, étoiles, boss, sauvegarde, tuto, victoire.
   - Le 1er appui sur 💡 ouvre `rappel` (gratuit). Les suivants appellent `hint` : ils coûtent une étoile en tout. `step` continue de monter : après le dernier indice, le type redonne le dernier.
   - `selfTest` appelle `verifie` sur chaque question.
   - Exemple : `types/choix.js`. Une question : `{ id, type: 'choix', name, texte, choix: […], ok: <indice>, indices: […], rappel, pieges, dessin, fact }`. `pieges: { '<choix faux>': '<message>' }` explique une erreur. Avec `multi: true` et `ok: [<indices>]`, on touche toutes les bonnes réponses. Les textes acceptent du HTML, sauf `fact`.
   - Type `nombre` (`types/nombre.js`) : on tape la réponse sur un pavé, ou au clavier d'un ordinateur. Une question : `{ id, type: 'nombre', name, texte, rep, unite, irreductible, touches, indices, rappel, pieges, dessin, coffre, fact }`.
     - `rep` : `'12'`, `'-3,5'` ou `'3/4'`. Toute écriture égale est acceptée ; avec `irreductible: true`, il faut la plus simple.
     - `touches: ',-/'` ajoute au pavé la virgule, le moins ou la barre de fraction. Chiffres seuls par défaut.
     - `pieges: { '<réponse fausse>': '<message>' }` : le message de la mascotte pour une erreur classique.
   - `types/saisie.js` (`window.SAISIE`) n'est pas un type : il lit et compare les nombres, dessine le pavé et écoute le clavier. `nombre` et `tableau` s'en servent ; `balance` lui prend le clavier.
   - Type `tableau` (`types/tableau.js`) : on remplit les cases vides, ✓ les vérifie toutes d'un coup. Une question : `{ id, type: 'tableau', name, texte, lignes, touches, pieges, dessin, indices, rappel, fact }`.
     - `lignes: [['Pommes', '2', '4'], ['Prix (pièces)', '3', '?6']]` : la première case d'une ligne est son titre ; `'?6'` est une case vide dont la réponse est 6. 2 ou 3 lignes, de 3 à 6 colonnes titres compris, de 1 à 3 cases vides, 5 caractères au plus par réponse.
     - `pieges: { '1,2': { '5': '<message>' } }` : ligne 1, colonne 2, comptées à partir de 0, titre compris.
     - Une case juste devient verte et ne bouge plus. Une case rouge restée telle quelle ne compte pas deux fois.
     - Sur téléphone, le dessin est limité à 90 px de haut pendant l'exercice, 62 px avec trois lignes.
   - Type `balance` (`types/balance.js`) : une équation à résoudre en gardant deux plateaux en équilibre. Une question : `{ id, type: 'balance', name, texte, lettre: 'x', gauche: { x: 1, n: 5 }, droite: { n: 12 }, unite: 'kg', indices, rappel, fact }`.
     - `gauche.x` : le nombre de pierres, de 1 à 4. `gauche.n` et `droite.n` : les poids, de 0 à 20. La réponse n'est pas écrite : le type la calcule. Pas de champ `dessin`, le type dessine la scène.
     - Premier temps : enlever autant de chaque côté, ou partager, jusqu'à garder une seule pierre. L'égalité change, mais le calcul de droite n'est jamais fait : `x = 12 − 5`. Un geste impossible ne compte pas comme une erreur. Second temps : donner la masse.
     - Pour un coach : `.bl-scene`, `.bl-compteur`, `.bl-pas`, `.bl-gestes`, `.bl-commandes`, et `.bl-masse`, présent dès que la pierre est seule.
   - `dessin: { graphe: { x: { nom: 'jour', min: 0, max: 5, pas: 1 }, y: { nom: 'paniers', min: 0, max: 60, pas: 10 }, points: [[1, 20], [2, 50]] } }` affiche un graphique, même dans un défi. Il fait partie de l'énoncé : son `aria-label` lit tous ses points. 7 traits au plus par axe ; `relies: true` relie les points dans l'ordre écrit.
   - `window.graphe` (`dessins.js`) trace tous les graphiques. Un dessin nommé s'en sert aussi :
     - `graphe({ x, y, points, relies }, { l: 320, h: 160, police: 13, rayon: 5.5 })` rend un morceau de SVG de `l` sur `h`, sans la balise `<svg>`. Le second paramètre est facultatif, comme chacun de ses champs. Trois petits graphiques côte à côte : `<g transform="translate(108 20)">${graphe(g, { l: 104, h: 120, police: 11, rayon: 4 })}</g>`.
     - `graphe.repere(g, taille)` → `{ xs, ys, gauche, droite, haut, bas, px, py }` : `px(v)` et `py(v)` donnent la place d'une valeur, pour ajouter une flèche ou une règle. Même `taille` que le graphique.
     - `graphe.suivi(g, [9, 20], taille, valeurs)` : un point plus gros et ses deux pointillés ; avec `valeurs: true`, ses deux nombres s'affichent sur les axes.
     - `graphe.litGraphe(g)` : le texte à voix haute. Un dessin nommé qui fait partie de l'énoncé le donne en troisième : `'mon-dessin': [160, () => graphe(g), graphe.litGraphe(g)]`.
     - `graphe.verifie(g)` → un message d'erreur, ou null.
   - Type `graphique` (`types/graphique.js`) : on touche un point, ou on en place un. Une question : `{ id, type: 'graphique', mode: 'lire' | 'placer', name, texte, x, y, points, relies, rep: [12, 30], indices, rappel, fact }`.
     - `x`, `y`, `points` et `relies` s'écrivent comme dans `{ graphe }`. `rep` est le point attendu.
     - `lire` : au moins 3 points, et la réponse en est un. `placer` : `points` montre des exemples, et la réponse est sur un croisement libre.
     - Les pointillés vont du point choisi aux axes, sans les valeurs : elles s'affichent à la victoire. Les messages d'erreur viennent du type.
     - Pour demander un nombre lu sur un graphique : type `nombre` avec un dessin `{ graphe }`.
     - Chaque mode a son tuto, montré une fois (`tutoKind`). Les axes ne sont expliqués qu'au premier des deux.
     - Pour un coach : `.gr-cadre`, `.gr-lire`, `.gr-placer`, et `.gr-bouton`, qui a `aria-pressed="true"` quand le point est choisi.
   - Type `plan` (`types/plan.js`) : on pose un X sur un croisement, ou on touche un des ronds proposés. Une question : `{ id, type: 'plan', name, texte, min, max, axes, fond, apres, decor, cibles, rep: [3, 2], pieges, indices, rappel, fact }`.
     - Le plan va de `min` à `max` dans les deux sens, −5 à 5 sans précision, 12 carreaux au plus. `axes: true` ajoute les axes et leurs nombres.
     - `fond` : la figure, dessinée dans l'ordre. `apres` : les mêmes éléments, qui apparaissent l'un après l'autre à la victoire. Un lecteur d'écran lit `fond`, jamais `apres`.
       - `['point', [-2, 3], 'A']` : le nom est facultatif, sa place est choisie pour ne rien toucher.
       - `['segment', p, q]`, `['pointille', p, q]`, `['droite', p, q]` (prolongée jusqu'aux bords), avec une couleur facultative à la fin : `'rouge'`, `'bleu'`, `'vert'` ou `'or'`.
       - `['polygone', [p, q, r], 'pierre']` : `'pierre'` et `'vide'` ont un contour ; `'jaune'`, `'rouge'`, `'bleu'`, `'vert'` et `'or'` n'en ont pas.
       - `['cercle', centre, rayon]`. Le lecteur d'écran tait le centre s'il est la réponse.
       - `['angle', sommet, p, q, 'rouge']`, `p` et `q` sur les deux côtés : `'rouge'` (double arc), `'bleu'`, `'vert'` ou `'or'`. Un angle droit se dessine en carré.
       - `['texte', [1, 2], '180°']` : un mot centré sur ce point.
     - `cibles: [[0, 1], [2, 2], [-2, 2]]` : les seuls endroits qu'on peut toucher, au moins 3, à 2 carreaux au moins les uns des autres. Chaque rond colorie l'angle où il est posé : le type le trouve à partir des traits de `fond`.
     - `pieges: { '2;3': '<message>' }` : la clé est `x;y`, avec le moins du clavier et sans espace.
     - `decor: '<nom>'` : un dessin de `DESSINS.table`, de 320 de haut, placé sous `fond`. Le type lui donne le repère : `'puits': [320, ({ px, py, pas }) => …]`. `px(x)` et `py(y)` rendent la place d'une valeur, `pas` la taille d'un carreau. Ses parties `ds-apres` apparaissent à la victoire. S'il rend une liste de deux morceaux, `[dessous, dessus]`, le premier passe sous le quadrillage et le second par-dessus la figure. La question arrive en second paramètre. Son troisième élément, s'il existe, est lu à voix haute.
     - `window.plan` (`dessins.js`) trace le plan : `plan(q)` rend un morceau de SVG de 320 sur 320, sans la balise `<svg>`, et `plan.repere(q)` son repère. Un dessin nommé peut s'en servir.
     - Les flèches déplacent le X, ou passent d'un rond à l'autre. Le tuto montre le X ; `coach-formes-5e-05` montre les ronds.
     - Pour un coach : `.pl-cadre`, `.pl-pose`, et `.pl-rond`, qui a `aria-pressed="true"` quand il est choisi.
   - `dessin: { barres: { categories: ['Roue', 'Dés'], valeurs: [35, 20], max: 40, pas: 5, etiquettes: 10 } }` affiche un diagramme en barres, même dans un défi. Il fait partie de l'énoncé : son `aria-label` lit toutes ses valeurs. Elles s'écrivent sur les barres à la victoire.
     - De 2 à 5 catégories. Une ligne tous les `pas`, 12 au plus ; un nombre écrit tous les `etiquettes` (`pas` sans précision). `unite: '%'` demande `max: 100`.
     - `noms: ['ours', 'ballon']` : ce que dit un lecteur d'écran, obligatoire si une catégorie est un emoji.
     - `couleurs: ['rouge', 'bleu']` : `violet`, `orange`, `lagon`, `rose`, `vert`, `rouge`, `bleu` ou `jaune`, une par barre, toutes différentes. À donner quand les catégories sont des couleurs. Chaque rang a aussi son motif.
     - `verifie` refuse un nom trop long pour sa colonne sur un téléphone.
   - Type `barres` (`types/barres.js`) : on touche une barre, ou on règle leurs hauteurs. Une question : `{ id, type: 'barres', mode: 'toucher' | 'regler', name, texte, categories, noms, couleurs, max, pas, etiquettes, unite, valeurs, depart, rep, pieges, dessin, decor, indices, rappel, fact }`.
     - `toucher` : `valeurs` donne les hauteurs, `rep` le rang de la bonne barre, compté à partir de 0. `pieges: { 'Roue': '<message>' }` : la clé est la catégorie.
     - `regler` : `rep` est la liste des hauteurs, `depart` celle du début, des zéros sans précision. Les messages viennent du type : le total d'abord, puis la première barre fausse. Pas de `pieges`.
     - Le premier indice payant écrit le nombre de chaque barre, à partir de la hauteur où elle est.
     - `dessin` : un dessin au-dessus des barres, de 100 px de haut au plus sur téléphone.
     - `decor: '<nom>'` : un dessin de `DESSINS.table` tracé dans le diagramme, par exemple `'bassin': [60, (r, q) => …, 'lu à voix haute']`. Sa hauteur est la place gardée **au-dessus** du diagramme : 0 pour rien, 100 au plus. Dans une figure `{ barres }`, toujours 0. Ses parties `ds-apres` apparaissent à la victoire. Pas de `dessin` avec un décor qui prend de la place.
       - Il rend un morceau de SVG posé derrière les barres, `[derrière, devant]`, ou `{ dessous, dessus, barres: k => … }`. `barres(k)` remplace la couleur et le motif de la barre `k` : des billes, des cubes… On la dessine à la hauteur `max`, de `r.haut` à `r.bas` ; le type la descend et cache ce qui passe sous l'axe.
     - `window.barres` (`dessins.js`) trace le diagramme : `barres(q)` rend un morceau de SVG, sans la balise `<svg>`. `barres.repere(q)`, donné au décor sous le nom `r`, dit où tombent les choses, dans un `viewBox` de 320 sur `r.h` :
       - `px(k)` : le milieu de la barre `k` ; `py(v)` : la hauteur d'une valeur ; `xs`, `ys` et `graduations` : les listes de ces places et des nombres de l'axe ;
       - `sommet` : le haut du diagramme, sous la place du décor ; `gauche`, `droite`, `haut` et `bas` : les bords du quadrillage ; `col` et `large` : la largeur d'une colonne et celle d'une barre ; `pas` : l'écart entre deux graduations ;
       - `valeurs` : les bonnes hauteurs. En mode `regler`, à n'employer que dans une partie `ds-apres`.
     - ← et → changent de barre, ↑ et ↓ la règlent. Chaque mode a sa bulle : `barres-toucher`, dans le type, et `coach-hasard-5e-03`.
     - Pour un coach : `.ba-cadre`, `.ba-toucher`, `.ba-regler`, et `.ba-colonne`, qui a `aria-pressed="true"` quand elle est choisie, ou sa hauteur dans `aria-valuenow`.
   - Type `corde` (`types/corde.js`) : on touche la marque où couper la corde. Une question : `{ id, type: 'corde', name, texte, longueur, parts, coupe, dessin, indices, rappel, fact }`.
   - Type `ecrins` (`types/ecrins.js`) : on touche tous les lots d'écrins qui ont pile une place par rubis. Une question : `{ id, type: 'ecrins', name, texte, rubis, lots: [[écrins, places, colonnes], …], dessin, indices, rappel, fact }`.
   - Type `tri` (`types/tri.js`) : on range chaque carte dans la bonne boîte. Une question : `{ id, type: 'tri', name, texte, boites: […], cartes: [[texte, numéro de boîte], …], pieges: { <numéro de carte>: message }, indices, rappel, fact }`.
   - Type `formule` (`types/formule.js`) : on complète les cases d'un calcul, le jeu le finit. Une question : `{ id, type: 'formule', name, texte, formule: ['aire = 3,14 ×', '?25'], resultat, unite, noms, echange, pieges, dessin, indices, rappel, fact }`.
   - Dans le type `nombre`, `etages: [longueur, largeur, hauteur, couleur]` remplace le dessin par des cubes en couches, qu'un bouton sépare.
   - Type `blocs` (`types/blocs.js`) : une grille, Pépite vue de dessus et un programme en blocs, exécuté case par case. Une question : `{ id, type: 'blocs', mode, name, texte, l: 6, h: 6, depart: [x, y, 'droite'], rochers: [[2, 4]], tresor: [2, 4], decor, indices, rappel, fact }`. Les cases se comptent depuis 0, `y` vers le bas. Au plus 9 colonnes et 6 lignes.
     - `mode: 'ranger'` : `reserve: [['avance', 3], ['droite'], ['repete', 4]]`. On touche les blocs dans l'ordre. Au plus 6 blocs simples et une boucle. **La réserve ne doit pas déjà être dans un ordre juste** : `verifie` le refuse.
     - `mode: 'regler'` : `programme` avec un ou deux `'?'`, et `debut`, les nombres affichés au départ. Un seul réglage doit être juste.
     - `mode: 'prevoir'` : `programme` complet, sans `tresor`. On touche la case d'arrivée. `pieges: { '6;1': '<message>' }`.
     - **La réponse n'est écrite nulle part** : Pépite doit s'arrêter sur le X, sans choc. Tout programme qui y arrive est juste.
     - `check` rend une promesse : le verdict vient à la fin du trajet. Toucher la grille, ou Espace, passe à la fin. Un trajet abandonné s'arrête sans bruit (`course`).
     - Un message de piège ou un indice tient en 3 lignes sur un téléphone, avec « Le bouton 💡 peut t'aider. » pour un piège : environ 60 et 80 signes.
     - Le décor habituel est une plage, avec un phare qui s'allume à la victoire. `decor: '<nom>'` prend un dessin de `DESSINS.table`, appelé avec `(blocs.repere(q), q)` ; sa hauteur ne sert pas. Un seul morceau se pose sur la plage, sous les rochers. Avec `[dessous, dessus]`, le premier remplace la plage.
     - Pour un coach : `.bc-cadre` (la grille), `.bc-case[data-c="4;3"]`, `.bc-reserve [data-k="0"]`, `.bc-programme [data-place="0,1"]` (deuxième bloc de la boucle placée en premier), `.bc-fermer`, `.bc-oter`, `.bc-molette`, `.bc-pas`. Les bulles de chaque geste sont dans le type.
   - `programme.js` (`window.blocs`) n'est pas un type : il exécute, cherche et écrit les programmes de Pépite. Il se charge avant `levels.js` et n'a pas besoin de la page, sauf pour écrire.
     - Un programme : `[['avance', 3], ['droite'], ['gauche'], ['repete', 4, [['avance', 1]]]]`. Pour être lus seulement : `['demande', 'Combien de lampes ?']` et `['dire', '( réponse × 2 )']`.
     - `ECRITURE.prog(programme)` : le programme en blocs colorés, à mettre dans un énoncé ou un choix. `'entoure'` à la fin d'une instruction entoure son nombre : `['avance', 3, 'entoure']`. Un nombre peut être un signe : `['avance', '💎']`.
     - `ECRITURE.calculBlocs('( 2 × ( 7 + 4 ) )')` : un calcul seul, en blocs emboités. Vert dehors, bleu dedans, sans parenthèses à l'écran. Chaque mot, nombre ou signe est séparé par une espace.
     - `blocs.simule({ l, h, depart: [x, y, 'droite'], rochers, tresor }, programme)` → `{ x, y, regard, cases, choc, passe, reussi, pas }`. Sans `l` ni `h`, la grille n'a pas de bord.
     - `blocs.solutions(q)` : tous les programmes justes (`ranger`), tous les réglages justes (`regler`, `[[4, 3]]`) ou la case d'arrivée (`prevoir`, `[[4, 3]]`).
     - `blocs.repere({ l, h })` → `{ pas, marge, haut, largeur, hauteur, px, py }` : la place des cases dans le dessin du type `blocs`. `px(x)` et `py(y)` donnent le centre d'une case. Le bandeau du haut, de `haut` unités, est libre pour un décor.
     - `blocs.PEPITE` : Pépite vue de dessus, en SVG, centrée sur (0, 0) et tournée vers la droite. Elle mesure environ 40 unités. Pour la poser : `<g transform="translate(x y) rotate(90)">${blocs.PEPITE}</g>` (90 : vers le bas, 180 : vers la gauche, -90 : vers le haut).
   - `types/croisement.js` n'est pas un type : `croisement(svg, evenement, xs, ys)` donne le croisement d'un quadrillage le plus proche du doigt, sous la forme `[rang dans xs, rang dans ys]`. `xs` et `ys` sont la place des traits dans le `viewBox`. Le zoom et le défilement sont pris en compte.
   - `dessins.js` range les illustrations des types `choix`, `nombre` et `tableau`. `dessin: '<nom>'` montre la sienne entre l'énoncé et la réponse. `verifie` signale un nom inconnu.
     - `dessin: { tableau: [['Tours', '1', '2'], ['Prix (pièces)', '4', '7']] }` affiche un tableau de valeurs, même dans un défi. Il fait partie de l'énoncé : son `aria-label` lit toutes ses valeurs (`'?'` se lit « inconnu »).
     - **Un dessin montre la situation et ne donne jamais la réponse** : ni résultat écrit, ni balance penchée, ni coffre différent des autres.
     - La bonne réponse ajoute la classe `gagne` au dessin : elle lance l'animation de fin et montre ce qui porte `ds-apres`. La fenêtre de victoire reprend le dessin gagné.
     - Les animations sont en CSS, dans `style.css` : elles s'arrêtent si l'appareil demande moins de mouvement.
   - `types/sentier.js` : `{ id, type: 'sentier', mode: 'placer' | 'calcul', name, texte, min, max, depart, pas, rep, indices, rappel, fact }`. Nombres entiers. `pas` est le déplacement signé : −2 − (−6) s'écrit `depart: -2, pas: 6`. Sans précision, le sentier va de −10 à 10 et le départ est 0. À la victoire, l'exploratrice refait le trajet d'un saut par cran, puis un coffre apparait et s'ouvre ; `coffres: [-3, 2, -8]` les montre tous quand l'énoncé en cite plusieurs, et ouvre celui de `rep`. Le décor ne montre aucun coffre avant.
   - `types/partage.js` : `{ id, type: 'partage', mode: 'montrer' | 'egale' | 'collection', name, texte, cible: '3/4', parts, indices, rappel, fact }`. `parts` est le nombre de parts du lingot, coupé d'avance (`egale`), ou de pièces (`collection`). En `payer` : `{ prix, pieges, dessin }`, on paie avec des pièces de 1, 5 et 10. Sur le lingot entier (`montrer`), le joueur pose des marques aux 12 traits de la règle, coupe, puis dépose des morceaux (ou des pièces) dans le panier, en les touchant ou en les glissant. Une découpe doit donc tomber sur des douzièmes. Pour un coach : `.pt-trait[data-k]` (`aria-pressed`), `.pt-couper`, `.pt-table .pt-part` et `.pt-panier .pt-part`.
2. **Une seule question bidon**, et vérifier toute la boucle : carte → île → exercice → victoire → pièces → boss → région suivante.
3. **Habiller** : mascotte, couleurs, décors des îles (`DECOR`), logo, icônes, textes d'accueil.
   - Les couleurs vivent dans les variables de `style.css`. Un texte prend `--ink`, `--ink2`, `--lagon`, `--rose` ou `--or` : ils se lisent sur le blanc et sur le sable. `--pink` et `--gold` servent aux décors, pas aux textes.
   - Les icônes se dessinent dans `icons/icon.svg` et `icons/icon-maskable.svg`. Après une retouche, on en exporte les PNG aux mêmes noms et aux mêmes tailles.
4. Écrire les **types d'exercices de maths** un par un, puis les questions île par île.
5. Tester sur téléphone (360 × 640) à chaque étape.

## 6. Règles reprises d'ArchiPerles

- Bulles d'aide : **1 ou 2 d'affilée, idéalement**, 4-5 grand maximum ; elles restent en place ; on ne répète pas les « ok t'as compris ».
- Une question se pose toujours à l'affirmative. Jamais « lequel est impossible ? » ni « lequel n'est pas… ? ».
- Le tout premier exercice doit être très simple, puis on retire les indices petit à petit.
- Ne jamais réinitialiser la progression des joueuses lors d'une mise à jour (ids permanents, version de sauvegarde).
- Publication : dépôt `ebann/Calculiles`, GitHub Pages depuis `main`, adresse https://ebann.github.io/Calculiles/.
- Lancer en local : `python -m http.server 8643` (configuration `calculiles` dans `.claude/launch.json`).
