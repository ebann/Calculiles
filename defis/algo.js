/* Calculîles — les défis du Phare des Algorithmes, étape 5e : D500 à D547.
   Même format que defis.js, chargé avant.
   « Plus à droite », « plus bas » se lisent sur la carte. « À droite » dans un bloc est la droite de Pépite. */
(() => {
  'use strict';

  const { ent, parmi, tire, mesures, formes } = window.OUTILS_DEFIS;
  const colle = mesures('cases|fois|quarts?|tours?|m');
  // « avancer de 5 », « le 7 », « par 12 », « Zoé tape 4 », « 5 × 2 » restent sur la même ligne
  const propre = s => colle(s).replace(/(?<!\p{L})(de|le|par|tape|ajouter|enlever|sur) (?=\d)/gu, '$1\u00a0').replace(/([\d💎)]) ([×+−÷]) (?=[\d💎(])/gu, '$1\u00a0$2\u00a0').replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»');
  const outils = formes(propre), { choix } = outils;
  // un piège négatif ne sert que si le pavé a la touche « − »
  const nombre = (rep, texte, indices, pieges, reste = {}) => outils.nombre(rep, texte, indices, pieges.filter(([p]) => p >= 0 || (reste.touches || '').includes('-')), reste);
  const CASES = { unite: 'cases' };
  const distincts = (...l) => new Set(l).size === l.length;

  /* ---------- les programmes ---------- */
  const { prog, calculBlocs } = window.ECRITURE;
  const av = n => ['avance', n], repete = (n, ...p) => ['repete', n, p], entoure = b => [...b, 'entoure'];
  const suit = (p, question, vers = 'la droite') => `Pépite regarde vers ${vers} et suit ce programme :${prog(p)}${question}`;
  // la machine demande un nombre, puis dit le résultat d'un calcul
  const machine = (calcul, question) => `${prog([['demande', 'Ton nombre ?'], ['dire', calcul]])}${question}`;
  const vaut = c => `Combien vaut ce bloc ?${calculBlocs(c)}`;

  /* ---------- les quarts de tour ---------- */
  const VERS = ['le haut', 'la droite', 'le bas', 'la gauche'], COTES = ['droite', 'gauche'];
  const tourne = (d, ...cotes) => cotes.reduce((k, c) => (k + (c === 'droite' ? 1 : 3)) % 4, d);
  const deux = (t, u) => `à ${t}, puis ${t === u ? 'encore ' : ''}à ${u}`;
  const autre = c => c === 'droite' ? 'gauche' : 'droite';
  const vers = (juste, texte, indices, reste) => choix(`vers ${VERS[juste]}`, VERS.filter((_, k) => k !== juste).map(v => `vers ${v}`), texte, indices, reste);

  /* ---------- la figure des quarts de tour ----------
     Pépite vue de dessus, sur un ilot. d : vers où elle regarde. quarts : ce qu'elle tourne quand on a juste, dans le sens des aiguilles d'une montre ;
     sa lampe éclaire alors la réponse. La figure remplace la précédente du même défi dans la table des dessins. */
  const FLECHE = '<path d="M-16 0H14M4 -10L16 0L4 10" stroke="#a81f5e" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  const palmier = (x, y) => `<g transform="translate(${x} ${y})"><circle r="3" fill="#8a5a3c"/>${[0, 72, 144, 216, 288].map(a => `<path d="M0 0Q8 -7 17 -1Q9 1 0 0Z" fill="#3aa655" stroke="#1f7a43" stroke-width="1" transform="rotate(${a})"/>`).join('')}</g>`;
  const figure = (code, d, quarts) => {
    const vague = (y, x) => `<path class="ds-vague" d="M${x} ${y}q8 -6 16 0t16 0t16 0" stroke="#d4f5ff" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    window.DESSINS.table[`defi-${code}`] = [92, () => `<rect width="320" height="92" rx="14" fill="#52b9de"/>${vague(20, 22)}${vague(52, 48)}${vague(80, 16)}${vague(24, 246)}${vague(56, 228)}${vague(80, 256)}
      <ellipse cx="160" cy="46" rx="86" ry="42" fill="#a9e3f5"/><ellipse cx="160" cy="46" rx="78" ry="37" fill="#f8dfa2" stroke="#e3bd6a" stroke-width="2"/>${palmier(104, 38)}${palmier(214, 58)}<circle cx="120" cy="66" r="3" fill="#ff9d6b"/><circle cx="203" cy="28" r="2.5" fill="#fff"/>
      <g class="ds-apres"${quarts > 4 || quarts < -4 ? ' style="animation-delay:1.7s"' : ''}><path d="M160 46L320 6V86Z" fill="#fff08a" opacity=".85" transform="rotate(${90 * (d - 1 + quarts)} 160 46)"/></g>
      <g class="ds-tourne" style="--o:160px 46px;--a:${90 * quarts}deg;--d:${Math.abs(quarts) > 4 ? 1.5 : .8}s"><g transform="translate(160 46) rotate(${90 * (d - 1)}) scale(1.2)">${window.blocs.PEPITE || FLECHE}</g></g>`, `Carte. Pépite regarde vers ${VERS[d]}.`];
    return { dessin: `defi-${code}` };
  };
  const quart = c => c === 'droite' ? 1 : -1;

  /* ---------- des blocs à ranger ----------
     modele() tire un programme. On pose Pépite au hasard, le X où il l'emmène, et des rochers à côté de son trajet.
     On recommence si elle sort de la grille, si elle repasse par le départ ou par le X, si un programme plus court suffit, si l'ordre proposé marche déjà,
     ou si les rochers ne barrent aucun autre chemin. */
  const REGARDS = ['haut', 'droite', 'bas', 'gauche'], COTE = 6;
  const melange = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const taille = p => p.reduce((s, [, , dedans]) => s + 1 + (dedans ? dedans.length : 0), 0);
  function range(texte, modele, indices, { regards = ['droite'], rochers = 0, enTrop = [] } = {}) {
    const { simule, solutions } = window.blocs;
    const essai = () => {
      const programme = modele(), q = { type: 'blocs', mode: 'ranger', texte, indices, l: COTE, h: COTE, depart: [ent(0, COTE - 1), ent(0, COTE - 1), parmi(regards)] };
      const { x, y, choc, pas } = simule(q, programme), chemin = pas.map(p => `${p.x};${p.y}`), depart = `${q.depart[0]};${q.depart[1]}`, fin = `${x};${y}`;
      const avant = chemin.slice(0, chemin.indexOf(fin)), apres = chemin.slice(avant.length);
      if (choc || fin === depart || apres.some(c => c !== fin) || avant.slice(avant.findIndex(c => c !== depart)).includes(depart)) return null;
      const reserve = melange(programme.flatMap(([nom, n, dedans]) => dedans ? [[nom, n], ...dedans] : [[nom, n].slice(0, n ? 2 : 1)]).concat(enTrop)), rang = reserve.findIndex(([nom]) => nom === 'repete');
      const telQuel = rang < 0 ? reserve : [...reserve.slice(0, rang), [...reserve[rang], reserve.slice(rang + 1)]];
      Object.assign(q, { tresor: [x, y], reserve });
      if (rochers) {
        const cases = Array.from({ length: COTE * COTE }, (_, k) => [k % COTE, Math.floor(k / COTE)]).filter(c => ![depart, ...chemin].includes(c.join(';')));
        q.rochers = melange(cases).slice(0, rochers);
      }
      if (simule(q, telQuel).reussi) return null;
      const justes = solutions(q);
      return taille(justes[0]) < taille(programme) || rochers && solutions({ ...q, rochers: [] }).length === justes.length ? null : q;
    };
    const q = tire(essai, Boolean);
    return { ...q, texte: propre(q.texte), indices: q.indices.map(propre) };
  }

  /* ---------- les phrases qui servent plusieurs fois ---------- */
  const A_DROITE = 'À la fin, de combien de cases est-elle plus à droite qu\'au départ ?';
  const EN_TOUT = 'Combien de cases parcourt-elle en tout ?';
  const PIERRE = 'Quel nombre se cache sous la pierre ?';
  const SUR_PLACE = '« Tourner » se fait <b>sur place</b>.';
  const UN_TOUR = 'Ça, c\'est <b>un seul</b> tour de boucle.';
  const TOUTES = 'Ça, ce sont <b>toutes</b> les cases parcourues.';
  const PAR_TOUR = 'Combien de cases fait-elle en un seul tour de boucle ?';
  const INTERIEUR = 'Commence par le bloc à l\'intérieur.';
  const ARRIERE = 'Reviens en arrière : quelle est la dernière opération faite ?';
  const CHERCHE_ENTREE = y => `${y} est la <b>sortie</b>. On cherche l'entrée.`;

  Object.assign(window.DEFIS, {
    ordonner: {
      moyen: {
        D500: () => range('Range les trois blocs pour amener Pépite jusqu\'au X.', () => [av(ent(1, 4)), [parmi(COTES)], av(ent(1, 4))],
          ['Vers où Pépite regarde-t-elle au départ ?', 'Combien de cases doit-elle faire pour arriver dans la colonne du X ?']),
        D501: () => range('Range les cinq blocs pour amener Pépite jusqu\'au X.', () => [av(ent(1, 4)), [parmi(COTES)], av(ent(1, 4)), [parmi(COTES)], av(ent(1, 4))],
          ['Combien de virages y a-t-il ? Dans quel ordre ?', 'Commence par un bloc « avancer », puis cherche le premier virage.']),
        D502: () => range('Regarde bien vers où Pépite est tournée. Range les trois blocs pour l\'amener jusqu\'au X.', () => [av(ent(1, 4)), [parmi(COTES)], av(ent(1, 4))],
          ['Mets-toi à la place de Pépite : où est sa droite ?', 'Elle commence tout droit. Combien de cases avant de tourner ?'], { regards: ['haut', 'bas', 'gauche'] }),
      },
      difficile: {
        D503: () => {
          const t = parmi(COTES);
          return range('Amène Pépite jusqu\'au X sans toucher les rochers. Tu peux laisser un bloc de côté.', () => [av(ent(1, 4)), [t], av(ent(1, 4))],
            ['Suis le trajet avec ton doigt, puis choisis les virages.', 'Un seul virage suffit. Lequel la tourne vers le X ?'], { regards: REGARDS, rochers: 4, enTrop: [[autre(t)]] });
        },
        D504: () => range('Range les cinq blocs pour amener Pépite jusqu\'au X, sans toucher les rochers.', () => [av(ent(1, 4)), [parmi(COTES)], av(ent(1, 4)), [parmi(COTES)], av(ent(1, 4))],
          ['Cherche d\'abord un chemin libre, puis les blocs.', 'Elle commence tout droit. Où peut-elle tourner sans se cogner ?'], { regards: REGARDS, rochers: 5 }),
        D505: () => {
          const t = parmi(COTES);
          return range('Amène Pépite jusqu\'au X, sans toucher les rochers. Le bloc « répéter » refait tout ce qu\'il contient.', () => [repete(2, av(ent(1, 2)), [t], av(ent(1, 2)), [autre(t)])],
            ['Quel petit trajet Pépite peut-elle faire deux fois ?', 'À la fin d\'un tour de boucle, elle doit regarder comme au départ.'], { regards: REGARDS, rochers: 3 });
        },
      },
    },

    tourner: {
      moyen: {
        D506: () => {
          const d = ent(0, 3), t = parmi(COTES);
          return vers(tourne(d, t), `Sur la carte, Pépite regarde vers ${VERS[d]}, puis elle tourne à ${t}. Vers où regarde-t-elle ?`,
            ['Mets-toi à sa place : tourne la tête pour regarder comme elle.', t === 'droite' ? 'À droite, on tourne comme les aiguilles d\'une montre.' : 'À gauche, on tourne dans l\'autre sens que les aiguilles d\'une montre.'], figure('D506', d, quart(t)));
        },
        D507: () => {
          const d = ent(0, 3), [t, u] = [parmi(COTES), parmi(COTES)];
          return vers(tourne(d, t, u), `Sur la carte, Pépite regarde vers ${VERS[d]}. Elle tourne ${deux(t, u)} : vers où regarde-t-elle ?`,
            ['Fais un quart de tour à la fois.', `Après le premier, elle regarde vers ${VERS[tourne(d, t)]}.`], figure('D507', d, quart(t) + quart(u)));
        },
        D508: () => {
          const { d, e } = tire(() => ({ d: ent(0, 3), e: ent(0, 3) }), x => x.d !== x.e), t = parmi(COTES), n = t === 'droite' ? (e - d + 4) % 4 : (d - e + 4) % 4;
          return nombre(n, `Pépite regarde vers ${VERS[d]}. Elle veut regarder vers ${VERS[e]} en tournant toujours à ${t} : combien de quarts de tour lui faut-il, au minimum ?`,
            [`À ${t} : ${t === 'droite' ? 'haut, droite, bas, gauche' : 'haut, gauche, bas, droite'}, puis de nouveau haut.`, `Après un quart de tour, elle regarde vers ${VERS[tourne(d, t)]}. Continue si besoin.`],
            [[4, 'Quatre quarts de tour ramènent au <b>départ</b>.'], [4 - n, `Elle tourne toujours à <b>${t}</b>.`], [0, 'Elle doit <b>changer</b> de direction.']], figure('D508', d, n * quart(t)));
        },
      },
      difficile: {
        D509: () => {
          const d = ent(0, 3), [t, u] = [parmi(COTES), parmi(COTES)];
          return vers(tourne(d, autre(u), autre(t)), `Pépite tourne ${deux(t, u)}. Elle regarde maintenant vers ${VERS[d]} de la carte : vers où regardait-elle au départ ?`,
            ['Reviens en arrière : défais d\'abord le dernier quart de tour.', `Avant de tourner à ${u}, elle regardait vers ${VERS[tourne(d, autre(u))]}.`], figure('D509', d, -quart(t) - quart(u)));
        },
        D510: () => {
          const d = ent(0, 3), t = parmi(COTES), n = ent(5, 15);
          return vers(tourne(d, ...Array(n).fill(t)), suit([repete(n, [t])], 'Vers où regarde-t-elle à la fin ?', VERS[d]),
            ['Que se passe-t-il après quatre quarts de tour ?', 'Combien de quarts de tour reste-t-il après les tours complets ?'], figure('D510', d, n * quart(t)));
        },
        D511: () => {
          const n = tire(() => ent(1, 11), x => x % 4), t = parmi(COTES);
          const SENS = 'À droite et à gauche, on ne tourne pas dans le <b>même sens</b>.';
          return nombre(4 - n % 4, `Un robot tourne toujours à ${t}, d'un quart de tour à la fois. Combien de fois doit-il tourner, au minimum, pour remplacer ${n} quart${n > 1 ? 's' : ''} de tour à ${autre(t)} ?`,
            [`Combien de quarts de tour à ${t} remplacent un seul quart de tour à ${autre(t)} ?`, 'Quatre quarts de tour ramènent au départ : enlève les tours complets.'],
            [[3 * n, 'C\'est juste, mais on peut faire <b>moins</b> : enlève les tours complets.'], [n, SENS], [n % 4, SENS]]);
        },
      },
    },

    'prevoir-programme': {
      moyen: {
        D512: () => {
          const { a, b, t } = tire(() => ({ a: ent(2, 12), b: ent(2, 12), t: parmi(COTES) }), x => x.a !== x.b);
          return nombre(b, suit([av(a), [t], av(b)], `À la fin, de combien de cases est-elle plus ${t === 'droite' ? 'bas' : 'haut'} qu'au départ ?`),
            ['Vers où regarde-t-elle après le virage ?', 'Un seul bloc « avancer » vient après le virage.'],
            [[a, 'Ça, ce sont les cases vers la <b>droite</b>.'], [a + b, TOUTES]], CASES);
        },
        D513: () => {
          const { a, b, c, t } = tire(() => ({ a: ent(2, 12), b: ent(2, 12), c: ent(2, 12), t: parmi(COTES) }), x => x.a !== x.b);
          return nombre(a + b + c, suit([av(a), [t], av(b), [autre(t)], av(c)], EN_TOUT),
            ['« Tourner » fait-il changer de case ?', 'Ajoute les cases des trois blocs « avancer ».'],
            [[a + b + c + 2, SUR_PLACE], [a + c, `Compte aussi les cases vers le <b>${t === 'droite' ? 'bas' : 'haut'}</b>.`], [5, 'Ça, c\'est le nombre de <b>blocs</b>.']], CASES);
        },
        D514: () => {
          const { a, b, t } = tire(() => ({ a: ent(4, 15), b: ent(2, 12), t: parmi(COTES) }), x => x.b < x.a - 1 && 2 * x.b !== x.a);
          return nombre(a - b, suit([av(a), [t], [t], av(b)], 'À combien de cases de sa case de départ est-elle à la fin ?'),
            [`Après deux virages à ${t}, vers où regarde-t-elle ?`, 'Le dernier bloc la ramène vers son départ.'],
            [[a + b, 'Après un demi-tour, elle <b>revient</b> sur ses pas.'], [b, 'Ça, c\'est ce qu\'elle fait <b>au retour</b>.']], CASES);
        },
      },
      difficile: {
        D515: () => {
          const { a, b, c, t } = tire(() => ({ a: ent(2, 12), b: ent(2, 12), c: ent(2, 12), t: parmi(COTES) }), x => x.b !== x.c);
          return nombre(a + c, suit([av(a), [t], av(b), [autre(t)], av(c)], A_DROITE),
            ['Quels blocs la font aller vers la droite de la carte ?', 'Dans quelle direction regarde-t-elle après les deux virages ?'],
            [[a + b + c, `Le bloc du milieu la fait <b>${t === 'droite' ? 'descendre' : 'monter'}</b>.`], [a, 'Après les deux virages, elle repart vers la <b>droite</b>.'], [b, `Ça, ce sont les cases vers le <b>${t === 'droite' ? 'bas' : 'haut'}</b>.`]], CASES);
        },
        D516: () => {
          const { a, b, c, t } = tire(() => ({ a: ent(5, 15), b: ent(2, 12), c: ent(2, 12), t: parmi(COTES) }), x => x.c < x.a - 1);
          return nombre(a - c, suit([av(a), [t], av(b), [t], av(c)], A_DROITE),
            ['Vers où regarde-t-elle après le second virage ?', 'Le dernier bloc la fait revenir vers la gauche de la carte.'],
            [[a + c, 'Après les deux virages, elle regarde vers la <b>gauche</b>.'], [a, 'Le dernier bloc la fait <b>revenir</b>.'], [b, `Ça, ce sont les cases vers le <b>${t === 'droite' ? 'bas' : 'haut'}</b>.`]], CASES);
        },
        D517: () => {
          const d = ent(2, 12), b = ent(2, 12), t = parmi(COTES), revenue = `Elle est <b>revenue</b> de ${b} cases : elle était allée plus loin.`;
          return nombre(d + b, suit([entoure(av('💎')), [t], [t], av(b)], `Elle arrive ${d} cases à droite de son départ. ${PIERRE}`),
            ['Le dernier bloc la fait-il avancer ou revenir ?', 'Reviens en arrière depuis la fin du programme.'],
            [[d, revenue], ...(d === b ? [] : [[Math.abs(d - b), revenue]])]);
        },
      },
    },

    repeter: {
      moyen: {
        D518: () => {
          const n = ent(3, 12), a = ent(2, 9);
          return nombre(n * a, suit([repete(n, av(a))], EN_TOUT),
            ['Combien de fois « avancer » est-il exécuté ?', `Chaque tour de boucle fait ${a} cases.`],
            [[n + a, `« Avancer de ${a} » se fait <b>${n} fois</b>.`], [a, 'Le bloc est dans une <b>boucle</b>.']], CASES);
        },
        D519: () => {
          const { n, a, b } = tire(() => ({ n: ent(3, 9), a: ent(2, 9), b: ent(2, 9) }), x => x.a !== x.b);
          return nombre(n * a + b, suit([repete(n, av(a)), av(b)], EN_TOUT),
            ['Que fait la boucle toute seule ? Et après ?', `La boucle fait ${n * a} cases. Le dernier bloc se fait une seule fois.`],
            [[n * (a + b), `« Avancer de ${b} » est <b>après</b> la boucle.`], [n * a, 'Il reste un bloc <b>après</b> la boucle.'], [a + b, `La boucle se fait <b>${n} fois</b>.`]], CASES);
        },
        D520: () => {
          const { n, a, b } = tire(() => ({ n: ent(3, 9), a: ent(2, 9), b: ent(2, 9) }), x => x.a !== x.b);
          return nombre(n * (a + b), suit([repete(n, av(a), av(b))], EN_TOUT),
            [PAR_TOUR, `Un tour fait ${a + b} cases. Combien de tours y a-t-il ?`],
            [[n * a + b, 'Les <b>deux</b> blocs sont dans la boucle.'], [a + b, UN_TOUR]], CASES);
        },
      },
      difficile: {
        D521: () => {
          const a = ent(2, 9), n = ent(3, 12), t = n * a;
          return nombre(n, suit([entoure(repete('💎', av(a)))], `Elle parcourt ${t} cases en tout. ${PIERRE}`),
            [PAR_TOUR, `Combien de fois ${a} dans ${t} ?`],
            [[t - a, `La boucle <b>multiplie</b> : cherche combien de fois ${a} dans ${t}.`], [t * a, `${t}, c'est déjà le <b>total</b>.`]]);
        },
        D522: () => {
          const { a, b, n } = tire(() => ({ a: ent(2, 9), b: ent(2, 9), n: ent(3, 10) }), x => x.a !== x.b), t = n * a + b;
          return nombre(n, suit([entoure(repete('💎', av(a))), av(b)], `Elle parcourt ${t} cases en tout. ${PIERRE}`),
            ['Enlève d\'abord ce qui se passe après la boucle.', `La boucle fait ${t - b} cases, et ${a} cases à chaque tour.`],
            [[t - b, 'Ça, ce sont les <b>cases</b> faites par la boucle.'], [t / a, 'Enlève d\'abord le bloc qui est <b>après</b> la boucle.'], [t / (a + b), `« Avancer de ${b} » est <b>après</b> la boucle : il se fait une fois.`]]);
        },
        D523: () => {
          const { n, a, m, b } = tire(() => ({ n: ent(2, 9), a: ent(2, 9), m: ent(2, 9), b: ent(2, 9) }), x => x.n !== x.m && x.a !== x.b);
          return nombre(n * a + m * b, suit([repete(n, av(a)), repete(m, av(b))], EN_TOUT),
            ['Calcule chaque boucle séparément.', `La première boucle fait ${n * a} cases. Et la seconde ?`],
            [[(n + m) * (a + b), 'Chaque boucle a son <b>propre</b> bloc.'], [n * a, 'Il y a une <b>seconde</b> boucle.'], [m * b, 'N\'oublie pas la <b>première</b> boucle.']], CASES);
        },
      },
    },

    'repeter-sequence': {
      moyen: {
        D524: () => {
          const { n, a, b, t } = tire(() => ({ n: ent(3, 9), a: ent(2, 9), b: ent(2, 9), t: parmi(COTES) }), x => x.a !== x.b);
          return nombre(n * a, suit([repete(n, av(a), [t], av(b), [autre(t)])], A_DROITE),
            ['Suis un seul tour de boucle. Vers où regarde-t-elle à la fin du tour ?', `À chaque tour, elle va ${a} cases vers la droite.`],
            [[n * b, `Ça, ce sont les cases vers le <b>${t === 'droite' ? 'bas' : 'haut'}</b>.`], [a, UN_TOUR], [n * (a + b), TOUTES]], CASES);
        },
        D525: () => {
          const { n, a, b, t } = tire(() => ({ n: ent(3, 9), a: ent(2, 9), b: ent(2, 9), t: parmi(COTES) }), x => x.a !== x.b);
          return nombre(n * (a + b), suit([repete(n, av(a), [t], av(b), [autre(t)])], EN_TOUT),
            [PAR_TOUR, `Un tour fait ${a + b} cases. Combien de tours y a-t-il ?`],
            [[a + b, UN_TOUR], [n * a, `Compte aussi les cases vers le <b>${t === 'droite' ? 'bas' : 'haut'}</b>.`], [n * (a + b + 2), SUR_PLACE]], CASES);
        },
        D526: () => {
          const a = ent(3, 25);
          return nombre(4 * a, suit([repete(4, av(a), [parmi(COTES)])], EN_TOUT),
            ['Quelle figure dessine-t-elle ?', `C'est un carré. Chaque côté mesure ${a} cases.`],
            [[a, 'Le bloc est dans une <b>boucle</b>.'], [0, 'Elle revient au départ, mais on demande les cases <b>parcourues</b>.'], [a * a, 'Ça, c\'est une <b>aire</b>. On demande la longueur du trajet.']], CASES);
        },
      },
      difficile: {
        D527: () => {
          const { n, a, b } = tire(() => ({ n: ent(3, 9), a: ent(4, 12), b: ent(2, 9) }), x => x.b < x.a && 2 * x.b !== x.a), t = parmi(COTES);
          return nombre(n * (a - b), suit([repete(n, av(a), [t], [t], av(b), [t], [t])], A_DROITE),
            ['Que fait-elle pendant un seul tour de boucle ?', `Elle avance de ${a}, puis elle revient de ${b}, et cela ${n} fois.`],
            [[n * (a + b), 'Au milieu du tour, elle fait <b>demi-tour</b>.'], [a - b, UN_TOUR], [n * a - b, 'Elle revient en arrière à <b>chaque</b> tour.']], CASES);
        },
        D528: () => {
          const { n, a, b, t } = tire(() => ({ n: ent(3, 9), a: ent(2, 9), b: ent(2, 9), t: parmi(COTES) }), x => x.a !== x.b), bas = t === 'droite';
          return nombre(n * b, suit([entoure(repete('💎', av(a), [t], av(b), [autre(t)]))], `Elle arrive ${n * a} cases plus à droite que son départ. De combien de cases est-elle ${bas ? 'descendue' : 'montée'} ?`),
            ['Combien de tours de boucle fait-elle ?', `À chaque tour, elle va ${a} cases vers la droite et ${bas ? 'descend' : 'monte'} de ${b} cases.`],
            [[n, 'Ça, c\'est le nombre de <b>tours</b>.'], [b, 'Ça, c\'est pour <b>un seul</b> tour.'], [n * a, `Elle ne ${bas ? 'descend' : 'monte'} pas <b>autant</b> qu'elle va à droite.`]], CASES);
        },
        D529: () => {
          const { a, b } = tire(() => ({ a: ent(3, 15), b: ent(2, 15) }), x => x.a !== x.b), t = parmi(COTES), total = 2 * (a + b);
          return nombre(b, suit([repete(2, av(a), [t], entoure(av('💎')), [t])], `Elle parcourt ${total} cases et revient à son départ. ${PIERRE}`),
            [PAR_TOUR, `Un seul tour fait ${a + b} cases.`],
            [[total - a, 'La boucle se fait <b>2 fois</b>.'], [total - 2 * a, 'Il reste à partager entre les <b>deux</b> tours.'], [a + b, `Un tour de boucle contient aussi « avancer de <b>${a}</b> ».`]]);
        },
      },
    },

    'modifier-programme': {
      moyen: {
        D530: () => {
          const { n, a, m } = tire(() => ({ n: ent(3, 12), a: ent(2, 9), m: ent(3, 12) }), x => x.n !== x.m && x.n + x.m !== x.a);
          return nombre(m * a, suit([entoure(repete(n, av(a)))], `On remplace le nombre de répétitions, ${n}, par ${m}. Combien de cases parcourt-elle maintenant ?`),
            ['Que contient la boucle ?', `La boucle se fait maintenant ${m} fois.`],
            [[n * a, 'Ça, c\'était <b>avant</b> le changement.'], [m * n, `Le ${n} a <b>disparu</b> : il est remplacé.`], [(n + m) * a, `Le ${m} <b>remplace</b> le ${n}, il ne s'ajoute pas.`]], CASES);
        },
        D531: () => {
          const n = ent(3, 12), a = ent(2, 8), e = ent(1, 6), c = a + e;
          return nombre(n * e, suit([repete(n, entoure(av(a)))], `On remplace « avancer de ${a} » par « avancer de ${c} ». Combien de cases de plus parcourt-elle ?`),
            ['Combien de cases de plus à chaque tour de boucle ?', `La boucle se fait toujours ${n} fois.`],
            [[e, 'Ça, c\'est pour <b>un seul</b> tour.'], [n * c, 'Ça, c\'est le <b>nouveau total</b>. On demande la différence.']], CASES);
        },
        D532: () => {
          const { a, b, c, r, t } = tire(() => ({ a: ent(2, 9), b: ent(2, 9), c: ent(2, 9), r: ent(2, 12), t: parmi(COTES) }), x => distincts(x.a, x.b, x.c) && x.r !== x.a), arrivee = r + c;
          return nombre(r, suit([entoure(av(a)), [t], av(b), [autre(t)], av(c)], `Pour arriver ${arrivee} cases plus à droite qu'au départ, par quel nombre faut-il remplacer le ${a} ?`),
            ['Quels blocs la font aller vers la droite ?', `Le dernier bloc fait déjà ${c} cases vers la droite.`],
            [[arrivee, 'Le <b>dernier</b> bloc aussi la fait aller vers la droite.'], [arrivee - a - c, `Le nouveau nombre <b>remplace</b> le ${a}.`], [arrivee - a, `Le nouveau nombre <b>remplace</b> le ${a}.`], [arrivee - b, `« Avancer de ${b} » la fait <b>${t === 'droite' ? 'descendre' : 'monter'}</b>.`]]);
        },
      },
      difficile: {
        D533: () => {
          const { n, a, c } = tire(() => ({ n: ent(3, 10), a: ent(2, 9), c: ent(2, 12) }), x => x.a !== x.c && x.a !== x.n), t = n * c;
          return nombre(c, suit([repete(n, entoure(av(a)))], `Le trésor est à ${t} cases devant elle. On garde les ${n} répétitions : par quel nombre faut-il remplacer le ${a} ?`),
            [`Les ${t} cases se partagent entre combien de tours ?`, `${n} fois le nouveau nombre doit faire ${t}.`],
            [[t, `« Avancer » se fait <b>${n} fois</b>.`], [t / a, `C'est le ${a} qu'on remplace, pas le <b>${n}</b>.`], [t - n * a, 'Ça, ce sont les cases qui <b>manquent</b> en tout.']]);
        },
        D534: () => {
          const { a, c } = tire(() => ({ a: ent(2, 9), c: ent(3, 25) }), x => x.a !== x.c && x.a !== 4), t = 4 * c;
          return nombre(c, suit([repete(4, entoure(av(a)), [parmi(COTES)])], `On veut qu'elle parcoure ${t} cases en tout. Par quel nombre faut-il remplacer le ${a} ?`),
            ['Quelle figure dessine-t-elle ?', `Les ${t} cases se partagent entre les quatre côtés du carré.`],
            [[t, '« Avancer » se fait <b>4 fois</b>.'], [t / 2, 'Un carré a <b>quatre</b> côtés.'], [t - 4 * a, 'Ça, c\'est la <b>différence</b> avec l\'ancien trajet.']]);
        },
        D535: () => {
          const { n, a, b, e, t } = tire(() => ({ n: ent(3, 9), a: ent(2, 9), b: ent(2, 9), e: ent(2, 12), t: parmi(COTES) }), x => distincts(x.n, x.a, x.b) && x.b !== x.e), total = n * e, haut = t === 'gauche';
          return nombre(e, suit([repete(n, av(a), [t], entoure(av(b)), [autre(t)])], `Pour arriver ${total} cases plus ${haut ? 'haut' : 'bas'} qu'au départ, par quel nombre faut-il remplacer le ${b} ?`),
            [`Quel bloc la fait ${haut ? 'monter' : 'descendre'} ?`, `De combien doit-elle ${haut ? 'monter' : 'descendre'} à chaque tour ? Il y a ${n} tours.`],
            [[total, `Elle ${haut ? 'monte' : 'descend'} à <b>chaque</b> tour de boucle.`], [total - n * b, 'Ça, ce sont les cases qui <b>manquent</b> en tout.'], [total / a, `« Avancer de ${a} » la fait aller vers la <b>droite</b>.`]]);
        },
      },
    },

    'entree-sortie': {
      moyen: {
        D536: () => {
          const { a, b, x } = tire(() => ({ a: ent(2, 9), b: ent(2, 15), x: ent(3, 12) }), v => v.a !== v.b && v.x !== v.a);
          return nombre(x * a + b, machine(`( ( réponse × ${a} ) + ${b} )`, `Zoé tape ${x}. Quelle est la sortie ?`),
            ['Remplace « réponse » par le nombre tapé.', `Le bloc à l'intérieur vaut ${x * a}.`],
            [[x * (a + b), 'Le bloc à l\'intérieur, c\'est la <b>multiplication</b>.'], [x * a, `Il reste à <b>ajouter ${b}</b>.`], [x, `${x}, c'est l'<b>entrée</b>.`]]);
        },
        D537: () => {
          const { a, x } = tire(() => ({ a: ent(2, 9), x: ent(3, 12) }), v => v.a !== v.x), y = a * x, entree = parmi([true, false]);
          return nombre(entree ? x : y, machine(`( réponse × ${a} )`, `Zoé tape ${x} et la machine affiche ${y}. Quelle est ${entree ? 'l\'entrée' : 'la sortie'} du programme ?`),
            [entree ? 'L\'entrée, c\'est ce qu\'on donne à la machine.' : 'La sortie, c\'est ce que la machine donne.', `Zoé donne un nombre, la machine en rend un autre. Lequel est ${entree ? 'l\'entrée' : 'la sortie'} ?`],
            [entree ? [y, 'Ça, c\'est la <b>sortie</b> : le nombre affiché.'] : [x, 'Ça, c\'est l\'<b>entrée</b> : le nombre tapé.'], [a, `Le ${a} est déjà <b>dans</b> le programme.`], [y * a, `${y} est déjà <b>calculé</b> par la machine.`]]);
        },
        D538: () => {
          const { a, b, x } = tire(() => ({ a: ent(2, 9), b: ent(2, 9), x: ent(5, 20) }), v => v.x > v.a + 1 && v.a !== v.b);
          return nombre((x - a) * b, machine(`( ( réponse − ${a} ) × ${b} )`, `Zoé tape ${x}. Quelle est la sortie ?`),
            ['Quel bloc est à l\'intérieur ?', `Le bloc à l'intérieur vaut ${x - a}.`],
            [[x - a * b, 'Commence par le bloc <b>à l\'intérieur</b>.'], [x * b - a, `On enlève ${a} <b>avant</b> de multiplier.`], [x - a, 'Il reste une <b>multiplication</b>.']], { touches: '-' });
        },
      },
      difficile: {
        D539: () => {
          const a = ent(2, 9), b = ent(2, 15), x = ent(2, 12), y = a * x + b;
          return nombre(x, machine(`( ( réponse × ${a} ) + ${b} )`, `La machine affiche ${y}. Quel nombre Zoé a-t-elle tapé ?`),
            [ARRIERE, `Avant d'ajouter ${b}, le calcul valait ${y - b}.`],
            [[y - b, 'Il reste encore à <b>défaire</b> la multiplication.'], [y * a + b, CHERCHE_ENTREE(y)], [y / a - b, 'Défais d\'abord la <b>dernière</b> opération : l\'addition.']]);
        },
        D540: () => {
          const a = ent(2, 12), b = ent(2, 9), x = ent(2, 12), y = (x + a) * b;
          return nombre(x, machine(`( ( réponse + ${a} ) × ${b} )`, `La machine affiche ${y}. Quel nombre Zoé a-t-elle tapé ?`),
            [ARRIERE, `Avant de multiplier par ${b}, le calcul valait ${y / b}.`],
            [[y / b, 'Il reste encore à <b>défaire</b> l\'addition.'], [(y - a) / b, 'Défais d\'abord la <b>dernière</b> opération : la multiplication.'], [(y + a) * b, CHERCHE_ENTREE(y)]]);
        },
        D541: () => {
          const { a, b, x } = tire(() => ({ a: ent(2, 5), b: ent(1, 9), x: ent(1, 9) }), v => v.x * v.a + v.b <= 25), s = x * a + b;
          return nombre(s * a + b, machine(`( ( réponse × ${a} ) + ${b} )`, `Zoé tape ${x}. Elle relance le programme et tape le nombre affiché : quelle est la nouvelle sortie ?`),
            ['Trouve d\'abord la première sortie.', `La première sortie est ${s}. Elle devient la nouvelle entrée.`],
            [[s, 'Ça, c\'est la <b>première</b> sortie.'], [2 * s, 'La seconde fois, on tape le nombre <b>affiché</b>.'], [x * a * a + b, `Au premier passage aussi, on <b>ajoute ${b}</b>.`]]);
        },
      },
    },

    'expression-blocs': {
      moyen: {
        D542: () => {
          const { a, b, c } = tire(() => ({ a: ent(2, 12), b: ent(2, 12), c: ent(2, 9) }), x => x.a !== x.b);
          return nombre((a + b) * c, vaut(`( ( ${a} + ${b} ) × ${c} )`),
            [INTERIEUR, `Il reste ${a + b} × ${c}.`],
            [[a + b * c, `Le bloc <b>${a} + ${b}</b> se calcule en premier.`], [a + b + c, 'Le grand bloc est une <b>multiplication</b>.']]);
        },
        D543: () => {
          const { a, b, c } = tire(() => ({ a: ent(2, 15), b: ent(2, 9), c: ent(2, 9) }), x => x.b !== x.c);
          return nombre(a + b * c, vaut(`( ${a} + ( ${b} × ${c} ) )`),
            [INTERIEUR, `Il reste ${a} + ${b * c}.`],
            [[(a + b) * c, `Le bloc à l'intérieur, c'est <b>${b} × ${c}</b>.`], [b * c, `Il reste à <b>ajouter ${a}</b>.`]]);
        },
        D544: () => {
          const { a, b, c, d } = tire(() => ({ a: ent(6, 15), b: ent(2, 9), c: ent(2, 6), d: ent(1, 5) }), x => x.a > x.b + 1);
          return nombre((a - b) * (c + d), vaut(`( ( ${a} − ${b} ) × ( ${c} + ${d} ) )`),
            ['Il y a deux petits blocs. Calcule-les d\'abord.', `Il reste ${a - b} × ${c + d}.`],
            [[(a - b) * c + d, `Le bloc <b>${c} + ${d}</b> se calcule en premier.`], [a - b * (c + d), `Le bloc <b>${a} − ${b}</b> se calcule en premier.`], [a - b + c + d, 'Entre les deux petits blocs, c\'est un <b>×</b>.']]);
        },
      },
      difficile: {
        D545: () => {
          const x = ent(2, 12), b = ent(2, 12), c = ent(2, 9), y = (x + b) * c;
          return nombre(x, `Ce bloc vaut ${y}. ${PIERRE}${calculBlocs(`( ( 💎 + ${b} ) × ${c} )`).replace('💎', '<span class="pg-reponse">💎</span>')}`,
            ['Combien vaut le bloc à l\'intérieur ?', `${c} fois le bloc à l'intérieur, ça fait ${y}.`],
            [[y / c, `Ça, c'est le bloc à l'<b>intérieur</b>, avec le + ${b}.`], [y - b - c, 'Le grand bloc est une <b>multiplication</b>.'], [y - b * c, `C'est <b>presque</b> ça : il reste ${c} fois la pierre.`]]);
        },
        D546: () => {
          const { a, b } = tire(() => ({ a: ent(5, 20), b: ent(2, 15) }), x => x.b < x.a && x.a * x.b !== 2 * (x.a + x.b));
          return choix(calculBlocs(`( 2 × ( ${a} + ${b} ) )`), [`( ( 2 × ${a} ) + ${b} )`, `( ${a} × ${b} )`, `( ${a} + ${b} )`].map(calculBlocs),
            `Un rectangle mesure ${a} m sur ${b} m. Quel bloc calcule son périmètre ?`,
            ['Un rectangle a deux longueurs et deux largeurs.', `Le périmètre vaut ${2 * (a + b)} m. Calcule la valeur de chaque bloc.`]);
        },
        D547: () => {
          const { a, b, c, d } = tire(() => ({ a: ent(2, 9), b: ent(2, 9), c: ent(2, 9), d: ent(2, 9) }), x => x.a !== x.b && x.c !== x.d);
          return nombre((a + b) * c - d, vaut(`( ( ( ${a} + ${b} ) × ${c} ) − ${d} )`),
            ['Va du bloc le plus à l\'intérieur vers l\'extérieur.', `Le plus petit bloc vaut ${a + b}. Multiplie-le par ${c}, puis continue.`],
            [[a + b * c - d, `Le bloc <b>${a} + ${b}</b> se calcule en premier.`], ...(c > d ? [[(a + b) * (c - d), `On multiplie par ${c} <b>avant</b> d'enlever ${d}.`]] : []), [(a + b) * c, `Il reste à <b>enlever ${d}</b>.`]]);
        },
      },
    },
  });
})();
