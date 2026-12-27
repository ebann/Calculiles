/* Les programmes de Pépite : les exécuter (sans rien dessiner), chercher ceux qui marchent, et les écrire en blocs.
   Un fichier commun aux questions, aux défis et au type « blocs » : il se charge avant levels.js.

   Un programme est une liste d'instructions :
     ['avance', 3]   ['droite']   ['gauche']   ['repete', 4, [ … ]]
     et, seulement pour être lues : ['demande', 'Combien de lampes ?']   ['dire', '( réponse × 2 )']
   Un nombre peut être caché : '?' (à régler) ou n'importe quel signe, comme '💎'.
   Sur la grille, [0, 0] est la case en haut à gauche ; x grandit vers la droite, y vers le bas. */
(() => {
  'use strict';
  const REGARDS = ['haut', 'droite', 'bas', 'gauche'], VERS = [[0, -1], [1, 0], [0, 1], [-1, 0]];

  /* ---------- exécuter ----------
     q : { l, h, depart: [x, y, regard], rochers, tresor }, comme une question « blocs ». Sans l ni h, la grille n'a pas de bord.
     → { x, y, regard, cases, choc, passe, reussi, pas }
     cases : le nombre de cases parcourues. choc : la place du bloc où Pépite se cogne, ou null (le programme s'arrête là).
     passe : elle a touché le X. reussi : elle finit sur le X, sans choc.
     pas : ce qui se passe, dans l'ordre : { bloc, x, y, regard, angle, tour, choc }, un par case ou par quart de tour.
     bloc : sa place dans le programme, [2], ou [0, 1] dans une boucle. angle : 0 vers la droite, sans jamais repasser par 0
     d'un coup (pour l'animer). tour : le tour de boucle, à partir de 1. fois : le rang de l'instruction exécutée. */
  function simule({ l, h, depart = [0, 0, 'droite'], rochers = [], tresor }, programme, garder = true) {
    let [x, y] = depart, vers = REGARDS.indexOf(depart[2]), angle = (vers - 1) * 90, cases = 0, choc = null, passe = false, fois = 0;
    const pas = [], bute = (a, b) => (l !== undefined && (a < 0 || b < 0 || a >= l || b >= h)) || rochers.some(r => r[0] === a && r[1] === b);
    const surX = () => !!tresor && x === tresor[0] && y === tresor[1];
    const note = (bloc, tour, plus) => { if (garder) pas.push({ bloc, x, y, regard: REGARDS[vers], angle, tour, fois, ...plus }); };
    function suivre(liste, dans, tour) {
      for (let i = 0; i < liste.length && !choc; i++) {
        const [nom, n, contenu] = liste[i], bloc = [...dans, i];
        if (nom === 'repete') { for (let t = 1; t <= n && !choc; t++) suivre(contenu, bloc, t); continue; }
        if (nom !== 'avance' && nom !== 'droite' && nom !== 'gauche') continue;
        fois++;
        if (nom !== 'avance') {
          const sens = nom === 'droite' ? 1 : -1;
          vers = (vers + sens + 4) % 4;
          angle += sens * 90;
          note(bloc, tour);
          continue;
        }
        for (let k = 0; k < n; k++) {
          const a = x + VERS[vers][0], b = y + VERS[vers][1];
          if (bute(a, b)) { choc = bloc; note(bloc, tour, { choc: true }); break; }
          x = a; y = b; cases++;
          if (surX()) passe = true;
          note(bloc, tour);
        }
      }
    }
    suivre(programme, []);
    return { x, y, regard: REGARDS[vers], cases, choc, passe, reussi: !choc && surX(), pas };
  }

  // le programme où chaque '?' est remplacé, dans l'ordre, par un des nombres
  function regle(programme, nombres) {
    const reste = [...nombres], un = ([nom, n, contenu]) => {
      const m = n === '?' ? reste.shift() : n;
      return contenu ? [nom, m, contenu.map(un)] : n === undefined ? [nom] : [nom, m];
    };
    return programme.map(un);
  }
  const inconnues = programme => programme.reduce((s, [, n, contenu]) => s + (n === '?') + (contenu ? inconnues(contenu) : 0), 0);

  /* ---------- chercher tout ce qui marche ----------
     ranger : la liste des programmes justes que la réserve permet d'écrire, du plus court au plus long.
     regler : la liste des réglages justes, chaque nombre allant de 1 à 9 ([[4, 3]] : 4 dans le premier '?', 3 dans le second).
     prevoir : la case d'arrivée, seule dans sa liste ([[4, 3]]), ou [] si le programme se cogne. */
  function solutions(q) {
    const juste = p => simule(q, p, false).reussi;
    if (q.mode === 'prevoir') { const { x, y, choc } = simule(q, q.programme, false); return choc ? [] : [[x, y]]; }
    if (q.mode === 'regler') {
      const n = inconnues(q.programme), un = [1, 2, 3, 4, 5, 6, 7, 8, 9];
      return (n === 1 ? un.map(a => [a]) : n === 2 ? un.flatMap(a => un.map(b => [a, b])) : []).filter(r => juste(regle(q.programme, r)));
    }
    const boucle = q.reserve.find(([nom]) => nom === 'repete'), simples = q.reserve.filter(b => b !== boucle), trouves = [];
    // tous les rangements des blocs simples, sans en refaire un quand deux blocs sont pareils
    (function ranger(suite, reste) {
      if (suite.length) {
        if (juste(suite)) trouves.push(suite);
        if (boucle) for (let a = 0; a < suite.length; a++) for (let b = a + 1; b <= suite.length; b++) {
          const p = [...suite.slice(0, a), ['repete', boucle[1], suite.slice(a, b)], ...suite.slice(b)];
          if (juste(p)) trouves.push(p);
        }
      }
      const vus = new Set();
      reste.forEach((b, k) => { if (!vus.has(String(b))) { vus.add(String(b)); ranger([...suite, b], reste.filter((_, i) => i !== k)); } });
    })([], simples);
    const taille = p => p.reduce((s, b) => s + 1 + (b[2] ? b[2].length : 0), 0);
    return trouves.sort((a, b) => taille(a) - taille(b));
  }

  /* ---------- la grille ----------
     Où tombent les choses dans le dessin du type « blocs », en unités de son viewBox : px(x) et py(y) rendent le CENTRE d'une case.
     Un bandeau de haut unités, au-dessus de la grille, est libre pour un décor. */
  const PAS = 48, MARGE = 6, HAUT = 36;
  const repere = ({ l, h }) => ({ pas: PAS, marge: MARGE, haut: HAUT, largeur: l * PAS + 2 * MARGE, hauteur: h * PAS + HAUT + MARGE,
    px: x => MARGE + (x + .5) * PAS, py: y => HAUT + (y + .5) * PAS });

  /* ---------- écrire ---------- */
  const trait = (d, plus = '') => `<svg class="pg-icone" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${plus}</svg>`;
  const pied = (x, y) => `<g transform="translate(${x} ${y}) rotate(8)" fill="currentColor"><ellipse rx="3.4" ry="4.6"/><ellipse cx=".4" cy="7.4" rx="2.4" ry="2"/></g>`;
  const ICONES = {
    avance: `<svg class="pg-icone" viewBox="0 0 24 24" aria-hidden="true">${pied(16.5, 6)}${pied(7.5, 12.5)}</svg>`,
    droite: trait('M6 21V13Q6 8 11 8H20M15 3L20 8L15 13'),
    gauche: trait('M18 21V13Q18 8 13 8H4M9 3L4 8L9 13'),
    repete: trait('M19.500 8A8.5 8.5 0 1 0 20.500 13M20 2.500V8H14.500'),
    demande: trait('M4 5H20V16H12L7 21V16H4ZM9 10.500H15'),
    dire: trait('M4 5H20V16H12L7 21V16H4ZM9 10.500H15'),
  };
  const fois = n => `${n}\u00a0fois`;
  // les deux morceaux d'un bloc : ['avancer', 'de 3'], ['tourner', 'à droite'], ['répéter', '4 fois']
  const mots = ([nom, n]) => ({ avance: ['avancer', `de\u00a0${n}`], droite: ['tourner', 'à\u00a0droite'], gauche: ['tourner', 'à\u00a0gauche'], repete: ['répéter', fois(n)] }[nom]);
  const lu = t => `<span class="pg-lu">${t}</span>`;      // pour les lecteurs d'écran seulement

  // un calcul en blocs emboités : '( ( réponse × 2 ) + 1 )'. Le bloc du dehors est vert, celui qu'il contient est bleu, puis on recommence.
  // Les parenthèses ne se voient pas : ce sont les blocs qui les remplacent. Un lecteur d'écran les lit.
  function emboite(s) {
    const signes = s.trim().split(/\s+/);
    let rang = 0;
    const suite = signes.map(t => t === '(' ? `<span class="pg-calcul pg-${rang++ % 2 ? 'dedans' : 'dehors'}">${lu('( ')}` : t === ')' ? (rang--, `${lu(' )')}</span>`)
      : t === 'réponse' ? '<span class="pg-reponse">réponse</span>' : /^[+−×÷-]$/.test(t) ? `<span class="pg-signe"> ${t.replace('-', '−')} </span>` : t).join('');
    if (rang) throw new Error(`Bloc de calcul mal fermé : ${s}`);
    return suite;
  }
  const calcul = s => `<span class="prog">${emboite(s)}</span>`;

  /* Un programme en blocs colorés, à mettre dans un énoncé, un indice ou un choix. C'est du vrai texte : « avancer de 4 ; tourner à gauche ».
     'entoure' à la fin d'une instruction entoure son nombre : ['avance', 3, 'entoure'], ['repete', 4, [ … ], 'entoure']. */
  function prog(programme) {
    const bloc = b => {
      const [nom, n, contenu] = b, ouvre = `<span class="pg-bloc pg-${nom}">${ICONES[nom]}`;
      if (nom === 'demande') return `${ouvre}<span>demander «\u00a0${n.replace(/ (?=[?!:;])/g, '\u00a0')}\u00a0» et\u00a0attendre</span></span>`;
      if (nom === 'dire') return `${ouvre}<span class="pg-mot">dire</span> ${emboite(n)}</span>`;
      const [debut, suite] = mots(b), entoure = b[b.length - 1] === 'entoure';
      const titre = `${ouvre}<span>${debut}\u00a0${entoure ? suite.replace(String(n), `<b class="pg-entoure">${n}</b>`) : suite}</span></span>`;
      return nom === 'repete' ? `<span class="pg-boucle">${titre}${lu(' ( ')}${liste(contenu)}${lu(' )')}</span>` : titre;
    };
    const liste = blocs => blocs.map(bloc).join(lu(' ; '));
    return `<span class="prog">${liste(programme)}</span>`;
  }

  // Pépite vue de dessus, centrée sur (0, 0), environ 40 de large, tournée vers la droite : la pointe du chapeau montre où elle regarde
  const PEPITE = `<ellipse class="bc-pied" cx="4" cy="-12" rx="6" ry="4" fill="#a8690a"/><ellipse class="bc-pied" cx="4" cy="12" rx="6" ry="4" fill="#a8690a"/>
    <path d="M-15 -6L-10 -14L2 -16L12 -11L16 0L12 11L2 16L-10 14L-15 6L-17 0Z" fill="#ffd21f" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="M-15 -6L-10 -14L2 -16L12 -11L16 0L12 11L2 16L-10 14L-15 6L-17 0Z" fill="#ffd21f" stroke="#a8690a" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M-15 6L-10 14L2 16L12 11L4 9L-8 8Z" fill="#f0a020"/><path d="M-10 -14L2 -16L6 -11L-7 -10Z" fill="#fff3a3"/>
    <g fill="#3a1d4d"><circle cx="9" cy="-8" r="2.7"/><circle cx="9" cy="8" r="2.7"/></g><circle cx="10" cy="-9" r="1" fill="#fff"/><circle cx="10" cy="7" r="1" fill="#fff"/><circle cx="4" cy="-11.5" r="2" fill="#ff8fa8"/><circle cx="4" cy="11.5" r="2" fill="#ff8fa8"/>
    <path d="M-11 -8.5Q-14 0 -11 8.5Q8 5 24 0Q8 -5 -11 -8.5Z" fill="#ff4f97" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"/><path d="M-11 -8.5Q-14 0 -11 8.5Q8 5 24 0Q8 -5 -11 -8.5Z" fill="#ff4f97" stroke="#a81f5e" stroke-width="1.6" stroke-linejoin="round"/><path d="M-4 -7.500Q-6.500 0 -4 7.500L1 6.400Q-1 0 1 -6.400Z" fill="#ffd9e8"/><circle cx="24" cy="0" r="3" fill="#fff" stroke="#a81f5e" stroke-width="1.4"/>`;

  window.blocs = { REGARDS, simule, regle, inconnues, solutions, repere, mots, ICONES, PEPITE, prog, calcul };
})();
