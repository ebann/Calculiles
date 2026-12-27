/* Calculîles — les défis des notions de la Crique des Nombres qui complètent ceux de defis.js : D600 à D683.
   Même format que defis.js, chargé avant. Les figures de droite graduée montrent l'axe, jamais le nombre cherché. */
(() => {
  'use strict';

  const { ent, parmi, tire, nb, fraction, mesures, formes } = window.OUTILS_DEFIS;
  const { fr, calcul } = window.ECRITURE;
  const colle = mesures('kg|m|cm|°C|L|litres');
  // « 1 000 » s'écrit avec une espace
  const propre = s => colle(s).replace(/(?<![\d,])(\d)(\d{3})(?![\d,])/g, '$1\u00a0$2');
  const outils = formes(propre);
  // un piège négatif ne sert que si le pavé a la touche « − »
  const nombre = (rep, texte, indices, pieges, reste = {}) => outils.nombre(rep, texte, indices, pieges.filter(([p]) => !(p < 0) || (reste.touches || '').includes('-')), reste);
  // la bonne réponse, puis [choix faux, message] : chaque choix faux a son message
  const choix = (juste, faux, texte, indices) => outils.choix(juste, faux.map(f => f[0]), texte, indices,
    { pieges: Object.fromEntries(faux.map(([c, msg]) => [propre(c), propre(msg)])) });

  const VIRGULE = { touches: ',' }, MOINS = { touches: '-' }, BARRE = { touches: '/' };
  // un nombre de centièmes ou de millièmes, sans erreur d'arrondi
  const c = n => n / 100, m = n => n / 1000;
  const chiffres = n => [...String(n)].map(Number);
  const somme = n => chiffres(n).reduce((a, b) => a + b, 0);
  const pgcd = (a, b) => b ? pgcd(b, a % b) : a;
  const ppcm = (a, b) => a * b / pgcd(a, b);
  const signe = n => n < 0 ? `(${nb(n)})` : nb(n);
  const nonNul = (a, b) => tire(() => ent(a, b), x => x);
  const distincts = (n, f) => { const s = new Set(); while (s.size < n) s.add(f()); return [...s]; };
  const F = (n, d) => fr(n, d);

  /* ---------- une droite graduée ----------
     ecrits : les nombres écrits sous leur graduation ; a : la place du point A, sans son nombre.
     La figure change à chaque tirage : elle remplace la précédente du même défi dans la table des dessins. */
  const droite = (code, debut, fin, pas, ecrits, a) => {
    const n = Math.round((fin - debut) / pas), x = v => +(22 + (v - debut) / (fin - debut) * 276).toFixed(1);
    const traits = Array.from({ length: n + 1 }, (_, k) => x(debut + k * pas));
    const rang = Math.round((a - ecrits[0]) / pas);
    const lu = `Figure. Droite graduée. Sont écrits : ${ecrits.map(nb).join(' et ')}. ${Math.abs(Math.round((ecrits[1] - ecrits[0]) / pas))} intervalle(s) les séparent. Le point A est ${Math.abs(rang)} graduation(s) ${rang < 0 ? 'à gauche' : 'à droite'} de ${nb(ecrits[0])}.`;
    window.DESSINS.table[`defi-${code}`] = [82, () => `<rect width="320" height="82" rx="14" fill="#fff"/>
      <path d="M8 46H310" stroke="#6b3d1c" stroke-width="3" stroke-linecap="round"/><path d="M303 40l8 6l-8 6" fill="none" stroke="#6b3d1c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${traits.map(v => `M${v} 39V53`).join('')}" stroke="#6b3d1c" stroke-width="2"/>
      ${ecrits.map(v => `<path d="M${x(v)} 36V56" stroke="#6b3d1c" stroke-width="3.5"/><text x="${x(v)}" y="73" text-anchor="middle" font-size="16" fill="#1d3b4a">${nb(v)}</text>`).join('')}
      <circle cx="${x(a)}" cy="46" r="7" fill="#e0245e" stroke="#fff" stroke-width="2.5"/><text x="${x(a)}" y="26" text-anchor="middle" font-size="19" fill="#b8236a">A</text>`, lu];
    return { dessin: `defi-${code}` };
  };

  /* ---------- les messages qui servent plusieurs fois ---------- */
  const DIXIEMES = 'Compare d\'abord les <b>dixièmes</b>, juste après la virgule.';
  const SOUS_ZERO = 'Regarde le signe : es-tu au-dessus ou en dessous de 0 ?';
  const COTE_0 = 'Regarde de quel côté de 0 se trouve A.';
  const GAUCHE = 'Plus un nombre est à <b>gauche</b> sur la droite, plus il est petit.';
  const HAUT_BAS = 'En partant du bas, ajoute les chiffres, pas seulement le dernier.';
  const DESSOUS = 'Il faut le même nombre en bas avant d\'ajouter.';
  const BAS = 'Il faut le même nombre en bas avant de soustraire.';

  Object.assign(window.DEFIS, {
    'comparer-decimaux': {
      moyen: {
        D600: () => {
          const n = ent(1, 9), t = ent(2, 9), u = ent(1, 9), v = ent(1, 9), w = ent(1, 9);
          const juste = c(100 * n + 10 * t);
          return choix(nb(juste), [
            [nb(c(100 * n + 10 * (t - 1) + u)), 'Il a plus de chiffres, mais ça ne le rend pas plus grand.'],
            [nb(m(1000 * n + 100 * (t - 1) + v)), DIXIEMES],
            [nb(c(100 * n + w)), 'Ce nombre a <b>0 dixième</b>.']],
          'Quel est le plus grand de ces nombres ?', ['Les parties entières sont égales : regarde après la virgule.', 'Compare le premier chiffre après la virgule de chaque nombre.']);
        },
        D601: () => {
          const n = ent(1, 9), t = ent(1, 7), u = ent(1, 9), v = ent(1, 9), de = c(100 * n + 10 * t), a = c(100 * n + 10 * (t + 1));
          return choix(nb(c(100 * n + 10 * t + u)), [
            [nb(c(100 * n + 10 * (t + 1) + v)), `Ce nombre est plus grand que <b>${nb(a)}</b>.`],
            [nb(c(100 * n + 10 * (t + 2))), `Ce nombre est plus grand que <b>${nb(a)}</b>.`],
            [nb(c(100 * n + t + 1)), `Ce nombre est plus petit que <b>${nb(de)}</b>.`]],
          `Quel nombre est entre ${nb(de)} et ${nb(a)} ?`, [`Écris ${nb(de)} et ${nb(a)} avec deux chiffres après la virgule.`, `Le nombre cherché est plus grand que ${nb(de)} et plus petit que ${nb(a)}.`]);
        },
        D602: () => {
          const n = ent(1, 4), k = ent(1, 9), [a, b, d] = distincts(3, () => ent(2, 9)), e = ent(1, 9);
          const court = c(100 * n + k), autres = [c(100 * n + 10 * a), c(100 * n + 10 * b + e), c(100 * n + 10 * d)];
          const l = [court, ...autres].map(v => [Math.random(), `${nb(v)} m`]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
          return nombre(court, `Quatre cordes mesurent ${l.slice(0, 3).join(', ')} et ${l[3]}. Quelle est la longueur de la plus courte ?`,
            ['Les parties entières sont égales : compare les dixièmes.', 'Écris chaque longueur avec deux chiffres après la virgule.'],
            [...autres.map(v => [v, DIXIEMES])], { unite: 'm', ...VIRGULE });
        },
      },
      difficile: {
        D603: () => {
          const n = ent(1, 9), x = ent(1, 8), u = ent(3, 9), v = ent(3, 9), bas = c(100 * n + 10 * (x - 1) + u), haut = c(100 * n + 10 * x + v);
          return nombre(x, `Le nombre ${n},💎2 est plus grand que ${nb(bas)} et plus petit que ${nb(haut)}. Quel chiffre se cache sous la pierre ?`,
            ['Essaie des chiffres à la place de la pierre, et compare.', `Regarde les dixièmes de ${nb(bas)} et de ${nb(haut)}.`],
            [[x - 1, `Alors ton nombre est plus petit que <b>${nb(bas)}</b>.`], [x + 1, `Alors ton nombre est plus grand que <b>${nb(haut)}</b>.`]]);
        },
        D604: () => {
          const n = ent(1, 9), t = ent(0, 6), e = parmi([3, 5, 7, 9].filter(x => t + x <= 9)), a = 100 * n + 10 * t, b = a + 10 * e;
          return nombre(c((a + b) / 2), `Quel nombre est juste au milieu, entre ${nb(c(a))} et ${nb(c(b))} ?`,
            ['Le milieu est à la même distance des deux nombres.', `Cherche l'écart entre les deux nombres, puis prends-en la moitié.`],
            [[c(b - a), 'Ça, c\'est l\'<b>écart</b>. Pars du plus petit et avance de la moitié.'], [c((b - a) / 2), 'Ça, c\'est la moitié de l\'écart. Ajoute-la au plus petit.']], VIRGULE);
        },
        D605: () => {
          const n = ent(1, 8), { a, b, d } = tire(() => ({ a: 10 * ent(5, 9), b: ent(10, 89), d: ent(10, 89) }), x => x.b % 10 && x.d % 10 && x.b !== x.d && x.a > x.b && x.a > x.d);
          const v = [a, b, d].map(y => [Math.random(), 100 * n + y]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
          const max = Math.max(...v), min = Math.min(...v), mil = v.reduce((s, x) => s + x, 0) - max - min;
          return nombre(c(max - min), `Trois coffres pèsent ${nb(c(v[0]))} kg, ${nb(c(v[1]))} kg et ${nb(c(v[2]))} kg. Quel est l'écart entre le plus lourd et le plus léger ?`,
            ['Cherche d\'abord le coffre le plus lourd et le plus léger.', 'Écris les masses avec deux chiffres après la virgule, puis soustrais.'],
            [[c(max - mil), 'Prends le plus lourd et le plus <b>léger</b>.'], [c(mil - min), 'Prends le plus <b>lourd</b> et le plus léger.']], { unite: 'kg', ...VIRGULE });
        },
      },
    },

    double: {
      moyen: {
        D606: () => {
          const n = tire(() => ent(26, 380), x => x % 10 >= 5 || Math.floor(x / 10) % 10 >= 5);
          const sansRetenue = +chiffres(n).map(d => (2 * d) % 10).join('');
          return nombre(2 * n, `Quel est le double de ${n} ?`,
            ['Le double, c\'est le nombre ajouté à lui-même.', `Double les dizaines et les unités de ${n} à part, puis ajoute.`],
            [[sansRetenue, 'N\'oublie pas la <b>retenue</b>.'], [n + 2, 'Le double, c\'est <b>2 fois</b> le nombre, pas 2 de plus.']]);
        },
        D607: () => {
          const a = ent(12, 45);
          return nombre(3 * a, `Zoé a ${a} rubis. Léo en a le double. Combien en ont-ils à eux deux ?`,
            ['Cherche d\'abord combien de rubis a Léo.', `Ajoute ensuite les ${a} rubis de Zoé.`],
            [[2 * a, 'Ça, ce sont les rubis de <b>Léo</b>. Et ceux de Zoé ?']]);
        },
        D608: () => {
          const u = ent(2, 29), d = ent(1, 9), n = c(100 * u + 10 * d);
          return nombre(c(200 * u + 20 * d), `Quel est le double de ${nb(n)} ?`,
            ['Ajoute le nombre à lui-même.', 'Double la partie entière, puis les dixièmes. Dix dixièmes font 1.'],
            [[d >= 5 ? c(200 * u + (2 * d - 10) * 10) : c(200 * u + 10 * d), 'Double aussi la partie après la virgule, sans oublier la retenue.'], [c(100 * 2 * u + 10 * d), 'La partie après la virgule se double aussi.']], VIRGULE);
        },
      },
      difficile: {
        D609: () => {
          const n = ent(26, 99);
          return nombre(n, `Le double d'un nombre est ${2 * n}. Quel est ce nombre ?`,
            ['Fais le chemin à l\'envers : que fait-on pour défaire un double ?', `Cherche la moitié de ${2 * n}.`],
            [[4 * n, 'Là, tu as doublé encore. Il faut revenir <b>en arrière</b>.']]);
        },
        D610: () => {
          const a = ent(2, 9), j = ent(4, 5), v = a * 2 ** (j - 1);
          return nombre(v, `Un trésor double chaque jour. Le jour 1, il compte ${a} pièces. Combien en compte-t-il le jour ${j} ?`,
            ['Écris le nombre de pièces jour par jour.', `Le jour 2, il y a ${2 * a} pièces. Continue jusqu'au jour ${j}.`],
            [[2 * v, `Le jour 1, il y a <b>déjà</b> ${a} pièces : un doublement de moins.`], [a * j, 'Il <b>double</b> chaque jour, il n\'augmente pas toujours pareil.'], [v / 2, `Ça, c'est le jour ${j - 1}. Double encore une fois.`]]);
        },
        D611: () => {
          const k = ent(8, 45);
          return nombre(k, `Zoé a deux fois plus de perles que Léo. À eux deux, ils en ont ${3 * k}. Combien Léo en a-t-il ?`,
            ['Dessine la part de Léo, puis celle de Zoé, deux fois plus grande.', 'Combien de parts égales cela fait-il en tout ?'],
            [[2 * k, 'Ça, ce sont les perles de <b>Zoé</b>.'], [3 * k / 2, 'Zoé en a <b>deux fois plus</b> : ce n\'est pas moitié-moitié.'], [6 * k, 'Léo en a moins que le total.']]);
        },
      },
    },

    'completer-100': {
      moyen: {
        D612: () => {
          const a = tire(() => ent(11, 89), x => x % 10);
          return nombre(100 - a, `Quel nombre se cache sous la pierre ?<br>${calcul(`${a} + 💎 = 100`)}`,
            ['Va d\'abord jusqu\'à la dizaine suivante.', `De ${a} à ${a + 10 - a % 10}, puis jusqu'à 100 : ajoute les deux sauts.`],
            [[110 - a, 'Vérifie ton total : il dépasse <b>100</b>.'], [100 + a, 'On cherche ce qui <b>manque</b> pour faire 100.']]);
        },
        D613: () => {
          const { a, b } = tire(() => ({ a: ent(12, 58), b: ent(12, 45) }), x => x.a % 10 && x.b % 10 && x.a + x.b < 95 && x.a + x.b !== 50);
          return nombre(100 - a - b, `Un tonneau peut contenir 100 L. On y verse ${a} L, puis ${b} L. Combien de litres manque-t-il pour le remplir ?`,
            ['Cherche d\'abord combien il y a dans le tonneau.', `Il contient ${a + b} L. Combien pour aller à 100 ?`],
            [[a + b, 'Ça, c\'est ce qu\'il y a <b>déjà</b> dans le tonneau.'], [100 - a, `Tu as oublié les <b>${b} L</b>.`], [110 - a - b, 'Vérifie ton total : il dépasse <b>100</b>.']], { unite: 'L' });
        },
        D614: () => {
          const a = tire(() => ent(11, 89), x => x % 10);
          return nombre(100 - a, `Il te faut 1 m de corde. Tu en as ${a} cm. Combien de centimètres te manque-t-il ?`,
            ['Combien de centimètres y a-t-il dans 1 m ?', `Cherche ce qu'il faut ajouter à ${a} pour faire 100.`],
            [[110 - a, 'Vérifie ton total : il dépasse <b>100 cm</b>.'], [100 + a, 'On cherche ce qui <b>manque</b>.']], { unite: 'cm' });
        },
      },
      difficile: {
        D615: () => {
          const a = tire(() => ent(101, 899), x => x % 10);
          return nombre(1000 - a, `Quel nombre se cache sous la pierre ?<br>${calcul(`${a} + 💎 = ${propre('1000')}`)}`,
            ['Avance par sauts : d\'abord jusqu\'à la dizaine, puis la centaine.', `De ${a} à ${a + 10 - a % 10}, puis continue jusqu'à 1 000.`],
            [[1100 - a, 'Vérifie ton total : il dépasse <b>1 000</b>.'], [1010 - a, 'Vérifie ton total : il dépasse <b>1 000</b>.']]);
        },
        D616: () => {
          const { a, d } = tire(() => ({ a: ent(13, 87), d: ent(13, 89) }), x => x.a % 10 && x.d % 10 && x.d !== x.a && x.d !== 100 - x.a);
          const b = 100 - a;
          return nombre(100 + d, `Calcule ${calcul(`${a} + ${d} + ${b}`)}.`,
            ['Tu peux changer l\'ordre des nombres avant d\'ajouter.', 'Cherche deux nombres qui vont bien ensemble.'],
            [[90 + d, 'Vérifie les <b>retenues</b>.'], [a + d, 'Il reste un nombre à ajouter.']]);
        },
        D617: () => {
          const a = tire(() => ent(105, 895), x => x % 10);
          return nombre(c(1000 - a), `Quel nombre se cache sous la pierre ?<br>${calcul(`${nb(c(a))} + 💎 = 10`)}`,
            ['Va d\'abord jusqu\'à l\'entier suivant.', `De ${nb(c(a))} à ${Math.ceil(a / 100)}, puis de ${Math.ceil(a / 100)} à 10.`],
            [[c(1100 - a), 'Vérifie ton total : il dépasse <b>10</b>.'], [c(1010 - a), 'Vérifie ton total : il dépasse un peu <b>10</b>.'], [c(1000 + a), 'On cherche ce qui <b>manque</b>.']], VIRGULE);
        },
      },
    },

    'placer-relatifs': {
      moyen: {
        D618: () => {
          const a = Math.random() < 2 / 3 ? -ent(1, 8) : ent(2, 7);
          return nombre(a, 'Quel nombre est au point A ?',
            ['Pars de 0 et compte les graduations jusqu\'à A.', 'Chaque graduation vaut 1. À gauche de 0, les nombres sont négatifs.'],
            [[-a, COTE_0], [a - 1, 'Compte les <b>intervalles</b>, en partant de 0.'], [a + 1, 'Compte les <b>intervalles</b>, en partant de 0.']],
            { ...MOINS, ...droite('D618', -9, 8, 1, [0, 1], a) });
        },
        D619: () => {
          const pas = parmi([2, 5]), k = Math.random() < 2 / 3 ? -ent(1, 7) : ent(2, 6), a = k * pas;
          return nombre(a, 'Quel nombre est au point A ?',
            ['Que vaut une graduation ? Regarde les deux nombres écrits.', 'Compte les graduations de 0 jusqu\'à A.'],
            [[k, `Chaque graduation vaut <b>${pas}</b>, pas 1.`], [-a, COTE_0]],
            { ...MOINS, ...droite('D619', -8 * pas, 7 * pas, pas, [0, pas], a) });
        },
        D620: () => {
          const n = -ent(2, 40), apres = Math.random() < .5, rep = n + (apres ? 1 : -1);
          return nombre(rep, `Quel nombre entier vient juste ${apres ? 'après' : 'avant'} ${nb(n)} ?`,
            ['Imagine la droite graduée : après, c\'est vers la droite.', `Place ${nb(n)} : de quel côté vas-tu, et de combien ?`],
            [[n + (apres ? -1 : 1), apres ? 'Après, on va vers la <b>droite</b> : le nombre grandit.' : 'Avant, on va vers la <b>gauche</b> : le nombre diminue.'], [-rep, SOUS_ZERO]], MOINS);
        },
      },
      difficile: {
        D621: () => {
          const bout = parmi([10, 20]), n = parmi([5, 10]), pas = bout / n, k = ent(1, n - 1), a = -k * pas;
          const autre = bout / (n === 5 ? 10 : 5);
          return nombre(a, 'Quel nombre est au point A ?',
            [`Combien y a-t-il d'intervalles entre −${bout} et 0 ?`, `Partage ${bout} par le nombre d'intervalles : tu sauras ce que vaut chacun.`],
            [[-k, 'Une graduation ne vaut pas forcément <b>1</b>.'], [-a, COTE_0], [-bout + k * pas, `Compte à partir de <b>0</b>, ou avance vers la droite depuis −${bout}.`], [-k * autre, `Compte les intervalles : il y en a <b>${n}</b>.`]],
            { ...MOINS, ...droite('D621', -bout - 2 * pas, 2 * pas, pas, [-bout, 0], a) });
        },
        D622: () => {
          const a = -ent(2, 9), b = ent(1, 9), r = b - a - 1;
          return nombre(r, `Combien de nombres entiers y a-t-il entre ${nb(a)} et ${b} ? Ne compte ni ${nb(a)} ni ${b}.`,
            ['Écris-les de gauche à droite, sans oublier 0.', `Commence par ${nb(a + 1)} et arrête-toi avant ${b}.`],
            [[r + 1, `Ne compte ni ${nb(a)} ni ${b}.`], [r + 2, `Ne compte ni ${nb(a)} ni ${b}.`], [r - 1, 'N\'oublie pas <b>0</b>.']]);
        },
        D623: () => {
          const { a, b } = tire(() => ({ a: -ent(2, 15), b: nonNul(-9, 15) }), x => x.b > x.a + 3 && (x.a + x.b) % 2 === 0 && x.a + x.b !== 0);
          const rep = (a + b) / 2;
          return nombre(rep, `Quel nombre est juste au milieu, entre ${nb(a)} et ${nb(b)} ?`,
            [`Combien de crans y a-t-il entre ${nb(a)} et ${nb(b)} ?`, `Avance de la moitié de l'écart en partant de ${nb(a)}.`],
            [[(b - a) / 2, 'Ça, c\'est la moitié de l\'écart. Pars de ' + nb(a) + ' et avance.'], [-rep, SOUS_ZERO], [b - a, 'Ça, c\'est tout l\'<b>écart</b>.']], MOINS);
        },
      },
    },

    oppose: {
      moyen: {
        D624: () => {
          const decimal = Math.random() < 1 / 3, v = decimal ? tire(() => ent(11, 199), x => x % 10) / 10 : ent(2, 60), n = Math.random() < .7 ? -v : v;
          return nombre(-n, `Quel est l'opposé de ${nb(n)} ?`,
            ['Deux nombres opposés sont à la même distance de 0.', `Place ${nb(n)} sur la droite. Que vois-tu de l'autre côté de 0 ?`],
            [[n, 'L\'opposé est de l\'<b>autre côté</b> de 0.']], { touches: ',-' });
        },
        D625: () => {
          const v = ent(3, 30), n = Math.random() < .5 ? -v : v;
          return nombre(2 * v, `Combien de crans y a-t-il entre ${nb(n)} et son opposé ?`,
            [`Trouve d'abord l'opposé de ${nb(n)}.`, `Compte les crans de ${nb(n)} à 0, puis de 0 à son opposé.`],
            [[v, 'Ça, c\'est jusqu\'à <b>0</b>. Il reste l\'autre côté.'], [2 * v + 1, 'Compte les <b>crans</b>, pas les nombres.']]);
        },
        D626: () => {
          const decimal = Math.random() < .5, v = decimal ? tire(() => ent(11, 199), x => x % 10) / 10 : ent(2, 60), n = Math.random() < .7 ? -v : v;
          return nombre(-n, `Quel nombre faut-il ajouter à ${nb(n)} pour obtenir 0 ?`,
            [`Sur la droite, comment aller de ${nb(n)} jusqu'à 0 ?`, 'Vers la droite on ajoute un positif, vers la gauche un négatif.'],
            [[n, 'Là, tu t\'<b>éloignes</b> encore de 0.']], { touches: ',-' });
        },
      },
      difficile: {
        D627: () => {
          const { a, b } = tire(() => ({ a: ent(2, 15), b: ent(2, 20) }), x => x.a !== x.b), r = a - b;
          return nombre(-r, `Quel est l'opposé du résultat de ${calcul(`${a} − ${b}`)} ?`,
            ['Calcule d\'abord la soustraction.', 'Puis cherche le nombre à la même distance de 0, de l\'autre côté.'],
            [[r, 'Ça, c\'est le résultat. On demande son <b>opposé</b>.'], [a + b, 'C\'est une <b>soustraction</b>.'], [-a - b, 'C\'est une <b>soustraction</b>.']], MOINS);
        },
        D628: () => {
          const v = ent(4, 45);
          return nombre(-v, `Un nombre et son opposé sont à ${2 * v} crans l'un de l'autre. Lequel des deux est négatif ? Tape ce nombre.`,
            ['Les deux nombres sont à la même distance de 0.', 'Partage l\'écart en deux parts égales, de chaque côté de 0.'],
            [[v, 'Ça, c\'est le <b>positif</b>.'], [-2 * v, 'Chaque nombre est à la <b>moitié</b> de cette distance de 0.'], [2 * v, 'Chaque nombre est à la <b>moitié</b> de cette distance de 0.']], MOINS);
        },
        D629: () => {
          const n = Math.random() < .5 ? -ent(2, 40) : ent(2, 40);
          return nombre(n, `Quel est l'opposé de l'opposé de ${nb(n)} ?`,
            ['Commence par le premier opposé.', 'Puis prends l\'opposé de ce que tu viens de trouver.'],
            [[-n, 'Tu n\'as pris qu\'<b>une fois</b> l\'opposé.']], MOINS);
        },
      },
    },

    'comparer-relatifs': {
      moyen: {
        D630: () => {
          const bas = -ent(5, 12), a = tire(() => -ent(1, 11), x => x > bas), b = ent(1, 9);
          return choix(nb(bas), [
            [nb(a), 'Entre deux négatifs, le plus petit est le plus <b>loin</b> de 0.'],
            ['0', 'Les nombres négatifs sont plus petits que <b>0</b>.'],
            [nb(b), GAUCHE]],
          'Quel est le plus petit de ces nombres ?', ['Imagine ces nombres sur la droite graduée.', 'Lequel est le plus à gauche ?']);
        },
        D631: () => {
          const de = -ent(5, 9), a = de + ent(3, 4), x = ent(de + 1, a - 1), dehors = de - ent(1, 2);
          return choix(nb(x), [
            [nb(dehors), `Ce nombre est plus petit que <b>${nb(de)}</b>.`],
            [nb(-x), 'Celui-là est <b>positif</b>.'],
            [nb(a + 1), `Ce nombre est plus grand que <b>${nb(a)}</b>.`]],
          `Quel nombre est entre ${nb(de)} et ${nb(a)} ?`, [`Place ${nb(de)} et ${nb(a)} sur la droite graduée.`, 'Le nombre cherché est entre les deux.']);
        },
        D632: () => {
          const seuil = -ent(2, 8), r = ent(1, 4);
          const plus = distincts(r, () => seuil - ent(1, 8)), autres = distincts(4 - r, () => tire(() => ent(seuil + 1, 8), x => x !== seuil));
          const l = [...plus, ...autres, seuil].map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => nb(x[1]));
          return nombre(r, `Combien de ces nombres sont plus petits que ${nb(seuil)} ?<br>${calcul(l.join(' ; '))}`,
            ['Sur la droite, plus petit veut dire à gauche.', `${nb(seuil)} n'est pas plus petit que lui-même.`],
            [[r + 1, `${nb(seuil)} n'est pas plus petit que <b>${nb(seuil)}</b>.`], [5 - r, 'Là, tu as compté les autres.']]);
        },
      },
      difficile: {
        D633: () => {
          const n = ent(1, 9), t = ent(2, 7), base = 100 * n + 10 * t, court = Math.random() < .4;
          // le plus grand est le plus proche de 0
          const proche = court ? base : base - 5, autres = court ? [base + 5, base + 10, base + 1] : [base, base + 10, base + 1];
          return choix(nb(c(-proche)), autres.map(v => [nb(c(-v)), 'Entre négatifs, le plus grand est le plus <b>près</b> de 0.']),
            'Quel est le plus grand de ces nombres ?', ['Écris les quatre nombres avec deux chiffres après la virgule.', 'Ils sont tous négatifs : lequel est le plus près de 0 ?']);
        },
        D634: () => {
          const e = ent(1, 12), d = ent(1, 9), neg = Math.random() < .75, n = c((neg ? -1 : 1) * (100 * e + 10 * d)), rep = neg ? -e : e + 1;
          return nombre(rep, `Quel est le plus petit nombre entier plus grand que ${nb(n)} ?`,
            [`Place ${nb(n)} sur la droite, entre deux entiers.`, 'Plus grand veut dire à droite : quel est le premier entier ?'],
            [[neg ? -e - 1 : e, `Ce nombre est plus <b>petit</b> que ${nb(n)}.`], [-rep, SOUS_ZERO]], MOINS);
        },
        D635: () => {
          const v = tire(() => distincts(5, () => ent(-9, 9)), l => l.filter(x => x < 0).length >= 2 && l.some(x => x > 0));
          const haut = [...v].sort((a, b) => b - a), rep = haut[2];
          return nombre(rep, `Cinq coffres sont aux niveaux ${v.slice(0, 4).map(nb).join(', ')} et ${nb(v[4])}. On les range du plus haut au plus bas. À quel niveau est le troisième ?`,
            ['Commence par le plus haut niveau.', 'Entre deux niveaux négatifs, le plus près de 0 est le plus haut.'],
            [[v[2], 'Range d\'abord les niveaux.'], [haut[1], 'Ça, c\'est le <b>deuxième</b>.'], [haut[3], 'Ça, c\'est le <b>quatrième</b>.']], MOINS);
        },
      },
    },

    'additionner-relatifs': {
      moyen: {
        D636: () => {
          const { a, b } = tire(() => ({ a: -ent(2, 15), b: ent(2, 15) }), x => x.a + x.b);
          return nombre(a + b, `Calcule ${calcul(`${nb(a)} + ${b}`)}.`,
            [`Pars de ${nb(a)} et monte de ${b} crans.`, 'As-tu assez de crans pour repasser au-dessus de 0 ?'],
            [[-(a + b), SOUS_ZERO], [a - b, 'Ajouter un positif, c\'est <b>monter</b>.'], [b - a, 'Les deux nombres n\'ont pas le même signe.']], MOINS);
        },
        D637: () => {
          const { a, b } = tire(() => ({ a: ent(2, 15), b: -ent(2, 18) }), x => x.a + x.b && x.a !== -2 * x.b);
          return nombre(a + b, `Calcule ${calcul(`${a} + ${signe(b)}`)}.`,
            ['Ajouter un négatif, est-ce monter ou descendre ?', `Pars de ${a} et descends de ${-b} crans.`],
            [[-(a + b), SOUS_ZERO], [a - b, 'Ajouter un négatif, c\'est <b>descendre</b>.']], MOINS);
        },
        D638: () => {
          const a = ent(2, 15), b = ent(2, 15);
          return nombre(-a - b, `Calcule ${calcul(`${nb(-a)} + ${signe(-b)}`)}.`,
            ['Tu es déjà sous 0. Montes-tu ou descends-tu ?', `Tu es à ${a} crans sous 0 et tu descends encore de ${b}.`],
            [[a + b, SOUS_ZERO], [b - a, 'Les deux nombres sont négatifs : tu <b>descends</b> encore.'], [a - b, 'Les deux nombres sont négatifs : tu <b>descends</b> encore.']], MOINS);
        },
      },
      difficile: {
        D639: () => {
          const { a, r } = tire(() => ({ a: nonNul(-12, 12), r: nonNul(-12, 12) }), x => x.a !== x.r);
          const x = r - a;
          return nombre(x, `Quel nombre se cache sous la pierre ?<br>${calcul(`${nb(a)} + 💎 = ${nb(r)}`)}`,
            [`Sur la droite, comment passer de ${nb(a)} à ${nb(r)} ?`, 'Compte les crans, et regarde si tu montes ou si tu descends.'],
            [[-x, `Vérifie : ${calcul(`${nb(a)} + ${signe(-x)}`)}, est-ce que ça fait ${nb(r)} ?`], [a + r, `Vérifie : ${calcul(`${nb(a)} + ${signe(a + r)}`)}, est-ce que ça fait ${nb(r)} ?`]], MOINS);
        },
        D640: () => {
          const { a, b, d } = tire(() => ({ a: ent(6, 25), b: ent(2, 15), d: -ent(2, 15) }), x => x.a !== x.b && x.a !== -x.d && x.b !== -x.d);
          return nombre(b + d, `Calcule ${calcul(`${nb(-a)} + ${b} + ${a} + ${signe(d)}`)}.`,
            ['Tu peux changer l\'ordre des nombres avant d\'ajouter.', 'Deux de ces nombres sont opposés : que font-ils ensemble ?'],
            [[-(b + d), SOUS_ZERO], [b + d - 2 * a, `${nb(-a)} et ${a} sont opposés : ensemble, ils font <b>0</b>.`], [b - d, `Ajouter ${nb(d)}, c'est <b>descendre</b>.`]], MOINS);
        },
        D641: () => {
          const { a, b, d } = tire(() => ({ a: -ent(1, 9), b: ent(3, 12), d: ent(3, 15) }), x => x.a + x.b - x.d !== 0);
          return nombre(a + b - d, `Il fait ${nb(a)} °C. La température monte de ${b} °C, puis baisse de ${d} °C. Quelle température fait-il ?`,
            ['Suis le thermomètre, un changement après l\'autre.', `Après la montée, il fait ${nb(a + b)} °C.`],
            [[a + b, `La température <b>baisse</b> ensuite de ${d} °C.`], [a + b + d, `À la fin, elle <b>baisse</b>.`], [-(a + b - d), 'Regarde bien le signe.']], { unite: '°C', ...MOINS });
        },
      },
    },

    'enchainer-relatifs': {
      moyen: {
        D642: () => {
          const { a, b, d } = tire(() => ({ a: -ent(2, 12), b: ent(3, 15), d: ent(2, 15) }), x => x.a + x.b - x.d);
          return nombre(a + b - d, `Calcule ${calcul(`${nb(a)} + ${b} − ${d}`)}.`,
            ['Calcule de gauche à droite.', `Après ${calcul(`${nb(a)} + ${b}`)}, il reste à enlever ${d}.`],
            [[a + b + d, `À la fin, on <b>enlève</b> ${d}.`], [-a + b - d, `Le calcul commence à <b>${nb(a)}</b>.`], [-(a + b - d), SOUS_ZERO]], MOINS);
        },
        D643: () => {
          const { a, b, d } = tire(() => ({ a: ent(2, 12), b: ent(4, 18), d: ent(2, 12) }), x => x.b > x.a && x.a - x.b + x.d);
          return nombre(a - b + d, `Calcule ${calcul(`${a} − ${b} + ${d}`)}.`,
            ['Calcule de gauche à droite.', `Après ${calcul(`${a} − ${b}`)}, tu es sous 0. Puis tu remontes de ${d}.`],
            [[a - b - d, `À la fin, on <b>ajoute</b> ${d}.`], [b - a + d, `Tu enlèves plus que tu n'as : tu passes sous 0.`], [a - (b + d), 'Calcule de <b>gauche à droite</b>.']], MOINS);
        },
        D644: () => {
          const { a, b, d } = tire(() => ({ a: ent(1, 9), b: ent(3, 15), d: ent(2, 12) }), x => x.b > x.a && x.a - x.b + x.d);
          return nombre(a - b + d, `Tu es au niveau ${a}. Tu descends de ${b}, puis tu remontes de ${d}. À quel niveau es-tu ?`,
            ['Fais les déplacements l\'un après l\'autre.', `Après la descente, tu es au niveau ${nb(a - b)}.`],
            [[a - b, `Tu <b>remontes</b> ensuite de ${d}.`], [a - b - d, 'La deuxième fois, tu <b>remontes</b>.'], [-(a - b + d), SOUS_ZERO]], MOINS);
        },
      },
      difficile: {
        D645: () => {
          const { a, b, d, e } = tire(() => ({ a: ent(3, 15), b: ent(6, 20), d: ent(2, 12), e: ent(2, 12) }), x => x.b > x.a && x.a - x.b + x.d - x.e);
          const r = a - b + d - e;
          return nombre(r, `Calcule ${calcul(`${a} − ${b} + ${d} − ${e}`)}.`,
            ['Calcule de gauche à droite, un pas à la fois.', 'Tu peux aussi ajouter d\'un côté ce qui monte, de l\'autre ce qui descend.'],
            [[a - b + d + e, `Le dernier signe est un <b>moins</b>.`], [a - b - d - e, `Devant ${d}, le signe est un <b>plus</b>.`], [-r, SOUS_ZERO]], MOINS);
        },
        D646: () => {
          const { a, d, r } = tire(() => ({ a: -ent(2, 9), d: ent(2, 9), r: ent(-9, 9) }), x => x.r - x.a + x.d !== 0);
          const x = r - a + d;
          return nombre(x, `Quel nombre se cache sous la pierre ?<br>${calcul(`${nb(a)} + 💎 − ${d} = ${nb(r)}`)}`,
            ['Reviens en arrière depuis le résultat.', `Regroupe d'abord ${nb(a)} et − ${d}.`],
            [[r - a - d, `Défais aussi le <b>− ${d}</b> : on ajoute ${d}.`], [r + a + d, `Défais le ${nb(a)} : il faut remonter.`], [-x, 'Vérifie en remplaçant la pierre par ta réponse.']], MOINS);
        },
        D647: () => {
          const { a, b } = tire(() => ({ a: ent(1, 5), b: ent(2, 7) }), x => 5 * x.a - 3 * x.b !== 0), r = 5 * a - 3 * b;
          return nombre(r, `Une bonne réponse rapporte 5 points, une mauvaise en enlève 3. Tu pars de 0. Tu as ${a} bonne${a > 1 ? 's' : ''} réponse${a > 1 ? 's' : ''} et ${b} mauvaises : quel est ton score ?`,
            ['Compte à part les points gagnés et les points perdus.', `Tu gagnes ${5 * a} points. Combien en perds-tu ?`],
            [[5 * a + 3 * b, 'Une mauvaise réponse <b>enlève</b> des points.'], [-r, SOUS_ZERO], [a - b, 'Une réponse vaut <b>5</b> ou <b>3</b> points, pas 1.'], [5 * a, 'N\'oublie pas les points <b>perdus</b>.']], MOINS);
        },
      },
    },

    'fractions-egales': {
      moyen: {
        D648: () => {
          const { a, b, k } = tire(() => ({ a: ent(1, 7), b: ent(3, 9), k: ent(2, 7) }), x => x.a < x.b && pgcd(x.a, x.b) === 1);
          return nombre(a * k, `Quel nombre se cache sous la pierre ?<br>${calcul(`${F(a, b)} = ${F('💎', b * k)}`)}`,
            [`Par combien a-t-on multiplié ${b} ?`, 'Fais la même chose en haut et en bas.'],
            [[a + b * k - b, 'On <b>multiplie</b> en haut et en bas, on n\'ajoute pas.'], [a, 'Les parts sont plus petites : il en faut <b>plus</b>.']]);
        },
        D649: () => {
          const { a, b, k } = tire(() => ({ a: ent(2, 7), b: ent(3, 9), k: ent(2, 7) }), x => x.a < x.b && pgcd(x.a, x.b) === 1);
          return nombre(b * k, `Quel nombre se cache sous la pierre ?<br>${calcul(`${F(a, b)} = ${F(a * k, '💎')}`)}`,
            [`Par combien a-t-on multiplié ${a} ?`, 'Fais la même chose en bas qu\'en haut.'],
            [[b + a * k - a, 'On <b>multiplie</b> en haut et en bas, on n\'ajoute pas.'], [b, 'Le haut a changé : le bas change aussi.']]);
        },
        D650: () => {
          const { a, b, k, p, q } = tire(() => ({ a: ent(1, 5), b: ent(3, 7), k: ent(3, 5), p: ent(1, 7), q: ent(3, 9) }),
            x => x.a < x.b && pgcd(x.a, x.b) === 1 && x.p < x.q && x.p * x.b !== x.a * x.q && x.p !== x.a);
          return choix(F(a * k, b * k), [
            [F(a + 1, b + 1), 'Ajouter le même nombre en haut et en bas change la fraction.'],
            [F(a * k, b * k + k), 'En haut et en bas, on multiplie par le <b>même</b> nombre.'],
            [F(a + 2, b + 2), 'Ajouter le même nombre en haut et en bas change la fraction.']],
          `Quelle fraction est égale à ${F(a, b)} ?`, ['Deux fractions égales : on multiplie en haut et en bas par le même nombre.', `Cherche une fraction qui se simplifie en ${F(a, b)}.`]);
        },
      },
      difficile: {
        D651: () => {
          const { a, b, k } = tire(() => ({ a: ent(1, 7), b: ent(3, 9), k: ent(3, 8) }), x => x.a < x.b && pgcd(x.a, x.b) === 1);
          return nombre(b, `Quel nombre se cache sous la pierre ?<br>${calcul(`${F(a * k, b * k)} = ${F(a, '💎')}`)}`,
            [`Par combien a-t-on divisé ${a * k} ?`, 'Fais la même chose en bas qu\'en haut.'],
            [[b * k - a * k + a, 'On <b>divise</b> en haut et en bas, on ne soustrait pas.'], [b * k, 'Le haut a changé : le bas change aussi.']]);
        },
        D652: () => {
          const { a, b, k, l } = tire(() => ({ a: ent(1, 4), b: ent(2, 5), k: ent(2, 5), l: ent(2, 5) }),
            x => x.a < x.b && pgcd(x.a, x.b) === 1 && x.k % x.l && x.l % x.k);
          return nombre(a * l, `Quel nombre se cache sous la pierre ?<br>${calcul(`${F(a * k, b * k)} = ${F('💎', b * l)}`)}`,
            ['Simplifie d\'abord la première fraction.', `Passe par une fraction avec ${b} en bas.`],
            [[a * k + b * l - b * k, 'On ne passe pas d\'une fraction à l\'autre en ajoutant.'], [a, `C'est le haut avec ${b} en bas. Et avec ${b * l} en bas ?`], [a * k, 'Le bas a changé : le haut change aussi.']]);
        },
        D653: () => {
          const { t, a, b } = tire(() => ({ t: parmi([24, 36, 40, 60]), b: parmi([3, 4, 5, 6, 8, 10]), a: ent(2, 9) }), x => x.t % x.b === 0 && x.a < x.b && pgcd(x.a, x.b) === 1);
          const [objet, prend] = parmi([['Un lingot', 'du lingot'], ['Un gâteau', 'du gâteau'], ['Un ruban', 'du ruban']]);
          return nombre(t / b * a, `${objet} est découpé en ${t} parts égales. Zoé prend ${F(a, b)} ${prend}. Combien de parts prend-elle ?`,
            [`Combien de parts y a-t-il dans ${F(1, b)} ${prend} ?`, `Partage les ${t} parts en ${b} groupes égaux.`],
            [[t / b, `Ça, c'est ${F(1, b)}. Zoé en prend <b>${a}</b> fois autant.`], [a, 'Ça, ce serait avec ' + b + ' parts en tout.'], [t - t / b * a, 'Ça, ce sont les parts qui <b>restent</b>.']]);
        },
      },
    },

    'comparer-fractions': {
      moyen: {
        D654: () => {
          const [d, petits] = parmi([[8, [2, 4, 8]], [12, [2, 3, 4, 6, 12]], [10, [2, 5, 10]]]);
          // quatre fractions de valeurs différentes, dont le nombre du bas divise d
          const l = tire(() => Array.from({ length: 4 }, () => { const b = parmi(petits); return [ent(1, b - 1), b]; }),
            x => x.every(([a, b]) => pgcd(a, b) === 1) && new Set(x.map(([a, b]) => a * d / b)).size === 4 && x.some(f => f[1] === d)).sort((x, y) => y[0] / y[1] - x[0] / x[1]);
          return choix(F(...l[0]), l.slice(1).map(f => [F(...f), `Écris les fractions avec <b>${d}</b> en bas, puis compare.`]),
            'Quelle est la plus grande de ces fractions ?', ['Les parts n\'ont pas la même taille : mets le même nombre en bas.', `Écris chaque fraction avec ${d} en bas.`]);
        },
        D655: () => {
          const a = parmi([2, 3, 4, 5, 7]), [b, ...autres] = distincts(4, () => tire(() => a + ent(1, 10), d => pgcd(a, d) === 1)).sort((x, y) => x - y);
          return choix(F(a, b), autres.map(d => [F(a, d), 'Plus le nombre du bas est grand, plus les parts sont <b>petites</b>.']),
            'Quelle est la plus grande de ces fractions ?', ['Elles ont le même nombre en haut : on prend autant de parts.', 'Lesquelles sont les plus grosses parts ?']);
        },
        D656: () => {
          const d = ent(3, 11), n = d + ent(1, 4), f = tire(() => ent(3, 11), v => v !== d);
          const sous = () => { const b = ent(3, 11); return [b - ent(1, 2), b]; };
          const [p, q] = tire(() => [sous(), sous()], ([x, y]) => x[0] * y[1] !== y[0] * x[1]);
          return choix(F(n, d), [
            [F(...p), 'Il faut plus de parts en haut qu\'en bas.'],
            [F(f, f), 'Cette fraction est égale à <b>1</b>, pas plus grande.'],
            [F(...q), 'Il faut plus de parts en haut qu\'en bas.']],
          'Quelle fraction est plus grande que 1 ?', ['Combien de parts faut-il pour faire exactement 1 ?', 'Compare le nombre du haut et celui du bas.']);
        },
      },
      difficile: {
        D657: () => {
          const [d, bas] = parmi([[12, [3, 4, 6, 12]], [18, [2, 3, 6, 9, 18]], [24, [3, 4, 6, 8, 12, 24]]]);
          const l = tire(() => Array.from({ length: 4 }, () => { const b = parmi(bas); return [ent(Math.floor(b / 2), b - 1), b]; }),
            x => x.every(([a, b]) => a > 0 && pgcd(a, b) === 1) && new Set(x.map(([a, b]) => a * d / b)).size === 4 && new Set(x.map(f => f[1])).size === 4).sort((x, y) => x[0] / x[1] - y[0] / y[1]);
          return choix(F(...l[0]), l.slice(1).map(f => [F(...f), `Écris les fractions avec <b>${d}</b> en bas, puis compare.`]),
            'Quelle est la plus petite de ces fractions ?', ['Mets le même nombre en bas pour les quatre.', `Écris chaque fraction avec ${d} en bas.`]);
        },
        D658: () => {
          // (x − 1)/d et (x + 1)/d se simplifient : le seul entier entre les deux est x
          const { d, x } = tire(() => ({ d: parmi([10, 12, 14, 16, 18, 20, 24]), x: ent(3, 21) }), v => v.x + 1 < v.d && pgcd(v.x - 1, v.d) > 1 && pgcd(v.x + 1, v.d) > 1);
          const simple = n => F(n / pgcd(n, d), d / pgcd(n, d));
          return nombre(x, `${F('💎', d)} est plus grand que ${simple(x - 1)} et plus petit que ${simple(x + 1)}. Quel nombre se cache sous la pierre ?`,
            [`Écris les deux autres fractions avec ${d} en bas.`, 'Cherche le nombre entier qui est entre les deux nombres du haut.'],
            [[x - 1, `Avec ça, tu obtiens <b>exactement</b> la première fraction.`], [x + 1, 'Avec ça, tu obtiens <b>exactement</b> la deuxième fraction.']]);
        },
        D659: () => {
          const noms = ['Zoé', 'Léo', 'Inès'];
          const t = tire(() => [10, 20, 5].map(n => [ent(Math.ceil(n * .4), n - 1), n]).map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]),
            x => new Set(x.map(([a, b]) => a * 20 / b)).size === 3 && Math.max(...x.map(([a, b]) => a * 20 / b)) - Math.min(...x.map(([a, b]) => a * 20 / b)) <= 6);
          const meilleur = t.map(([a, b]) => a / b).reduce((m, v, k, l) => v > l[m] ? k : m, 0);
          return choix(noms[meilleur], noms.filter((n, k) => k !== meilleur).map(n => [n, 'Compare les parts réussies, avec <b>20</b> tirs pour chacun.']),
            `Zoé réussit ${t[0][0]} tirs sur ${t[0][1]}, Léo ${t[1][0]} sur ${t[1][1]} et Inès ${t[2][0]} sur ${t[2][1]}. Qui réussit la plus grande part de ses tirs ?`,
            ['Ils n\'ont pas tiré le même nombre de fois.', 'Imagine que chacun tire 20 fois et continue pareil.']);
        },
      },
    },

    'additionner-fractions': {
      moyen: {
        D660: () => {
          const { a, b, x, y } = tire(() => ({ b: parmi([2, 3, 4, 5, 6]), x: ent(1, 5), y: ent(1, 11), a: parmi([2, 3, 4]) }), v => v.b * v.a <= 12 && v.x < v.b && v.y < v.b * v.a && v.x * v.a + v.y < v.b * v.a && pgcd(v.x, v.b) === 1 && pgcd(v.y, v.b * v.a) === 1);
          const d = b * a;
          return nombre(fraction(x * a + y, d), `Calcule ${calcul(`${F(x, b)} + ${F(y, d)}`)}.`,
            ['Il faut le même nombre en bas avant d\'ajouter.', `Écris ${F(x, b)} avec ${d} en bas.`],
            [[fraction(x + y, b + d), DESSOUS], [fraction(x + y, d), `Change aussi le haut quand tu passes à ${d} en bas.`]], BARRE);
        },
        D661: () => {
          const { a, b, x, y } = tire(() => ({ b: parmi([2, 3, 4, 5, 6]), a: parmi([2, 3, 4]), x: ent(1, 11), y: ent(1, 5) }), v => v.b * v.a <= 12 && v.y < v.b && v.x < v.b * v.a && v.x > v.y * v.a && pgcd(v.y, v.b) === 1 && pgcd(v.x, v.b * v.a) === 1);
          const d = b * a;
          return nombre(fraction(x - y * a, d), `Calcule ${calcul(`${F(x, d)} − ${F(y, b)}`)}.`,
            ['Il faut le même nombre en bas avant de soustraire.', `Écris ${F(y, b)} avec ${d} en bas.`],
            [[fraction(x - y, d - b), BAS], [fraction(x - y, d), `Change aussi le haut quand tu passes à ${d} en bas.`]], BARRE);
        },
        D662: () => {
          const { a, b } = tire(() => ({ a: ent(1, 11), b: ent(3, 12) }), x => x.a < x.b - 1 && pgcd(x.a, x.b) === 1);
          return nombre(fraction(b - a, b), `Calcule ${calcul(`1 − ${F(a, b)}`)}.`,
            ['Écris 1 comme une fraction.', `Combien de parts de ${F(1, b)} font un entier ?`],
            [[fraction(a, b), 'Ça, c\'est ce que tu <b>enlèves</b>.'], [fraction(b + a, b), 'C\'est une <b>soustraction</b>.']], BARRE);
        },
      },
      difficile: {
        D663: () => {
          const { a, b, d, x, y, z, n } = tire(() => {
            const t = { a: parmi([2, 3, 4]), b: parmi([4, 6, 8, 12]), d: parmi([8, 12, 16, 24]), x: 1, y: ent(1, 5), z: ent(1, 11) };
            t.x = ent(1, t.a - 1);
            return { ...t, n: t.x * t.d / t.a + t.y * t.d / t.b + t.z };
          }, v => v.a < v.b && v.b < v.d && v.b % v.a === 0 && v.d % v.b === 0 && v.y < v.b && pgcd(v.x, v.a) === 1 && pgcd(v.y, v.b) === 1 && pgcd(v.z, v.d) === 1 && v.n < v.d);
          return nombre(fraction(n, d), `Calcule ${calcul(`${F(x, a)} + ${F(y, b)} + ${F(z, d)}`)}.`,
            [`Quel nombre en bas convient aux trois fractions ?`, `Écris les trois fractions avec ${d} en bas.`],
            [[fraction(x + y + z, a + b + d), DESSOUS], [fraction(x + y + z, d), 'Change aussi les nombres du haut.']], BARRE);
        },
        D664: () => {
          const { b, a, x, y } = tire(() => ({ b: parmi([2, 3, 4, 6]), a: parmi([2, 3, 4]), x: ent(1, 11), y: ent(1, 5) }), v => v.b * v.a <= 12 && v.y < v.b && v.x < v.y * v.a && pgcd(v.y, v.b) === 1 && pgcd(v.x, v.b * v.a) === 1);
          const d = b * a;
          return nombre(fraction(y * a - x, d), `Quelle fraction se cache sous la pierre ?<br>${calcul(`${F(x, d)} + 💎 = ${F(y, b)}`)}`,
            [`Écris ${F(y, b)} avec ${d} en bas.`, 'Combien de parts manque-t-il pour y arriver ?'],
            [[fraction(y * a + x, d), 'Vérifie : ta fraction est trop grande.'], [fraction(y - x, b - d), 'Mets d\'abord le même nombre en bas.']], BARRE);
        },
        D665: () => {
          const { a, b, x, y } = tire(() => ({ a: parmi([2, 3, 4, 5]), b: parmi([6, 8, 9, 10, 12]), x: 1, y: ent(1, 5) }), v => v.b % v.a === 0 && pgcd(v.y, v.b) === 1 && v.b / v.a + v.y < v.b);
          const pris = x * b / a + y;
          return nombre(fraction(b - pris, b), `Zoé prend ${F(x, a)} du trésor et Léo en prend ${F(y, b)}. Quelle fraction du trésor reste-t-il ?`,
            ['Cherche d\'abord la part qu\'ils prennent à eux deux.', 'Le trésor entier vaut 1. Enlève ce qui est pris.'],
            [[fraction(pris, b), 'Ça, c\'est ce qu\'ils <b>prennent</b>. Qu\'est-ce qui reste ?'], [fraction(x + y, a + b), DESSOUS]], BARRE);
        },
      },
    },

    'multiples-diviseurs': {
      moyen: {
        D666: () => {
          const m = ent(3, 9), k = ent(5, 12), j = m * k;
          const faux = tire(() => distincts(3, () => j + nonNul(-7, 7)), l => l.every(v => v % m));
          return choix(String(j), faux.map(v => [String(v), `${v} n'est pas dans la table de <b>${m}</b>.`]),
            `Lequel de ces nombres est un multiple de ${m} ?`, [`Un multiple de ${m} est dans la table de ${m}.`, `Récite la table de ${m} et cherche ces nombres.`]);
        },
        D667: () => {
          const n = parmi([24, 30, 36, 40, 42, 48, 54, 56, 60, 72]), d = parmi([4, 5, 6, 7, 8, 9, 12].filter(x => n % x === 0));
          const faux = distincts(3, () => parmi([4, 5, 7, 8, 9, 11, 13, 14, 16].filter(x => n % x)));
          return choix(String(d), faux.map(v => [String(v), `${n} divisé par ${v} ne tombe pas juste.`]),
            `Lequel de ces nombres est un diviseur de ${n} ?`, [`Un diviseur de ${n} le partage sans reste.`, `Essaie chaque nombre : ${n} est-il dans sa table ?`]);
        },
        D668: () => {
          const { m, n } = tire(() => ({ m: ent(3, 12), n: ent(30, 100) }), x => x.n % x.m), r = n - n % m;
          return nombre(r, `Quel est le plus grand multiple de ${m} plus petit que ${n} ?`,
            [`Avance dans la table de ${m}.`, `Arrête-toi juste avant de dépasser ${n}.`],
            [[r + m, `${r + m} est <b>plus grand</b> que ${n}.`], [r - m, 'Il y en a un plus grand, encore sous ' + n + '.']]);
        },
      },
      difficile: {
        D669: () => {
          const diviseurs = n => Array.from({ length: n }, (_, k) => k + 1).filter(d => n % d === 0).length;
          const n = tire(() => ent(12, 60), x => diviseurs(x) >= 4), r = diviseurs(n);
          return nombre(r, `Combien de diviseurs a le nombre ${n} ? Compte aussi 1 et ${n}.`,
            ['Cherche les produits de deux entiers égaux à ce nombre.', `Essaie 1, 2, 3… : ${n} = 1 × ${n}, puis continue.`],
            [[r - 2, `Compte aussi <b>1</b> et <b>${n}</b>.`], [r - 1, 'Il en manque un.'], [r / 2, 'Chaque produit donne <b>deux</b> diviseurs.']]);
        },
        D670: () => {
          const { a, b } = tire(() => ({ a: ent(4, 15), b: ent(4, 18) }), x => x.a < x.b && x.b % x.a && ppcm(x.a, x.b) <= 72), r = ppcm(a, b);
          return nombre(r, `Un phare clignote toutes les ${a} secondes, un autre toutes les ${b} secondes. Ils viennent de clignoter ensemble. Dans combien de secondes le feront-ils de nouveau ?`,
            ['Écris les moments où chaque phare clignote.', `Cherche le premier nombre des deux tables, de ${a} et de ${b}.`],
            [[a * b, 'Ils clignotent ensemble <b>avant</b> ça.'], [a + b, `Le nombre cherché est dans les deux tables, de ${a} et de ${b}.`]], {});
        },
        D671: () => {
          const { g, x, y } = tire(() => ({ g: ent(4, 15), x: ent(2, 5), y: ent(2, 7) }), v => v.x < v.y && pgcd(v.x, v.y) === 1 && v.g * v.y <= 90), a = g * x, b = g * y;
          const petit = [2, 3, 5].find(d => g % d === 0 && d < g);
          return nombre(g, `Tu répartis ${a} rubis et ${b} perles dans des sacs tous pareils, sans rien laisser. Combien de sacs peux-tu remplir, au maximum ?`,
            [`Le nombre de sacs doit diviser ${a} et aussi ${b}.`, `Cherche le plus grand diviseur commun à ${a} et ${b}.`],
            [...(petit ? [[petit, 'Ça marche, mais tu peux remplir <b>plus</b> de sacs.']] : []), [a + b, 'Chaque sac doit avoir des rubis et des perles.'], [x, `Ça, c'est le nombre de rubis <b>par sac</b>.`]]);
        },
      },
    },

    'criteres-3-9': {
      moyen: {
        D672: () => {
          const juste = 3 * ent(34, 333), faux = tire(() => distincts(3, () => ent(101, 999)), l => l.every(v => v % 3));
          return choix(String(juste), faux.map(v => [String(v), `La somme des chiffres est <b>${somme(v)}</b> : pas dans la table de 3.`]),
            'Lequel de ces nombres est divisible par 3 ?', ['Ajoute les chiffres de chaque nombre.', 'Cherche la somme qui est dans la table de 3.']);
        },
        D673: () => {
          const juste = 9 * ent(12, 111), trois = tire(() => 3 * ent(34, 333), v => v % 9), faux = tire(() => distincts(2, () => ent(101, 999)), l => l.every(v => v % 3));
          return choix(String(juste), [[String(trois), `La somme des chiffres est <b>${somme(trois)}</b> : table de 3, pas de 9.`],
            ...faux.map(v => [String(v), `La somme des chiffres est <b>${somme(v)}</b> : pas dans la table de 9.`])],
          'Lequel de ces nombres est divisible par 9 ?', ['Ajoute les chiffres de chaque nombre.', 'Cherche la somme qui est dans la table de 9.']);
        },
        D674: () => {
          const { a, b } = tire(() => ({ a: ent(1, 9), b: ent(0, 9) }), x => (x.a + x.b) % 9), r = 9 - (a + b) % 9;
          return nombre(r, `Le nombre ${a}${b}💎 est divisible par 9. Quel chiffre se cache sous la pierre ?`,
            ['La somme des trois chiffres doit être dans la table de 9.', `Les deux chiffres connus font ${a + b}. Que faut-il ajouter ?`],
            [[r % 3 === r ? r + 3 : r - 3, 'La somme serait dans la table de 3, mais pas de <b>9</b>.'], [a + b, 'On cherche <b>un seul</b> chiffre.']]);
        },
      },
      difficile: {
        D675: () => {
          const { a, b, d } = tire(() => ({ a: ent(1, 9), b: ent(0, 9), d: ent(0, 9) }), x => (x.a + x.b + x.d) % 9), s = a + b + d, r = 9 - s % 9;
          return nombre(r, `Le nombre ${a}💎${b}${d} est divisible par 9. Quel chiffre se cache sous la pierre ?`,
            ['La somme de tous les chiffres doit être dans la table de 9.', `Les chiffres connus font ${s}. Que faut-il ajouter ?`],
            [[r > 3 ? r - 3 : r + 3, 'La somme serait dans la table de 3, mais pas de <b>9</b>.'], [s, 'On cherche <b>un seul</b> chiffre.']]);
        },
        D676: () => {
          const n = tire(() => 10 * ent(10, 90), x => x % 9), r = n + 9 - n % 9;
          return nombre(r, `Quel est le plus petit nombre divisible par 9 et plus grand que ${n} ?`,
            ['La somme de ses chiffres est dans la table de 9.', `Essaie les nombres après ${n}, un par un.`],
            [[r + 9, 'Il y en a un <b>plus petit</b>.'], [r - 9, `Ce nombre n'est pas plus grand que <b>${n}</b>.`], [n + 9, 'Vérifie avec la somme des chiffres.']]);
        },
        D677: () => {
          const zero = Math.random() < .5, { a, b } = tire(() => ({ a: ent(1, 9), b: ent(0, 9) }), x => ((x.a + x.b) % 3 === 0) === zero);
          const r = [...Array(10).keys()].filter(x => (a + b + x) % 3 === 0).length;
          return nombre(r, `Le nombre ${a}💎${b} est divisible par 3. Combien de chiffres différents peuvent se cacher sous la pierre ?`,
            ['Essaie les chiffres de 0 à 9, et ajoute à chaque fois.', `La somme ${a} + ${b} + le chiffre caché doit être dans la table de 3.`],
            [[1, 'Il y a <b>plusieurs</b> chiffres possibles.'], [r === 4 ? 3 : 4, 'Recompte, sans oublier <b>0</b>.'], [2, 'Essaie tous les chiffres, de 0 à 9.']]);
        },
      },
    },

    'carres-cubes': {
      moyen: {
        D678: () => {
          const n = ent(3, 12);
          return nombre(n * n, parmi([`Calcule ${calcul(`${n}²`)}.`, `Quel est le carré de ${n} ?`]),
            ['Au carré : on écrit le nombre deux fois dans une multiplication.', `Calcule ${n} × ${n}.`],
            [[2 * n, `Au carré, c'est <b>${n} × ${n}</b>, pas ${n} × 2.`]]);
        },
        D679: () => {
          const n = parmi([2, 3, 4, 5, 10]);
          return nombre(n ** 3, parmi([`Calcule ${calcul(`${n}³`)}.`, `Combien vaut ${n} au cube ?`, `Un grand cube a ${n} petits cubes le long de chaque arête. Combien de petits cubes contient-il ?`]),
            ['Au cube : le nombre apparait trois fois dans une multiplication.', `Calcule ${n} × ${n}, puis multiplie encore par ${n}.`],
            [[3 * n, `Au cube, c'est <b>${n} × ${n} × ${n}</b>, pas ${n} × 3.`], [n * n, `Il manque un <b>× ${n}</b>.`]]);
        },
        D680: () => {
          const a = ent(2, 9), b = ent(2, 9);
          return nombre(a * a + b * b, `Calcule ${calcul(`${a}² + ${b}²`)}.`,
            ['Calcule chaque carré avant d\'ajouter.', `${a}², c'est ${a} × ${a}. Fais de même avec ${b}.`],
            [[(a + b) ** 2, 'Calcule chaque carré <b>avant</b> d\'ajouter.'], [2 * a + 2 * b, 'Un carré n\'est pas un double.']]);
        },
      },
      difficile: {
        D681: () => {
          const n = ent(4, 12), texte = parmi([`Une salle carrée est pavée de ${n * n} dalles carrées pareilles. Combien de dalles y a-t-il le long d'un mur ?`,
            `Un plateau de jeu carré a ${n * n} cases carrées pareilles. Combien de cases y a-t-il le long d'un bord ?`]);
          return nombre(n, texte, ['Il y a autant de rangées que de carreaux dans une rangée.', `Cherche le nombre qui, multiplié par lui-même, donne ${n * n}.`],
            [[n * n / 2, 'On ne prend pas la moitié : cherche un <b>carré</b>.'], [n * n / 4, 'Un carré a 4 côtés, mais les cases du milieu comptent aussi.']]);
        },
        D682: () => {
          const { a, b, e, d } = tire(() => ({ a: ent(2, 9), b: ent(2, 3), e: ent(2, 3), d: ent(2, 9) }), x => (x.b === 2 || x.e === 2 || x.a < 6) && x.a * x.b ** x.e > x.d);
          const p = b ** e, r = a * p - d, haut = e === 2 ? '²' : '³';
          return nombre(r, `Calcule ${calcul(`${a} × ${b}${haut} − ${d}`)}.`,
            ['La puissance se calcule en premier.', `Calcule ${b}${haut}, puis la multiplication, puis la soustraction.`],
            [[(a * b) ** e - d, 'La puissance ne porte que sur <b>' + b + '</b>.'], [a * b * e - d, `${b}${haut} n'est pas ${b} × ${e}.`], [a * p, `N'oublie pas le <b>− ${d}</b>.`]]);
        },
        D683: () => {
          const n = parmi([2, 3, 4, 5, 6, 10]), texte = parmi([`Un grand cube est fait de ${n ** 3} petits cubes. Combien de petits cubes y a-t-il le long d'une arête ?`,
            `On a rangé ${n ** 3} dés pour former un grand cube. Combien de dés y a-t-il le long d'une arête ?`]);
          return nombre(n, texte, ['Une arête, puis une face, puis le cube entier : on multiplie trois fois.', 'Choisis un nombre, écris-le trois fois avec des ×, et compare le résultat.'],
            [[n ** 3 / 3, 'Ce n\'est pas un partage en 3 : cherche un <b>cube</b>.'], [n * n, 'Ça, c\'est le nombre de cubes d\'une <b>face</b>.']]);
        },
      },
    },
  });
})();
