/* Calculîles — les défis de la Fête du Hasard, étape 5e : D400 à D453.
   Même format que defis.js, chargé avant. Ni argent, ni mise.
   Une probabilité suppose des chances égales, et l'énoncé le dit : « équilibré », « secteurs égaux », « au hasard ».
   Une figure montre l'énoncé avec les nombres tirés, sans donner la méthode. */
(() => {
  'use strict';

  const { fr } = window.ECRITURE;
  const { ent, parmi, tire, fraction, mesures, formes } = window.OUTILS_DEFIS;
  const UNITES = '%|points|parties|billes|fois|lancers|graduations|visiteurs|rouges?|bleues?|vertes?';
  const colle = mesures(UNITES);
  // « <b>100</b> visiteurs », « en % », « le 6 », « 1 à 12 », « 12 le bleu », « sur 10 » et « Dés » avec ses guillemets restent sur la même ligne
  const outils = formes(s => colle(s).replace(new RegExp(`(\\d</b>) (?=(?:${UNITES}))`, 'g'), '$1\u00a0').replace(/ (?=%)/g, '\u00a0').replace(/(?<!\p{L})([dl][ue]|sur|\d à) (?=\d)/gu, '$1\u00a0').replace(/(\d) (?=l[ea]s? )/g, '$1\u00a0').replace(/après-midi/g, 'après\u2060-\u2060midi').replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»'));
  const { choix } = outils;
  // un piège qui descend sous 0 ne sert à rien : aucun pavé n'a la touche « − »
  const nombre = (rep, texte, indices, pieges, reste) => outils.nombre(rep, texte, indices, pieges.filter(([p]) => !(p < 0)), reste);
  // la réponse n/d se tape en fraction ou avec une virgule
  const quotient = (n, d, texte, indices, pieges, reste) => {
    const cent = 100 * n / d, arrondi = f => [f(cent) / 100, 'Cette valeur est <b>arrondie</b> : écris plutôt la fraction.'];
    return nombre(fraction(n, d), texte, indices, [...pieges, ...(Number.isInteger(cent) ? [[cent, 'Ta réponse doit être entre <b>0 et 1</b> : écris plutôt une fraction.']] : [arrondi(Math.round), arrondi(Math.floor)])], { touches: '/,', ...reste });
  };

  const VIRGULE = { touches: ',' }, POURCENT = { unite: '%' }, DEGRES = { unite: '°' }, POINTS = { unite: 'points' };
  const suite = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
  const distincts = (n, f) => tire(() => Array.from({ length: n }, f), l => new Set(l).size === n);
  const melange = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

  /* ---------- les figures ----------
     La figure change à chaque tirage : elle remplace la précédente du même défi dans la table des dessins ; lu : ce que dit un lecteur d'écran. */
  const ENCRE = '#1d3b4a', TRAIT = '#6b3d1c', OR = '#ffd23f', COULEURS = ['#8fd3f4', '#ffb3c7', '#b8e6a0'];
  const figure = (code, haut, lu, contenu) => {
    window.DESSINS.table[`defi-${code}`] = [haut, () => `<rect width="320" height="${haut}" rx="14" fill="#fff"/>${contenu}`, `Figure. ${lu}`];
    return { dessin: `defi-${code}` };
  };
  const mot = (x, y, t, taille = 15) => `<text x="${x.toFixed(1)}" y="${(y + taille / 3).toFixed(1)}" text-anchor="middle" font-size="${taille}" fill="${ENCRE}" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${t}</text>`;
  // un point du cercle, à a degrés du haut, dans le sens des aiguilles d'une montre
  const bord = (x, y, r, a) => [x + r * Math.sin(a * Math.PI / 180), y - r * Math.cos(a * Math.PI / 180)];
  const part = (x, y, r, a, b, fond) => `<path d="M${x} ${y}L${bord(x, y, r, a).map(v => v.toFixed(2)).join(' ')}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${bord(x, y, r, b).map(v => v.toFixed(2)).join(' ')}Z" fill="${fond}" stroke="${TRAIT}" stroke-width="2" stroke-linejoin="round"/>`;
  // les parts d'un disque, l'une après l'autre : [angle, texte, couleur]
  const disque = (parts, x = 160, y = 71, r = 62) => {
    let a = 0;
    const places = parts.map(([angle, t, fond]) => { const debut = a; a += angle; return [debut, a, t, fond]; });
    return places.map(([p, q, , fond]) => part(x, y, r, p, q, fond)).join('') + places.map(([p, q, t]) => t ? mot(...bord(x, y, r * .7, (p + q) / 2), t) : '').join('');
  };
  const etoile = (x, y, r) => `<path d="M${suite(0, 9).map(k => bord(x, y, k % 2 ? r * .45 : r, 36 * k).map(v => v.toFixed(1)).join(' ')).join('L')}Z" fill="${OR}" stroke="${TRAIT}" stroke-width="1" stroke-linejoin="round"/>`;
  // les points d'un dé, sur un quadrillage de 3 × 3 cases
  const FACES = [[4], [2, 6], [2, 4, 6], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  const de = (x, y, v) => `<rect x="${x}" y="${y}" width="40" height="40" rx="9" fill="#fffaf0" stroke="${TRAIT}" stroke-width="2"/>${FACES[v - 1].map(k => `<circle cx="${x + 9 + 11 * (k % 3)}" cy="${y + 9 + 11 * Math.floor(k / 3)}" r="4" fill="${ENCRE}"/>`).join('')}`;

  /* ---------- lire un diagramme : trois stands, une ligne tous les `pas` ---------- */
  const STANDS = ['Roue', 'Dés', 'Billes'];
  const stands = () => {
    const pas = parmi([2, 5, 10, 20]), g = distincts(3, () => ent(2, 10));
    return { pas, g, v: g.map(x => x * pas), reste: { dessin: { barres: { categories: STANDS, valeurs: g.map(x => x * pas), max: 10 * pas, pas, etiquettes: 2 * pas } } } };
  };

  /* ---------- les phrases qui servent plusieurs fois ---------- */
  const JETON = 'Un jeton a une face soleil et une face lune.';
  const GRADUATION = 'Combien vaut une graduation ?';
  const EN_GRADUATIONS = `Ça, c'est le nombre de <b>graduations</b>. ${GRADUATION}`;
  const HAUT = 'Regarde bien la ligne en face du <b>haut</b> de la barre.';
  const LES_AUTRES = 'Ça, ce sont tous <b>les autres</b> visiteurs.';
  const LE_RESTE = 'Ça, c\'est l\'angle de tout <b>le reste</b>.';
  const TOTAL = 'Ça, c\'est le <b>total</b>.';
  const EFFECTIF = 'Ça, c\'est l\'<b>effectif</b>.';
  const EN_BAS = 'En bas, il faut <b>toutes</b> les billes.';
  const SUR_CENT = 'Transforme-la pour avoir 100 en bas.';

  Object.assign(window.DEFIS, {
    'lire-diagramme': {
      moyen: {
        D400: () => {
          const { pas, g, v, reste } = stands(), k = ent(0, 2);
          return nombre(v[k], `Voici les visiteurs de trois stands. Combien de visiteurs le stand « ${STANDS[k]} » a-t-il reçus ?`,
            [GRADUATION, 'Suis la ligne du haut de la barre jusqu\'à l\'axe.'],
            [[g[k], EN_GRADUATIONS], [v[k] - pas, HAUT], [v[k] + pas, HAUT]], reste);
        },
        D401: () => {
          const { g, v, reste } = tire(stands, x => x.g[0] > x.g[1]);
          return nombre(v[0] - v[1], 'Voici les visiteurs de trois stands. Combien de visiteurs la Roue a-t-elle reçus de plus que les Dés ?',
            ['Lis d\'abord la barre de la Roue, puis celle des Dés.', 'De combien la plus haute dépasse-t-elle l\'autre ?'],
            [[g[0] - g[1], 'Ça, c\'est l\'écart en <b>graduations</b>.'], [v[0], 'Ça, ce sont tous les visiteurs de la <b>Roue</b>.'], [v[0] + v[1], '« De plus », c\'est un <b>écart</b>.']], reste);
        },
        D402: () => {
          const { g, v, reste } = stands();
          return nombre(v[0] + v[1] + v[2], 'Voici les visiteurs de trois stands. Combien de visiteurs les trois stands ont-ils reçus en tout ?',
            [GRADUATION, 'Lis chaque barre, l\'une après l\'autre, puis ajoute.'],
            [[g[0] + g[1] + g[2], EN_GRADUATIONS], [v[0] + v[1], 'N\'oublie pas les <b>Billes</b>.'], [v[1] + v[2], 'N\'oublie pas la <b>Roue</b>.'], [v[0] + v[2], 'N\'oublie pas les <b>Dés</b>.']], reste);
        },
      },
      difficile: {
        D403: () => {
          const { p, k } = tire(() => ({ p: parmi([5, 10, 15, 20, 25]), k: ent(5, 24) }), x => x.p * x.k % 2 === 0), v = p * k / 2;
          return nombre(k / 2, `Sur un diagramme, une graduation vaut ${p} visiteurs. Un stand en a reçu ${v} : à combien de graduations doit monter sa barre ?`,
            [`Combien de fois ${p} dans ${v} ?`, 'La barre peut s\'arrêter au milieu, entre deux graduations.'],
            [[v - p, `On cherche <b>combien de fois</b> ${p} entre dans ${v}.`], [v, 'Chaque graduation vaut <b>plusieurs</b> visiteurs.']], VIRGULE);
        },
        D404: () => {
          const { n, m } = tire(() => ({ n: ent(3, 9), m: ent(2, 12) }), x => x.n !== x.m), p = parmi([2, 5, 10, 20, 25]);
          return nombre(m * p, `Sur un diagramme, une barre de ${n} graduations montre ${n * p} visiteurs. Combien de visiteurs montre une barre de ${m} graduations ?`,
            ['Combien vaut une seule graduation ?', `Divise ${n * p} par ${n}, puis pense à l'autre barre.`],
            [[p, 'Ça, c\'est <b>une seule</b> graduation.'], [n * p + m - n, 'Chaque graduation vaut <b>plus</b> d\'un visiteur.']]);
        },
        D405: () => {
          const { g, s, p } = tire(() => { const g = distincts(3, () => ent(2, 9)); return { g, s: g[0] + g[1] + g[2], p: parmi([2, 4, 5, 10, 20]) }; }, x => x.s <= 12 || x.p % 10 === 0);
          return nombre(p, `Sur un diagramme, trois barres montent à ${g[0]}, ${g[1]} et ${g[2]} graduations. Elles montrent ${p * s} visiteurs en tout : combien de visiteurs vaut une graduation ?`,
            ['Empile les trois barres : combien de graduations y a-t-il en tout ?', `Partage ${p * s} entre toutes ces graduations.`],
            [[p * s / 3, 'Les trois barres n\'ont pas la <b>même hauteur</b>.'], [s, 'Ça, c\'est le nombre total de <b>graduations</b>.']]);
        },
      },
    },

    effectifs: {
      moyen: {
        D406: () => {
          const [a, b, c] = distincts(3, () => ent(12, 60));
          return nombre(a + b + c, `Chaque visiteur a choisi un seul stand : ${a} ont choisi la Roue, ${b} les Dés et ${c} les Billes. Quel est l'effectif total ?`,
            ['L\'effectif total compte tout le monde.', 'Ajoute d\'abord deux effectifs, puis le troisième.'],
            [[a + b, 'N\'oublie pas les <b>Billes</b>.'], [b + c, 'N\'oublie pas la <b>Roue</b>.'], [a + c, 'N\'oublie pas les <b>Dés</b>.']]);
        },
        D407: () => {
          const [a, b] = distincts(2, () => ent(5, 30)), x = ent(3, 30), n = a + b + x;
          return nombre(x, `${n} enfants ont choisi chacun une seule couleur : ${a} le rouge, ${b} le bleu, et tous les autres le vert. Quel est l'effectif du vert ?`,
            [`Les trois effectifs ensemble font ${n}.`, `Le rouge et le bleu ensemble font ${a + b}.`],
            [[a + b, 'Ça, c\'est le rouge et le bleu <b>ensemble</b>.'], [n - a, 'Enlève aussi le <b>bleu</b>.'], [n - b, 'Enlève aussi le <b>rouge</b>.']]);
        },
        D408: () => {
          const { l, x, k } = tire(() => { const l = Array.from({ length: 12 }, () => ent(1, 6)), x = ent(1, 6); return { l, x, k: l.filter(v => v === x).length }; }, t => t.k > 1);
          return nombre(k, `Voici les résultats de 12 lancers d'un dé. Quel est l'effectif du ${x} ?`,
            [`L'effectif, c'est le nombre de fois où le ${x} est sorti.`, 'Regarde les dés un par un, ligne par ligne.'],
            [[x, `${x}, c'est le <b>résultat</b>. Combien de fois est-il sorti ?`], [12, 'Ça, c\'est l\'effectif <b>total</b>.']],
            figure('D408', 106, `12 dés. Leurs résultats : ${l.join(', ')}.`, l.map((v, i) => de(15 + i % 6 * 50, 8 + 50 * Math.floor(i / 6), v)).join('')));
        },
      },
      difficile: {
        D409: () => {
          const a = ent(10, 60), e = ent(4, 30), n = 2 * a + e;
          return nombre(a, `${n} personnes visitent la fête. Il y a ${e} enfants de plus que d'adultes : combien y a-t-il d'adultes ?`,
            ['Enlève d\'abord les enfants en plus.', 'Il reste alors autant d\'enfants que d\'adultes.'],
            [[n / 2, 'Il n\'y a pas <b>autant</b> d\'enfants que d\'adultes.'], [a + e, 'Ça, c\'est le nombre d\'<b>enfants</b>.'], [2 * a, 'Il reste encore les adultes <b>et</b> autant d\'enfants.']]);
        },
        D410: () => {
          const b = ent(5, 40);
          return nombre(b, `Un stand a ${3 * b} lots : des ours et des ballons. Il y a deux fois plus d'ours que de ballons : combien y a-t-il de ballons ?`,
            ['Pour un ballon, il y a deux ours.', 'Fais des groupes d\'un ballon et deux ours : combien y en a-t-il ?'],
            [[3 * b / 2, 'Il n\'y a pas <b>autant</b> d\'ours que de ballons.'], [2 * b, 'Ça, c\'est le nombre d\'<b>ours</b>.']]);
        },
        D411: () => {
          const [a, b] = distincts(2, () => ent(5, 40));
          return nombre(2 * (a + b), `Un stand a ${a} ballons rouges et ${b} ballons bleus. Il a autant de ballons verts que de rouges et de bleus réunis : combien de ballons a-t-il en tout ?`,
            ['Calcule d\'abord l\'effectif des ballons verts.', 'Ajoute les trois effectifs : rouges, bleus et verts.'],
            [[a + b, 'Ça, c\'est l\'effectif des ballons <b>verts</b>.']]);
        },
      },
    },

    frequences: {
      moyen: {
        D412: () => {
          const { n, k } = tire(() => { const n = parmi([10, 20, 25, 50]); return { n, k: ent(2, n - 1) }; }, x => 2 * x.k !== x.n), f = 100 * k / n;
          return nombre(f, `Tu joues ${n} parties et tu en gagnes ${k}. Quelle est la fréquence de tes victoires, en % ?`,
            ['Écris la fraction des parties gagnées.', SUR_CENT],
            [[k, 'Ça, c\'est le <b>nombre</b> de victoires.'], [100 - f, 'Ça, c\'est la fréquence des parties <b>perdues</b>.']], POURCENT);
        },
        D413: () => {
          const { n, k } = tire(() => { const n = ent(7, 30); return { n, k: ent(2, n - 2) }; }, x => 2 * x.k !== x.n);
          return quotient(k, n, `Sur ${n} ballons, ${k} sont crevés. Quelle fraction donne la fréquence des ballons crevés ?`,
            ['Combien de ballons y a-t-il en tout ?', 'En bas de la fraction, on met l\'effectif total.'],
            [[fraction(n - k, n), 'Ça, c\'est la fréquence des ballons <b>encore gonflés</b>.'], [fraction(k, n - k), 'En bas, il faut <b>tous</b> les ballons.'], [k, EFFECTIF]]);
        },
        D414: () => {
          const { n, k } = tire(() => { const n = parmi([10, 20, 40, 50]); return { n, k: ent(2, n / 2) }; }, x => 6 * x.k !== x.n);
          return quotient(k, n, `Un dé est lancé ${n} fois et le 6 sort ${k} fois. Quelle est la fréquence du 6, en fraction ou en nombre décimal ?`,
            ['Combien de lancers y a-t-il en tout ?', 'En bas de la fraction, on met le nombre de lancers.'],
            [['1/6', 'Ça, c\'est la <b>probabilité</b> avec un dé équilibré. Que s\'est-il passé ici ?'], [k, EFFECTIF], [fraction(n - k, n), 'Ça, c\'est la fréquence des <b>autres</b> faces.']]);
        },
      },
      difficile: {
        D415: () => {
          const { n, p } = tire(() => ({ n: parmi([20, 40, 60, 80, 120, 200, 300]), p: parmi([5, 10, 15, 20, 25, 30, 40, 60, 70, 75, 80, 90]) }), x => x.n * x.p % 100 === 0), k = n * p / 100;
          return nombre(k, `${n} visiteurs sont venus à la fête. La fréquence des enfants est de ${p} % : combien d'enfants sont venus ?`,
            [p % 25 ? `Combien font 10 % de ${n} ?` : `25 %, c'est un quart. Combien fait un quart de ${n} ?`, p === 10 || p === 25 ? `Partage ${n} en ${100 / p} parts égales.` : p < 20 ? '5 %, c\'est la moitié de 10 %.' : `Cherche combien de fois il faut cette part pour avoir ${p} %.`],
            [[p, `${p}, c'est pour <b>100</b> visiteurs.`], [n - k, 'Ça, c\'est le nombre d\'<b>adultes</b>.']]);
        },
        D416: () => {
          const { p, n } = tire(() => ({ p: parmi([5, 10, 20, 25, 40, 50, 75]), n: parmi([20, 40, 60, 80, 120, 160, 200]) }), x => x.n * x.p % 100 === 0 && x.n * x.p > 100), k = n * p / 100;
          return nombre(n, `${k} enfants portent un chapeau. C'est ${p} % de tous les enfants : combien y a-t-il d'enfants en tout ?`,
            ['Quelle fraction des enfants porte un chapeau ?', p === 40 || p === 75 ? `Combien d'enfants font ${p === 40 ? 20 : 25} % ? Et 100 % ?` : `Tous les enfants, c'est 100 %. Combien de fois ${p} % dans 100 % ?`],
            [[k * p / 100, `Les ${k} enfants ne sont qu'une <b>partie</b> : il y en a plus en tout.`], [100 - k, `${k}, c'est un <b>nombre d'enfants</b>, pas un pourcentage.`],
              [n - k, 'Ça, ce sont les enfants <b>sans</b> chapeau.'], [k * p, `Tous les enfants, c'est <b>100 %</b>. Combien de fois ${p} % dans 100 % ?`]]);
        },
        D417: () => {
          const { a, m, b, n, t } = tire(() => { const t = parmi([20, 25, 50]), m = ent(4, t - 4), n = t - m; return { a: ent(2, m - 1), m, b: ent(2, n - 1), n, t }; }, x => x.m !== x.n && 2 * (x.a + x.b) !== x.t), f = 100 * (a + b) / t;
          return nombre(f, `Le matin, tu réussis ${a} tirs sur ${m}. L'après-midi, tu en réussis ${b} sur ${n}. Sur la journée, quelle est la fréquence de tes tirs réussis, en % ?`,
            ['Combien de tirs as-tu faits dans la journée ? Combien en as-tu réussi ?', 'Écris la fraction des tirs réussis, avec 100 en bas.'],
            [[a + b, 'Ça, c\'est le <b>nombre</b> de tirs réussis.'], [100 - f, 'Ça, c\'est la fréquence des tirs <b>ratés</b>.']], POURCENT);
        },
      },
    },

    'diagramme-circulaire': {
      moyen: {
        D418: () => {
          const [q, f] = parmi([[2, 'la moitié'], [3, 'un tiers'], [4, 'un quart'], [5, 'un cinquième'], [6, 'un sixième'], [8, 'un huitième']]), k = ent(4, 15);
          return nombre(k, `Dans un diagramme circulaire, la part de la Roue est ${f} du disque. ${q * k} visiteurs ont répondu : combien ont choisi la Roue ?`,
            [`Le disque entier représente les ${q * k} visiteurs.`, 'Combien de parts comme celle de la Roue y a-t-il dans le disque ?'],
            [[q * k - k, LES_AUTRES], [q, 'Ça, c\'est le nombre de <b>parts</b> égales dans le disque.']]);
        },
        D419: () => {
          const p = tire(() => 5 * ent(1, 19), x => x !== 50), a = 360 * p / 100;
          return nombre(a, `${p} % des visiteurs préfèrent les Dés. Dans le diagramme circulaire, combien de degrés mesure l'angle de la part des Dés ?`,
            ['100 %, c\'est le tour complet.', 'Combien de degrés font 10 % du tour ? Et 5 % ?'],
            [[p, 'Le tour complet fait <b>360°</b>, pas 100°.'], [a / 2, 'Le tour complet fait <b>360°</b>, pas 180°.'], [360 - a, LE_RESTE]], DEGRES);
        },
        D420: () => {
          const { n, k } = tire(() => ({ n: parmi([12, 18, 20, 24, 30, 36, 40, 60, 72]), k: ent(2, 10) }), x => 2 * x.k !== x.n), a = 360 * k / n;
          return nombre(a, `${k} visiteurs sur ${n} préfèrent les Billes. Dans le diagramme circulaire, combien de degrés mesure l'angle de la part des Billes ?`,
            [`Le tour complet, c'est ${n} visiteurs.`, 'Combien de degrés pour un seul visiteur ?'],
            [[360 / n, 'Ça, c\'est l\'angle pour <b>un seul</b> visiteur.'], [360 - a, LE_RESTE], [100 * k / n, 'Ça, c\'est le <b>pourcentage</b>. On cherche des degrés.'], [k, 'Ça, c\'est le nombre de <b>visiteurs</b>.']], DEGRES);
        },
      },
      difficile: {
        D421: () => {
          const { n, k } = tire(() => ({ n: parmi([12, 18, 20, 24, 30, 36, 40, 60, 72]), k: ent(2, 10) }), x => 2 * x.k !== x.n);
          return nombre(k, `Un diagramme circulaire montre le choix de ${n} visiteurs. La part du Tir a un angle de ${360 * k / n}° : combien de visiteurs ont choisi le Tir ?`,
            ['Combien de degrés pour un seul visiteur ?', `Le tour complet, 360°, c'est ${n} visiteurs.`],
            [[n - k, LES_AUTRES], [360 / n, 'Ça, c\'est l\'angle d\'un seul visiteur, en <b>degrés</b>.']]);
        },
        D422: () => {
          const [i, j, k] = tire(() => { const i = ent(2, 12), j = ent(2, 12); return [i, j, 20 - i - j]; }, x => x[2] > 1 && x[0] !== x[1]), a = 18 * i, b = 18 * j;
          return nombre(5 * k, `Ce diagramme circulaire a trois parts. Deux parts ont des angles de ${a}° et ${b}° : quelle est la fréquence de la troisième, en % ?`,
            ['Quel est l\'angle de la troisième part ?', '360°, c\'est 100 %. Combien font 36° ?'],
            [[18 * k, 'Ça, c\'est l\'angle en <b>degrés</b>.'], [5 * (i + j), 'Ça, c\'est la fréquence des <b>deux autres</b> parts.']],
            { ...POURCENT, ...figure('D422', 142, `Un disque partagé en trois parts : une de ${a}°, une de ${b}°, et une dont l'angle est inconnu.`, disque([[a, `${a}°`, COULEURS[0]], [b, `${b}°`, COULEURS[1]], [18 * k, '?', OR]])) });
        },
        D423: () => {
          const a = parmi([30, 36, 40, 45, 60, 72, 90, 120]), k = ent(3, 20), q = 360 / a;
          return nombre(q * k, `Dans ce diagramme circulaire, la part de ${a}° représente ${k} visiteurs. Combien de visiteurs ont répondu en tout ?`,
            ['Tous les visiteurs, c\'est le tour complet : 360°.', 'Combien de parts comme celle-là faut-il pour faire le tour ?'],
            [[q, 'Ça, c\'est le nombre de <b>parts</b> pour faire le tour.'], [q * k - k, LES_AUTRES], [a * k, `Cherche combien de fois ${a}° entre dans <b>360°</b>.`]],
            figure('D423', 142, `Un disque. Une part jaune a un angle de ${a}°. Le reste est gris.`, disque([[a, `${a}°`, OR], [360 - a, '', '#e6e9ee']])));
        },
      },
    },

    moyenne: {
      moyen: {
        D424: () => {
          const l = tire(() => distincts(4, () => ent(2, 20)), x => (x[0] + x[1] + x[2] + x[3]) % 4 === 0), [a, b, c, d] = l, t = a + b + c + d;
          return nombre(t / 4, `Tu marques ${a}, ${b}, ${c} et ${d} points. Quel est ton score moyen ?`,
            ['Commence par le total des points.', 'Partage ce total en autant de parts qu\'il y a de scores.'],
            [[t, `${TOTAL} Il reste une étape.`], [t / 2, 'Il y a <b>quatre</b> scores.'], [(a + d) / 2, 'Compte <b>tous</b> les scores, pas seulement le premier et le dernier.']], POINTS);
        },
        D425: () => {
          const l = tire(() => distincts(5, () => ent(2, 15)), x => x.reduce((s, v) => s + v) % 5), t = l.reduce((s, v) => s + v);
          return nombre(2 * t / 10, `Cinq amis ont ${l.slice(0, 4).join(', ')} et ${l[4]} billes. Quel est le nombre moyen de billes par personne ?`,
            ['Imagine qu\'on partage toutes les billes également.', 'Continue la division après la virgule.'],
            [[t, `${TOTAL} Il reste une étape.`], [t / 4, 'Il y a <b>cinq</b> amis.'], [Math.floor(t / 5), 'Le partage ne tombe pas juste : continue après la <b>virgule</b>.']], VIRGULE);
        },
        D426: () => {
          const { n, m } = tire(() => ({ n: parmi([4, 5, 8, 10]), m: ent(5, 40) }), x => x.n * x.m % 2 === 0 && (x.n < 8 || x.n === 10 || x.m <= 24)), t = n * m / 2;
          return nombre(m / 2, `En ${n} parties, tu marques ${t} points au total. Quelle est ta moyenne par partie ?`,
            ['Imagine que tu marques le même score à chaque partie.', 'Partage le total également entre toutes les parties.'],
            [[t * n, `${t}, c'est déjà le <b>total</b>.`], [t - n, 'On <b>partage</b> le total, on ne soustrait pas.']], { ...POINTS, ...VIRGULE });
        },
      },
      difficile: {
        D427: () => {
          const [a, b, c, x] = tire(() => distincts(4, () => ent(2, 20)), l => (l[0] + l[1] + l[2] + l[3]) % 4 === 0), t = a + b + c + x, m = t / 4;
          return nombre(x, `Sur 4 parties, ton score moyen est de ${m} points. Tu as marqué ${a}, ${b} et ${c} points aux trois premières : combien de points à la quatrième ?`,
            ['Quel est le total des points sur les 4 parties ?', 'Combien de points as-tu déjà marqués aux trois premières ?'],
            [[m, 'Ça, c\'est la <b>moyenne</b>. Les scores peuvent être différents.'], [t, 'Ça, c\'est le <b>total</b> des quatre parties.'], [t - x, 'Ça, c\'est le total des <b>trois premières</b>.']], POINTS);
        },
        D428: () => {
          const { n, m, s } = tire(() => ({ n: ent(3, 9), m: ent(5, 15), s: ent(2, 30) }), x => (x.n * x.m + x.s) % (x.n + 1) === 0 && x.s !== x.m), t = n * m + s;
          return nombre(t / (n + 1), `Après ${n} parties, ta moyenne est de ${m} points. À la partie suivante, tu marques ${s} points : quelle est ta nouvelle moyenne ?`,
            [`Quel était le total après ${n} parties ?`, 'Ajoute le nouveau score. Combien de parties as-tu jouées maintenant ?'],
            [[(m + s) / 2, `L'ancienne moyenne compte pour <b>${n} parties</b>, pas une seule.`], [t / n, 'Tu as joué <b>une partie de plus</b>.'], [t, 'Ça, c\'est le nouveau <b>total</b>.']], POINTS);
        },
        D429: () => {
          const n = ent(3, 8), m = ent(5, 12), w = m + ent(1, 3);
          return nombre((n + 1) * w - n * m, `Après ${n} parties, ta moyenne est de ${m} points. Combien de points dois-tu marquer à la partie suivante pour avoir une moyenne de ${w} points ?`,
            ['Quel total as-tu déjà ?', 'Quel total te faut-il après une partie de plus ?'],
            [[w, 'Il faut aussi <b>rattraper</b> les parties d\'avant.'], [(n + 1) * w, 'Ça, c\'est le <b>total</b> à atteindre. Tu as déjà des points.'], [2 * w - m, `L'ancienne moyenne compte pour <b>${n} parties</b>.`]], POINTS);
        },
      },
    },

    'issues-evenements': {
      moyen: {
        D430: () => {
          const [n, debut, faces] = parmi([() => { const n = parmi([4, 6, 8, 10, 12, 20]); return [n, `Tu lances un dé dont les faces sont numérotées de 1 à ${n}.`, 'toutes</b> les faces']; },
            () => { const n = ent(5, 24); return [n, `Tu fais tourner une roue dont les secteurs sont numérotés de 1 à ${n}.`, 'tous</b> les secteurs']; }])();
          return nombre(n, `${debut} Combien y a-t-il d'issues ?`,
            ['Une issue, c\'est un résultat possible.', 'Quels nombres peux-tu obtenir ? Compte-les.'],
            [[1, 'Tu obtiens <b>un</b> résultat, mais combien de résultats sont possibles ?'], [n - 1, `Compte <b>${faces}, de 1 à ${n}.`]]);
        },
        D431: () => {
          const { n, k } = tire(() => { const n = ent(8, 20); return { n, k: ent(3, n - 2) }; }, x => 2 * x.k !== x.n);
          return nombre(n - k, `Une roue a ${n} secteurs numérotés de 1 à ${n}. Combien d'issues réalisent l'évènement « obtenir plus de ${k} » ?`,
            [`Quel est le premier nombre plus grand que ${k} ?`, 'Compte les nombres à partir de celui-là, jusqu\'au dernier secteur.'],
            [[n - k + 1, `« Plus de ${k} » : le <b>${k}</b> ne compte pas.`], [k, `Ça, ce sont les issues <b>jusqu'à</b> ${k}.`], [n, 'Ça, ce sont <b>toutes</b> les issues.']]);
        },
        D432: () => {
          const { n, k } = tire(() => ({ n: ent(10, 30), k: ent(3, 7) }), x => x.n >= 2 * x.k && Math.floor(x.n / x.k) !== x.k), q = Math.floor(n / k);
          return nombre(q, `Une roue a ${n} secteurs numérotés de 1 à ${n}. Combien d'issues réalisent l'évènement « obtenir un nombre de la table de ${k} » ?`,
            [`Écris la table de ${k} : ${k}, ${2 * k}…`, `Arrête-toi avant de dépasser ${n}.`],
            [[k, `${k}, c'est la <b>table</b>. Combien de ses nombres sont sur la roue ?`], [q + 1, 'La roue commence à <b>1</b> et s\'arrête à <b>' + n + '</b>.']]);
        },
      },
      difficile: {
        D433: () => {
          const n = ent(12, 30), k = ent(7, n);
          return nombre(Math.floor((k - 1) / 2), `Une roue est numérotée de 1 à ${n}. Combien d'issues réalisent l'évènement « obtenir un nombre pair plus petit que ${k} » ?`,
            ['Écris les nombres pairs, en partant de 2.', `« Plus petit que ${k} » : ${k} compte-t-il ?`],
            [[Math.floor(k / 2), `« Plus petit que ${k} » : le <b>${k}</b> ne compte pas.`], [Math.floor(n / 2), `Arrête-toi avant <b>${k}</b>.`], [k - 1, 'Garde seulement les nombres <b>pairs</b>.']]);
        },
        D434: () => {
          const { n, k } = tire(() => ({ n: ent(12, 24), k: parmi([6, 8, 9, 10, 12, 14, 15, 16, 18, 20]) }), x => x.k <= x.n), d = suite(1, k).filter(x => k % x === 0).length;
          const OUBLI = `N'oublie pas <b>1</b>, ni <b>${k}</b>.`;
          return nombre(d, `Une roue est numérotée de 1 à ${n}. Combien d'issues réalisent l'évènement « obtenir un diviseur de ${k} » ?`,
            [`Cherche les multiplications qui donnent ${k}.`, `1 et ${k} sont aussi des diviseurs.`],
            [[d - 1, OUBLI], [d - 2, OUBLI], [Math.floor(n / k), `Ça, ce sont les nombres de la <b>table</b> de ${k}. On cherche ses diviseurs.`]]);
        },
        D435: () => {
          const a = ent(5, 30), e = ent(6, 40), b = a + e;
          return nombre(e + 1, `Un sac contient des jetons numérotés de ${a} à ${b}, un par nombre. Tu en tires un : combien y a-t-il d'issues ?`,
            ['Essaie avec un petit exemple : de 3 à 5, combien y a-t-il de jetons ?', `Dans la liste de 1 à ${b}, quels nombres faut-il enlever ?`],
            [[e, 'Compte aussi le <b>premier</b> jeton.'], [b, `Les jetons commencent à <b>${a}</b>, pas à 1.`]]);
        },
      },
    },

    'echelle-probabilite': {
      moyen: {
        D436: () => {
          const C = ['rouge', 'bleue', 'verte'];
          if (Math.random() < .5) {
            const [c, d, x] = melange(C), a = ent(2, 9), b = ent(2, 9), sure = ent(0, 1);
            return nombre(sure, `Un sac contient ${a} billes ${c}s et ${b} billes ${d}s. Tu tires une bille au hasard : quelle est la probabilité de tirer une bille ${sure ? `${c} <b>ou</b> ${d}` : x} ?`,
              ['Est-ce impossible, certain, ou entre les deux ?', 'Regarde chaque bille du sac : est-ce que sa couleur convient ?'],
              [[1 - sure, 'Impossible : <b>0</b>. Certain : <b>1</b>.'], [a + b, 'Une probabilité est toujours entre <b>0 et 1</b>.'], [100, 'Une probabilité est toujours entre <b>0 et 1</b>.'],
                [fraction(a, a + b), sure ? `Les billes ${d}s conviennent aussi : c'est l'une <b>ou</b> l'autre.` : `Y a-t-il une bille ${x} dans le sac ?`]], { touches: '/,' });
          }
          const n = ent(4, 20), c = parmi(C), sure = ent(0, 1), x = sure ? c : parmi(C.filter(y => y !== c));
          return nombre(sure, `Un sac contient ${n} billes, toutes ${c}s. Tu tires une bille au hasard : quelle est la probabilité de tirer une bille ${x} ?`,
            ['Est-ce impossible, certain, ou entre les deux ?', 'Sur l\'échelle, où est « impossible » ? Et « certain » ?'],
            [[1 - sure, 'Impossible : <b>0</b>. Certain : <b>1</b>.'], [n, 'Une probabilité est toujours entre <b>0 et 1</b>.'], [100, 'Une probabilité est toujours entre <b>0 et 1</b>.'], [fraction(1, n), 'Regarde bien la couleur de <b>toutes</b> les billes.']], { touches: '/,' });
        },
        D437: () => {
          const n = distincts(3, () => ent(2, 9)), C = ['rouge', 'bleue', 'verte'], r = n.indexOf(Math.max(...n));
          return choix(C[r], C.filter((_, i) => i !== r), `Un sac contient ${n[0]} billes rouges, ${n[1]} bleues et ${n[2]} vertes. Tu tires une bille au hasard : quelle couleur a la plus grande probabilité ?`,
            ['Chaque bille a la même chance d\'être tirée.', 'Plus il y a de billes d\'une couleur, plus cette couleur a de chances de sortir.']);
        },
        D438: () => {
          const { n, p } = tire(() => ({ n: parmi([10, 20]), p: 5 * ent(1, 19) }), x => x.n * x.p % 100 === 0), k = n * p / 100, x = i => 28 + 264 * i / n;
          return nombre(k, `Cette échelle de probabilité est partagée en ${n} parties égales. En partant de 0, de combien de graduations avances-tu pour placer ${p} % ?`,
            [`100 %, c'est tout au bout : à ${n} graduations de 0.`, 'Combien de % vaut une seule partie ?'],
            [[p, `L'échelle n'a que <b>${n}</b> parties.`], [n - k, 'Compte à partir de <b>0</b>, pas de 1.']],
            figure('D438', 74, `Une échelle de 0 à 1, partagée en ${n} parties égales.`, `<rect x="28" y="22" width="264" height="14" fill="#dff3ff"/><path d="M28 36H292${suite(0, n).map(i => `M${x(i).toFixed(1)} 36V${i % n ? 22 : 14}`).join('')}" fill="none" stroke="${ENCRE}" stroke-width="2.5" stroke-linecap="round"/>${mot(28, 53, '0', 18)}${mot(292, 53, '1', 18)}`));
        },
      },
      difficile: {
        D439: () => {
          const { b, e } = tire(() => ({ b: ent(2, 12), e: ent(2, 12) }), x => x.b !== x.e), a = b + e;
          return nombre(e, `Un sac contient ${a} billes rouges et ${b} bleues. Combien de billes bleues faut-il ajouter pour avoir autant de chances de tirer une rouge qu'une bleue ?`,
            ['Dans quel cas deux couleurs ont-elles la même probabilité ?', 'Combien de billes de chaque couleur faut-il à la fin ?'],
            [[a, `Il y a déjà <b>${b}</b> billes bleues.`], [a + b, 'Ça, ce sont toutes les billes du sac <b>au début</b>.']]);
        },
        D440: () => {
          const { a, e } = tire(() => ({ a: ent(2, 12), e: ent(2, 15) }), x => x.a !== x.e), n = a + e;
          return nombre(e, `Un sac contient ${n} billes, dont ${a} rouges. Combien de billes faut-il enlever, au minimum, pour être certain de tirer une rouge ?`,
            ['Être certain : quelles billes reste-t-il dans le sac ?', 'Combien de billes ont une autre couleur ?'],
            [[a, 'Il faut <b>garder</b> les rouges.'], [n - 1, 'On peut garder <b>toutes</b> les rouges.']]);
        },
        D441: () => {
          const n = ent(3, 12), a = ent(1, n - 1), j = ent(2, 5), m = n * j;
          return nombre(a * j, `Sac A : ${n} billes, dont ${a} ${a > 1 ? 'rouges' : 'rouge'}. Sac B : ${m} billes. Combien de rouges faut-il dans B pour que la probabilité de tirer une rouge soit la même que dans A ?`,
            ['Combien de fois plus de billes y a-t-il dans B ?', 'Les rouges doivent grandir comme le nombre de billes.'],
            [[a, 'Le sac B est plus <b>grand</b>.'], [a + m - n, 'On <b>multiplie</b> les deux nombres, on n\'ajoute pas.'], [m - a * j, 'Ça, ce sont les billes <b>d\'une autre couleur</b>.']]);
        },
      },
    },

    probabilite: {
      moyen: {
        D442: () => {
          const [a, b] = distincts(2, () => ent(2, 12)), n = a + b, l = melange(suite(1, n).map(k => k <= a)), rangs = n > 16 ? 3 : 2, par = Math.ceil(n / rangs), fond = 27 * rangs + 39;
          const bille = (rouge, i) => {
            const rang = Math.floor(i / par), x = 160 + 27 * (i % par - (Math.min(par, n - rang * par) - 1) / 2), y = fond - 18 - 27 * rang;
            return `<circle cx="${x}" cy="${y}" r="12" fill="${rouge ? '#d9363e' : '#2f6fd6'}" stroke="${ENCRE}" stroke-width="1.5"/><text x="${x}" y="${y + 4.5}" text-anchor="middle" font-size="13" fill="#fff">${rouge ? 'R' : 'B'}</text>`;
          };
          // un sac transparent, juste assez large pour ses rangées de billes
          const large = 13.5 * par + 10, haut = 28;
          return quotient(a, n, `Un sac contient ${a} billes rouges et ${b} bleues. Tu tires une bille au hasard : quelle est la probabilité de tirer une rouge ?`,
            ['Combien de billes y a-t-il en tout ?', 'En haut, les billes rouges. En bas, toutes les billes.'],
            [[fraction(a, b), EN_BAS], [fraction(b, n), 'Ça, c\'est la probabilité de tirer une <b>bleue</b>.'], [fraction(1, n), `Il y a <b>${a}</b> billes rouges.`], [a, 'Ça, c\'est le <b>nombre</b> de billes rouges.']],
            figure('D442', fond + 6, `Un sac transparent. Il contient ${a} billes rouges et ${b} billes bleues.`,
              `<path d="M${160 - large} ${haut}V${fond - 16}Q${160 - large} ${fond} ${176 - large} ${fond}H${144 + large}Q${160 + large} ${fond} ${160 + large} ${fond - 16}V${haut}Q160 ${haut - 14} ${160 - large} ${haut}Z" fill="#e8f7ff" stroke="${TRAIT}" stroke-width="2.5" stroke-linejoin="round"/>${l.map(bille).join('')}`));
        },
        D443: () => {
          const { n, nom, issues, trop } = tire(() => {
            const n = parmi([6, 6, 8, 10, 12]), k = ent(1, n);
            const [nom, ok, trop] = parmi([['un nombre pair', x => x % 2 === 0], ['un nombre de la table de 3', x => x % 3 === 0], [`${k}`, x => x === k],
              [`plus de ${k}`, x => x > k, k], [`moins de ${k}`, x => x < k, k]]);
            return { n, nom, trop, issues: suite(1, n).filter(ok).length };
          }, x => x.issues > 0 && x.issues < x.n);
          return quotient(issues, n, `Tu lances un dé équilibré numéroté de 1 à ${n}. Quelle est la probabilité d'obtenir ${nom} ?`,
            ['Écris les faces qui réalisent l\'évènement, puis compte-les.', 'En bas de la fraction, on met le nombre de faces du dé.'],
            [...(trop ? [[fraction(issues + 1, n), `Le <b>${trop}</b> ne compte pas.`]] : []), ['1/2', `Il y a ${n} faces : compte celles qui réalisent l'évènement.`],
              [fraction(n - issues, n), 'Ça, ce sont les faces qui <b>ne</b> réalisent <b>pas</b> l\'évènement.'], [issues, 'Ça, c\'est le <b>nombre</b> de faces qui réalisent l\'évènement.']]);
        },
        D444: () => {
          const { n, k } = tire(() => { const n = parmi([4, 5, 10, 20, 25]); return { n, k: ent(1, n - 1) }; }, x => 2 * x.k !== x.n), f = 100 * k / n, l = melange(suite(1, n).map(i => i <= k)), t = 360 / n;
          return nombre(f, `Une roue a ${n} secteurs égaux, et ${k} ${k > 1 ? 'portent' : 'porte'} une étoile. Quelle est la probabilité de tomber sur une étoile, en % ?`,
            ['Écris d\'abord la probabilité en fraction.', SUR_CENT],
            [[k, 'Ça, c\'est le <b>nombre</b> de secteurs avec une étoile.'], [100 - f, 'Ça, c\'est la probabilité de tomber sur un secteur <b>sans étoile</b>.']],
            { ...POURCENT, ...figure('D444', 142, `Une roue de ${n} secteurs égaux. ${k} ${k > 1 ? 'portent' : 'porte'} une étoile.`,
              disque(l.map((_, i) => [t, '', COULEURS[i === n - 1 && n % 3 === 1 ? 1 : i % 3]]), 160, 75, 60) + l.map((o, i) => o ? etoile(...bord(160, 75, n > 10 ? 47 : 40, (i + .5) * t), n > 10 ? 6.5 : 11) : '').join('')
              + `<circle cx="160" cy="75" r="7" fill="${TRAIT}"/><path d="M160 22L151 5H169Z" fill="#c23b2e" stroke="${TRAIT}" stroke-width="1.5" stroke-linejoin="round"/>`) });
        },
      },
      difficile: {
        D445: () => {
          const { q, p } = tire(() => { const q = parmi([3, 4, 5, 6, 8, 10]); return { q, p: ent(1, q - 1) }; }, x => fraction(x.p, x.q) === `${x.p}/${x.q}`), j = ent(2, 6), n = q * j;
          return nombre(p * j, `Un sac contient ${n} billes. La probabilité de tirer une rouge au hasard est ${fr(p, q)} : combien y a-t-il de billes rouges ?`,
            [`Écris la probabilité avec ${n} en bas.`, `Par combien multiplie-t-on ${q} pour avoir ${n} ?`],
            [[n - p * j, 'Ça, ce sont les billes d\'une <b>autre</b> couleur.'], [p, 'Ça, ce serait avec <b>' + q + '</b> billes dans le sac.'], [j, 'Il reste une étape : regarde le nombre du <b>haut</b>.']]);
        },
        D446: () => {
          const { a, b, k } = tire(() => ({ a: ent(2, 9), b: ent(2, 9), k: ent(2, 6) }), x => x.a + x.k !== x.b);
          return quotient(a + k, a + b + k, `Un sac contient ${a} billes rouges et ${b} bleues. Tu ajoutes ${k} rouges, puis tu tires une bille au hasard : quelle est la probabilité de tirer une rouge ?`,
            ['Combien y a-t-il de billes rouges maintenant ?', 'Combien y a-t-il de billes en tout maintenant ?'],
            [[fraction(a + k, a + b), 'Le <b>total</b> a changé aussi.'], [fraction(a, a + b + k), 'Le nombre de <b>rouges</b> a changé aussi.'], [fraction(a, a + b), 'Ça, c\'était <b>avant</b> d\'ajouter des billes.'], [fraction(a + k, b), EN_BAS]]);
        },
        D447: () => {
          const q = parmi([3, 4, 5, 6, 8, 10]), a = ent(2, 12);
          return nombre(a * q - a, `Un sac contient ${a} billes rouges. La probabilité de tirer une rouge au hasard est ${fr(1, q)} : combien y a-t-il de billes d'une autre couleur ?`,
            ['Combien y a-t-il de billes en tout ?', `Une bille sur ${q} est rouge. Et les autres ?`],
            [[a * q, 'Ça, c\'est le nombre <b>total</b> de billes.'], [a, 'Les rouges ne sont pas <b>la moitié</b> du sac.']]);
        },
      },
    },

    'repeter-experience': {
      moyen: {
        D448: () => {
          const n = parmi([20, 25, 50]), k = ent(2, Math.floor(n / 2)), f = 100 * k / n;
          return nombre(f, `Tu lances un dé ${n} fois et le 6 sort ${k} fois. Quelle est la fréquence du 6, en % ?`,
            ['La fréquence se calcule avec les résultats obtenus.', 'Écris la fraction des lancers qui ont donné 6, avec 100 en bas.'],
            [[k, 'Ça, c\'est le <b>nombre</b> de 6.'], [100 - f, 'Ça, c\'est la fréquence des <b>autres</b> faces.']], POURCENT);
        },
        D449: () => {
          if (Math.random() < .6) {
            // une roue : la réponse dépend du nombre de secteurs, pas des tours déjà faits
            const { s, n, k } = tire(() => { const s = ent(3, 6), n = parmi([20, 30, 40, 50]); return { s, n, k: ent(2, Math.floor(n / s) + 4) }; }, x => x.k * x.s !== x.n);
            return quotient(1, s, `Une roue équilibrée a ${s} secteurs égaux, et un seul porte une étoile. Sur ${n} tours, l'étoile est sortie ${k} fois. Quelle est la probabilité de l'étoile au prochain tour ?`,
              ['Combien de secteurs a la roue ? Ont-ils la même chance ?', 'La roue sait-elle ce qu\'elle a fait avant ?'],
              [[fraction(k, n), 'Ça, c\'est la <b>fréquence</b> des tours déjà faits.'], [fraction(1, s - 1), 'Compte <b>tous</b> les secteurs, avec l\'étoile.']]);
          }
          const { n, k } = tire(() => { const n = parmi([10, 20, 30, 40, 50]); return { n, k: ent(3 * n / 10, 7 * n / 10) }; }, x => 2 * x.k !== x.n);
          return quotient(1, 2, `Un jeton équilibré a une face soleil et une face lune. Sur ${n} lancers, le soleil est sorti ${k} fois. Quelle est la probabilité du soleil au prochain lancer ?`,
            ['Combien de faces a le jeton ? Ont-elles la même chance ?', 'Le jeton sait-il ce qu\'il a fait avant ?'],
            [[fraction(k, n), 'Ça, c\'est la <b>fréquence</b> des lancers déjà faits.'], [fraction(n - k, n), 'Le jeton n\'a pas de mémoire : il ne se <b>rattrape</b> pas.']]);
        },
        D450: () => {
          const { n, k } = tire(() => { const n = ent(10, 40); return { n, k: ent(3, n - 3) }; }, x => 2 * x.k !== x.n);
          return quotient(n - k, n, `${JETON} Sur ${n} lancers, le soleil sort ${k} fois. Quelle fraction donne la fréquence de la lune ?`,
            ['Combien de fois la lune est-elle sortie ?', 'En bas de la fraction, on met le nombre de lancers.'],
            [[fraction(k, n), 'Ça, c\'est la fréquence du <b>soleil</b>.'], ['1/2', 'On demande la <b>fréquence</b> obtenue, pas la probabilité.'], [n - k, 'Ça, c\'est l\'<b>effectif</b> de la lune.']]);
        },
      },
      difficile: {
        D451: () => {
          const { n, l, r } = tire(() => { const n = parmi([20, 25, 50]), l = Array.from({ length: 3 }, () => ent(2, Math.floor(n / 3))); return { n, l, r: n - l[0] - l[1] - l[2] }; }, x => x.r > 1 && new Set(x.l).size === 3);
          return nombre(100 * r / n, `Tu lances ${n} fois un dé à 4 faces, et tu notes les effectifs. Quelle est la fréquence du 4, en % ?`,
            ['Combien de fois le 4 est-il sorti ?', `Les quatre effectifs ensemble font ${n}.`],
            [[r, 'Ça, c\'est le <b>nombre</b> de 4.'], [100 - 100 * r / n, 'Ça, c\'est la fréquence des trois <b>autres</b> faces.'], [25, '25 %, c\'est la <b>probabilité</b> avec un dé équilibré.']],
            { ...POURCENT, dessin: { tableau: [['Face', '1', '2', '3', '4'], ['Effectif', ...l.map(String), '?']] } });
        },
        D452: () => {
          const { n, p } = tire(() => ({ n: parmi([20, 40, 50, 60, 80, 200]), p: parmi([35, 40, 45, 55, 60, 65, 70]) }), x => x.n * x.p % 100 === 0), k = n * p / 100;
          return nombre(n - k, `${JETON} Sur ${n} lancers, la fréquence du soleil est de ${p} %. Combien de fois la lune est-elle sortie ?`,
            ['Quelle est la fréquence de la lune ?', `Combien de lancers font 10 % de ${n} ?`],
            [[k, 'Ça, c\'est le nombre de <b>soleils</b>.'], [100 - p, 'Ça, c\'est la <b>fréquence</b> de la lune, en %.']]);
        },
        D453: () => {
          const { n, k } = tire(() => { const n = ent(10, 40); return { n, k: ent(6, n - 2) }; }, x => 2 * x.k > x.n + 1 && 10 * x.k <= 8 * x.n);
          return nombre(2 * k - n, `Sur ${n} lancers, un jeton est tombé ${k} fois sur le soleil. Combien de lunes de suite faut-il ensuite pour que la fréquence du soleil soit de 50 % ?`,
            ['Combien de lunes sont déjà sorties ?', 'À 50 %, il y a autant de lunes que de soleils.'],
            [[n - k, 'Ça, ce sont les lunes <b>déjà</b> sorties.'], [k, 'Des lunes sont <b>déjà</b> sorties : compte-les.']]);
        },
      },
    },
  });
})();
