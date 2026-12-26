/* Calculîles — les défis des Ruines des Lettres, étape 5e : D100 à D171.
   Même format que defis.js, chargé avant. L'indice 1 vient de la notion, l'indice 2 de la recette.
   Une lettre qui remplace un nombre est en italique : x et × ne se confondent pas. */
(() => {
  'use strict';

  const { calcul } = window.ECRITURE;
  const { ent, parmi, tire, nb, question } = window.OUTILS_DEFIS;
  // « l'étape 3 », « le nombre n », « 12 m » et « a-t-il » restent sur la même ligne
  const insecable = s => window.OUTILS_DEFIS.insecable(s).replace(/(étape|nombre) (?=\d|<i>)/g, '$1\u00a0')
    .replace(/(\d|<\/i>) (?=(?:kg|cm|m|mètres)(?![\p{L}\d]))/gu, '$1\u00a0').replace(/-t-(?=il|elle|on)/g, '\u2060-\u2060t\u2060-\u2060');
  // un calcul en italique pour les lettres, avec la virgule des décimaux
  const ecrit = s => s.replace(/\./g, ',').replace(/[a-z]/gi, '<i>$&</i>');
  // au-delà de 28 caractères, la ligne peut se couper devant le signe =
  const e = s => s.length > 28 ? calcul(ecrit(s)).replace(/\u00a0=/g, ' =') : calcul(ecrit(s));
  const mesure = (s, unite) => `${e(s)}\u00a0${unite}`;
  const [A, B, C, H, M, N, P, X] = [...'abchmnPx'].map(l => `<i>${l}</i>`);

  const nombre = (rep, texte, indices, pieges, reste) => question(rep, insecable(texte), indices.map(insecable), pieges.map(([p, msg]) => [p, insecable(msg)]), reste);
  // la bonne réponse, puis les choix faux ; ils sont mélangés à chaque tirage
  const choix = (juste, faux, texte, indices) => {
    const liste = [juste, ...faux].map(c => [Math.random(), c]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
    return { type: 'choix', texte: insecable(texte), choix: liste, ok: liste.indexOf(juste), indices: indices.map(insecable) };
  };
  const expressions = (juste, faux, texte, indices) => choix(...[juste, faux].map(l => [l].flat().map(s => ecrit(s).replace(/ /g, '\u00a0'))).map((l, k) => k ? l : l[0]), texte, indices);
  const deux = (min, max, min2 = min, max2 = max) => tire(() => ({ a: ent(min, max), b: ent(min2, max2) }), x => x.a !== x.b);
  // une égalité vraie pour tous les nombres, avec une pierre à la place d'un nombre
  const toujours = egalite => `Cette égalité est vraie pour tous les nombres ${N} :<br>${e(egalite)}<br>Quel nombre est sous la pierre ?`;
  const cache = equation => `Trouve le nombre ${X} caché dans ${e(equation)}.`;
  const essai = (x, c) => `Remplace ${X} par ${nb(x)} : est-ce que ça fait ${nb(c)} ?`;

  const MOTIF = 'Que se passe-t-il quand on avance d\'une étape ?';
  const FORMULE = 'Récris la formule. Remplace chaque lettre que tu connais par son nombre.';
  const ECRIRE = `Imagine que ${N} vaut 20. Quel calcul ferais-tu ?`;
  const REMPLACER = 'Remets les × cachés avant de calculer.';
  const PARENTHESES = `Remplace ${N} par son nombre. Quel calcul passe d'abord ?`;
  const DERNIERE = 'Quelle opération fait-on en dernier ?';
  const COMPTER = `Compte combien il y a de ${N} en tout.`;
  const DISTRIBUER = 'Le nombre devant la parenthèse multiplie chaque terme.';
  const FACTEUR = 'Écris chaque terme comme une multiplication.';
  const COTES = 'Calcule chaque côté à part.';
  const DEFAIRE = `Quelle opération défait celle qu'on a faite à ${X} ?`;
  const HISTOIRE = `Appelle ${X} ce que tu cherches, puis écris l'histoire avec une égalité.`;
  const SEUL = b => `Le ${b} n'a pas de ${N} : il reste à part.`;

  Object.assign(window.DEFIS, {
    motifs: {
      moyen: {
        D100: () => {
          const a = ent(3, 9), r = ent(2, 6), et = ent(5, 9);
          return nombre(a + (et - 1) * r, `Une frise a ${a} pierres à l'étape 1. On en ajoute ${r} à chaque étape suivante. Combien en a-t-elle à l'étape ${et} ?`,
            [MOTIF, `On ajoute ${r} exactement ${et - 1} fois.`],
            [[a + et * r, `De l'étape 1 à l'étape ${et}, combien de fois ajoute-t-on ?`], [(et - 1) * r, `La frise avait déjà ${a} pierres à l'étape 1.`]]);
        },
        D101: () => {
          const a = ent(3, 12), r = ent(3, 7), et = ent(5, 8);
          return nombre(a + (et - 1) * r, `Un mur a ${a} briques à l'étape 1, ${a + r} à l'étape 2 et ${a + 2 * r} à l'étape 3. On en ajoute toujours autant. Combien en a-t-il à l'étape ${et} ?`,
            [MOTIF, `Le mur gagne ${r} briques à chaque étape.`],
            [[a + 3 * r, 'Ça, c\'est l\'étape 4. Continue.'], [a + et * r, 'Compte bien les étapes qui restent après l\'étape 3.']]);
        },
        D102: () => {
          const r = ent(2, 8), s = ent(2, 4), et = ent(7, 12);
          return nombre((et - s) * r, `À chaque étape, un escalier a ${r} marches de plus qu'à l'étape d'avant. Combien de marches a-t-il de plus à l'étape ${et} qu'à l'étape ${s} ?`,
            [MOTIF, `De l'étape ${s} à l'étape ${et}, il y a ${et - s} sauts.`],
            [[et * r, `On part de l'étape ${s}, pas du début.`], [(et - s + 1) * r, `De l'étape ${s} à l'étape ${et}, compte les <b>sauts</b>.`]]);
        },
      },
      difficile: {
        D103: () => {
          const a = ent(3, 9), r = ent(2, 6), et = ent(6, 12);
          return nombre(et, `Une frise a ${a} pierres à l'étape 1. On en ajoute ${r} à chaque étape suivante. À quelle étape a-t-elle ${a + (et - 1) * r} pierres ?`,
            [MOTIF, `Il faut ajouter ${(et - 1) * r} pierres, par paquets de ${r}.`],
            [[et - 1, 'Ça, c\'est le nombre de fois où l\'on ajoute. L\'étape 1 compte aussi.']]);
        },
        D104: () => {
          const a = ent(2, 9), r = ent(2, 7);
          return nombre(a, `Une tour a ${a + 2 * r} pierres à l'étape 3 et ${a + 4 * r} à l'étape 5. On en ajoute toujours autant à chaque étape. Combien en avait-elle à l'étape 1 ?`,
            [MOTIF, `On ajoute ${r} pierres à chaque étape. Recule depuis l'étape 3.`],
            [[a + r, 'Ça, c\'est l\'étape <b>2</b>. Recule encore.'], [a - 2 * r, 'De l\'étape 3 à l\'étape 5, on ajoute <b>deux</b> fois.']]);
        },
        D105: () => {
          const a = ent(2, 9), r = ent(2, 6);
          return nombre(4 * a + 6 * r, `Un motif a ${a} pierres à l'étape 1. On en ajoute ${r} à chaque étape suivante. Tu construis séparément les motifs des étapes 1, 2, 3 et 4. Combien de pierres utilises-tu en tout ?`,
            [MOTIF, `Les quatre motifs ont ${a}, ${a + r}, ${a + 2 * r} et ${a + 3 * r} pierres.`],
            [[a + 3 * r, 'Ça, c\'est seulement le motif de l\'étape 4.'], [4 * a + 4 * r, 'Chaque motif a plus de pierres que le précédent.']]);
        },
      },
    },

    'utiliser-formule': {
      moyen: {
        D106: () => {
          const { a, b } = deux(5, 20, 2, 15);
          return nombre(2 * (a + b), `Le périmètre d'un rectangle de côtés ${A} et ${B} est ${e('P = 2 × (a + b)')}. Calcule ${P} pour ${mesure(`a = ${a}`, 'cm')} et ${mesure(`b = ${b}`, 'cm')}.`,
            [FORMULE, `Il reste ${e(`2 × ${a + b}`)}.`],
            [[2 * a + b, 'Commence par les <b>parenthèses</b>.'], [a * b, 'Ça, c\'est l\'<b>aire</b>.']], { unite: 'cm' });
        },
        D107: () => {
          const f = ent(3, 12), t = ent(2, 9), h = ent(2, 8);
          return nombre(f + t * h, `Louer une barque pendant ${H} heures coûte ${P} pièces, avec ${e(`P = ${f} + ${t} × h`)}. Calcule ${P} pour ${e(`h = ${h}`)}.`,
            [FORMULE, `Il reste ${e(`${f} + ${t * h}`)}.`],
            [[(f + t) * h, 'La <b>multiplication</b> passe avant l\'addition.'], [t * h, `N'oublie pas les ${f} pièces du début.`]], { unite: 'pièces' });
        },
        D108: () => {
          const d = tire(() => ent(11, 95), x => x % 10);
          return nombre(4 * d / 10, `Le périmètre d'un carré de côté ${C} est ${e('P = 4 × c')}. Calcule ${P} pour ${mesure(`c = ${d / 10}`, 'm')}.`,
            [FORMULE, 'Multiplie d\'abord la partie entière par 4, puis les dixièmes.'],
            [[d * d / 100, 'Ça, c\'est l\'<b>aire</b>.'], [(40 + d) / 10, `La formule dit 4 <b>×</b> ${C}.`]], { unite: 'm', touches: ',' });
        },
      },
      difficile: {
        D109: () => {
          const h = tire(() => ent(5, 49), x => x % 2);
          return nombre(h / 2, `Le périmètre d'un carré de côté ${C} est ${e('P = 4 × c')}. On sait que ${mesure(`P = ${2 * h}`, 'm')}. Combien mesure ${C} ?`,
            [FORMULE, `Partage ${2 * h} m en 4 parts égales. Le résultat a une virgule.`],
            [[2 * h - 4, 'Dans la formule, il y a un <b>×</b>.'], [h, 'Ça, c\'est la longueur de <b>deux</b> côtés.']], { unite: 'm', touches: ',' });
        },
        D110: () => {
          const { a, b } = deux(3, 12, 3, 15);
          return nombre(b, `L'aire d'un rectangle de côtés ${A} et ${B} est ${e('A = a × b')}. On sait que ${mesure(`A = ${a * b}`, 'm²')} et ${mesure(`a = ${a}`, 'm')}. Combien mesure ${B} ?`,
            [FORMULE, `Cherche le nombre qui, multiplié par ${a}, donne ${a * b}.`],
            [[a * b - a, 'Dans la formule, il y a un <b>×</b>.']], { unite: 'm' });
        },
        D111: () => {
          const a = ent(5, 12), b = ent(5, 12), c = ent(2, 4);
          return nombre(a * b - c * c, `Une dalle rectangulaire de côtés ${A} et ${B} a un trou carré de côté ${C}. L'aire qui reste est ${e('A = a × b − c²')}. Calcule ${e('A')} pour ${mesure(`a = ${a}`, 'm')}, ${mesure(`b = ${b}`, 'm')} et ${mesure(`c = ${c}`, 'm')}.`,
            [FORMULE, `Il reste ${e(`${a * b} − ${c}²`)}.`],
            [[a * b - 2 * c, `${C}², c'est ${C} <b>×</b> ${C}, pas ${C} × 2.`], [a * b, 'Enlève l\'aire du <b>trou</b>.']], { unite: 'm²' });
        },
      },
    },

    'ecrire-expression': {
      moyen: {
        D112: () => {
          const b = ent(3, 15);
          return expressions(`n − ${b}`, [`${b} − n`, `n + ${b}`, `${b} × n`], `Un coffre contient ${N} pièces. Tu en retires ${b}. Quelle expression donne le nombre de pièces qui restent ?`,
            [ECRIRE, `Avec 100 pièces au départ, tu calculerais ${e(`100 − ${b}`)}.`]);
        },
        D113: () => {
          const { a, b } = deux(2, 9, 3, 15);
          return expressions(`${a} × n + ${b}`, [`${a} × (n + ${b})`, `${a + b} × n`, `n + ${a + b}`], `Il y a ${a} coffres avec ${N} pièces dans chacun, et ${b} pièces posées par terre. Quelle expression donne le nombre total de pièces ?`,
            [ECRIRE, `Écris d'abord le nombre de pièces dans les ${a} coffres.`]);
        },
        D114: () => {
          const { a, b } = deux(2, 9, 2, 12);
          return expressions(`${a} × (n + ${b})`, [`${a} × n + ${b}`, `n + ${b} × ${a}`, `${b} × (n + ${a})`], `Tu choisis un nombre ${N}, tu ajoutes ${b}, puis tu multiplies le résultat par ${a}. Quelle expression écrit ce calcul ?`,
            [ECRIRE, `Le premier calcul est ${e(`n + ${b}`)}. Tout ce résultat est ensuite multiplié.`]);
        },
      },
      difficile: {
        D115: () => {
          const { a, b } = deux(2, 9);
          return choix(`soustraire ${b}, puis multiplier par ${a}`, [`multiplier par ${a}, puis soustraire ${b}`, `soustraire ${a}, puis multiplier par ${b}`, `ajouter ${b}, puis multiplier par ${a}`],
            `Tu choisis un nombre ${N}. Quel programme de calcul donne ${e(`${a} × (n − ${b})`)} ?`,
            [ECRIRE, 'On commence par ce qui est entre parenthèses.']);
        },
        D116: () => {
          const b = ent(3, 15);
          return expressions(`2 × n + ${b}`, [`n + ${b}`, `2 × (n + ${b})`, `n + ${2 * b}`], `Zoé a ${N} émeraudes. Léo en a ${b} de plus qu'elle. Quelle expression donne leur nombre total d'émeraudes ?`,
            [ECRIRE, `Léo a ${e(`n + ${b}`)} émeraudes. Il faut encore compter celles de Zoé.`]);
        },
        D117: () => {
          const b = ent(3, 15);
          return expressions(`2 × (n + ${b})`, [`n + ${b}`, `${b} × n`, `2 × n + ${b}`], `Un rectangle a deux côtés de ${N} mètres et deux côtés de ${b} mètres. Quelle expression donne son périmètre, en mètres ?`,
            [ECRIRE, 'Le périmètre, c\'est la longueur du tour : compte les quatre côtés.']);
        },
      },
    },

    substitution: {
      moyen: {
        D118: () => {
          const a = ent(2, 9), b = ent(2, 15), v = ent(3, 9);
          return nombre(a * v + b, `Calcule ${e(`${a}n + ${b}`)} pour ${e(`n = ${v}`)}.`,
            [REMPLACER, `Il reste ${e(`${a * v} + ${b}`)}.`],
            [[10 * a + v + b, `Entre ${a} et ${N}, il y a un <b>×</b> caché.`], [a * (v + b), 'La <b>multiplication</b> passe avant l\'addition.']]);
        },
        D119: () => {
          const a = ent(2, 6), v = ent(2, 9), c = a * v + ent(1, 15);
          return nombre(c - a * v, `Calcule ${e(`${c} − ${a}n`)} pour ${e(`n = ${v}`)}.`,
            [REMPLACER, `Il reste ${e(`${c} − ${a * v}`)}.`],
            [[(c - a) * v, 'La <b>multiplication</b> passe avant la soustraction.']]);
        },
        D120: () => {
          const a = ent(2, 9), b = ent(2, 9), r = ent(2, 9), v = b + r;
          return nombre(a * r, `Calcule ${e(`${a} × (n − ${b})`)} pour ${e(`n = ${v}`)}.`,
            [PARENTHESES, `Il reste ${e(`${a} × ${r}`)}.`],
            [[a * v - b, 'Commence par les <b>parenthèses</b>.']]);
        },
      },
      difficile: {
        D121: () => {
          const a = ent(2, 6), v = ent(3, 9);
          return nombre(v * v + a * v, `Calcule ${e(`n² + ${a}n`)} pour ${e(`n = ${v}`)}.`,
            [REMPLACER, `Calcule à part ${e(`${v} × ${v}`)} et ${e(`${a} × ${v}`)}.`],
            [[2 * v + a * v, `${N}², c'est ${N} <b>×</b> ${N}, pas ${N} × 2.`], [v * v + a, `Entre ${a} et ${N}, il y a un <b>×</b> caché.`]]);
        },
        D122: () => {
          const { a, b } = deux(2, 7), { a: v, b: w } = deux(2, 9);
          return nombre(a * v + b * w, `Calcule ${e(`${a}n + ${b}m`)} pour ${e(`n = ${v}`)} et ${e(`m = ${w}`)}.`,
            [REMPLACER, `La première partie vaut ${a * v}.`],
            [[a * w + b * v, 'Regarde bien quel nombre va avec quelle lettre.'], [(a + b) * (v + w), 'Calcule chaque multiplication à part.']]);
        },
        D123: () => {
          const a = ent(1, 6), b = ent(1, 5), r = ent(2, 7), v = b + r;
          return nombre((v + a) * r, `Calcule ${e(`(n + ${a}) × (n − ${b})`)} pour ${e(`n = ${v}`)}.`,
            [PARENTHESES, `Il reste ${e(`${v + a} × ${r}`)}.`],
            [[v + a * v - b, 'Commence par les <b>deux parenthèses</b>.']]);
        },
      },
    },

    'somme-produit': {
      moyen: {
        D124: () => {
          const { a, b } = deux(2, 9);
          return expressions(`${a} × (n + ${b})`, [`${a} × n + ${b}`, `${b} + ${a} × n`, `n + ${a} × ${b}`], 'Une seule de ces expressions est un <b>produit</b>. Laquelle ?',
            [DERNIERE, 'Les parenthèses passent d\'abord, puis le ×, puis le +.']);
        },
        D125: () => {
          const { a, b } = deux(2, 9);
          return expressions(`${a} × n + ${b}`, [`${a} × (n + ${b})`, `(n + ${a}) × ${b}`, `${a} × ${b} × n`], 'Une seule de ces expressions est une <b>somme</b>. Laquelle ?',
            [DERNIERE, 'Une somme finit par une addition.']);
        },
        D126: () => {
          const { a, b } = deux(2, 9);
          return choix('les facteurs du produit', ['les termes de la somme', 'les termes de la différence'], `Dans l'expression ${e(`${a} × (n + ${b})`)}, que sont ${e(`${a}`)} et ${e(`(n + ${b})`)} ?`,
            [DERNIERE, 'On finit par une multiplication. Comment appelle-t-on ce qu\'on multiplie ?']);
        },
      },
      difficile: {
        D127: () => {
          const { a, b } = deux(2, 9);
          return expressions(`${a} × (n + ${b})`, [`${a} × n + ${b}`, `${a} + n × ${b}`, `(${a} + n) × ${b}`], `Quelle expression est le produit de ${a} par la somme de ${N} et de ${b} ?`,
            [DERNIERE, `Écris d'abord la somme de ${N} et de ${b}, entre parenthèses.`]);
        },
        D128: () => {
          const { a, b } = deux(2, 9);
          return expressions(`${b} + ${a} × n`, [`${b} × (${a} + n)`, `(${b} + ${a}) × n`, `${b} × ${a} + n`], `Quelle expression est la somme de ${b} et du produit de ${a} par ${N} ?`,
            [DERNIERE, `Écris d'abord le produit de ${a} par ${N}.`]);
        },
        D129: () => {
          const a = ent(2, 5), b = ent(6, 9);
          return expressions(`(n + ${a}) × (n + ${b})`, [`n + ${a} × n + ${b}`, `(n + ${a}) + (n + ${b})`, `n × ${a} + n × ${b}`], 'Quelle expression est le produit de deux sommes ?',
            [DERNIERE, 'On finit par un ×. De chaque côté de ce ×, il y a une addition.']);
        },
      },
    },

    reduire: {
      moyen: {
        D130: () => {
          const a = ent(2, 12), b = ent(2, 12);
          return nombre(a + b, toujours(`${a}n + ${b}n = 💎n`),
            [COMPTER, `Avec des sacs de ${N} rubis : ${a} sacs, puis encore ${b} sacs.`],
            [[a * b, `On <b>ajoute</b> les ${N}, on ne les multiplie pas.`]]);
        },
        D131: () => {
          const b = ent(2, 9), r = ent(2, 9), a = b + r;
          return nombre(r, toujours(`${a}n − ${b}n = 💎n`),
            [`Compte combien il reste de ${N}.`, `Avec des sacs de ${N} rubis : tu en as ${a} et tu en donnes ${b}.`],
            [[a + b, `Ici, on <b>enlève</b> des ${N}.`]]);
        },
        D132: () => {
          const a = ent(2, 9), b = ent(2, 12), c = ent(2, 9);
          return nombre(a + c, toujours(`${a}n + ${b} + ${c}n = 💎n + ${b}`),
            [COMPTER, `Il y a ${a} ${N} au début et ${c} ${N} à la fin.`],
            [[a + b + c, SEUL(b)], [a + b, SEUL(b)]]);
        },
      },
      difficile: {
        D133: () => {
          const a = ent(3, 12), b = ent(2, 12);
          return nombre(a + 1, toujours(`${a}n + ${b} + n = 💎n + ${b}`),
            [COMPTER, `Le ${N} tout seul, c'est 1${N}.`],
            [[a, `Le ${N} tout seul compte aussi.`], [a + b + 1, SEUL(b)], [a + b, SEUL(b)]]);
        },
        D134: () => {
          const a = ent(2, 9), b = ent(2, 12), r = ent(2, 9), c = a + r;
          return nombre(r, toujours(`${a}n + ${b} + 💎n = ${c}n + ${b}`),
            [`Compte les ${N} de chaque côté.`, `Tu as déjà ${a} ${N}. Il en faut ${c} en tout.`],
            [[a + c, `Il faut ${c} ${N} <b>en tout</b>.`]]);
        },
        D135: () => {
          const a = ent(2, 9), b = ent(2, 9), c = ent(2, 9), d = ent(2, 9);
          return nombre((a + c) * 100 + b + d, `Combien vaut ${e(`${a}n + ${b} + ${c}n + ${d}`)} pour ${e('n = 100')} ?`,
            [COMPTER, `Il y a ${a + c} ${N} en tout, et ${b + d} à part.`],
            [[(a + b + c + d) * 100, 'Les nombres seuls ne sont pas multipliés par 100.'], [a + b + c + d + 100, `Entre ${a} et ${N}, il y a un <b>×</b> caché.`]]);
        },
      },
    },

    distribuer: {
      moyen: {
        D136: () => {
          const { a, b } = tire(() => ({ a: ent(2, 9), b: ent(2, 12) }), x => x.a * x.b !== x.a + x.b);
          return nombre(a * b, toujours(`${a} × (n + ${b}) = ${a}n + 💎`),
            [DISTRIBUER, `Le ${a} multiplie ${N}, puis il multiplie ${b}.`],
            [[b, `Le ${a} multiplie <b>aussi</b> le ${b}.`], [a + b, `Le ${a} <b>multiplie</b> le ${b}, il ne s'ajoute pas.`]]);
        },
        D137: () => {
          const { a, b } = tire(() => ({ a: ent(2, 9), b: ent(2, 12) }), x => x.a * x.b !== x.a + x.b);
          return nombre(a * b, toujours(`${a} × (n − ${b}) = ${a}n − 💎`),
            [DISTRIBUER, `Le ${a} multiplie ${N}, puis il multiplie ${b}.`],
            [[b, `Le ${a} multiplie <b>aussi</b> le ${b}.`], [a + b, `Le ${a} <b>multiplie</b> le ${b}, il ne s'ajoute pas.`]]);
        },
        D138: () => {
          const { a, b, c } = tire(() => ({ a: ent(2, 9), b: ent(2, 9), c: ent(2, 9) }), x => x.a * x.b !== x.a + x.b && x.b !== x.c);
          return nombre(a * b, toujours(`${a} × (${b}n + ${c}) = 💎n + ${a * c}`),
            [DISTRIBUER, `Combien de ${N} y a-t-il dans ${a} paquets de ${b}${N} ?`],
            [[b, `Le ${a} multiplie <b>aussi</b> ${b}${N}.`], [a + b, `Le ${a} <b>multiplie</b> ${b}${N}, il ne s'ajoute pas.`], [a * c, `Ça, c'est ${e(`${a} × ${c}`)}. Et ${e(`${a} × ${b}n`)} ?`]]);
        },
      },
      difficile: {
        D139: () => {
          const { a, b, c } = tire(() => ({ a: ent(2, 9), b: ent(2, 9), c: ent(2, 9) }), x => x.a * x.c !== x.a + x.c);
          return nombre(a + c, toujours(`${a} × (n + ${b}) + ${c}n = 💎n + ${a * b}`),
            [DISTRIBUER, `La parenthèse donne déjà ${a}${N}.`],
            [[a * c, `${c}${N} s'<b>ajoute</b> à la fin.`], [a, `Il y a encore ${c}${N} à la fin.`], [1 + c, `Le ${a} multiplie aussi le ${N} de la parenthèse.`]]);
        },
        D140: () => {
          const { a: a, b: c } = deux(2, 6), { a: b, b: d } = deux(2, 9);
          return nombre(a * b + c * d, toujours(`${a} × (n + ${b}) + ${c} × (n + ${d}) = ${a + c}n + 💎`),
            [DISTRIBUER, `La première parenthèse donne ${a * b}. Et la deuxième ?`],
            [[b + d, 'Le nombre devant chaque parenthèse multiplie aussi le deuxième terme.'], [(a + c) * (b + d), 'Calcule chaque parenthèse <b>à part</b>.']]);
        },
        D141: () => {
          const { a, b, v } = tire(() => ({ a: ent(2, 9), b: ent(2, 9), v: ent(3, 12) }), x => x.a * x.b !== x.a + x.b);
          return nombre(a * v + a * b, `On sait que ${e(`${a} × n = ${a * v}`)}. Combien vaut ${e(`${a} × (n + ${b})`)} ?`,
            [DISTRIBUER, `On a ${a} paquets, avec ${b} de plus dans chacun.`],
            [[a * v + b, `Le ${a} multiplie <b>aussi</b> le ${b}.`]]);
        },
      },
    },

    'mettre-en-facteur': {
      moyen: {
        D142: () => {
          const { a, b } = tire(() => ({ a: ent(2, 9), b: ent(2, 12) }), x => x.a * x.b - x.a !== x.b);
          return nombre(b, toujours(`${a}n + ${a * b} = ${a} × (n + 💎)`),
            [FACTEUR, `Écris ${a * b} sous la forme ${a} × un nombre.`],
            [[a * b, `Le ${a} va multiplier ce nombre : il est plus petit que ${a * b}.`], [a * b - a, 'Cherche une <b>multiplication</b>, pas une soustraction.']]);
        },
        D143: () => {
          const { a, b } = tire(() => ({ a: ent(2, 9), b: ent(2, 12) }), x => x.a * x.b - x.a !== x.b);
          return nombre(b, toujours(`${a}n − ${a * b} = ${a} × (n − 💎)`),
            [FACTEUR, `Écris ${a * b} sous la forme ${a} × un nombre.`],
            [[a * b, `Le ${a} va multiplier ce nombre : il est plus petit que ${a * b}.`], [a * b - a, 'Cherche une <b>multiplication</b>, pas une soustraction.']]);
        },
        D144: () => {
          const { a, b } = deux(2, 12);
          return nombre(a, toujours(`${a}n + ${a * b} = 💎 × (n + ${b})`),
            [FACTEUR, `Distribue : la pierre multiplie ${N}. Que dois-tu retrouver à gauche ?`],
            [[a * b, `Ce nombre multiplie ${N} et donne ${a}${N}.`]]);
        },
      },
      difficile: {
        D145: () => {
          const a = ent(2, 9), { a: b, b: c } = deux(2, 9);
          return nombre(c, toujours(`${a * c}n + ${a * b} = ${a} × (💎n + ${b})`),
            [FACTEUR, `Écris ${a * c} sous la forme ${a} × un nombre.`],
            [[a * c, `Le ${a} va multiplier ce nombre.`], [a * c - a, 'Cherche une <b>multiplication</b>, pas une soustraction.']]);
        },
        D146: () => {
          const a = ent(3, 19), b = tire(() => ent(11, 89), x => x % 10), c = 100 - b;
          return nombre(a * 100, `Calcule ${e(`${a} × ${b} + ${a} × ${c}`)}.`,
            ['Quel nombre multiplie les deux termes ?', `${a} est pris ${b} fois, puis ${c} fois.`],
            [[a * 200, `Il y a ${b} fois ${a}, puis ${c} fois ${a}. Combien de fois en tout ?`], [100 + a, `Combien de fois ${a} y a-t-il en tout ?`]]);
        },
        D147: () => {
          const { a, b, c } = tire(() => ({ a: ent(2, 6), b: ent(2, 6), c: ent(2, 9) }), x => x.a + x.b !== x.c);
          return nombre(a + b, toujours(`${a}n + ${b}n + ${(a + b) * c} = 💎 × (n + ${c})`),
            [FACTEUR, `Compte d'abord combien il y a de ${N} en tout.`],
            [[a * b, `On <b>ajoute</b> les ${N}, on ne les multiplie pas.`], [a, `Compte <b>tous</b> les ${N}.`]]);
        },
      },
    },

    'tester-egalite': {
      moyen: {
        D148: () => {
          const c = ent(2, 5), r = ent(1, 4), b = ent(1, 9), v = ent(2, 8), a = c + r, d = r * v + b, u = v - 1;
          return choix(`${v}`, [`${v + 1}`, `${u}`, `${v + 2}`], `L'égalité ${e(`${a}n + ${b} = ${c}n + ${d}`)} est vraie pour un seul de ces nombres. Lequel ?`,
            [COTES, `Essaie avec ${u} : à gauche ${a * u + b}, à droite ${c * u + d}. Essaie un autre nombre.`]);
        },
        D149: () => {
          const { a, b, v } = tire(() => ({ a: ent(2, 9), b: ent(2, 9), v: ent(3, 9) }), x => x.a !== x.b && x.a * x.v !== x.a + x.v), c = a * v + b;
          return expressions(`${a}n + ${b} = ${c}`, [`${a}n + ${b} = ${a + v + b}`, `${a}n − ${b} = ${c}`, `${b}n + ${a} = ${c}`], `Pour ${e(`n = ${v}`)}, une seule de ces égalités est vraie. Laquelle ?`,
            [COTES, `Remplace ${N} par ${v} dans chaque égalité, et calcule le côté gauche.`]);
        },
        D150: () => {
          const c = ent(2, 6), r = ent(2, 4), v = ent(3, 8), a = c + r, b = r * v, u = v + 1;
          return choix(`${v}`, [`${u}`, `${v - 1}`, `${v - 2}`], `L'égalité ${e(`${a}n − ${b} = ${c}n`)} est vraie pour un seul de ces nombres. Lequel ?`,
            [COTES, `Essaie avec ${u} : à gauche ${a * u - b}, à droite ${c * u}. Essaie un autre nombre.`]);
        },
      },
      difficile: {
        D151: () => {
          const a = ent(2, 5), c = a + ent(1, 4), d = ent(1, 9), v = ent(2, 8);
          return nombre(c * v + d - a * v, `L'égalité ${e(`${a}n + 💎 = ${c}n + ${d}`)} est vraie pour ${e(`n = ${v}`)}. Quel nombre se cache sous la pierre ?`,
            [COTES, `Pour ${e(`n = ${v}`)}, le côté droit vaut ${c * v + d}.`],
            [[c * v + d, 'Ça, c\'est tout le côté droit.'], [d, `Les deux côtés n'ont pas le même nombre de ${N}.`]]);
        },
        D152: () => {
          const a = ent(2, 8), t = ent(2, 8), v = ent(2, 9), g = a * v + t * v;
          return nombre(a + t, `L'égalité ${e(`${a}n + ${t * v} = 💎 × n`)} est vraie pour ${e(`n = ${v}`)}. Quel nombre se cache sous la pierre ?`,
            [COTES, `Pour ${e(`n = ${v}`)}, le côté gauche vaut ${g}.`],
            [[g, `Ça, c'est le côté gauche. Il est égal à ${e(`💎 × ${v}`)}.`], [a + t * v, `Remplace d'abord ${N} par ${v}.`]]);
        },
        D153: () => {
          const c = ent(2, 4), r = ent(1, 4), b = ent(1, 9), v = ent(2, 9), a = c + r, d = r * v + b;
          return nombre(v, `Un seul nombre entier de 1 à 10 rend vraie l'égalité ${e(`${a}n + ${b} = ${c}n + ${d}`)}. Lequel ?`,
            [COTES, 'Essaie un nombre, puis le suivant. Si l\'écart entre les deux côtés diminue, continue dans ce sens.'], []);
        },
      },
    },

    'equation-somme': {
      moyen: {
        D154: () => {
          const b = ent(6, 40), r = ent(5, 50), c = b + r;
          return nombre(r, cache(`x + ${b} = ${c}`), [DEFAIRE, `Repars de ${c} et défais l'ajout de ${b}.`], [[c + b, essai(c + b, c)]]);
        },
        D155: () => {
          const b = ent(6, 40), r = ent(5, 50), c = b + r;
          return nombre(r, cache(`${c} = ${b} + x`), [DEFAIRE, `Il manque ${X} à ${b} pour faire ${c}.`], [[c + b, essai(c + b, c)]]);
        },
        D156: () => {
          const { p, s } = tire(() => ({ p: ent(11, 69), s: ent(12, 95) }), x => x.p % 10 && x.s % 10), b = p / 10, c = (p + s) / 10;
          return nombre(s / 10, cache(`x + ${b} = ${c}`), [DEFAIRE, `Défais l'ajout de ${nb(b)}. Attention aux dixièmes.`],
            [[(2 * p + s) / 10, essai((2 * p + s) / 10, c)]], { touches: ',' });
        },
      },
      difficile: {
        D157: () => {
          const b = ent(6, 40), c = ent(5, 50), msg = `On a enlevé ${b} à ${X} : ${X} est plus grand que ${c}.`;
          return nombre(b + c, cache(`x − ${b} = ${c}`), [DEFAIRE, `On enlève ${b} à ${X}, et il reste ${c}. Combien y avait-il avant ?`], [[c - b, msg], [b - c, msg]]);
        },
        D158: () => {
          const c = ent(1, 12), b = c + ent(2, 15);
          return nombre(c - b, cache(`x + ${b} = ${c}`), [DEFAIRE, `Calcule ${e(`${c} − ${b}`)}. Le résultat est-il au-dessus ou en dessous de 0 ?`],
            [[b - c, essai(b - c, c)], [b + c, essai(b + c, c)]], { touches: '-' });
        },
        D159: () => {
          const b = ent(5, 25), d = ent(5, 25), r = ent(5, 40), c = b + d + r;
          return nombre(r, cache(`x + ${b} + ${d} = ${c}`), [DEFAIRE, `En tout, on a ajouté ${b + d} à ${X}.`],
            [[c - b, `Il faut aussi défaire l'ajout de ${d}.`], [c - d, `Il faut aussi défaire l'ajout de ${b}.`], [c - b + d, 'On a <b>ajouté</b> les deux nombres.']]);
        },
      },
    },

    'equation-produit': {
      moyen: {
        D160: () => {
          const a = ent(3, 12), v = ent(3, 15), c = a * v;
          return nombre(v, cache(`${a}x = ${c}`), [DEFAIRE, `Par combien faut-il multiplier ${a} pour obtenir ${c} ?`],
            [[c - a, `${a}${X} veut dire ${a} <b>×</b> ${X}.`], [c * a, `Remplace ${X} par ta réponse : est-ce que ça fait ${c} ?`]]);
        },
        D161: () => {
          const a = ent(3, 12), v = ent(11, 25), c = a * v;
          return nombre(v, cache(`${c} = ${a} × x`), [DEFAIRE, `Partage ${c} en ${a} parts égales.`], [[c - a, `Il y a un <b>×</b> entre ${a} et ${X}.`]]);
        },
        D162: () => {
          const { a, d } = tire(() => ({ a: parmi([2, 4, 5]), d: ent(11, 95) }), x => x.d % 10 && x.a * x.d % 10 === 0), c = a * d / 10;
          return nombre(d / 10, cache(`${a}x = ${c}`), [DEFAIRE, `Divise ${c} par ${a}. Le résultat a une virgule.`], [[c - a, `${a}${X} veut dire ${a} <b>×</b> ${X}.`]], { touches: ',' });
        },
      },
      difficile: {
        D163: () => {
          const a = ent(2, 6), b = ent(2, 6), v = ent(3, 12);
          return nombre(v, cache(`${a}x + ${b}x = ${(a + b) * v}`), [`Combien y a-t-il de ${X} en tout ?`, `Il y a ${a + b} ${X} en tout. Quelle opération défait × ${a + b} ?`],
            [[a + b, `Ça, c'est le nombre de ${X}. Combien vaut un seul ${X} ?`]]);
        },
        D164: () => {
          const d = parmi([2, 5, 15, 25]), v = 2 * ent(2, 10), a = d / 10;
          return nombre(v, cache(`${a}x = ${d * v / 10}`), [DEFAIRE, `Multiplie les deux nombres connus par 10, puis cherche ${X}.`],
            [[d * d * v / 100, `Pour défaire × ${nb(a)}, il faut <b>diviser</b>.`]], { touches: ',' });
        },
        D165: () => {
          const a = ent(3, 9), v = ent(3, 12), b = ent(4, 20), c = a * v;
          return nombre(v + b, `On sait que ${e(`${a}x = ${c}`)}. Combien vaut ${e(`x + ${b}`)} ?`, [DEFAIRE, `Trouve d'abord ${X} : il vaut ${v}.`],
            [[v, `Ça, c'est ${X}. Et ${e(`x + ${b}`)} ?`], [c + b, `${c}, c'est ${a}${X}, pas ${X}.`]]);
        },
      },
    },

    'mettre-en-equation': {
      moyen: {
        D166: () => {
          const b = ent(8, 40), r = ent(8, 50), c = b + r;
          return nombre(r, `Tu ajoutes ${b} pièces dans ton sac. Il en contient maintenant ${c}. Combien en contenait-il avant ?`,
            [HISTOIRE, `L'histoire s'écrit ${e(`x + ${b} = ${c}`)}.`],
            [[c + b, `${c}, c'est le nombre de pièces <b>après</b> l'ajout.`]], { unite: 'pièces' });
        },
        D167: () => {
          const a = ent(3, 9), v = ent(4, 25), c = a * v;
          return nombre(v, `Les ruines cachent ${a} statues pareilles. Elles pèsent ${c} kg en tout. Combien pèse une statue ?`,
            [HISTOIRE, `L'histoire s'écrit ${e(`${a}x = ${c}`)}.`],
            [[c - a, `Il y a ${a} <b>statues</b>, pas ${a} kg.`]], { unite: 'kg' });
        },
        D168: () => {
          const a = ent(3, 12), v = a + ent(1, 12), c = a * v;
          return nombre(v, `Une salle rectangulaire a une aire de ${c} m². Sa largeur est de ${a} m. Combien mesure sa longueur ?`,
            [HISTOIRE, `L'histoire s'écrit ${e(`${a}x = ${c}`)}.`],
            [[c - a, 'L\'aire, c\'est largeur <b>×</b> longueur.']], { unite: 'm' });
        },
      },
      difficile: {
        D169: () => {
          const v = tire(() => ent(2, 12), x => x !== 4);
          return nombre(v * v, `Le périmètre d'un carré est de ${4 * v} cm. Combien vaut son aire ?`,
            [HISTOIRE, `Si le côté mesure ${X}, alors ${e(`4x = ${4 * v}`)}.`],
            [[v, 'Ça, c\'est le côté du carré.'], [4 * v, 'Ça, c\'est le périmètre.']], { unite: 'cm²' });
        },
        D170: () => {
          const { a, v, b } = tire(() => ({ a: ent(3, 9), v: ent(5, 15), b: ent(7, 20) }), x => x.a * x.v - x.b > 2), s = a * v;
          return nombre(v, `Zoé multiplie un nombre par ${a}. Elle trouve la somme de ${b} et de ${s - b}. Quel est ce nombre ?`,
            [HISTOIRE, `La somme vaut ${s}.`],
            [[s, 'Ça, c\'est la somme. Quel nombre a-t-elle multiplié ?'], [a * s, 'La somme est le <b>résultat</b> de sa multiplication.']]);
        },
        D171: () => {
          const v = ent(5, 40);
          return nombre(v, `Trois nombres entiers se suivent. Leur somme est ${3 * v}. Quel est celui du milieu ?`,
            [HISTOIRE, `Si celui du milieu est ${X}, l'un vaut 1 de moins et l'autre 1 de plus.`],
            [[v - 1, 'Ça, c\'est le plus petit des trois.'], [v + 1, 'Ça, c\'est le plus grand des trois.']]);
        },
      },
    },
  });
})();
