/* Calculîles — les défis du Marché des Proportions, étape 5e : D200 à D265.
   Même format que defis.js, chargé avant. L'indice 1 vient de la notion, l'indice 2 de la recette.
   Les formules s'écrivent avec des mots (prix = 5 + 2 × tours) : l'île s'ouvre en même temps que celle des lettres. */
(() => {
  'use strict';

  const { calcul } = window.ECRITURE;
  const { ent, parmi, tire, nb, mesures, formes } = window.OUTILS_DEFIS;
  // « 12 pièces », « 40 % », « 2 h 30 min », « 1 100 » et « met-elle » restent sur la même ligne
  const colle = mesures('%|kg|km/h|km|cm|m|mL|h|min|litres|minutes|heures?|pièces?');
  const { nombre, choix } = formes(s => colle(s).replace(/(\d\u00a0h|«) | (?=»)/g, '$1\u00a0').replace(/-(?=elle|il|on|tu|midi)/g, '\u2060-\u2060')
    .replace(/(?<![\d,])\d(?=\d{3}(?!\d))/g, '$&\u00a0'));
  const pieces = n => `${nb(n)} pièce${n > 1 ? 's' : ''}`;
  // un choix, ou un morceau de choix, qui ne se coupe pas
  const entier = s => s.replace(/ /g, '\u00a0');
  const tableau = (...lignes) => ({ dessin: { tableau: lignes.map(l => l.map(String)) } });
  const VIRGULE = { touches: ',' };
  const PIECES = { unite: 'pièces' };

  // a et b différents, b n'est pas un multiple de a : on ne passe pas de l'un à l'autre en multipliant
  const deuxQuantites = (tireA, tireB) => tire(() => ({ a: tireA(), b: tireB() }), x => x.a !== x.b && x.b % x.a);
  const cent = liste => ({ p: parmi(liste), n: 20 * ent(2, 15) });
  // le pourcentage facile d'où partir pour prendre p % de n
  const facile = (p, n) => ({ 10: `Pour prendre 10 %, on partage ${n} en 10 parts égales.`, 25: '25 %, c\'est le quart.', 50: '50 %, c\'est la moitié.', 75: `25 % de ${n}, c'est ${n / 4}.` })[p] || `10 % de ${n}, c'est ${n / 10}.`;
  // c objets sur n, au moins 2 de chaque sorte, sans tomber sur la moitié
  const partie = () => tire(() => { const n = parmi([10, 20, 25, 50]); return { n, c: ent(2, n - 2) }; }, x => 2 * x.c !== x.n);

  // les paniers vendus pendant cinq jours, et leur graphique
  // un seul jour a le plus grand nombre, un seul a le plus petit ; tous sont différents, sauf si on accepte des égaux
  const ventes = egaux => {
    const seul = (s, v) => s.indexOf(v) === s.lastIndexOf(v);
    const s = tire(() => Array.from({ length: 5 }, () => 10 * ent(1, 6)), x => egaux ? seul(x, Math.max(...x)) && seul(x, Math.min(...x)) : new Set(x).size === 5);
    return { s, haut: Math.max(...s), bas: Math.min(...s), le: v => s.indexOf(v) + 1,
      graphe: { dessin: { graphe: { x: { nom: 'jour', min: 0, max: 5, pas: 1 }, y: { nom: 'paniers', min: 0, max: 60, pas: 10 }, points: s.map((v, i) => [i + 1, v]) } } } };
  };
  const VENTES = 'Le graphique montre le nombre de paniers vendus en fonction du jour.';
  const PANIERS = { unite: 'paniers' };

  const PASSER = 'Comment passe-t-on d\'une quantité à l\'autre : en multipliant, en partageant, en ajoutant ?';
  const TOUJOURS = 'Dans chaque cas, par quel nombre multiplie-t-on la quantité pour trouver le prix ?';
  const UN = 'Cherche d\'abord la valeur pour 1.';
  const COEFFICIENT = 'Le coefficient, c\'est ce que vaut 1 kg, 1 m ou 1 perle.';
  const FACILE = 'Commence par un pourcentage facile : 10 %, 50 % ou 1 %.';
  const SUR_CENT = 'Avec la même proportion, combien y en aurait-il sur 100 ?';
  const ECHELLE = 'Que représente 1 cm de la carte ?';
  const VITESSE = 'Quelle distance fait-on en 1 heure ?';
  const REMPLACER = 'Remplace le mot de la formule par son nombre.';
  const AXES = 'Regarde d\'abord ce que mesure chaque axe.';
  const ZERO = 'Que paie-t-on pour 0 kg ? Et pour 1 kg ?';

  Object.assign(window.DEFIS, {
    'quantites-proportionnelles': {
      moyen: {
        D200: () => {
          const { q, p, m } = tire(() => ({ q: ent(2, 6), p: ent(5, 25), m: ent(2, 5) }), x => x.p % x.q);
          return nombre(p * m, `${q} mangues coûtent ${p} pièces. Combien coûtent ${q * m} de ces mangues, sans réduction ?`,
            [PASSER, `${q * m} mangues, c'est ${m} fois ${q} mangues.`],
            [[p + q * m - q, `On n'ajoute pas : il y a plusieurs fois ${q} mangues.`], [p * q * m, `${p} pièces, c'est le prix de ${q} mangues, pas d'une seule.`]], PIECES);
        },
        D201: () => {
          const { q, p, m } = tire(() => ({ q: ent(2, 5), p: ent(5, 20), m: ent(2, 5) }), x => x.p % x.q && x.p > 2 * x.q && x.p < 5 * x.q && x.q * x.m <= 12);
          return nombre(p, `Avec ${q * m} œufs, on fait ${p * m} crêpes. Combien en fait-on avec ${q} œufs, en gardant la même recette ?`,
            [PASSER, `${q} œufs, c'est ${q * m} œufs partagés en ${m}.`],
            [[p * m - q * m + q, 'On n\'enlève pas : on prend une <b>partie</b> de la recette.']], { unite: 'crêpes' });
        },
        D202: () => {
          const { a, b, t } = tire(() => ({ a: ent(2, 9), b: ent(2, 9), t: ent(2, 9) }), x => x.a !== x.b);
          return nombre((a + b) * t, `${a} kg de riz coûtent ${a * t} pièces et ${b} kg coûtent ${b * t} pièces. Combien coûtent ${a + b} kg de ce riz ?`,
            [PASSER, `${a + b} kg, c'est ${a} kg et encore ${b} kg.`],
            [[b * t + a, 'Ajoute les <b>prix</b>, pas les kilos.'], [a * t + b, 'Ajoute les <b>prix</b>, pas les kilos.']], PIECES);
        },
      },
      difficile: {
        D203: () => {
          const { d, h } = tire(() => ({ d: ent(2, 6), h: ent(4, 15) }), x => x.h % x.d);
          return nombre(3 * h, `${2 * d} litres de jus coûtent ${2 * h} pièces. Combien coûtent ${3 * d} litres du même jus, sans réduction ?`,
            [PASSER, `${d} litres coûtent ${h} pièces.`],
            [[2 * h + d, 'Les litres en plus ne coûtent pas 1 pièce chacun.'], [4 * h, `Ça, c'est pour le <b>double</b>, ${4 * d} litres.`], [h, `Ça, c'est pour ${d} litres.`]], PIECES);
        },
        D204: () => {
          const { q, p, m, r } = tire(() => ({ q: ent(2, 5), p: ent(5, 15), m: ent(2, 4), r: ent(2, 20) }), x => x.p % x.q), s = p * m + r;
          return nombre(r, `${q} melons coûtent ${p} pièces. Tu achètes ${q * m} de ces melons, sans réduction, et tu donnes ${s} pièces. Combien te rend-on ?`,
            [PASSER, `Les ${q * m} melons coûtent ${p * m} pièces.`],
            [[p * m, 'Ça, c\'est le <b>prix</b>. Combien te rend-on ?'], [s - p, `${p} pièces, c'est le prix de ${q} melons seulement.`]], PIECES);
        },
        D205: () => {
          const { a, b, t } = tire(() => ({ a: ent(3, 9), b: ent(2, 8), t: ent(3, 9) }), x => x.a !== x.b);
          return nombre((2 * a + b) * t, `${a} m de tissu coûtent ${a * t} pièces et ${b} m coûtent ${b * t} pièces. Combien coûtent ${2 * a + b} m de ce tissu ?`,
            [PASSER, `${2 * a + b} m, c'est ${a} m, encore ${a} m, et ${b} m.`],
            [[(a + b) * t, `Ça, c'est pour ${a + b} m.`], [2 * (a + b) * t, `Ça, c'est pour ${2 * (a + b)} m.`]], PIECES);
        },
      },
    },

    'reconnaitre-proportionnalite': {
      moyen: {
        D206: () => {
          const { q, p, m } = tire(() => ({ q: ent(2, 5), p: ent(5, 14), m: ent(2, 5) }), x => x.p !== x.q && ![-1, 2].includes((x.q - x.p) * (x.m - 1)));
          const offre = prix => `${q} citrons pour ${p} pièces, ${q * m} pour ${prix} pièces`;
          return choix(offre(p * m), [p + q * m - q, p * m - 1, p * m + 2].map(offre), 'Un seul marchand a des prix proportionnels au nombre de citrons. Lequel ?',
            [TOUJOURS, `${q * m} citrons, c'est ${m} fois ${q} citrons.`]);
        },
        D207: () => {
          const a = ent(2, 9), b = ent(2, 9), c = ent(3, 9);
          return choix(`Chaque pain coûte ${a} pièces.`, [`L'entrée du manège coûte ${b} pièces, puis chaque tour coûte ${a} pièces.`, `Un melon coûte ${c} pièces, deux melons coûtent ${2 * c - 1} pièces.`],
            'Une seule de ces règles donne un prix proportionnel à la quantité achetée. Laquelle ?',
            [TOUJOURS, 'Pour chaque règle, compare le prix de 1 et le prix de 2.']);
        },
        D208: () => {
          const a = ent(2, 9), b = ent(2, 9), c = ent(20, 40);
          return choix(entier(`prix = ${a} × masse`), [`prix = ${a} × masse + ${b}`, `prix = masse + ${a}`, `prix = ${c} − masse`].map(entier),
            'Une seule de ces formules donne un prix proportionnel à la masse. Laquelle ?',
            [TOUJOURS, 'Avec chaque formule, calcule le prix de 1 kg, puis de 2 kg.']);
        },
      },
      difficile: {
        D209: () => {
          const kilos = [2, 3, 5, 10];
          const { prix, k } = tire(() => { const t = ent(3, 12), i = ent(0, 3), e = parmi([-2, -1, 1, 2]); return { k: i, prix: kilos.map((m, j) => m * t + (i === j ? e : 0)) }; }, x => new Set(x.prix).size === 4);
          return choix(pieces(prix[k]), prix.filter((_, j) => j !== k).map(pieces), 'Le prix est proportionnel à la masse, mais un seul prix de ce tableau est mal recopié. Lequel ?',
            [TOUJOURS, 'Cherche le prix de 1 kg dans chaque colonne. Trois fois, tu trouves pareil.'], tableau(['Masse (kg)', ...kilos], ['Prix (pièces)', ...prix]));
        },
        D210: () => {
          const a = ent(2, 4), b = ent(5, 7), c = ent(8, 12), t = ent(3, 9), faux = c * t + parmi([-3, -2, 2, 3]);
          return nombre(c * t, `Le prix est proportionnel à la masse, mais le dernier prix de ce tableau est mal recopié. Quel est le bon prix de ${c} kg ?`,
            [TOUJOURS, `Les deux premiers prix sont justes : 1 kg coûte ${t} pièces.`],
            [[faux, 'Ça, c\'est le prix <b>mal recopié</b>.'], [b * t + c - b, 'Les kilos en plus ne coûtent pas 1 pièce chacun.']],
            { ...PIECES, ...tableau(['Masse (kg)', a, b, c], ['Prix (pièces)', a * t, b * t, faux]) });
        },
        D211: () => {
          const { d, h } = tire(() => ({ d: ent(2, 5), h: ent(3, 12) }), x => x.h !== x.d && x.h !== 2 * x.d), q = 2 * d, p = 2 * h;
          const etiquette = ([kg, prix]) => `${kg} kg : ${prix} pièces`;
          return choix(etiquette([3 * d, 3 * h]), [[q + 2, p + 2], [2 * q, p + q], [q + 1, p + 2]].map(etiquette),
            `Le prix du riz est proportionnel à sa masse : ${q} kg coûtent ${p} pièces. Une seule de ces étiquettes est juste. Laquelle ?`,
            [TOUJOURS, `${d} kg coûtent ${h} pièces.`]);
        },
      },
    },

    'retour-unite': {
      moyen: {
        D212: () => {
          const { a, b } = deuxQuantites(() => ent(3, 9), () => ent(2, 12)), u = ent(2, 9);
          return nombre(b * u, `${a} mangues pareilles coûtent ${a * u} pièces. Combien coûtent ${b} de ces mangues, sans réduction ?`,
            [UN, `Une mangue coûte ${u} pièces.`],
            [[a * u + b - a, 'Une mangue ne coûte pas 1 pièce.'], [u, 'Ça, c\'est le prix d\'<b>une</b> mangue.']], PIECES);
        },
        D213: () => {
          const { a, b } = deuxQuantites(() => parmi([2, 4, 6]), () => parmi([3, 5, 7, 9, 10])), u = parmi([3, 5, 7, 9]) / 2;
          return nombre(b * u, `${a} cordes pareilles, mises bout à bout, mesurent ${a * u} m. Combien mesurent ${b} de ces cordes, bout à bout ?`,
            [UN, `Une corde mesure ${nb(u)} m.`],
            [[u, 'Ça, c\'est la longueur d\'<b>une</b> corde.'], [a * u + b - a, 'Une corde ne mesure pas 1 m.']], { unite: 'm', ...VIRGULE });
        },
        D214: () => {
          const { a, b } = deuxQuantites(() => ent(3, 8), () => ent(2, 15)), u = ent(4, 12);
          return nombre(b * u, `Une fontaine verse ${a * u} litres en ${a} minutes, toujours au même rythme. Combien de litres verse-t-elle en ${b} minutes ?`,
            [UN, `En 1 minute, elle verse ${u} litres.`],
            [[u, 'Ça, c\'est en <b>1</b> minute.'], [a * u + b - a, 'En 1 minute, elle verse plus de 1 litre.']], { unite: 'L' });
        },
      },
      difficile: {
        D215: () => {
          const { a, b } = deuxQuantites(() => ent(3, 8), () => ent(2, 12)), u = ent(3, 9);
          return nombre(b, `${a} kg de cerises coûtent ${a * u} pièces. Au même prix, combien de kilos de cerises achètes-tu avec ${b * u} pièces ?`,
            [UN, `1 kg coûte ${u} pièces.`],
            [[u, 'Ça, c\'est le prix de 1 kg.'], [b * u - a * u + a, 'Un kilo ne coûte pas 1 pièce.']], { unite: 'kg' });
        },
        D216: () => {
          const { a, b } = tire(() => ({ a: ent(2, 6), b: ent(2, 6) }), x => x.a !== x.b), w = ent(2, 6), r = ent(1, 4), u = w + r, c = ent(3, 10);
          return nombre(c * r, `Chez Zoé, ${a} melons coûtent ${a * u} pièces. Chez Léo, ${b} melons coûtent ${b * w} pièces. Combien de pièces économises-tu en achetant ${c} melons chez Léo plutôt que chez Zoé ?`,
            [UN, `Un melon coûte ${u} pièces chez Zoé et ${w} pièces chez Léo.`],
            [[r, 'Ça, c\'est l\'économie pour <b>un</b> melon.'], [a * u - b * w, 'Compare le prix du <b>même</b> nombre de melons.']], PIECES);
        },
        D217: () => {
          const { a, b } = deuxQuantites(() => ent(3, 7), () => ent(2, 9)), u = ent(3, 8), r = ent(2, 20), s = b * u + r;
          return nombre(r, `${a} kg de figues coûtent ${a * u} pièces. Tu en achètes ${b} kg au même prix et tu donnes ${s} pièces. Combien te rend-on ?`,
            [UN, `1 kg coûte ${u} pièces, donc ${b} kg coûtent ${b * u} pièces.`],
            [[b * u, 'Ça, c\'est le <b>prix</b>. Combien te rend-on ?'], [s - a * u, `Tu achètes ${b} kg, pas ${a} kg.`]], PIECES);
        },
      },
    },

    coefficient: {
      moyen: {
        D218: () => {
          const a = ent(3, 9), u = ent(4, 15);
          return nombre(u, `Le prix du thé est proportionnel à sa masse : ${a} kg coûtent ${a * u} pièces. Par quel nombre multiplie-t-on la masse pour trouver le prix ?`,
            [COEFFICIENT, `${a} fois quel nombre donne ${a * u} ?`],
            [[a * u - a, 'Cherche une <b>multiplication</b>, pas une addition.']]);
        },
        D219: () => {
          const d = ent(2, 8), j = parmi([3, 5, 7, 9]), u = 2 * d;
          return nombre(d * j, `Les olives coûtent ${u} pièces le kilo. Quel est le prix de ${nb(j / 2)} kg d'olives ?`,
            [COEFFICIENT, `Un demi-kilo coûte ${d} pièces.`],
            [[u + j / 2, 'On <b>multiplie</b> la masse par le prix d\'un kilo.'], [d * (j - 1), 'Il reste encore un demi-kilo.']], { ...PIECES, ...VIRGULE });
        },
        D220: () => {
          const a = 2 * ent(1, 5), u = parmi([3, 5, 7, 9, 11, 13]) / 2;
          return nombre(u, `Le prix du tissu est proportionnel à sa longueur : ${a} m coûtent ${a * u} pièces. Par quel nombre multiplie-t-on la longueur pour trouver le prix ?`,
            [COEFFICIENT, `Partage ${a * u} pièces en ${a} parts égales. Le résultat a une virgule.`],
            [[a * u - a, 'Cherche une <b>multiplication</b>, pas une addition.']], VIRGULE);
        },
      },
      difficile: {
        D221: () => {
          const d = ent(2, 8), j = parmi([3, 5, 7, 9]), u = 2 * d;
          return nombre(j / 2, `Le poivre coûte ${u} pièces le kilo. Tu en achètes pour ${d * j} pièces. Quelle masse as-tu achetée ?`,
            [COEFFICIENT, `Avec ${d * (j - 1)} pièces, tu as déjà ${(j - 1) / 2} kg.`],
            [[d * j - u, `1 kg coûte ${u} pièces, pas 1 pièce.`], [(j - 1) / 2, 'Il reste assez de pièces pour un demi-kilo.']], { unite: 'kg', ...VIRGULE });
        },
        D222: () => {
          const u = parmi([2, 4, 5, 10, 20, 25, 50]), g = parmi(['masse', 'longueur']);
          return nombre(1 / u, `Pour trouver un prix, on multiplie la ${g} par ${u}. Par quel nombre multiplie-t-on le prix pour retrouver la ${g} ?`,
            [COEFFICIENT, `Pour revenir, on divise par ${u}. Quel nombre à virgule fait pareil en multipliant ?`],
            [[u, `Ce nombre fait passer de la ${g} au prix. On cherche le <b>retour</b>.`]], { touches: ',/' });
        },
        D223: () => {
          const { a, b } = tire(() => ({ a: ent(2, 9), b: ent(2, 9) }), x => x.a !== x.b), c = ent(2, 6);
          return nombre(a * b * c, `Une perle s'échange contre ${a} coquillages. Un coquillage s'échange contre ${b} billes. Combien de billes reçois-tu pour ${c} perles ?`,
            [COEFFICIENT, `Pour ${c} perles, tu as ${a * c} coquillages.`],
            [[a * b, 'Ça, c\'est pour <b>une</b> perle.'], [c * (a + b), `Chaque coquillage vaut ${b} billes : on <b>multiplie</b>.`], [a * c, 'Ça, c\'est le nombre de <b>coquillages</b>.']], { unite: 'billes' });
        },
      },
    },

    'prendre-pourcentage': {
      moyen: {
        D224: () => {
          const { p, n } = cent([10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90]), r = p * n / 100;
          return nombre(r, `Combien font ${p} % de ${n} pièces ?`,
            [FACILE, facile(p, n)],
            [[p, `${p} %, c'est ${p} sur <b>100</b>, pas sur ${n}.`], [n / p, `On ne divise pas par ${p}.`], [n - r, 'Ça, c\'est ce qui <b>reste</b>.']], PIECES);
        },
        D225: () => {
          const { p, n } = cent([5, 15, 35, 45, 55, 65, 85, 95]), r = p * n / 100;
          return nombre(r, `Sur un étal, il y a ${n} fruits. ${p} % sont des mangues. Combien y a-t-il de mangues ?`,
            [FACILE, `10 % de ${n}, c'est ${n / 10}. Et 5 %, c'est la moitié de 10 %.`],
            [[p, `${p} %, c'est ${p} sur <b>100</b>, pas sur ${n}.`], [n - r, 'Ça, c\'est les <b>autres</b> fruits.']], { unite: 'mangues' });
        },
        D226: () => {
          const p = tire(() => ent(2, 24), x => x % 5), z = ent(2, 9), n = 100 * z;
          return nombre(p * z, `Une gourde contient ${n} mL de sirop à l'eau. Le sirop représente ${p} % du mélange. Combien de millilitres de sirop y a-t-il ?`,
            [FACILE, `1 % de ${n} mL, c'est ${z} mL.`],
            [[p, `${p} %, c'est ${p} sur <b>100</b>, pas sur ${n}.`], [n - p * z, 'Ça, c\'est la quantité d\'<b>eau</b>.']], { unite: 'mL' });
        },
      },
      difficile: {
        D227: () => {
          const { p, n } = cent([10, 20, 25, 30, 40, 60, 70, 75, 80, 90]), r = p * n / 100;
          return nombre(n - r, `Sur un étal, il y a ${n} fruits. ${p} % sont des mangues, tous les autres sont des citrons. Combien y a-t-il de citrons ?`,
            [FACILE, `Il y a ${r} mangues.`],
            [[r, 'Ça, c\'est le nombre de <b>mangues</b>.'], [n - p, `${p} %, ce n'est pas ${p} fruits.`]], { unite: 'citrons' });
        },
        D228: () => {
          const { p, q } = tire(() => ({ p: 10 * ent(1, 8), q: 10 * ent(1, 8) }), x => x.p !== x.q), z = ent(2, 9);
          return nombre(z * p * q / 100, `Un marché accueille ${100 * z} visiteurs. ${p} % achètent des fruits, et ${q} % de ces acheteurs prennent des mangues. Combien de visiteurs prennent des mangues ?`,
            [FACILE, `${z * p} visiteurs achètent des fruits.`],
            [[z * p, 'Ça, c\'est tous les acheteurs de <b>fruits</b>.'], [z * q, 'Le deuxième pourcentage porte sur les <b>acheteurs de fruits</b>, pas sur tous les visiteurs.'], [z * (p + q), 'On n\'ajoute pas les pourcentages.']], { unite: 'visiteurs' });
        },
        D229: () => {
          const p = parmi([10, 20, 25, 50]), g = ent(3, 25);
          return nombre(g * 100 / p, `Dans un sac, ${p} % des pièces sont en or. Il y a ${g} pièces en or. Combien de pièces le sac contient-il en tout ?`,
            ['Quel pourcentage représente le sac entier ?', `100 %, c'est ${100 / p} fois ${p} %.`],
            [[g + p, `${p} %, ce n'est pas ${p} pièces.`], [g, 'Il y a aussi des pièces qui ne sont pas en or.']], PIECES);
        },
      },
    },

    'trouver-pourcentage': {
      moyen: {
        D230: () => {
          const { n, c } = partie(), m = 100 / n;
          return nombre(c * m, `Sur ${n} fruits, ${c} sont des mangues. Quel est le pourcentage de mangues ?`,
            [SUR_CENT, `${calcul(`100 = ${m} × ${n}`)}.`],
            [[c, `Ça, c'est ${c} sur ${n}. Et sur <b>100</b> ?`], [100 - c * m, 'Ça, c\'est le pourcentage des <b>autres</b> fruits.'], [c + 100 - n, `On <b>multiplie</b> pour passer de ${n} à 100, on n'ajoute pas.`]], { unite: '%' });
        },
        D231: () => {
          const z = ent(2, 9), p = tire(() => ent(3, 97), x => x !== 50), n = 100 * z;
          return nombre(p, `Sur ${n} visiteurs, ${p * z} sont venus à pied. Quel est le pourcentage de visiteurs venus à pied ?`,
            [SUR_CENT, `${n} visiteurs, c'est ${z} groupes de 100.`],
            [[p * z, `Ça, c'est sur ${n} visiteurs. Et sur <b>100</b> ?`], [100 - p, 'Ça, c\'est le pourcentage des <b>autres</b> visiteurs.']], { unite: '%' });
        },
        D232: () => {
          const n = parmi([40, 60, 80]), p = tire(() => 5 * ent(1, 19), x => x !== 10 && x !== 50), c = p * n / 100;
          return nombre(p, `Un étal a ${n} tissus, dont ${c} sont bleus. Quel est le pourcentage de tissus bleus ?`,
            [SUR_CENT, `10 % de ${n} tissus, c'est ${n / 10} tissus.`],
            [[c, 'Ça, c\'est le nombre de tissus bleus, pas le pourcentage.'], [100 - p, 'Ça, c\'est le pourcentage des <b>autres</b> couleurs.']], { unite: '%' });
        },
      },
      difficile: {
        D233: () => {
          const { n, c } = partie(), m = 100 / n;
          return nombre((n - c) * m, `Un panier contient ${n} fruits. ${c} sont des mangues, tous les autres sont des citrons. Quel est le pourcentage de citrons ?`,
            [SUR_CENT, `Il y a ${n - c} citrons sur ${n} fruits.`],
            [[c * m, 'Ça, c\'est le pourcentage de <b>mangues</b>.'], [n - c, 'Ça, c\'est le <b>nombre</b> de citrons.']], { unite: '%' });
        },
        D234: () => {
          const { n, c } = partie(), b = n - c;
          return nombre(c * 100 / n, `Un collier a ${c} perles bleues et ${b} perles blanches, rien d'autre. Quel est le pourcentage de perles bleues ?`,
            [SUR_CENT, `Le collier a ${n} perles en tout.`],
            [[c, 'Compte d\'abord <b>toutes</b> les perles.'], [b * 100 / n, 'Ça, c\'est le pourcentage de perles <b>blanches</b>.']], { unite: '%' });
        },
        D235: () => {
          const { n, a, b } = tire(() => ({ n: parmi([20, 25, 50]), a: ent(2, 20), b: ent(2, 20) }), x => x.a + x.b < x.n && x.a !== x.b), m = 100 / n;
          return nombre((a + b) * m, `Un marchand a ${n} pots de miel. Il en vend ${a} le matin et ${b} l'après-midi. Quel est le pourcentage de pots vendus dans la journée ?`,
            [SUR_CENT, `Il a vendu ${a + b} pots sur ${n}.`],
            [[a + b, 'Ça, c\'est le <b>nombre</b> de pots vendus.'], [a * m, 'Il en vend aussi l\'<b>après-midi</b>.'], [100 - (a + b) * m, 'Ça, c\'est le pourcentage qui <b>reste</b>.']], { unite: '%' });
        },
      },
    },

    echelle: {
      moyen: {
        D236: () => {
          const s = parmi([20, 30, 40, 50, 60, 80, 100, 200]), d = ent(3, 12);
          return nombre(s * d, `Sur une carte, 1 cm représente ${s} m en vrai. Deux moulins sont à ${d} cm l'un de l'autre sur la carte. Quelle distance les sépare en vrai ?`,
            [ECHELLE, `2 cm représentent ${2 * s} m.`],
            [[s + d, `Chaque centimètre représente ${s} m : on <b>multiplie</b>.`]], { unite: 'm' });
        },
        D237: () => {
          const s = parmi([20, 40, 50, 60, 80, 100, 200]), j = parmi([3, 5, 7, 9, 11, 13]);
          return nombre(s * j / 2, `Sur une carte, 1 cm représente ${s} m en vrai. Un sentier mesure ${nb(j / 2)} cm sur la carte. Combien mesure-t-il en vrai ?`,
            [ECHELLE, `Un demi-centimètre représente ${s / 2} m.`],
            [[s * (j - 1) / 2, 'Il reste encore un <b>demi-centimètre</b>.'], [s + j / 2, `Chaque centimètre représente ${s} m : on <b>multiplie</b>.`]], { unite: 'm', ...VIRGULE });
        },
        D238: () => {
          const s = parmi([20, 30, 40, 50, 60, 80, 100, 200]), d = ent(3, 12);
          return nombre(d, `Sur une carte, 1 cm représente ${s} m en vrai. Le port est à ${s * d} m du marché en vrai. Combien de centimètres les séparent sur la carte ?`,
            [ECHELLE, `2 cm représentent ${2 * s} m. Continue.`],
            [[s * d - s, `Cherche combien de fois il y a ${s} m dans ${s * d} m.`], [s * d, 'Ça, c\'est la distance en vrai. Et sur la <b>carte</b> ?']], { unite: 'cm' });
        },
      },
      difficile: {
        D239: () => {
          const { a, b } = deuxQuantites(() => ent(2, 6), () => ent(2, 12)), s = parmi([20, 30, 40, 50, 60, 80]);
          return nombre(b * s, `Sur une carte, ${a} cm représentent ${a * s} m en vrai. Combien de mètres représentent ${b} cm sur cette carte ?`,
            [ECHELLE, `1 cm représente ${s} m.`],
            [[a * s + b - a, '1 cm ne représente pas 1 m.'], [a * s * b, `${a * s} m, c'est pour ${a} cm, pas pour 1 cm.`]], { unite: 'm' });
        },
        D240: () => {
          const { a, b } = deuxQuantites(() => ent(2, 6), () => ent(2, 12)), s = parmi([20, 30, 40, 50, 60, 80]);
          return nombre(b, `Un sentier de ${a * s} m mesure ${a} cm sur une carte. Combien de centimètres mesure un sentier de ${b * s} m sur la même carte ?`,
            [ECHELLE, `1 cm représente ${s} m.`],
            [[s, 'Ça, c\'est ce que représente 1 cm, en mètres.']], { unite: 'cm' });
        },
        D241: () => {
          const s = parmi([100, 200, 500]), d = ent(3, 12);
          return nombre(2 * d * s / 1000, `Sur une carte, 1 cm représente ${s} m en vrai, et le phare est à ${d} cm du port. Tu vas du port au phare en ligne droite, puis tu reviens par le même chemin. Combien de kilomètres parcours-tu ?`,
            [ECHELLE, `L'aller mesure ${d * s} m.`],
            [[d * s / 1000, 'Ça, c\'est seulement l\'<b>aller</b>.'], [2 * d * s, 'Ça, c\'est en <b>mètres</b>.']], { unite: 'km', ...VIRGULE });
        },
      },
    },

    'vitesse-moyenne': {
      moyen: {
        D242: () => {
          const v = ent(10, 22), t = ent(2, 6);
          return nombre(v, `Une messagère à vélo parcourt ${v * t} km en ${t} heures. Quelle est sa vitesse moyenne ?`,
            [VITESSE, `Partage ${v * t} km en ${t} parts égales.`],
            [[v * t * t, `En 1 heure, elle parcourt <b>moins</b> qu'en ${t} heures.`], [v * t - t, `Partage la distance entre les ${t} heures.`]], { unite: 'km/h' });
        },
        D243: () => {
          const v = ent(8, 40), t = ent(2, 6);
          return nombre(v * t, `Un bateau avance à la vitesse moyenne de ${v} km/h. Quelle distance parcourt-il en ${t} heures ?`,
            [VITESSE, t === 2 ? `Il parcourt ${v} km, puis encore ${v} km.` : `En 2 heures, il parcourt ${2 * v} km.`],
            [[v + t, `Il parcourt ${v} km <b>à chaque heure</b>.`]], { unite: 'km' });
        },
        D244: () => {
          const d = ent(2, 7), t = ent(1, 5), v = 2 * d;
          return nombre(v * t + d, `Une charrette avance à la vitesse moyenne de ${v} km/h. Quelle distance parcourt-elle en ${t} h 30 min ?`,
            [VITESSE, `En 30 minutes, elle parcourt ${d} km.`],
            [[(10 * v * t + 3 * v) / 10, '30 minutes, c\'est une demi-heure : 0,5 h, pas 0,3 h.'], [v * t, 'Il reste encore <b>30 minutes</b>.'], [v * (t + 1), '30 minutes, c\'est une <b>demi</b>-heure.']], { unite: 'km', ...VIRGULE });
        },
      },
      difficile: {
        D245: () => {
          const { v, t } = tire(() => ({ v: ent(6, 15), t: ent(3, 8) }), x => x.v !== x.t);
          return nombre(t, `Une calèche avance à la vitesse moyenne de ${v} km/h. Combien d'heures met-elle pour parcourir ${v * t} km ?`,
            [VITESSE, `En 2 heures, elle parcourt ${2 * v} km. Continue.`],
            [[v * t - v, `Elle parcourt ${v} km <b>à chaque heure</b>.`]], { unite: 'h' });
        },
        D246: () => {
          const { v, t1, t2, d1, d2 } = tire(() => { const x = { v: ent(6, 12), t1: ent(1, 3), t2: ent(1, 3) }, e = parmi([-4, -3, -2, -1, 1, 2, 3, 4]); return { ...x, d1: x.v * x.t1 + e, d2: x.v * x.t2 - e }; }, x => x.d1 > 4 && x.d2 > 4);
          return nombre(v, `Une marchande en charrette parcourt ${d1} km en ${t1} h, puis ${d2} km en ${t2} h. Quelle est sa vitesse moyenne sur tout le trajet ?`,
            [VITESSE, `En tout, elle parcourt ${d1 + d2} km en ${t1 + t2} h.`],
            [[d1 + d2, 'Ça, c\'est la distance totale.'], [d1 / t1, 'Ça, c\'est seulement pour la <b>première</b> partie.'], [d2 / t2, 'Ça, c\'est seulement pour la <b>deuxième</b> partie.']], { unite: 'km/h' });
        },
        D247: () => {
          const { d, m } = tire(() => ({ d: ent(2, 9), m: parmi([10, 12, 15, 20, 30]) }), x => x.d * 60 / x.m <= 30 && x.d * 60 / x.m >= 6), n = 60 / m;
          const fois = `Combien de fois ${m} minutes y a-t-il dans 1 heure ?`;
          return nombre(d * n, `Un cavalier parcourt ${d} km en ${m} minutes. À ce rythme, quelle distance parcourt-il en 1 heure ?`,
            [VITESSE, `1 heure, c'est ${n} fois ${m} minutes.`],
            [[d + 60 - m, fois], [d * m, fois]], { unite: 'km' });
        },
      },
    },

    'tableau-valeurs': {
      moyen: {
        D248: () => {
          const a = ent(2, 6), b = ent(3, 12), t = ent(3, 10);
          return nombre(b + a * t, `Voici la formule du prix au manège, en pièces :<br>${calcul(`prix = ${b} + ${a} × tours`)}<br>Combien coûtent ${t} tours ?`,
            [REMPLACER, `Il reste ${calcul(`${b} + ${a * t}`)}.`],
            [[(a + b) * t, `On ne paie les ${b} pièces qu'<b>une fois</b>.`], [a * t, `N'oublie pas les ${b} pièces du début.`]], PIECES);
        },
        D249: () => {
          const a = ent(2, 4), t = ent(2, 6), r = ent(2, 12), h = a * t + r;
          return nombre(r, `Voici la formule de la hauteur d'une bougie qui brûle, en centimètres :<br>${calcul(`hauteur = ${h} − ${a} × heures`)}<br>Quelle est sa hauteur après ${t} heures ?`,
            [REMPLACER, `En ${t} heures, elle perd ${a * t} cm.`],
            [[(h - a) * t, 'La <b>multiplication</b> passe avant la soustraction.'], [a * t, 'Ça, c\'est ce qui a <b>brûlé</b>.']], { unite: 'cm' });
        },
        D250: () => {
          const { s, j } = tire(() => ({ s: Array.from({ length: 4 }, () => ent(5, 40)), j: ent(1, 3) }), x => new Set(x.s).size === 4 && x.s[x.j] - x.s[x.j - 1] > 1), u = s[j - 1], w = s[j];
          return nombre(w - u, `Le tableau donne le nombre de paniers vendus en fonction du jour. Combien de paniers de plus a-t-on vendus le jour ${j + 1} que le jour ${j} ?`,
            ['Que donne chaque ligne du tableau ?', `Le jour ${j}, on en a vendu ${u}. Le jour ${j + 1}, on en a vendu ${w}.`],
            [[w, `Ça, c'est le nombre de paniers du jour ${j + 1}.`], [u, `Ça, c'est le nombre de paniers du jour ${j}.`], [u + w, '« De plus » : cherche l\'<b>écart</b>.']], { ...PANIERS, ...tableau(['Jour', 1, 2, 3, 4], ['Paniers', ...s]) });
        },
      },
      difficile: {
        D251: () => {
          const a = ent(2, 6), b = ent(3, 12), t = ent(2, 5), r = ent(2, 6);
          return nombre(a * r, `Voici la formule du prix au manège, en pièces :<br>${calcul(`prix = ${b} + ${a} × tours`)}<br>Zoé fait ${t} tours et Léo en fait ${t + r}. Combien Léo paie-t-il de plus que Zoé ?`,
            [REMPLACER, `Zoé paie ${b + a * t} pièces.`],
            [[a * r + b, `Zoé et Léo paient <b>tous les deux</b> les ${b} pièces du début.`], [b + a * (t + r), 'Ça, c\'est tout ce que paie Léo.'], [r, 'Un tour ne coûte pas 1 pièce.']], PIECES);
        },
        D252: () => {
          const a = ent(2, 6), b = ent(3, 12), t = ent(6, 12), prix = [1, 2, 3].map(n => a * n + b);
          return nombre(a * t + b, `Le tableau donne le prix au manège en fonction du nombre de tours. Chaque tour de plus coûte toujours autant. Combien coûtent ${t} tours ?`,
            ['De combien le prix monte-t-il quand on fait un tour de plus ?', `Chaque tour de plus coûte ${a} pièces.`],
            [[(a + b) * t, 'Regarde le prix de 2 tours : ce n\'est pas le double du prix de 1 tour.'], [a * t, `Vérifie avec 1 tour : tu dois trouver ${a + b}.`]], { ...PIECES, ...tableau(['Tours', 1, 2, 3], ['Prix (pièces)', ...prix]) });
        },
        D253: () => {
          const { a, b } = tire(() => ({ a: ent(2, 6), b: ent(2, 9) }), x => x.a !== x.b);
          return choix(entier(`prix = ${a} × tours + ${b}`), [`prix = ${a + b} × tours`, `prix = tours + ${a + b - 1}`, `prix = ${b} × tours + ${a}`].map(entier),
            'Le tableau donne le prix en fonction du nombre de tours. Quelle formule marche pour les trois colonnes ?',
            [REMPLACER, `De 1 à 2 tours, le prix monte de ${a} pièces.`], tableau(['Tours', 1, 2, 5], ['Prix (pièces)', ...[1, 2, 5].map(n => a * n + b)]));
        },
      },
    },

    'lire-graphique': {
      moyen: {
        D254: () => {
          const { s, graphe } = ventes(), j = ent(1, 5), axe = 'Lis bien le jour sur l\'axe du <b>bas</b>.';
          return nombre(s[j - 1], `${VENTES} Combien de paniers a-t-on vendus le jour ${j} ?`,
            [AXES, `Trouve ${j} sur l'axe du bas, monte jusqu'au point, puis va vers la gauche.`],
            [[s[j % 5], axe], [s[(j + 3) % 5], axe]], { ...PANIERS, ...graphe });
        },
        D255: () => {
          const { s, graphe } = ventes(), j = ent(1, 5), v = s[j - 1];
          return nombre(j, `${VENTES} Quel jour a-t-on vendu ${v} paniers ? Tape son numéro.`,
            [AXES, `Trouve ${v} sur l'axe de gauche, avance jusqu'au point, puis descends.`],
            [[v, 'Ça, c\'est le nombre de paniers. On cherche le <b>jour</b>.']], graphe);
        },
        D256: () => {
          const { haut, bas, le, graphe } = ventes();
          return nombre(le(haut), `${VENTES} Quel jour a-t-on vendu le plus de paniers ? Tape son numéro.`,
            [AXES, 'Plus un point est haut, plus on a vendu de paniers.'],
            [[haut, 'Ça, c\'est le nombre de paniers. On cherche le <b>jour</b>.'], [le(bas), 'Ça, c\'est le jour où l\'on en a vendu le <b>moins</b>.']], graphe);
        },
      },
      difficile: {
        D257: () => {
          const { s, graphe } = ventes(), { i, j } = tire(() => ({ i: ent(1, 5), j: ent(1, 5) }), x => s[x.j - 1] > s[x.i - 1]), u = s[i - 1], w = s[j - 1];
          return nombre(w - u, `${VENTES} Combien de paniers de plus a-t-on vendus le jour ${j} que le jour ${i} ?`,
            [AXES, 'Lis d\'abord la hauteur des deux points.'],
            [[w, `Ça, c'est le nombre de paniers du jour ${j}.`], [w + u, '« De plus » : cherche l\'<b>écart</b>.']], { ...PANIERS, ...graphe });
        },
        D258: () => {
          const { haut, bas, le, graphe } = ventes(true);
          return nombre(haut - bas, `${VENTES} Quel est l'écart, en paniers, entre le meilleur jour et le moins bon ?`,
            [AXES, 'Cherche le point le plus haut et le point le plus bas.'],
            [[haut, 'Ça, c\'est le nombre de paniers du <b>meilleur</b> jour.'], [Math.abs(le(haut) - le(bas)), 'On cherche l\'écart en <b>paniers</b>, pas en jours.']], { ...PANIERS, ...graphe });
        },
        D259: () => {
          const { s, haut, graphe } = ventes(true);
          return nombre(s.reduce((x, y) => x + y), `${VENTES} Combien de paniers a-t-on vendus en tout, pendant ces cinq jours ?`,
            [AXES, 'Note la hauteur de chaque point : il y en a cinq.'],
            [[haut, 'Ça, c\'est seulement le <b>meilleur</b> jour.'], [s[4], 'Ça, c\'est seulement le <b>dernier</b> jour.']], { ...PANIERS, ...graphe });
        },
      },
    },

    'graphique-proportionnel': {
      moyen: {
        D260: () => {
          const { a, b } = deuxQuantites(() => ent(2, 6), () => ent(3, 12)), u = ent(2, 9);
          return nombre(b * u, `Le prix du riz est proportionnel à sa masse. Sur le graphique, le point de ${a} kg est à la hauteur de ${a * u} pièces. À quelle hauteur est le point de ${b} kg ?`,
            [ZERO, `Le point de 1 kg est à ${u} pièces.`],
            [[a * u + b - a, '1 kg ne coûte pas 1 pièce.']], PIECES);
        },
        D261: () => {
          const { a, u, b } = tire(() => ({ a: ent(2, 6), u: ent(2, 6), b: ent(3, 9) }), x => x.a !== x.b && (x.a - x.b) * (x.u - 1) !== 1);
          const point = ([kg, prix]) => `${kg} kg, ${prix} pièces`;
          return choix(point([b, b * u]), [[b, a * u + b - a], [b, b * u + 1], [b * u, b]].map(point),
            `Le prix du riz est proportionnel à sa masse. Le point « ${point([a, a * u])} » est sur son graphique. Un seul de ces points y est aussi. Lequel ?`,
            [ZERO, `Sur ce graphique, le point de 1 kg est à ${u} pièces.`]);
        },
        D262: () => {
          const u = ent(2, 9), kilos = [1, ent(2, 3), ent(4, 6)];
          const offre = f => kilos.map((m, i) => entier(`${m} kg : ${f(m, i)} pièces`)).join(', ');
          return choix(offre(m => u * m), [m => u * m + 1, (m, i) => u * m - (i === 2 ? 2 : 0), m => u + m - 1].map(offre),
            'Chaque marchand trace le graphique de ses prix en fonction de la masse. Un seul a des points alignés avec 0. Lequel ?',
            [ZERO, 'Les points sont alignés avec 0 quand le prix est proportionnel à la masse.']);
        },
      },
      difficile: {
        D263: () => {
          const { a, b } = deuxQuantites(() => ent(2, 6), () => ent(3, 12)), u = ent(3, 9);
          return nombre(b, `Un graphique donne le prix en fonction de la masse. Ses points sont alignés avec 0. Le point de ${a} kg est à la hauteur de ${a * u} pièces. Quelle masse coûte ${b * u} pièces ?`,
            [ZERO, `Le point de 1 kg est à ${u} pièces.`],
            [[b * u - a * u + a, '1 kg ne coûte pas 1 pièce.'], [u, 'Ça, c\'est le prix de 1 kg.']], { unite: 'kg' });
        },
        D264: () => {
          const { a, b } = deuxQuantites(() => ent(2, 6), () => ent(3, 12)), w = ent(2, 6), r = ent(1, 4), u = w + r;
          return nombre(b * r, `Un graphique montre les prix de Zoé et de Léo en fonction de la masse. Pour chacun, les points sont alignés avec 0. Le point de ${a} kg est à ${a * u} pièces pour Zoé et à ${a * w} pièces pour Léo. Quel est l'écart entre leurs prix pour ${b} kg ?`,
            [ZERO, `Pour 1 kg, l'écart est de ${pieces(r)}.`],
            [[a * r, `Ça, c'est l'écart pour ${a} kg.`], [r, 'Ça, c\'est l\'écart pour 1 kg.']], PIECES);
        },
        D265: () => {
          const a = ent(2, 3), b = ent(4, 5), c = ent(6, 10), u = ent(3, 9), e = ent(2, 6);
          return nombre(e, `Le prix est proportionnel à la masse. Sur le graphique, les points de ${a} kg (${a * u} pièces) et de ${b} kg (${b * u} pièces) sont bien placés. Celui de ${c} kg est trop bas : il est à ${c * u - e} pièces. De combien de pièces faut-il le monter ?`,
            [ZERO, `Le point de ${c} kg devrait être à ${c * u} pièces.`],
            [[c * u, 'Ça, c\'est le bon <b>prix</b>. De combien faut-il monter le point ?']], PIECES);
        },
      },
    },
  });
})();
