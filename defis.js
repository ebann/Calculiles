/* Calculîles — les défis : pour une notion, un niveau moyen puis un niveau difficile, à jouer depuis l'écrin.
   Chaque niveau range ses recettes par code ('D01'), affiché dans le jeu. Un code publié est permanent.
   Ici, les notions de la Crique des Nombres. Les autres îles ont leur fichier dans defis/, qui reprend les outils de celui-ci (window.OUTILS_DEFIS).
   Une recette tire des nombres au hasard et renvoie une question :
   { texte, rep, unite, touches, pieges, indices, … }, au format de son type (« nombre » sauf mention, voir types/). */
(() => {
  'use strict';

  const { fr, calcul } = window.ECRITURE;
  const ent = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const parmi = liste => liste[ent(0, liste.length - 1)];
  // retire jusqu'à ce que les nombres conviennent
  const tire = (f, ok) => { let x; do x = f(); while (!ok(x)); return x; };
  const nb = n => String(n).replace('-', '−').replace('.', ',');
  const par = n => n < 0 ? `(${nb(n)})` : nb(n);
  const insecable = s => s.replace(/ ([?!:;])/g, '\u00a0$1');
  // les pièges [réponse fausse, message] : on garde les nombres qu'on peut taper et différents de la bonne réponse, le premier d'abord.
  // Un nombre à virgule ne sert que si le pavé a la touche ',' ; il s'arrête au plus tard aux millièmes.
  // Une fraction, écrite par fraction(), ne sert que si le pavé a la touche '/'
  const question = (rep, texte, indices, pieges, reste = {}) => ({ rep: String(rep), texte: insecable(texte), indices, ...reste,
    pieges: Object.fromEntries(pieges.filter(([p]) => p !== rep && (typeof p === 'string' ? (reste.touches || '').includes('/') : Number.isInteger(p) || (reste.touches || '').includes(',') && /^-?\d+\.\d{1,3}$/.test(p))).reverse()) });

  /* ---------- pour les fichiers de defis/ ---------- */
  // n/d simplifiée, '2/3', ou un nombre si elle est entière : deux fractions égales s'écrivent donc pareil
  const pgcd = (a, b) => b ? pgcd(b, a % b) : a;
  const fraction = (n, d) => { const k = pgcd(n, d); return d === k ? n / k : `${n / k}/${d / k}`; };
  // des textes où un nombre reste collé à son unité (unites : 'kg|cm|m'), et « a-t-il » ou « est-il » entiers
  const mesures = unites => {
    const suivi = new RegExp(`(\\d|</i>) (?=(?:${unites})(?![\\p{L}\\d]))`, 'gu');
    return s => insecable(s).replace(suivi, '$1\u00a0').replace(/-(?:t-)?(?=(?:il|elle|on|tu|ce)\b)/g, x => x.replace(/-/g, '\u2060-\u2060'));
  };
  // les deux formes de question, dont tous les textes passent par propre()
  const formes = propre => ({
    nombre: (rep, texte, indices, pieges, reste) => question(rep, propre(texte), indices.map(propre), pieges.map(([p, msg]) => [p, propre(msg)]), reste),
    // la bonne réponse, puis les choix faux ; ils sont mélangés à chaque tirage
    choix: (juste, faux, texte, indices, reste) => {
      const liste = [juste, ...faux].map(c => [Math.random(), propre(c)]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
      return { type: 'choix', texte: propre(texte), choix: liste, ok: liste.indexOf(propre(juste)), indices: indices.map(propre), ...reste };
    },
  });

  /* ---------- la fraction d'une quantité : a/b d'un total fait de b parts de k ---------- */
  const FRACTIONS = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 8], [5, 8]];
  const partage = () => { const [a, b] = parmi(FRACTIONS); return { a, b, k: ent(4, 12) }; };

  /* ---------- soustraire un relatif ---------- */
  const relatif = (rep, texte, indices, pieges, unite) => question(rep, texte, indices, pieges, { touches: '-', unite });
  const OPPOSE = 'Soustraire un nombre, c\'est ajouter son <b>opposé</b>.';

  window.OUTILS_DEFIS = { ent, parmi, tire, nb, fraction, mesures, formes };

  window.DEFIS = {
    'fraction-quantite': {
      moyen: {
        D01: () => {
          const { a, b, k } = partage();
          return question(a * k, `Combien font les ${fr(a, b)} de ${b * k} pièces ?`,
            [`Cherche d'abord combien vaut une seule part : ${fr(1, b)} de ${b * k}.`, `Une part vaut ${k}. Il en faut ${a}.`],
            [[k, `Ça, c'est une seule part. Il en faut <b>${a}</b>.`], [(b - a) * k, 'Ça, c\'est ce qui <b>reste</b>.']]);
        },
        D02: () => {
          const { a, b, k } = partage();
          return question((b - a) * k, `Ton sac contient ${b * k} rubis. Tu en donnes les ${fr(a, b)} à Zoé. Combien t'en reste-t-il ?`,
            ['Cherche d\'abord combien de rubis tu donnes.', `Tu donnes ${a * k} rubis sur ${b * k}.`],
            [[a * k, 'Ça, c\'est ce que tu <b>donnes</b>. Combien t\'en reste-t-il ?'], [k, 'Ça, c\'est une seule part.']]);
        },
        D03: () => {
          const { a, b } = partage(), k = 10 * ent(2, 9);
          return question(a * k, `Le sentier du trésor mesure ${b * k} m. Tu en as parcouru les ${fr(a, b)}. Quelle distance as-tu parcourue ?`,
            [`Partage le sentier en ${b} parts égales.`, `Une part mesure ${k} m. Tu en as parcouru ${a}.`],
            [[k, `Ça, c'est une seule part. Tu en as parcouru <b>${a}</b>.`], [(b - a) * k, 'Ça, c\'est ce qu\'il te <b>reste</b> à parcourir.']], { unite: 'm' });
        },
      },
      difficile: {
        D04: () => {
          const { a, b, k } = partage(), r = (b - a) * k;
          return question(b * k, `Tu dépenses les ${fr(a, b)} de tes pièces. Il t'en reste ${r}. Combien en avais-tu au départ ?`,
            [`Tu avais ${b} parts égales et tu en dépenses ${a}. Combien de parts te reste-t-il ?`, `Une part vaut ${k} pièces. Au départ, tu en avais ${b}.`],
            [[a * k, 'Ça, c\'est ce que tu as <b>dépensé</b>.'], [k, 'Ça, c\'est une seule part. Combien y en avait-il au départ ?'],
              [r * b, `${r} pièces, c'est ce qui reste, pas une seule part.`]]);
        },
        D05: () => {
          const { a, b, k } = partage();
          return question(b * k, `Tu as déjà trouvé ${a * k} pièces. Ce sont les ${fr(a, b)} du trésor. Combien de pièces compte le trésor entier ?`,
            [`${a * k} pièces, c'est ${a} parts. Combien vaut une part ?`, `Une part vaut ${k} pièces. Le trésor entier en compte ${b}.`],
            [[k, 'Ça, c\'est une seule part.'], [(b - a) * k, 'Ça, c\'est ce qui <b>manque</b>. On cherche le trésor entier.'],
              [a * a * k / b, `Les ${a * k} pièces ne sont qu'un <b>morceau</b> du trésor : il en contient plus.`]]);
        },
        D06: () => {
          const { a, b, c, t } = tire(() => { const [x, y] = parmi(FRACTIONS.filter(f => f[1] < 6)); return { a: x, b: y, c: ent(3, 5), t: ent(1, 4) }; }, x => x.b * x.c * x.t >= 24);
          const total = b * c * t, reste = total - b * t;
          return question(a * reste / b, `Un coffre contient ${total} pièces. Zoé en prend ${fr(1, c)}. Léo prend les ${fr(a, b)} <b>de ce qui reste</b>. Combien de pièces prend Léo ?`,
            ['Combien de pièces reste-t-il quand Zoé s\'est servie ?', `Il reste ${reste} pièces. Léo en prend les ${fr(a, b)}.`],
            [[a * total / b, 'Léo ne prend que sur ce qui <b>reste</b> après Zoé.'], [reste, 'Ça, c\'est ce qui reste après Zoé. Et Léo ?'],
              [reste - a * reste / b, 'Ça, c\'est ce qui reste <b>à la fin</b>. Combien prend Léo ?']]);
        },
      },
    },

    'soustraire-relatifs': {
      moyen: {
        D07: () => {
          const { a, b } = tire(() => ({ a: -ent(2, 12), b: ent(2, 15) }), x => x.a + x.b);
          return relatif(a + b, `Calcule ${calcul(`${nb(a)} − (−${b})`)}.`,
            ['Remplace la soustraction par une addition.', `L'opposé de −${b} est ${b} : calcule ${calcul(`${nb(a)} + ${b}`)}.`],
            [[a - b, OPPOSE], [-a - b, 'Regarde le signe : finis-tu au-dessus ou en dessous de 0 ?'], [b - a, `Tu pars de <b>${nb(a)}</b>, pas de ${-a}.`]]);
        },
        D08: () => {
          const a = ent(2, 9), b = a + ent(2, 9);
          return relatif(a - b, `Calcule ${calcul(`${a} − ${b}`)}.`,
            [`Tu pars de ${a} et tu descends de ${b}.`, `Après ${a} crans, tu es à 0. Combien de crans reste-t-il à descendre ?`],
            [[b - a, 'On enlève plus qu\'on a : le résultat passe <b>sous 0</b>.'], [a + b, 'C\'est une <b>soustraction</b>.']]);
        },
        D09: () => {
          const a = ent(2, 12), b = ent(2, 12);
          return relatif(-a - b, `Calcule ${calcul(`−${a} − ${b}`)}.`,
            ['Tu pars déjà sous 0. Montes-tu ou descends-tu ?', `Tu es à ${a} crans sous 0 et tu descends encore de ${b}.`],
            [[a + b, 'Tu pars sous 0 et tu descends : regarde le <b>signe</b>.'], [b - a, `Soustraire ${b}, c'est <b>descendre</b> de ${b}.`], [a - b, `Tu pars de <b>−${a}</b>, pas de ${a}.`]]);
        },
        D10: () => {
          const a = ent(3, 14), b = ent(2, 9);
          return relatif(a + b, `Il fait ${a} °C sur la plage et −${b} °C dans la grotte. Combien de degrés d'écart y a-t-il ?`,
            ['L\'écart, c\'est la plus haute température moins la plus basse.', `Calcule ${calcul(`${a} − (−${b})`)}.`],
            [[a - b, `De −${b} à 0, il y a déjà ${b} degrés. Et de 0 à ${a} ?`], [-a - b, 'Un écart est toujours positif.'], [b - a, 'Un écart est toujours positif.']], '°C');
        },
      },
      difficile: {
        D11: () => {
          const { c, b } = tire(() => ({ c: ent(-9, 9), b: ent(2, 12) }), x => x.c && x.c !== x.b);
          return relatif(c - b, `Quel nombre se cache sous la pierre ?<br>${calcul(`💎 − (−${b}) = ${nb(c)}`)}`,
            [`Soustraire −${b}, c'est ajouter ${b}. Récris l'égalité.`, `${calcul(`💎 + ${b} = ${nb(c)}`)} : reviens en arrière depuis ${nb(c)}.`],
            [[c + b, `Vérifie : ${calcul(`${nb(c + b)} − (−${b})`)}, est-ce que ça fait ${nb(c)} ?`], [b - c, 'Regarde le signe, puis remplace la pierre par ta réponse.']]);
        },
        D12: () => {
          const { a, c } = tire(() => ({ a: ent(-9, 9), c: ent(-9, 9) }), x => x.a && x.c && x.a !== x.c && (x.a < 0 || x.c < 0));
          return relatif(a - c, `Quel nombre se cache sous la pierre ?<br>${calcul(`${nb(a)} − 💎 = ${nb(c)}`)}`,
            [`Pour aller de ${nb(a)} à ${nb(c)}, montes-tu ou descends-tu ? De combien ?`, `La pierre est l'écart de ${nb(c)} à ${nb(a)} : calcule ${calcul(`${nb(a)} − ${par(c)}`)}.`],
            [[c - a, `Vérifie : ${calcul(`${nb(a)} − ${par(c - a)}`)}, est-ce que ça fait ${nb(c)} ?`], [a + c, `Vérifie : ${calcul(`${nb(a)} − ${par(a + c)}`)}, est-ce que ça fait ${nb(c)} ?`]]);
        },
        D13: () => {
          const { a, b, c } = tire(() => ({ a: -ent(2, 12), b: ent(2, 12), c: ent(2, 12) }), x => x.a + x.b - x.c);
          return relatif(a + b - c, `Calcule ${calcul(`${nb(a)} − (−${b}) − ${c}`)}.`,
            [`Commence par ${calcul(`${nb(a)} − (−${b})`)}.`, `Tu es à ${nb(a + b)}. Il reste à soustraire ${c}.`],
            [[a - b - c, OPPOSE], [a + b + c, `À la fin, on <b>soustrait</b> ${c}.`], [a - b + c, 'Un seul des deux nombres soustraits est négatif. Lequel ?']]);
        },
        D14: () => {
          const b = ent(3, 15), c = ent(2, 15);
          return relatif(-c - b, `Une plongeuse remonte de ${b} m. Elle est maintenant à −${c} m. À quelle altitude était-elle avant ?`,
            ['Avant de remonter, était-elle plus haut ou plus bas ?', `Redescends de ${b} m depuis −${c} m.`],
            [[b - c, 'Avant de remonter, elle était plus <b>bas</b>.'], [b + c, 'Sous l\'eau, l\'altitude est négative.'], [c - b, 'Elle est maintenant <b>sous</b> l\'eau, à −' + c + ' m.']], 'm');
        },
      },
    },

    priorites: {
      moyen: {
        D15: () => {
          const a = ent(2, 9), b = ent(3, 9), d = ent(2, 6), e = ent(2, 6), c = d + e;
          return question(a + b * e, `Calcule ${calcul(`${a} + ${b} × (${c} − ${d})`)}.`,
            ['Commence par les parenthèses.', `Il reste ${calcul(`${a} + ${b} × ${e}`)} : quelle opération passe d'abord ?`],
            [[(a + b) * e, 'La <b>multiplication</b> passe avant l\'addition.'], [a + b * c - d, 'Commence par ce qui est entre <b>parenthèses</b>.']]);
        },
        D16: () => {
          const b = ent(2, 6), c = ent(3, 9), a = b * c + ent(3, 20), d = ent(2, 9);
          return question(a - b * c + d, `Calcule ${calcul(`${a} − ${b} × ${c} + ${d}`)}.`,
            ['Commence par la multiplication.', `Il reste ${calcul(`${a} − ${b * c} + ${d}`)} : calcule de gauche à droite.`],
            [[(a - b) * c + d, 'La <b>multiplication</b> passe avant la soustraction.'], [a - b * c - d, `On n'enlève que ${b * c}. Ensuite, on <b>ajoute</b> ${d}.`]]);
        },
        D17: () => {
          const { a, b, c, d } = tire(() => { const z = ent(2, 6); return { a: z * ent(2, 6), b: z * ent(2, 6), c: z, d: ent(2, 9) }; }, x => (x.a + x.b) / x.c > x.d);
          return question((a + b) / c - d, `Calcule ${calcul(`(${a} + ${b}) ÷ ${c} − ${d}`)}.`,
            ['Commence par les parenthèses.', `Il reste ${calcul(`${a + b} ÷ ${c} − ${d}`)} : quelle opération passe d'abord ?`],
            [[a + b / c - d, 'Commence par ce qui est entre <b>parenthèses</b>.'], [(a + b) / (c - d), 'La <b>division</b> passe avant la soustraction.']]);
        },
        D18: () => {
          const { a, b, c, d } = tire(() => ({ a: ent(3, 9), b: ent(3, 9), c: ent(2, 6), d: ent(2, 6) }), x => x.a * x.b > x.c * x.d);
          return question(a * b - c * d, `Calcule ${calcul(`${a} × ${b} − ${c} × ${d}`)}.`,
            ['Il y a deux multiplications. Fais-les d\'abord.', `Il reste ${calcul(`${a * b} − ${c * d}`)}.`],
            [[(a * b - c) * d, 'Les <b>deux multiplications</b> passent avant la soustraction.'], [a * b + c * d, 'Entre les deux produits, il y a un <b>moins</b>.']]);
        },
      },
      difficile: {
        D19: () => {
          const a = ent(2, 5), p = ent(6, 9), b = ent(2, 4), q = ent(8, 12), total = a * p + b * q, m = 10 * (Math.floor(total / 10) + ent(1, 2));
          return question(m - total, `Tu achètes ${a} cordes à ${p} pièces et ${b} lampes à ${q} pièces. Tu paies avec ${m} pièces. Combien te rend-on ?`,
            ['Cherche d\'abord le prix de toutes les cordes, puis de toutes les lampes.', `Calcule ${calcul(`${m} − (${a} × ${p} + ${b} × ${q})`)}.`],
            [[total, 'Ça, c\'est le <b>prix total</b>. Combien te rend-on ?'], [m - a * p + b * q, 'Les lampes aussi se <b>paient</b>.'], [m - p - q, `Il y a <b>${a}</b> cordes et <b>${b}</b> lampes.`]]);
        },
        D20: () => {
          const { b, c, d, e, k } = tire(() => { const x = { c: ent(2, 6), d: ent(2, 6), e: ent(2, 5), k: ent(3, 9) }; return { ...x, b: x.e * x.k - x.c * x.d }; }, x => x.b > 1);
          const a = k + ent(3, 20);
          return question(a - k, `Calcule ${calcul(`${a} − (${b} + ${c} × ${d}) ÷ ${e}`)}.`,
            ['Dans les parenthèses aussi, la multiplication passe d\'abord.', `Il reste ${calcul(`${a} − ${e * k} ÷ ${e}`)} : quelle opération passe d'abord ?`],
            [[a - (b + c) * d / e, 'Dans les parenthèses, la <b>multiplication</b> passe avant l\'addition.'], [(a - e * k) / e, 'La <b>division</b> passe avant la soustraction.'], [k, `N'oublie pas le début du calcul : ${calcul(`${a} − …`)}`]]);
        },
        D21: () => {
          const a = ent(3, 15), b = ent(3, 9), k = ent(3, 9), c = a + b * k;
          return question(k, `Quel nombre se cache sous la pierre ?<br>${calcul(`${a} + ${b} × 💎 = ${c}`)}`,
            [`Combien vaut ${calcul(`${b} × 💎`)} ?`, `${calcul(`${b} × 💎 = ${c - a}`)}. Cherche dans la table de ${b}.`],
            [[c - a, `Ça, c'est ${calcul(`${b} × 💎`)}. Et la pierre toute seule ?`], [c / (a + b), 'La <b>multiplication</b> passe avant l\'addition.']]);
        },
      },
    },
  };
})();
