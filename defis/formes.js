/* Calculîles — les défis des Pyramides des Formes, étape 5e : D300 à D371.
   Même format que defis.js, chargé avant. π vaut toujours 3,14, et l'énoncé le dit.
   Une figure montre l'énoncé à la bonne échelle, avec ses vrais angles, sans donner la méthode. */
(() => {
  'use strict';

  const { ent, parmi, tire, nb, mesures, formes } = window.OUTILS_DEFIS;
  const UNITES = '[cd]?m[²³]?|L|min|carreaux';
  const colle = mesures(UNITES);
  // « <b>100</b> cm² », « AB = 6 », « 10 × 10 », « pour π », « demi-tour », « sont-ils » et « 60 000 » restent sur la même ligne
  const outils = formes(s => colle(s).replace(new RegExp(`</b> (?=(?:${UNITES})(?![\\p{L}\\d]))`, 'gu'), '</b>\u00a0').replace(/([A-Z]) = (?=\d)/g, '$1\u00a0=\u00a0')
    .replace(/([\d💎]|<\/b>) ([×÷]) (?=\d|<b>|π)/gu, '$1\u00a0$2\u00a0').replace(/pour π/g, 'pour\u00a0π').replace(/demi-(?=tour|disque)/g, 'demi\u2060-\u2060').replace(/t-ils/g, 't\u2060-\u2060ils').replace(/(?<![\d,])\d{1,3}(?=(?:\d{3})+(?!\d))|(?<=\d)\d{3}(?=(?:\d{3})+(?!\d))/g, '$&\u00a0'));
  const { choix } = outils;
  // un piège négatif ne sert que si le pavé a la touche « − »
  const nombre = (rep, texte, indices, pieges, reste = {}) => outils.nombre(rep, texte, indices, pieges.filter(([p]) => p >= 0 || (reste.touches || '').includes('-')), reste);

  const VIRGULE = { touches: ',' }, MOINS = { touches: '-' }, DEGRES = { unite: '°' };
  const point = (x, y) => `(${nb(x)}\u00a0;\u00a0${nb(y)})`;
  const angle = (min = 25, max = 155) => tire(() => ent(min, max), a => a !== 90);
  const pi = x => 314 * x / 100;
  // des rayons qui laissent le calcul faisable de tête, et des objets ronds
  const RAYONS = [1, 2, 3, 5, 10, 20, 30];
  const RONDS = [['Un bassin rond', 'du bassin'], ['Un tapis rond', 'du tapis'], ['Une table ronde', 'de la table'], ['Une scène ronde', 'de la scène']];
  const differents = f => tire(() => ({ a: f(), b: f() }), x => x.a !== x.b);

  /* ---------- les figures ----------
     Un point est [x, y]. echelle() agrandit la figure pour remplir le cadre, sans la déformer, et met y vers le bas. */
  const ENCRE = '#1d3b4a', TRAIT = '#6b3d1c', SABLE = '#ffe9b8', OR = '#ffd23f', COTE = '#c23b2e', LARGE = 320;
  const plus = ([x, y], [u, v], k = 1) => [x + k * u, y + k * v];
  const vers = ([x, y], [u, v]) => { const d = Math.hypot(u - x, v - y); return [(u - x) / d, (v - y) / d]; };
  const milieu = ([x, y], [u, v]) => [(x + u) / 2, (y + v) / 2];
  const ecrit = p => p.map(v => +v.toFixed(1)).join(' ');
  const echelle = (points, haut, { gauche = 26, droite = 26, dessus = 22, dessous = 22 } = {}) => {
    const [xs, ys] = [0, 1].map(i => points.map(p => p[i])), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const s = Math.min((LARGE - gauche - droite) / (x1 - x0), (haut - dessus - dessous) / (y1 - y0));
    return ([x, y]) => [(LARGE + gauche - droite) / 2 + (x - (x0 + x1) / 2) * s, (haut + dessus - dessous) / 2 - (y - (y0 + y1) / 2) * s];
  };
  const forme = (points, fond = SABLE) => `<path d="M${points.map(ecrit).join('L')}Z" fill="${fond}" stroke="${TRAIT}" stroke-width="2.5" stroke-linejoin="round"/>`;
  const trait = (p, q, plusieurs = '') => `<path d="M${ecrit(p)}L${ecrit(q)}" stroke="${TRAIT}" stroke-width="2" stroke-linecap="round" ${plusieurs && 'stroke-dasharray="5 5"'}/>`;
  const mot = ([x, y], t, couleur = ENCRE) => `<text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}" text-anchor="middle" font-size="15" fill="${couleur}" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${t}</text>`;
  // le nom d'un sommet, du côté opposé au centre de la figure
  const nomme = (p, nom, centre, d = 13) => mot(plus(p, vers(centre, p), d), nom);
  // l'angle PSQ : un arc, et sa mesure sur la bissectrice, assez loin du sommet pour tenir entre les côtés
  const arc = (s, p, q, t) => {
    const u = vers(s, p), v = vers(s, q), demi = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))) / 2, sens = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0;
    return `<path d="M${ecrit(plus(s, u, 20))}A20 20 0 0 ${sens} ${ecrit(plus(s, v, 20))}" stroke="${COTE}" stroke-width="2.5"/>${mot(plus(s, vers(s, milieu(plus(s, u), plus(s, v))), Math.max(36, 13 / Math.sin(demi))), t, COTE)}`;
  };
  const droit = (s, p, q) => { const u = plus([0, 0], vers(s, p), 9), v = plus([0, 0], vers(s, q), 9); return `<path d="M${ecrit(plus(s, u))}L${ecrit(plus(plus(s, u), v))}L${ecrit(plus(s, v))}" stroke="${COTE}" stroke-width="2"/>`; };
  // une longueur entre deux flèches, décalée de d par rapport à [PQ] ; son nombre est de l'autre côté
  const cote = (p, q, t, d) => {
    const u = vers(p, q), n = [-u[1], u[0]], [a, b] = [plus(p, n, d), plus(q, n, d)], pointe = (s, k) => `M${ecrit(plus(plus(s, u, 6 * k), n, 4))}L${ecrit(s)}L${ecrit(plus(plus(s, u, 6 * k), n, -4))}`;
    return `<path d="M${ecrit(a)}L${ecrit(b)}${pointe(a, 1)}${pointe(b, -1)}" stroke="${COTE}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>${mot(plus(milieu(a, b), n, Math.sign(d) * (11 + 9 * Math.abs(n[0]))), t, COTE)}`;
  };
  // la figure change à chaque tirage : elle remplace la précédente du même défi dans la table des dessins ; lu : ce que dit un lecteur d'écran
  const figure = (code, haut, lu, contenu) => {
    window.DESSINS.table[`defi-${code}`] = [haut, () => `<rect width="${LARGE}" height="${haut}" rx="14" fill="#fff"/><g fill="none">${contenu}</g>`, `Figure. ${lu}`];
    return { dessin: `defi-${code}` };
  };

  /* ---------- les messages qui servent plusieurs fois ---------- */
  const PLAT = 'Un angle plat mesure <b>180°</b>.';
  const PAS_PLAT = 'Ces deux angles ne forment pas un angle <b>plat</b>.';
  const MULTIPLIER = 'Pour une aire, on <b>multiplie</b>.';
  const VOLUME = 'Pour un volume, on <b>multiplie</b>.';
  const POUR_TRIANGLE = 'On divise par 2 pour un <b>triangle</b>.';
  const DEUX_FOIS = 'On multiplie par le rayon <b>deux fois</b>.';
  const TOUR = 'Tu as pris le <b>tour</b> du disque. Il faut son aire.';
  const FOND = 'Ça, c\'est l\'aire du <b>fond</b>.';
  const EN_PRENANT = 'en prenant 3,14 pour π.';
  const MEDIANE = '[AM] est une médiane du triangle ABC.';

  Object.assign(window.DEFIS, {
    coordonnees: {
      moyen: {
        D300: () => {
          const { a, b } = tire(() => ({ a: ent(-9, 9), b: ent(-9, 9) }), x => x.a && x.b && x.a !== x.b);
          return nombre(a, `Un coffre est au point ${point(a, b)}. Quelle est son abscisse ?`,
            ['L\'abscisse se lit sur l\'axe horizontal.', 'C\'est le premier nombre entre les parenthèses.'],
            [[b, 'Ça, c\'est l\'<b>ordonnée</b>.'], [-a, 'Regarde bien le <b>signe</b>.']], MOINS);
        },
        D301: () => {
          const { a, b } = differents(() => ent(2, 9));
          return nombre(-a, `Tu pars du point ${point(0, 0)}. Tu avances de ${a} carreaux vers la gauche, puis de ${b} vers le haut : quelle est ton abscisse ?`,
            ['Aller à gauche change-t-il l\'abscisse ou l\'ordonnée ?', 'Tu pars de 0 : de quel côté de 0 arrives-tu ?'],
            [[a, 'À gauche de 0, l\'abscisse est <b>négative</b>.'], [b, 'Ça, c\'est l\'<b>ordonnée</b>.']], MOINS);
        },
        D302: () => {
          const { a, b, c } = tire(() => ({ a: ent(-9, 9), b: ent(-5, 9), c: ent(2, 9) }), x => x.a && x.b && x.a !== x.b);
          return nombre(b - c, `Tu es au point ${point(a, b)}. Tu descends de ${c} carreaux : quelle est ton ordonnée maintenant ?`,
            ['Descendre change seulement le second nombre.', `Pars de ${nb(b)} et descends de ${c} : où arrives-tu ?`],
            [[b + c, 'Tu <b>descends</b> : l\'ordonnée diminue.'], [a - c, 'Descendre change l\'<b>ordonnée</b>, le second nombre.'], [b, 'Ça, c\'est ton ordonnée <b>avant</b> de descendre.']], MOINS);
        },
      },
      difficile: {
        D303: () => {
          const a = ent(-9, -1), c = ent(1, 9), b = tire(() => ent(-9, 9), x => x);
          return nombre(c - a, `Une corde est tendue du point A${point(a, b)} au point B${point(c, b)}. Combien de carreaux mesure-t-elle ?`,
            ['Combien de carreaux de A jusqu\'à l\'axe vertical ?', 'Et de l\'axe vertical jusqu\'à B ?'],
            [[Math.abs(c + a), 'A et B sont de <b>chaque côté</b> de 0.']]);
        },
        D304: () => {
          const { a, b, c, d } = tire(() => ({ a: ent(2, 9), b: ent(2, 9), c: ent(-9, 9), d: ent(-9, 9) }), x => x.c && x.d && x.c !== x.d && x.c !== x.a);
          return nombre(c - a, `Du trésor T, tu avances de ${a} carreaux vers la droite et de ${b} vers le bas. Tu arrives au point ${point(c, d)} : quelle est l'abscisse de T ?`,
            ['Reviens en arrière depuis le point d\'arrivée.', `Pars de ${nb(c)} et recule de ${a} carreaux vers la gauche.`],
            [[c + a, 'Pour retrouver T, il faut aller <b>vers la gauche</b>.'], [d + b, 'Ça, c\'est l\'<b>ordonnée</b> de T.'], [c, 'Ça, c\'est l\'abscisse du point d\'<b>arrivée</b>.']], MOINS);
        },
        D305: () => {
          const a = ent(-9, -1), b = ent(-9, -1), c = ent(1, 9), d = ent(1, 9);
          return nombre(2 * (c - a + d - b), `Un carreau mesure 1 cm de côté. ABCD est un rectangle, avec A${point(a, b)}, B${point(c, b)} et C${point(c, d)}. Quel est son périmètre ?`,
            ['Cherche d\'abord la longueur AB, puis la longueur BC.', 'Un rectangle a deux fois chaque côté.'],
            [[c - a + d - b, 'Un rectangle a <b>quatre</b> côtés.'], [(c - a) * (d - b), 'Ça, c\'est l\'<b>aire</b>.']], { unite: 'cm' });
        },
      },
    },

    'demi-tour': {
      moyen: {
        D306: () => {
          const k = ent(5, 60);
          return nombre(k, `Un demi-tour de centre O envoie A sur A′. OA mesure ${nb(k / 2)} m : combien mesure AA′ ?`,
            ['O est le milieu de [AA′].', 'Compare la longueur de A à O et celle de O à A′.'],
            [[k / 2, 'Ça, c\'est <b>la moitié</b> du chemin.'], [k / 4, 'OA est déjà <b>la moitié</b> du chemin.']], { unite: 'm', ...VIRGULE });
        },
        D307: () => {
          const k = tire(() => ent(11, 99), x => x % 10);
          return nombre(k / 10, `Un segment mesure ${nb(k / 10)} cm. On lui fait faire un demi-tour autour d'un point O : combien mesure son image ?`,
            ['Un demi-tour déplace la figure sans la déformer.', 'L\'image se superpose exactement au segment.'],
            [[k / 5, 'Le segment <b>tourne</b>, il ne grandit pas.'], [k / 20, 'Le segment <b>tourne</b>, il ne rétrécit pas.']], { unite: 'cm', ...VIRGULE });
        },
        D308: () => {
          const { a, b } = tire(() => ({ a: ent(-9, 9), b: ent(-9, 9) }), x => x.a && x.b && Math.abs(x.a) !== Math.abs(x.b));
          return nombre(-a, `Un demi-tour a pour centre le point ${point(0, 0)}. Quelle est l'abscisse de l'image du point ${point(a, b)} ?`,
            [`Le point ${point(0, 0)} est le milieu entre le point et son image.`, 'Si un point est à droite de 0, où est son image ?'],
            [[a, 'Le point passe de <b>l\'autre côté</b> du centre.'], [b, 'On demande l\'<b>abscisse</b>, le premier nombre.'], [-b, 'Ça, c\'est l\'<b>ordonnée</b> de l\'image.']], MOINS);
        },
      },
      difficile: {
        D309: () => {
          const { a, b, c, d } = tire(() => ({ a: ent(-9, 9), b: ent(-9, 9), c: ent(-6, 6), d: ent(-6, 6) }), x => x.a && x.b && x.c && x.d && x.a !== x.c && x.b !== x.d);
          return nombre(2 * c - a, `Un demi-tour de centre C${point(c, d)} envoie A${point(a, b)} sur A′. Quelle est l'abscisse de A′ ?`,
            ['De combien avance-t-on de A à C, de gauche à droite ?', 'On avance encore d\'autant après C.'],
            [[-a, `Le centre est <b>C</b>, pas le point ${point(0, 0)}.`], [c - a, 'Ça, c\'est le <b>trajet</b> de A à C.'], [2 * d - b, 'Ça, c\'est l\'<b>ordonnée</b> de A′.']], MOINS);
        },
        D310: () => {
          const { a, b, e, g } = tire(() => ({ a: ent(-9, 9), b: ent(-9, 9), e: ent(-9, 9), g: ent(-9, 9) }),
            x => x.a * x.b * x.e * x.g && x.a !== x.e && x.b !== x.g && x.a + x.e && (x.a + x.e) % 2 === 0 && (x.b + x.g) % 2 === 0);
          return nombre((a + e) / 2, `Un demi-tour envoie le point A${point(a, b)} sur le point A′${point(e, g)}. Quelle est l'abscisse du centre ?`,
            ['Où est le centre par rapport à A et à A′ ?', `Cherche le nombre juste au milieu de ${nb(a)} et ${nb(e)}.`],
            [[a + e, 'Le centre est au <b>milieu</b> : il manque une étape.'], [(b + g) / 2, 'Ça, c\'est l\'<b>ordonnée</b> du centre.'], [Math.abs(a - e) / 2, 'Ça, c\'est la moitié de l\'<b>écart</b>. Pars de A.']], MOINS);
        },
        D311: () => {
          const { a, b, x } = tire(() => ({ a: ent(5, 20), b: ent(5, 20), x: ent(5, 20) }), t => t.a + t.b > t.x && t.a + t.x > t.b && t.b + t.x > t.a);
          return nombre(x, `Un triangle a un périmètre de ${a + b + x} cm. On lui fait faire un demi-tour. Deux côtés de l'image mesurent ${a} cm et ${b} cm : combien mesure le troisième ?`,
            ['Un demi-tour change-t-il les longueurs ?', 'Le périmètre de l\'image est le même que celui du triangle.'],
            [[a + b, 'Ça, c\'est la somme des <b>deux côtés connus</b>.']], { unite: 'cm' });
        },
      },
    },

    'angles-paralleles': {
      moyen: {
        D312: () => {
          const a = angle();
          return nombre(a, `Deux galeries parallèles sont coupées par un couloir. Un angle mesure ${a}° : combien mesure son angle alterne-interne ?`,
            ['Que sait-on de deux angles alternes-internes quand les droites sont parallèles ?', 'Sont-ils égaux, ou font-ils 180° ensemble ?'],
            [[180 - a, PAS_PLAT], [90 - a, 'Il n\'y a pas d\'angle droit ici.']], DEGRES);
        },
        D313: () => {
          const a = angle();
          return nombre(a, `Une corde coupe deux poutres parallèles. Un angle mesure ${a}° : combien mesure son angle correspondant ?`,
            ['Cherche l\'angle placé pareil sur l\'autre poutre.', 'Fais glisser une poutre sur l\'autre : que devient l\'angle ?'],
            [[180 - a, PAS_PLAT]], DEGRES);
        },
        D314: () => {
          const a = ent(35, 85), e = parmi([0, ent(5, 15)]), reponses = ['ils sont parallèles', 'prolongés, ils se coupent'];
          const [juste, faux] = e ? reponses.reverse() : reponses;
          return choix(juste, [faux, 'ils sont perpendiculaires'], `Une corde coupe deux murs droits. Deux angles ${parmi(['alternes-internes', 'correspondants'])} mesurent ${a}° et ${a + e}° : que peut-on dire des murs ?`,
            ['Compare les deux mesures.', 'Avec des droites parallèles, ces angles seraient égaux.']);
        },
      },
      difficile: {
        D315: () => {
          // la sécante descend de P à Q ; elle fait l'angle a avec la parallèle du haut, à droite
          const a = angle(), t = a * Math.PI / 180, y1 = 28, y2 = 106, pente = (y2 - y1) / Math.tan(t), P = [150 - pente / 2, y1], Q = [150 + pente / 2, y2], u = vers(P, Q);
          return nombre(180 - a, `Une sécante coupe deux droites parallèles. Un des deux angles marqués mesure ${a}° : combien mesure l'autre ?`,
            ['Trouve d\'abord l\'angle alterne-interne de celui que tu connais.', 'Cet angle et celui que tu cherches forment un angle plat.'],
            [[a, 'Ils sont du <b>même côté</b> : ce ne sont pas des alternes-internes.'], [360 - a, PLAT]],
            { ...DEGRES, ...figure('D315', 134, `Deux droites parallèles et une sécante. Les deux angles marqués sont entre les parallèles, du même côté de la sécante. L'un mesure ${a}°, l'autre est inconnu.`,
              trait([16, y1], [304, y1]) + trait([16, y2], [304, y2]) + trait(plus(P, u, -22), plus(Q, u, 22)) + arc(P, [304, y1], Q, `${a}°`) + arc(Q, [304, y2], P, '?')) });
        },
        D316: () => {
          const a = ent(20, 85);
          return nombre(180 - a, `Une sécante coupe deux droites parallèles et forme huit angles. Un des plus petits mesure ${a}° : combien mesure un des plus grands ?`,
            ['Ces huit angles n\'ont que deux mesures différentes.', 'Un petit et un grand, côte à côte, forment un angle plat.'],
            [[a, 'Ça, c\'est la mesure des <b>petits</b> angles.'], [90 - a, 'Un angle plat mesure <b>180°</b>, pas 90°.']], DEGRES);
        },
        D317: () => {
          const b = ent(30, 80), e = ent(2, 25), a = b + e;
          return nombre(e, `Une corde coupe deux droites. Deux angles correspondants mesurent ${a}° et ${b}°. De combien faut-il agrandir le plus petit pour que les droites soient parallèles ?`,
            ['Comment doivent être les deux angles si les droites sont parallèles ?', `Cherche l'écart entre ${a}° et ${b}°.`],
            [[180 - a - b, 'Les deux angles doivent être <b>égaux</b>.'], [a, 'Ça, c\'est la mesure à atteindre. De combien faut-il l\'<b>agrandir</b> ?']], DEGRES);
        },
      },
    },

    'somme-angles': {
      moyen: {
        D318: () => {
          const { a, b } = tire(() => ({ a: ent(20, 100), b: ent(20, 100) }), x => x.a + x.b <= 160 && x.a + x.b !== 90);
          return nombre(180 - a - b, `Deux angles d'un triangle mesurent ${a}° et ${b}°. Combien mesure le troisième ?`,
            ['Combien font les trois angles ensemble ?', `Ajoute ${a} et ${b}. Combien manque-t-il pour faire 180 ?`],
            [[a + b, 'Ça, c\'est la somme des <b>deux angles connus</b>.'], [360 - a - b, 'Dans un triangle, la somme fait <b>180°</b>.']], DEGRES);
        },
        D319: () => {
          const a = tire(() => ent(15, 75), x => x !== 45);
          return nombre(90 - a, `Un triangle a un angle droit et un angle de ${a}°. Combien mesure le troisième ?`,
            ['Un des trois angles est droit : combien mesure-t-il ?', 'Sans l\'angle droit, combien reste-t-il pour les deux autres ?'],
            [[180 - a, 'N\'oublie pas l\'<b>angle droit</b>.']], DEGRES);
        },
        D320: () => {
          const a = tire(() => ent(25, 80), x => x !== 60);
          return nombre(180 - 2 * a, `Un triangle a deux angles de ${a}° chacun. Combien mesure le troisième ?`,
            ['Ajoute d\'abord les deux angles connus.', `Ils font ${2 * a}° ensemble. Combien manque-t-il pour 180° ?`],
            [[180 - a, 'Il y a <b>deux</b> angles de cette taille.'], [2 * a, 'Ça, c\'est la somme des <b>deux angles connus</b>.']], DEGRES);
        },
      },
      difficile: {
        D321: () => {
          const a = tire(() => 2 * ent(10, 70), x => x !== 60);
          return nombre((180 - a) / 2, `ABC est un triangle isocèle en A, et l'angle en A mesure ${a}°. Combien mesure l'angle en B ?`,
            ['Les angles en B et en C sont égaux.', 'Combien reste-t-il pour B et C ensemble ?'],
            [[180 - a, 'Ça, c\'est B et C <b>ensemble</b>.'], [a, 'A est le sommet principal : ce sont B et C qui sont <b>égaux</b>.']], DEGRES);
        },
        D322: () => {
          const a = ent(20, 50);
          return nombre(180 - 3 * a, `Dans un triangle ABC, l'angle en B mesure ${a}° et l'angle en C mesure le double. Combien mesure l'angle en A ?`,
            ['Calcule d\'abord l\'angle en C.', `L'angle en C mesure ${2 * a}°. Combien font B et C ensemble ?`],
            [[2 * a, 'Ça, c\'est l\'angle <b>en C</b>.'], [180 - 2 * a, 'Enlève aussi l\'angle <b>en B</b>.'], [180 - a, 'Enlève aussi l\'angle <b>en C</b>.']], DEGRES);
        },
        D323: () => {
          const { x, e, a } = tire(() => { const y = ent(20, 70), z = ent(4, 40); return { x: y, e: z, a: 180 - 2 * y - z }; }, t => t.a >= 20 && t.a !== t.x);
          return nombre(x, `Un triangle a un angle de ${a}°. L'un des deux autres mesure ${e}° de plus que l'autre : combien mesure le plus petit des deux ?`,
            ['Combien font ensemble les deux angles inconnus ?', 'Enlève l\'écart : il reste deux angles égaux.'],
            [[(180 - a) / 2, 'Les deux angles ne sont pas égaux : enlève d\'abord l\'<b>écart</b>.'], [x + e, 'Ça, c\'est le <b>plus grand</b> des deux.']], DEGRES);
        },
      },
    },

    'aire-triangle': {
      moyen: {
        D324: () => {
          const { b, h } = tire(() => ({ b: ent(3, 15), h: ent(3, 12) }), x => x.b * x.h % 2 === 0);
          return nombre(b * h / 2, `Un triangle a un côté de ${b} m. La hauteur qui arrive sur ce côté mesure ${h} m : quelle est l'aire du triangle ?`,
            ['Pense au rectangle qui entoure le triangle.', 'Quelle part de ce rectangle le triangle occupe-t-il ?'],
            [[b * h, 'Ça, c\'est l\'aire du <b>rectangle</b>.'], [b + h, MULTIPLIER]], { unite: 'm²' });
        },
        D325: () => {
          const { a, b } = tire(() => ({ a: ent(3, 14), b: ent(3, 14) }), x => x.a * x.b % 2 === 0 && x.a !== x.b);
          return nombre(a * b / 2, `Un triangle rectangle a un angle droit entre un côté de ${a} cm et un côté de ${b} cm. Quelle est son aire ?`,
            ['Un des deux côtés est la hauteur qui arrive sur l\'autre.', 'Deux triangles comme lui forment un rectangle.'],
            [[a * b, 'Ça, c\'est l\'aire du <b>rectangle</b> : prends-en la moitié.'], [a + b, MULTIPLIER]], { unite: 'cm²' });
        },
        D326: () => {
          const m = ent(2, 8), k = 2 * ent(2, 9) + 1;
          return nombre(m * k / 2, `Une voile a la forme d'un triangle. Un côté mesure ${2 * m} m et la hauteur qui arrive dessus mesure ${nb(k / 2)} m : quelle est l'aire de la voile ?`,
            ['Prends d\'abord la moitié du côté : c\'est plus simple.', `La moitié du côté mesure ${m} m. Multiplie-la par la hauteur.`],
            [[m * k, 'Il manque une étape : un triangle est la <b>moitié</b> d\'un rectangle.']], { unite: 'm²', ...VIRGULE });
        },
      },
      difficile: {
        D327: () => {
          const { b, h } = tire(() => ({ b: ent(3, 15), h: ent(3, 12) }), x => x.b * x.h % 2 === 0);
          return nombre(h, `Un triangle a une aire de ${b * h / 2} m². Un de ses côtés mesure ${b} m : combien mesure la hauteur qui arrive dessus ?`,
            ['Le rectangle autour du triangle a une aire deux fois plus grande.', 'Quelle est la hauteur de ce rectangle ?'],
            [[h / 2, 'L\'aire du triangle est la <b>moitié</b> de côté × hauteur.'], [h / 4, 'Il faut <b>doubler</b> l\'aire, pas la diviser.']], { unite: 'm', ...VIRGULE });
        },
        D328: () => {
          // les deux hauteurs arrivent sur les côtés, pas sur leur prolongement ; cos : le cosinus de l'angle en B
          const { a, h, c, k, cos } = tire(() => { const x = { a: ent(4, 20), h: ent(2, 15), c: ent(3, 20) }; return { ...x, k: x.a * x.h / x.c, cos: Math.sqrt(Math.max(0, 1 - (x.h / x.c) ** 2)) }; },
            x => Number.isInteger(2 * x.k) && x.c !== x.a && x.k !== x.h && x.cos > .2 && x.cos < .9 && x.c * x.cos < .86 * x.a && x.a * x.cos < .9 * x.c);
          const A0 = [c * cos, h], f = echelle([[0, 0], [a, 0], A0], 142), [A, B, C, H, K] = [A0, [0, 0], [a, 0], [A0[0], 0], [a * cos * cos, a * cos * h / c]].map(f), G = plus(plus(A, B), C).map(v => v / 3);
          return nombre(k, `Dans ce triangle, BC = ${a} m, AB = ${c} m et la hauteur issue de A mesure ${h} m. Combien mesure la hauteur issue de C ?`,
            ['Calcule d\'abord l\'aire du triangle.', 'La hauteur issue de C arrive sur le côté [AB].'],
            [[a * h / 2, 'Ça, c\'est l\'<b>aire</b> du triangle.'], [k / 2, 'Aire = côté × hauteur <b>÷ 2</b> : pense à doubler l\'aire.'], [h, 'Cette hauteur-là arrive sur <b>[BC]</b>.']],
            { unite: 'm', ...VIRGULE, ...figure('D328', 142, 'Un triangle ABC, avec sa hauteur issue de A, qui arrive sur [BC], et sa hauteur issue de C, qui arrive sur [AB].',
              forme([A, B, C]) + trait(A, H, 'pointillés') + trait(C, K, 'pointillés') + droit(H, A, C) + droit(K, C, A) + nomme(A, 'A', G) + nomme(B, 'B', G) + nomme(C, 'C', G)) });
        },
        D329: () => {
          const { b, h, p, q } = tire(() => ({ b: ent(8, 20), h: ent(8, 20), p: ent(2, 6), q: ent(2, 6) }), x => x.b * x.h % 2 === 0 && x.p * x.q % 2 === 0 && 2 * x.p <= x.b && 2 * x.q <= x.h);
          return nombre((b * h - p * q) / 2, `Une plaque triangulaire a un côté de ${b} cm, avec une hauteur de ${h} cm sur ce côté. On y perce un trou en triangle : côté ${p} cm, hauteur ${q} cm. Quelle aire reste-t-il ?`,
            ['Calcule l\'aire de la plaque, puis celle du trou.', 'Enlève l\'aire du trou.'],
            [[b * h / 2, 'Il faut encore enlever le <b>trou</b>.'], [b * h - p * q, 'Un triangle, c\'est la <b>moitié</b> de côté × hauteur.'], [(b * h + p * q) / 2, 'Un trou, ça <b>enlève</b> de l\'aire.']], { unite: 'cm²' });
        },
      },
    },

    mediane: {
      moyen: {
        D330: () => {
          const b = ent(5, 40);
          return nombre(b / 2, `${MEDIANE} BC mesure ${b} m : combien mesure BM ?`,
            ['M est un point particulier du côté [BC].', 'Une médiane arrive au milieu du côté.'],
            [[b, 'Ça, c\'est le côté <b>entier</b>.'], [2 * b, 'M est <b>sur</b> le côté [BC].']], { unite: 'm', ...VIRGULE });
        },
        D331: () => {
          const s = ent(10, 90);
          return nombre(s / 2, `${MEDIANE} L'aire de ABC est de ${s} m² : quelle est l'aire de ABM ?`,
            ['Une médiane partage le triangle en deux parties. Comment sont leurs aires ?', 'Les deux parties ont la même aire.'],
            [[s, 'Ça, c\'est l\'aire du triangle <b>entier</b>.'], [s / 3, 'Une médiane fait <b>deux</b> parties.']], { unite: 'm²', ...VIRGULE });
        },
        D332: () => {
          const s = ent(5, 60);
          return nombre(s, `${MEDIANE} L'aire de ABM est de ${s} m² : quelle est l'aire de ACM ?`,
            ['ABM et ACM sont les deux parties faites par la médiane.', 'M est le milieu de [BC] : compare leurs aires.'],
            [[2 * s, 'Ça, c\'est l\'aire du triangle <b>entier</b>.'], [s / 2, 'Les deux parties ont la <b>même</b> aire.']], { unite: 'm²' });
        },
      },
      difficile: {
        D333: () => {
          const s = ent(5, 80);
          return nombre(2 * s, `${MEDIANE} L'aire de ABM est de ${s} m² : quelle est l'aire de ABC ?`,
            ['Quelle part du triangle entier ABM représente-t-il ?', 'ABM et ACM ont la même aire.'],
            [[s, 'ABM n\'est qu\'une <b>partie</b> de ABC.'], [s / 2, 'ABC est plus <b>grand</b> que ABM.'], [3 * s, 'Une médiane fait <b>deux</b> parties.']], { unite: 'm²' });
        },
        D334: () => {
          const { b, h } = tire(() => ({ b: 2 * ent(3, 10), h: ent(3, 12) }), x => x.b * x.h % 4 === 0 && x.h <= x.b && 4 * x.h >= x.b);
          const f = echelle([[0, 0], [b, 0], [.3 * b, h]], 150, { gauche: 62, dessous: 48 }), [A, B, C, M, H] = [[.3 * b, h], [0, 0], [b, 0], [b / 2, 0], [.3 * b, 0]].map(f);
          return nombre(b * h / 4, `${MEDIANE} BC mesure ${b} m et la hauteur issue de A mesure ${h} m : quelle est l'aire de ABM ?`,
            ['Calcule d\'abord l\'aire de ABC, ou la longueur BM.', 'ABM a la même hauteur que ABC.'],
            [[b * h / 2, 'Ça, c\'est l\'aire de <b>ABC</b>.'], [b * h, 'Il manque deux étapes : pense à l\'aire d\'un <b>triangle</b>.']],
            { unite: 'm²', ...figure('D334', 150, `Un triangle ABC, sa médiane [AM] et sa hauteur issue de A. BC mesure ${b} m et la hauteur ${h} m.`,
              forme([A, B, C]) + trait(A, M) + trait(A, H, 'pointillés') + droit(H, A, B) + mot(plus(A, [0, -13]), 'A') + [[B, 'B'], [M, 'M'], [C, 'C']].map(([p, n]) => mot(plus(p, [0, 13]), n)).join('')
              + cote(C, B, `${b} m`, -26) + cote([B[0], A[1]], B, `${h} m`, 18)) });
        },
        D335: () => {
          const s = 4 * ent(3, 24), f = echelle([[0, 0], [10, 0], [3.5, 4]], 142), [A, B, C, M, N] = [[3.5, 4], [0, 0], [10, 0], [5, 0], [4.25, 2]].map(f);
          return nombre(s / 4, `${MEDIANE} N est le milieu de [AM]. L'aire de ABC est de ${s} m² : quelle est l'aire de ABN ?`,
            ['Commence par l\'aire de ABM.', 'Dans le triangle ABM, que représente [BN] ?'],
            [[s / 2, 'Ça, c\'est l\'aire de <b>ABM</b>.'], [s / 3, 'On partage en deux, puis encore en <b>deux</b>.']],
            { unite: 'm²', ...figure('D335', 142, 'Un triangle ABC et sa médiane [AM]. N est le milieu de [AM]. Le triangle ABN est coloré.',
              forme([A, B, C]) + forme([A, B, N], OR) + trait(A, M) + mot(plus(A, [0, -13]), 'A') + mot(plus(N, [15, 0]), 'N') + [[B, 'B'], [M, 'M'], [C, 'C']].map(([p, n]) => mot(plus(p, [0, 13]), n)).join('')) });
        },
      },
    },

    parallelogramme: {
      moyen: {
        D336: () => {
          const { a, b } = differents(() => ent(3, 25));
          return nombre(a, `ABCD est un parallélogramme, avec AB = ${a} m et BC = ${b} m. Combien mesure CD ?`,
            ['Quel est le côté opposé à [CD] ?', 'Compare les côtés opposés d\'un parallélogramme.'],
            [[b, '[BC] touche [CD]. Cherche le côté <b>opposé</b>.'], [a + b, 'On cherche la longueur d\'<b>un seul</b> côté.']], { unite: 'm' });
        },
        D337: () => {
          const k = ent(5, 40);
          return nombre(k, `Les diagonales d'un parallélogramme ABCD se coupent en O. OB mesure ${nb(k / 2)} m : combien mesure BD ?`,
            ['Où est O sur la diagonale [BD] ?', 'O est le milieu de [BD] : compare OB et OD.'],
            [[k / 2, 'Ça, c\'est <b>la moitié</b> de la diagonale.'], [k / 4, 'OB est déjà <b>la moitié</b> de BD.']], { unite: 'm', ...VIRGULE });
        },
        D338: () => {
          const { a, b } = differents(() => ent(3, 25));
          return nombre(2 * (a + b), `ABCD est un parallélogramme, avec AB = ${a} m et BC = ${b} m. Quel est son périmètre ?`,
            ['Un parallélogramme a quatre côtés. Combien mesurent les deux autres ?', `AB et BC font ${a + b} m ensemble. C'est quelle part du tour ?`],
            [[a + b, 'Il y a <b>quatre</b> côtés.'], [a * b, 'Pour un périmètre, on <b>ajoute</b> les longueurs.']], { unite: 'm' });
        },
      },
      difficile: {
        D339: () => {
          const { a, b } = differents(() => ent(3, 25));
          return nombre(b, `Un parallélogramme ABCD a un périmètre de ${2 * (a + b)} m, et AB = ${a} m. Combien mesure BC ?`,
            ['AB + BC, c\'est quelle part du périmètre ?', `AB + BC, c'est la moitié du périmètre : ${a + b} m.`],
            [[a + 2 * b, 'Le périmètre compte chaque côté <b>deux fois</b>.'], [2 * b, 'Ça, c\'est BC et DA <b>ensemble</b>.']], { unite: 'm' });
        },
        D340: () => {
          const a = angle(30, 150), t = a * Math.PI / 180, bas = [[0, 0], [6, 0]], cotes = bas.map(p => plus(p, [Math.cos(t), Math.sin(t)], 3)), f = echelle([...bas, ...cotes], 142), [A, B, D, C] = [...bas, ...cotes].map(f), O = milieu(A, C);
          return nombre(180 - a, `ABCD est un parallélogramme et l'angle en A mesure ${a}°. Combien mesure l'angle en B ?`,
            ['Les côtés [AD] et [BC] sont parallèles, et (AB) les coupe.', 'Prolonge [AB] après B : quel angle est égal à celui en A ?'],
            [[a, 'Les côtés sont penchés : l\'angle en B n\'est pas <b>égal</b> à celui en A.'], [90 - a, PLAT]],
            { ...DEGRES, ...figure('D340', 142, `Un parallélogramme ABCD. L'angle en A mesure ${a}°, l'angle en B est inconnu.`,
              forme([A, B, C, D]) + arc(A, B, D, `${a}°`) + arc(B, A, C, '?') + [[A, 'A'], [B, 'B'], [C, 'C'], [D, 'D']].map(([p, n]) => nomme(p, n, O)).join('')) });
        },
        D341: () => {
          // [AB] est en bas ; (x, y) est la place de O, assez haut et entre A et B pour une figure lisible
          const { p, q, c, x, y } = tire(() => { const t = { p: 2 * ent(4, 15), q: 2 * ent(4, 15), c: ent(5, 25) }, u = (t.c ** 2 + (t.p ** 2 - t.q ** 2) / 4) / (2 * t.c); return { ...t, x: u, y: Math.sqrt(Math.max(0, t.p ** 2 / 4 - u * u)) }; },
            t => t.p !== t.q && t.x > .1 * t.c && t.x < .9 * t.c && t.y > .2 * t.c && t.y < .8 * t.c);
          const coins = [[0, 0], [c, 0], [2 * x, 2 * y], [2 * x - c, 2 * y]], f = echelle(coins, 146), [A, B, C, D] = coins.map(f), O = f([x, y]);
          return nombre(p / 2 + q / 2 + c, `Les diagonales du parallélogramme ABCD se coupent en O. AC = ${p} m, BD = ${q} m et AB = ${c} m : quel est le périmètre du triangle OAB ?`,
            ['Combien mesurent OA et OB ?', `OA mesure ${p / 2} m et OB mesure ${q / 2} m.`],
            [[p + q + c, 'OA et OB ne sont que <b>la moitié</b> des diagonales.'], [p / 2 + q / 2, 'N\'oublie pas le côté <b>[AB]</b>.']],
            { unite: 'm', ...figure('D341', 146, 'Un parallélogramme ABCD et ses diagonales, qui se coupent en O. Le triangle OAB est coloré.',
              forme([A, B, C, D]) + forme([O, A, B], OR) + trait(A, C) + trait(B, D) + mot(plus(O, [0, -15]), 'O') + [[A, 'A'], [B, 'B'], [C, 'C'], [D, 'D']].map(([s, n]) => nomme(s, n, O)).join('')) });
        },
      },
    },

    'parallelogrammes-particuliers': {
      moyen: {
        D342: () => {
          const k = tire(() => ent(5, 50), x => x !== 8);
          return nombre(2 * k, `Un côté d'un losange mesure ${nb(k / 2)} m. Quel est le périmètre du losange ?`,
            ['Que sait-on des quatre côtés d\'un losange ?', 'Ils ont la même longueur. Ajoute-les tous.'],
            [[k, 'Un losange a <b>quatre</b> côtés.'], [k * k / 4, 'Pour un périmètre, on <b>ajoute</b> les longueurs.']], { unite: 'm', ...VIRGULE });
        },
        D343: () => {
          const a = ent(4, 40);
          return nombre(a, `ABCD est un rectangle et AC = ${a} m. Combien mesure BD ?`,
            ['[AC] et [BD] sont les deux diagonales du rectangle.', 'Compare les deux diagonales d\'un rectangle.'],
            [[2 * a, '[AC] est déjà une diagonale <b>entière</b>.'], [a / 2, '[BD] est une diagonale <b>entière</b>.']], { unite: 'm' });
        },
        D344: () => {
          const noms = ['un rectangle', 'un losange', 'un carré'];
          const [k, propriete] = parmi([[0, 'a un angle droit'], [1, 'a deux côtés qui se suivent de même longueur'], [1, 'a des diagonales perpendiculaires'], [0, 'a des diagonales de même longueur'],
            [2, 'a un angle droit et des diagonales perpendiculaires'], [2, 'a des diagonales perpendiculaires et de même longueur']]);
          return choix(noms[k], noms.filter((_, i) => i !== k), `Un parallélogramme ${propriete}. Quel est son nom le plus précis, à coup sûr ?`,
            ['Dessine un exemple, puis essaie de le déformer sans perdre la propriété.', 'Est-ce une propriété du rectangle, du losange, ou des deux ?']);
        },
      },
      difficile: {
        D345: () => {
          const k = ent(5, 40);
          return nombre(k, `Les diagonales du rectangle ABCD se coupent en O. OA mesure ${nb(k / 2)} m : combien mesure BD ?`,
            ['Combien mesure AC ?', 'Compare les deux diagonales d\'un rectangle.'],
            [[k / 2, 'Ça, c\'est OB. On cherche la diagonale <b>entière</b>.'], [2 * k, 'C\'est trop : une diagonale, c\'est <b>deux</b> fois OA.']], { unite: 'm', ...VIRGULE });
        },
        D346: () => {
          const { a: p, b: q } = differents(() => 2 * ent(2, 10));
          return nombre(p * q / 2, `Les diagonales d'un losange mesurent ${p} m et ${q} m. Quelle est l'aire du losange ?`,
            ['Les diagonales font quatre triangles rectangles pareils.', 'Dans chacun, l\'angle droit est entre deux moitiés de diagonales.'],
            [[p * q, 'Ça, c\'est l\'aire du <b>rectangle</b> autour du losange.'], [p * q / 4, 'Ça, c\'est seulement <b>la moitié</b> du losange.'], [p * q / 8, 'Ça, c\'est <b>un seul</b> des quatre triangles.']], { unite: 'm²' });
        },
        D347: () => {
          // [AB] est en bas si l'angle est petit, à gauche sinon : le rectangle est toujours couché
          const a = tire(() => ent(20, 70), x => x !== 60 && x !== 45), l = Math.tan(a * Math.PI / 180), coins = a < 45 ? [[0, 0], [1, 0], [1, l], [0, l]] : [[0, 0], [0, 1], [l, 1], [l, 0]];
          const f = echelle(coins, 150), [A, B, C, D] = coins.map(f), O = milieu(A, C);
          return nombre(180 - 2 * a, `Les diagonales du rectangle ABCD se coupent en O, et l'angle OAB mesure ${a}°. Combien mesure l'angle AOB ?`,
            ['Compare les longueurs OA et OB.', 'Le triangle OAB est isocèle en O.'],
            [[180 - a, 'Dans le triangle OAB, <b>deux</b> angles mesurent autant.'], [a, 'L\'angle OBA mesure autant. On cherche celui en <b>O</b>.'], [90 - a, 'Ça, c\'est l\'angle OAD.']],
            { ...DEGRES, ...figure('D347', 150, `Un rectangle ABCD et ses diagonales, qui se coupent en O. L'angle OAB mesure ${a}°, l'angle AOB est inconnu.`,
              forme([A, B, C, D]) + trait(A, C) + trait(B, D) + arc(A, B, O, `${a}°`) + arc(O, A, B, '?') + mot(plus(O, a < 45 ? [0, -15] : [16, 0]), 'O') + [[A, 'A'], [B, 'B'], [C, 'C'], [D, 'D']].map(([p, n]) => nomme(p, n, O)).join('')) });
        },
      },
    },

    'aire-parallelogramme': {
      moyen: {
        D348: () => {
          const b = ent(4, 20), h = ent(3, 12);
          return nombre(b * h, `Un parallélogramme a un côté de ${b} m. La hauteur qui va avec mesure ${h} m : quelle est l'aire du parallélogramme ?`,
            ['Pense au rectangle obtenu en découpant le parallélogramme.', 'Ce rectangle a le même côté et la même hauteur.'],
            [[b * h / 2, POUR_TRIANGLE], [b + h, MULTIPLIER]], { unite: 'm²' });
        },
        D349: () => {
          const { b, c, h } = tire(() => ({ b: ent(8, 20), c: ent(4, 12), h: ent(3, 11) }), x => x.h < x.c && x.c < x.b);
          return nombre(b * h, `Un parallélogramme a des côtés de ${b} m et ${c} m. La hauteur qui arrive sur le côté de ${b} m mesure ${h} m : quelle est l'aire du parallélogramme ?`,
            ['Une des trois longueurs ne sert pas.', 'Avec quel côté va cette hauteur ?'],
            [[b * c, 'Il faut la <b>hauteur</b>, pas l\'autre côté.'], [c * h, 'Cette hauteur va avec l\'<b>autre</b> côté.'], [2 * (b + c), 'Ça, c\'est le <b>périmètre</b>.']], { unite: 'm²' });
        },
        D350: () => {
          const d = ent(1, 6), k = 2 * ent(3, 15) + 1;
          return nombre(5 * d * k, `Un champ a la forme d'un parallélogramme. Un côté mesure ${10 * d} m et la hauteur qui va avec mesure ${nb(k / 2)} m : quelle est l'aire du champ ?`,
            ['On multiplie le côté par la hauteur.', `Calcule ${10 * d} × ${(k - 1) / 2}, puis ajoute la moitié de ${10 * d}.`],
            [[5 * d * k / 2, POUR_TRIANGLE]], { unite: 'm²', ...VIRGULE });
        },
      },
      difficile: {
        D351: () => {
          const b = ent(4, 15), h = ent(3, 12);
          return nombre(h, `Un parallélogramme a une aire de ${b * h} m². Un de ses côtés mesure ${b} m : combien mesure la hauteur qui va avec ?`,
            ['Quel nombre, multiplié par le côté, donne l\'aire ?', `Combien de fois ${b} y a-t-il dans ${b * h} ?`],
            [[2 * h, 'On double l\'aire pour un <b>triangle</b>, pas ici.'], [b * h - b, 'L\'aire est un <b>produit</b> : côté × hauteur.']], { unite: 'm' });
        },
        D352: () => {
          const { a, b, h } = tire(() => ({ a: 2 * ent(3, 10), b: ent(3, 12), h: ent(2, 8) }), x => x.b + x.h <= 1.2 * x.a);
          const f = echelle([[0, 0], [a, 0], [a / 2, b + h]], 150, { gauche: 20, droite: 62, dessus: 10, dessous: 34 }), [P, Q, R, S, T] = [[0, 0], [a, 0], [a, b], [0, b], [a / 2, b + h]].map(f);
          return nombre(a * b + a * h / 2, `Voici un temple vu de face : un rectangle de ${a} m sur ${b} m, et un toit en triangle de ${h} m de haut. Quelle est l'aire totale ?`,
            ['Calcule l\'aire du rectangle, puis celle du triangle.', 'Le côté du triangle qui touche le rectangle mesure autant que la largeur.'],
            [[a * (b + h), 'Le toit est un <b>triangle</b>, pas un rectangle.'], [a * b, 'Ajoute aussi l\'aire du <b>toit</b>.'], [a * h / 2, 'Ajoute aussi l\'aire du <b>rectangle</b>.']],
            { unite: 'm²', ...figure('D352', 150, `Un rectangle de ${a} m de large et ${b} m de haut. Un triangle aussi large est posé dessus, avec une hauteur de ${h} m.`,
              forme([P, Q, R, S]) + forme([S, R, T], OR) + trait(T, [R[0] + 20, T[1]], 'pointillés') + cote(Q, P, `${a} m`, -12) + cote(R, Q, `${b} m`, -14) + cote([R[0], T[1]], R, `${h} m`, -14)) });
        },
        D353: () => {
          const b = ent(2, 9), h = 5 * ent(4, 19);
          return nombre(100 * b * h, `Un parallélogramme a un côté de ${b} m, et la hauteur qui va avec mesure ${h} cm. Quelle est l'aire du parallélogramme, en cm² ?`,
            ['Les deux longueurs doivent être dans la même unité.', 'Combien de centimètres mesure le côté ?'],
            [[b * h, 'Le côté est en <b>mètres</b> : change-le d\'abord en centimètres.'], [50 * b * h, POUR_TRIANGLE]], { unite: 'cm²' });
        },
      },
    },

    'aire-disque': {
      moyen: {
        D354: () => {
          const r = parmi(RAYONS), [objet, de] = parmi(RONDS);
          return nombre(pi(r * r), `${objet} a un rayon de ${r} m. Calcule son aire ${EN_PRENANT}`,
            ['Calcule d\'abord rayon × rayon.', `${r} × ${r} = ${r * r}. Multiplie maintenant par 3,14.`],
            [[pi(2 * r), `Ça, c'est le <b>tour</b> ${de}.`], [pi(r), DEUX_FOIS], [pi(4 * r * r), 'Tu as pris le <b>diamètre</b>.']], { unite: 'm²', ...VIRGULE });
        },
        D355: () => {
          const r = parmi(RAYONS), d = 2 * r, [objet, de] = parmi(RONDS);
          return nombre(pi(r * r), `${objet} a un diamètre de ${d} m. Calcule son aire ${EN_PRENANT}`,
            ['Cherche d\'abord le rayon.', `Le rayon mesure ${r} m. Calcule rayon × rayon.`],
            [[pi(d * d), `${d} m, c'est le <b>diamètre</b> : prends d'abord le rayon.`], [pi(d), `Ça, c'est le <b>tour</b> ${de}.`], [pi(d * r), 'C\'est le diamètre qu\'il faut diviser par 2, <b>avant</b> de multiplier.']], { unite: 'm²', ...VIRGULE });
        },
        D356: () => {
          const r = ent(3, 12);
          return nombre(r * r, `L'aire d'un disque de rayon ${r} cm s'écrit 💎 × π, en cm². Quel nombre se cache sous la pierre ?`,
            ['Aire = π × rayon × rayon.', `Le rayon vaut ${r}. Calcule rayon × rayon.`],
            [[2 * r, '2 × rayon × π, c\'est le <b>tour</b> du disque.'], [r, DEUX_FOIS]]);
        },
      },
      difficile: {
        D357: () => {
          const [objet, u, rayons] = parmi([['Une scène', 'm', [4, 6, 8, 10, 20]], ['Un tapis', 'dm', [6, 8, 10, 20]], ['Un éventail', 'cm', [10, 20, 30, 40]]]), r = parmi(rayons), m = r / 2;
          return nombre(pi(m * r), `${objet} a la forme d'un demi-disque de rayon ${r} ${u}. Calcule son aire ${EN_PRENANT}`,
            ['Calcule d\'abord l\'aire du disque entier.', `Le disque entier a une aire de ${nb(pi(r * r))} ${u}².`],
            [[pi(r * r), 'Ça, c\'est l\'aire du disque <b>entier</b>.'], [pi(m * m), 'C\'est l\'<b>aire</b> qu\'il faut diviser par 2, pas le rayon.']], { unite: `${u}²`, ...VIRGULE });
        },
        D358: () => {
          const { r, q } = tire(() => ({ r: parmi([4, 5, 6, 10]), q: parmi([2, 3, 4, 5, 6, 8]) }), x => x.q < x.r && 5 * x.q >= 2 * x.r);
          const O = [160, 71], R = 64, rond = (rayon, fond) => `<circle cx="${O[0]}" cy="${O[1]}" r="${rayon.toFixed(1)}" fill="${fond}" stroke="${TRAIT}" stroke-width="2"/>`, bord = plus(O, [-.6, .8], R * q / r), loin = plus(O, [1, 0], R);
          return nombre(pi(r * r - q * q), `Une allée fait le tour d'un bassin rond de rayon ${q} m. Ensemble, ils forment un disque de rayon ${r} m. Calcule l'aire de l'allée ${EN_PRENANT}`,
            ['Calcule l\'aire du grand disque, puis celle du bassin.', 'L\'allée, c\'est ce qui reste quand on enlève le bassin.'],
            [[pi(r * r), 'Il faut enlever le <b>bassin</b>.'], [pi((r - q) ** 2), 'Calcule les deux aires <b>avant</b> de soustraire.'], [pi(q * q), 'Ça, c\'est l\'aire du <b>bassin</b>.']],
            { unite: 'm²', ...VIRGULE, ...figure('D358', 142, `Deux disques de même centre : le bassin, de rayon ${q} m, et autour de lui l'allée, jusqu'à ${r} m du centre.`,
              rond(R, OR) + rond(R * q / r, '#a9defa') + trait(O, bord) + trait(O, loin) + `<circle cx="${O[0]}" cy="${O[1]}" r="3" fill="${TRAIT}"/>`
              + trait(bord, [64, 122], 'pointillés') + mot([44, 122], `${q} m`, COTE) + trait(loin, [250, 71], 'pointillés') + mot([274, 71], `${r} m`, COTE)) });
        },
        D359: () => {
          const [objet, u, rayons] = parmi([['Une cour ronde', 'm', [3, 4, 5, 6, 10, 20, 30]], ['Un plateau rond', 'cm', [5, 6, 10, 20, 30]]]), r = parmi(rayons);
          return nombre(r, `${objet} a une aire de ${nb(pi(r * r))} ${u}², calculée avec 3,14 pour π. Combien mesure son rayon ?`,
            ['Divise l\'aire par 3,14.', 'Quel nombre, multiplié par lui-même, donne ce résultat ?'],
            [[r * r, 'Ça, c\'est rayon <b>× rayon</b>.'], [r * r / 2, 'Cherche le nombre qui, multiplié <b>par lui-même</b>, donne ce résultat.'], [2 * r, 'Ça, c\'est le <b>diamètre</b>.']], { unite: u });
        },
      },
    },

    volumes: {
      moyen: {
        D360: () => {
          const { a, b } = tire(() => ({ a: ent(5, 12), b: ent(3, 9) }), x => x.b < x.a), h = ent(2, 9);
          return nombre(a * b * h, `Un coffre est un pavé droit de ${a} dm de long, ${b} dm de large et ${h} dm de haut. Quel est son volume ?`,
            ['Calcule d\'abord l\'aire du fond.', `Le fond a une aire de ${a * b} dm². Multiplie par la hauteur.`],
            [[a + b + h, VOLUME], [a * b, FOND]], { unite: 'dm³' });
        },
        D361: () => {
          const s = ent(6, 40), h = ent(3, 15);
          return nombre(s * h, `Un prisme droit a une base de ${s} cm² et une hauteur de ${h} cm. Quel est son volume ?`,
            ['Imagine la base qui monte jusqu\'en haut.', 'Volume = aire de la base × hauteur.'],
            [[s * h / 2, 'L\'aire de la base est <b>déjà</b> calculée.'], [s + h, VOLUME]], { unite: 'cm³' });
        },
        D362: () => {
          const [r, h] = parmi([[ent(3, 6), parmi([5, 10, 20])], [10, ent(5, 9)]]);
          return nombre(pi(r * r * h), `Un tonneau est un cylindre de rayon ${r} dm et de hauteur ${h} dm. Calcule son volume ${EN_PRENANT}`,
            ['Calcule d\'abord l\'aire du disque du fond.', `Le fond a une aire de ${nb(pi(r * r))} dm². Multiplie par la hauteur.`],
            [[pi(r * r), FOND], [pi(2 * r * h), TOUR], [pi(r * h), DEUX_FOIS]], { unite: 'dm³', ...VIRGULE });
        },
      },
      difficile: {
        D363: () => {
          const { a, b } = tire(() => ({ a: ent(4, 12), b: ent(2, 9) }), x => x.b < x.a), h = ent(2, 9);
          return nombre(h, `Un pavé droit a un volume de ${a * b * h} m³. Il mesure ${a} m de long et ${b} m de large : quelle est sa hauteur ?`,
            ['Calcule d\'abord l\'aire du fond.', `Le fond a une aire de ${a * b} m². Divise le volume par cette aire.`],
            [[b * h, 'Divise aussi par la <b>largeur</b>.'], [a * h, 'Divise aussi par la <b>longueur</b>.'], [a * b * h - a * b, 'Le volume est un <b>produit</b>, pas une somme.']], { unite: 'm' });
        },
        D364: () => {
          const { b, h } = tire(() => ({ b: ent(2, 8), h: ent(2, 6) }), x => x.b * x.h % 2 === 0), l = ent(3, 12);
          // la face de devant est à l'échelle ; la longueur part en biais, raccourcie comme dans toute perspective
          const fuite = p => plus(p, [.6 * l, .22 * l]), face = [[0, 0], [b, 0], [b / 2, h]], f = echelle([...face, ...face.map(fuite)], 142, { gauche: 62, dessus: 12, dessous: 34 });
          const [P, Q, S] = face.map(f), [P2, Q2, S2] = face.map(p => f(fuite(p))), H = milieu(P, Q);
          return nombre(b * h / 2 * l, `Une tente est un prisme droit long de ${l} m. Sa base est un triangle : un côté de ${b} m, et une hauteur de ${h} m sur ce côté. Quel est le volume de la tente ?`,
            ['Calcule d\'abord l\'aire du triangle.', 'Multiplie-la par la longueur de la tente.'],
            [[b * h * l, 'La base est un <b>triangle</b>.'], [b * h / 2, 'Ça, c\'est l\'aire de la <b>base</b>.']],
            { unite: 'm³', ...figure('D364', 142, `Une tente en forme de prisme droit. Le triangle de devant a un côté de ${b} m et une hauteur de ${h} m. La tente est longue de ${l} m.`,
              forme([Q, Q2, S2, S]) + forme([P, Q, S], OR) + trait(P, P2, 'pointillés') + trait(P2, Q2, 'pointillés') + trait(P2, S2, 'pointillés') + trait(S, H, 'pointillés') + droit(H, S, Q)
              + cote(Q, P, `${b} m`, -12) + cote([P[0], S[1]], P, `${h} m`, 14) + cote(Q2, Q, `${l} m`, -12)) });
        },
        D365: () => {
          const r = ent(3, 6), d = 2 * r, h = parmi([5, 10, 20, 30]);
          return nombre(pi(r * r * h), `Un puits est un cylindre de ${d} m de diamètre et de ${h} m de profondeur. Calcule son volume ${EN_PRENANT}`,
            ['Cherche d\'abord le rayon.', 'Calcule l\'aire du disque, puis multiplie par la profondeur.'],
            [[pi(d * d * h), 'Il faut d\'abord trouver le <b>rayon</b>.'], [pi(r * r), FOND], [pi(d * h), TOUR]], { unite: 'm³', ...VIRGULE });
        },
      },
    },

    unites: {
      moyen: {
        D366: () => {
          const a = ent(2, 60);
          return nombre(100 * a, `Un mur mesure ${a} m². Combien de dm² cela fait-il ?`,
            ['Un carré de 1 m de côté, c\'est 10 dm sur 10 dm.', 'Combien de carrés de 1 dm de côté y a-t-il dans 1 m² ?'],
            [[10 * a, 'Dans 1 m², il y a 10 × <b>10</b> dm².'], [1000 * a, 'Ça, ce serait pour des <b>volumes</b>.']], { unite: 'dm²' });
        },
        D367: () => {
          const k = tire(() => ent(11, 99), x => x % 10);
          return nombre(100 * k, `Une citerne contient ${nb(k / 10)} m³ d'eau. Combien de litres cela fait-il ?`,
            ['1 litre, c\'est 1 dm³.', 'Un cube de 1 m de côté, c\'est 10 dm sur 10 dm sur 10 dm.'],
            [[10 * k, 'Dans 1 m³, il y a 10 × 10 × <b>10</b> dm³.'], [k, 'Dans 1 m³, il y a <b>10 × 10</b> × 10 dm³.']], { unite: 'L' });
        },
        D368: () => {
          const k = tire(() => ent(5, 45), x => x % 10);
          return nombre(100 * k, `Une gourde contient ${nb(k / 10)} L d'eau. Combien de cm³ cela fait-il ?`,
            ['1 litre, c\'est 1 dm³.', 'Un cube de 1 dm de côté, c\'est 10 cm sur 10 cm sur 10 cm.'],
            [[10 * k, 'Dans 1 dm³, il y a 10 × 10 × <b>10</b> cm³.'], [k, 'Dans 1 dm³, il y a <b>10 × 10</b> × 10 cm³.']], { unite: 'cm³' });
        },
      },
      difficile: {
        D369: () => {
          const a = ent(2, 40);
          return nombre(a / 2, `Une dalle a une aire de ${5000 * a} cm². Quelle est son aire en m² ?`,
            ['Un carré de 1 m de côté mesure 100 cm sur 100 cm.', 'Combien de cm² y a-t-il dans 1 m² ?'],
            [[50 * a, 'Dans 1 m², il y a 100 × <b>100</b> cm².'], [5 * a, 'Dans 1 m², il y a <b>100 × 100</b> cm².']], { unite: 'm²', ...VIRGULE });
        },
        D370: () => {
          const { a, b } = tire(() => ({ a: 10 * ent(4, 10), b: 10 * ent(2, 5) }), x => x.b < x.a), h = 10 * ent(2, 6);
          return nombre(a * b * h / 1000, `Un aquarium est un pavé droit de ${a} cm sur ${b} cm, haut de ${h} cm. Combien de litres contient-il quand il est plein ?`,
            ['Change d\'abord les longueurs en décimètres.', '1 dm³, c\'est 1 litre.'],
            [[a * b * h, 'Ça, ce sont des <b>cm³</b>. Combien en faut-il pour 1 litre ?'], [a * b * h / 100, '1 litre, c\'est <b>1000</b> cm³.']], { unite: 'L' });
        },
        D371: () => {
          const v = ent(1, 12), d = parmi([20, 25, 40, 50, 100, 125, 200]);
          return nombre(1000 * v / d, `Un bassin de ${v} m³ est plein. Il se vide de ${d} L par minute : en combien de minutes est-il vide ?`,
            ['Combien de litres contient le bassin ?', 'Combien de fois faut-il enlever ce qui part en une minute ?'],
            [[100 * v / d, '1 m³, c\'est <b>1000</b> litres.'], [1000 * v, 'Ça, c\'est le nombre de <b>litres</b> du bassin.']], { unite: 'min' });
        },
      },
    },
  });
})();
