/* Les illustrations du Marché des Proportions : des étals, des fruits et des tissus, au bord d'un port.
   Elles complètent la table de dessins.js et suivent ses règles : un dessin montre la situation, jamais la réponse.
   Leur style est dans dessins/proportions.css. Classes de fin (« gagne »), avec --k pour l'ordre :
   ds-pose apparaît, ds-va se déplace de (--x, --y), ds-part glisse et s'efface, ds-avance traverse le dessin. */
(() => {
  const { table, aides: { E, txt, etiquette, avant, apres, piece } } = window.DESSINS;
  const BOIS = '#c9803f', CLAIR = '#e3a05c', CREME = '#fff6dc', BLEU = '#2f86e0', ROSE = '#e0457b', OR = '#ffd23f', VERT = '#17774a', ARDOISE = '#35505a', FEUILLE = '#3dbb66';

  const suite = (n, f) => Array.from({ length: n }, (_, k) => f(k)).join('');
  const pose = (k, t) => `<g class="ds-pose" style="--k:${k}">${t}</g>`;
  const va = (k, x, y, t) => `<g class="ds-va" style="--k:${k};--x:${x}px;--y:${y}px">${t}</g>`;
  const en = (x, y, s, t) => `<g transform="translate(${x} ${y}) scale(${s})">${t}</g>`;

  // un prix caché avant la réponse
  const prix = (x, y, t, l = 60) => avant(etiquette(x, y, '?', l)) + apres(etiquette(x, y, t, l));
  const planche = (x, y, l, h = 9) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" rx="3" fill="${BOIS}" stroke="${E}" stroke-width="2"/><path d="M${x + 5} ${y + 3} H${x + l - 5}" stroke="${CLAIR}" stroke-width="2" stroke-linecap="round"/>`;
  // une toile rayée, avec ses festons ; (x, y) est son coin en haut à gauche
  const auvent = (x, y, l, h, c, n = 6) => {
    const p = l / n, d = 5;
    return suite(n, k => `<path d="M${(x + d + k * (l - 2 * d) / n).toFixed(1)} ${y} h${((l - 2 * d) / n).toFixed(1)} L${(x + (k + 1) * p).toFixed(1)} ${y + h} a${(p / 2).toFixed(1)} ${(p / 2.4).toFixed(1)} 0 0 1 ${(-p).toFixed(1)} 0Z" fill="${k % 2 ? '#fff' : c}" stroke="${E}" stroke-width="1.5" stroke-linejoin="round"/>`);
  };
  const ardoise = (x, y, l, h) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" rx="5" fill="${ARDOISE}" stroke="${BOIS}" stroke-width="5"/><rect x="${x - 2.5}" y="${y - 2.5}" width="${l + 5}" height="${h + 5}" rx="7" fill="none" stroke="${E}" stroke-width="1.5"/>`;
  const fleche = (x, y, l = 14) => `<path d="M${x} ${y} h${l} m-6 -6 l6 6 l-6 6" stroke="${E}" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  // une accolade plate au-dessus d'une longueur
  const mesure = (x1, x2, y) => `<path d="M${x1} ${y + 6} V${y} H${x2} V${y + 6}" stroke="${E}" stroke-width="2.5" fill="none"/>`;

  // les fruits font 20 de large
  const pomme = (x, y, s = 1) => en(x, y, s, `<path d="M0 -6 Q-10 -10 -10 1 Q-9 10 -3 10 Q0 9 3 10 Q9 10 10 1 Q10 -10 0 -6Z" fill="#e8483a" stroke="#8f1f1a" stroke-width="1.6"/><path d="M0 -6 Q0 -10 2 -12" stroke="${E}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M2 -9 Q6 -14 11 -11 Q8 -7 2 -9Z" fill="${FEUILLE}"/><path d="M-6 -3 Q-7 0 -6 3" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>`);
  const mangue = (x, y, s = 1) => en(x, y, s, `<path d="M-7 -5 Q-1 -11 5 -8 Q11 -4 9 3 Q6 10 -2 9 Q-11 8 -10 1 Q-10 -3 -7 -5Z" fill="#ffab2e" stroke="#a85f12" stroke-width="1.6"/><path d="M5 -8 Q11 -4 9 3 Q7 7 3 8.5 Q8 0 1 -9Z" fill="#ff6b4a" opacity=".75"/><path d="M-1 -9 Q1 -14 7 -13 Q6 -8 -1 -9Z" fill="${FEUILLE}"/><path d="M-6 -1 Q-6 -3 -4 -4.5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>`);
  const boule = (x, y, r, c, b) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${b}" stroke-width="1.5"/><path d="M${x - r * .5} ${y - r * .1} q0 ${-r * .4} ${r * .4} ${-r * .5}" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>`;
  const melon = (x, y, r = 10) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#a9cf62" stroke="#4f7a2b" stroke-width="1.6"/><path d="M${x} ${y - r} Q${x - r * .9} ${y} ${x} ${y + r} M${x} ${y - r} Q${x + r * .9} ${y} ${x} ${y + r} M${x} ${y - r} V${y + r}" stroke="#6f9c3c" stroke-width="1.4" fill="none"/>`;
  const oeuf = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="6.5" ry="8.5" fill="#fff3e2" stroke="#b98a5a" stroke-width="1.6"/><path d="M${x - 3} ${y - 2} q.5 -3 2.5 -4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  const pot = (x, y, s = 1, plein = `<path d="M-11 -4 Q0 -7 11 -4 V-1 Q0 1 -11 -1Z M-12.5 -14 H12.5 V-3 H-12.5Z" fill="#f5a623"/>`) => en(x, y, s, `<path d="M-13 -20 H13 Q16 -10 13 0 H-13 Q-16 -10 -13 -20Z" fill="#fff8e6"/>${plein}<path d="M-13 -20 H13 Q16 -10 13 0 H-13 Q-16 -10 -13 -20Z" fill="none" stroke="${E}" stroke-width="2"/><rect x="-14" y="-26" width="28" height="7" rx="3" fill="${OR}" stroke="${E}" stroke-width="2"/>`);
  // une petite personne, de 16 de large et 34 de haut, debout sur y
  const HABITS = ['#17a398', ROSE, '#7a5fd0', '#5a9e3a', BLEU];
  const passant = (x, y, k) => `<path d="M${x - 7} ${y} V${y - 12} Q${x - 7} ${y - 19} ${x} ${y - 19} Q${x + 7} ${y - 19} ${x + 7} ${y - 12} V${y}Z" fill="${HABITS[k % 5]}" stroke="${E}" stroke-width="1.3"/><circle cx="${x}" cy="${y - 25}" r="7" fill="#ffd9b3" stroke="${E}" stroke-width="1.3"/><path d="M${x - 7} ${y - 26} Q${x} ${y - 39} ${x + 7} ${y - 26} Q${x} ${y - 30} ${x - 7} ${y - 26}Z" fill="${['#6b3d1c', '#2b2b35', '#c9803f'][k % 3]}"/>`;
  // l'exploratrice du jeu, debout sur y
  const exploratrice = (x, y) => en(x, y, 1, `<path d="M-3 -8 V0 M3 -8 V0" stroke="#1d3b4a" stroke-width="3" stroke-linecap="round"/><path d="M-6 -24 H6 L9 -6 H-9Z" fill="#17a398"/><circle cy="-29" r="6.5" fill="#ffe3c8" stroke="${E}" stroke-width="1.3"/><path d="M-9 -31 H9 L4 -38 H-4Z" fill="#e0a93a"/>`);
  const crepes = (x, y, n, k0) => suite(n, k => { const c = `<ellipse cx="${x + (k % 3 - 1) * 1.2}" cy="${y - k * 2.9}" rx="25" ry="4.5" fill="${k % 2 ? '#f6c96f' : '#eeb552'}" stroke="#a86a1e" stroke-width="1.2"/>`; return k0 === undefined ? c : pose(k0 + k, c); });
  const assiette = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="33" ry="6" fill="#fff" stroke="#7f9aa3" stroke-width="2"/>`;
  // une corde, avec un nœud à chaque bout
  const corde = (x, y, l) => `<path d="M${x + 4} ${y} h${l - 8}" stroke="${E}" stroke-width="13" stroke-linecap="round"/><path d="M${x + 4} ${y} h${l - 8}" stroke="#e3b36a" stroke-width="9" stroke-linecap="round"/><path d="M${x + 6} ${y} h${l - 12}" stroke="#a8772a" stroke-width="9" stroke-dasharray="2 7"/><path d="M${x + 5} ${y - 5} v10 M${x + l - 5} ${y - 5} v10" stroke="#c23b2e" stroke-width="3.5" stroke-linecap="round"/>`;
  const regle = (x, y, l, pas, h = 12) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" rx="2" fill="${OR}" stroke="${E}" stroke-width="1.8"/>${suite(Math.round(l / pas) - 1, k => `<path d="M${x + (k + 1) * pas} ${y + 1} v${h * .35}" stroke="${E}" stroke-width="1.6"/>`)}`;
  const parchemin = h => `<path d="M10 9 Q60 3 108 7 T214 5 T310 8 L306 ${h * .35} L312 ${h * .62} L308 ${h - 6} Q240 ${h - 2} 180 ${h - 6} T70 ${h - 5} L9 ${h - 7} L13 ${h * .6} L8 ${h * .33}Z" fill="#f3d899" stroke="${E}" stroke-width="2.5" stroke-linejoin="round"/>`;
  const palmier = (x, y, s = 1) => en(x, y, s, `<path d="M0 0 Q-3 -12 2 -22" stroke="#8a5a3c" stroke-width="4" fill="none" stroke-linecap="round"/>${[[-14, -18], [-9, -30], [8, -32], [17, -20]].map(([a, b]) => `<path d="M2 -22 Q${a * .5} ${b - 4} ${a} ${b}" stroke="#2a9d58" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}`);
  const mer = (y, h) => `<path d="M0 ${y} H320 V${h - 10} Q320 ${h} 310 ${h} H10 Q0 ${h} 0 ${h - 10}Z" fill="#5bb8e8"/><path class="ds-vague" d="M0 ${y + 1} ${'q10 -8 20 0 t20 0 '.repeat(8)}V${y + 9} H0Z" fill="#d4f5ff"/>`;
  const fanions = (x, y, n, pas) => `<path d="M${x} ${y} Q${x + n * pas / 2} ${y + 7} ${x + n * pas} ${y}" stroke="${E}" stroke-width="1.5" fill="none"/>${suite(n, k => { const u = (k + .5) / n, px = x + n * pas * u, py = y + 14 * u * (1 - u); return `<path class="ds-fanion" style="--k:${k}" d="M${(px - 5).toFixed(1)} ${py.toFixed(1)} h10 l-5 10Z" fill="${[ROSE, OR, BLEU, FEUILLE][k % 4]}"/>`; })}`;

  // un cheval de bois sur sa barre, qui va de y - 32 à y + 10
  const cheval = (x, y, f = '#fff') => `<path d="M${x} ${y - 32} V${y + 10}" stroke="#c98a12" stroke-width="2.5"/><path d="M${x - 11} ${y - 2} Q${x - 11} ${y - 11} ${x - 2} ${y - 10} L${x + 4} ${y - 20} L${x + 13} ${y - 14} L${x + 9} ${y - 10} Q${x + 8} ${y - 3} ${x + 6} ${y - 2} L${x + 8} ${y + 6} M${x - 9} ${y - 2} L${x - 11} ${y + 6} M${x - 11} ${y - 2} H${x + 6}" fill="${f}" stroke="${E}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M${x - 5} ${y - 10} q4 4 8 0" stroke="${ROSE}" stroke-width="3" fill="none"/>`;

  // les graphiques, qui font partie de l'énoncé
  const { graphe } = window;
  const VISITEURS = { x: { nom: 'heure', min: 8, max: 12, pas: 1 }, y: { nom: 'visiteurs', min: 0, max: 50, pas: 10 }, points: [[8, 10], [9, 20], [10, 50], [11, 40], [12, 30]] };
  const TROIS = [[[1, 3], [2, 4], [3, 5], [4, 6]], [[1, 1.5], [2, 3], [3, 4.5], [4, 6]], [[1, 1], [2, 1.5], [3, 3], [4, 6]]];

  Object.assign(table, {
    // des paquets de 2, tous pareils : 1 paquet, puis 2, puis 3
    'paquets-pommes': [88, () => {
      const C = [28, 90, 136, 198, 244, 290], VRAC = [77, 101, 125, 149, 185, 208.5, 232, 255.5, 279, 302.5];
      const papier = (c, k) => { const p = `<path d="M${c - 22} 36 L${c - 20} 9 H${c + 20} L${c + 22} 36Z" fill="${CREME}" stroke="${E}" stroke-width="1.8" stroke-linejoin="round"/>`; return k ? pose(k * 5, p) : p; };
      const sous = (c, k) => pose(8 + k * 5, [-12, 0, 12].map(d => piece(c + d, 55, 5)).join(''));
      return `${C.map(papier).join('')}${pomme(18, 24)}${pomme(38, 24)}${VRAC.map((x, i) => { const k = 1 + (i >> 1); return va(k * 4, C[k] + (i % 2 ? 10 : -10) - x, 0, pomme(x, 24)); }).join('')}
        ${planche(3, 36, 50)}${planche(65, 36, 96)}${planche(173, 36, 142)}${C.map(sous).join('')}${etiquette(28, 75, '3 pièces', 54)}${prix(113, 75, '6 pièces')}${prix(244, 75, '9 pièces')}`;
    }],
    'crepes-oeufs': [104, () => {
      const boite = (x, n) => `${suite(n, k => oeuf(x + (k % (n / 2)) * 15 + 9, 50 + (k >= n / 2 ? 13 : 0)))}<path d="M${x - 1} 65 H${x + n / 2 * 15 + 3} L${x + n / 2 * 15 - 1} 81 H${x + 3}Z" fill="#a9b6a0" stroke="${E}" stroke-width="2" stroke-linejoin="round"/>`;
      return `${boite(14, 4)}${fleche(58, 66, 15)}${assiette(112, 80)}${crepes(112, 75, 12)}<path d="M156 26 V96" stroke="${E}" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>
        ${boite(168, 6)}${fleche(226, 66, 15)}${assiette(282, 80)}${crepes(282, 75, 12, 6)}${suite(6, k => pose(26 + k, `<ellipse cx="${282 + (k % 3 - 1) * 1.2}" cy="${38 - k * 2.9}" rx="25" ry="4.5" fill="${k % 2 ? '#ffe08a' : '#ffd05c'}" stroke="#a86a1e" stroke-width="1.2"/>`))}
        <g class="ds-cloche"><path d="M250 80 Q250 38 282 38 Q314 38 314 80Z" fill="#dfeaf0" stroke="#6d8a96" stroke-width="2.5"/><path d="M259 72 Q261 50 275 46" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="282" cy="34" r="4.5" fill="${OR}" stroke="${E}" stroke-width="2"/></g>
        ${txt(30, 101, '4 œufs', 13)}${txt(112, 101, '12 crêpes', 13)}${txt(192, 101, '6 œufs', 13)}${avant(txt(282, 101, '? crêpes', 13))}${apres(txt(282, 101, '18 crêpes', 13, VERT))}`;
    }],
    'trois-etals': [112, () => {
      const etal = (x, dessus, plus = '') => `<path d="M${x - 40} 24 V108 M${x + 40} 24 V108" stroke="${E}" stroke-width="5"/><circle cx="${x}" cy="44" r="9" fill="#ffd9b3" stroke="${E}" stroke-width="1.5"/><path d="M${x - 9} 43 Q${x} 26 ${x + 9} 43Z" fill="#8a5a3c"/><path d="M${x - 13} 70 Q${x - 13} 53 ${x} 53 Q${x + 13} 53 ${x + 13} 70Z" fill="#17a398" stroke="${E}" stroke-width="1.5"/>
        ${dessus}<rect x="${x - 45}" y="70" width="90" height="37" rx="4" fill="${BOIS}" stroke="${E}" stroke-width="2.5"/><path d="M${x - 43} 82 H${x + 43} M${x - 43} 94 H${x + 43}" stroke="${E}" stroke-width="1.3" opacity=".45"/>${plus}${auvent(x - 49, 4, 98, 22, BLEU, 7)}`;
      return `${pose(0, '<rect x="219" y="1" width="100" height="110" rx="14" fill="#ffe98a"/>')}
        ${etal(54, [-34, -21, 21, 34].map(d => melon(54 + d, 61, 8)).join(''))}${etal(160, [-26, 25].map(d => cheval(160 + d, 62)).join(''))}
        ${etal(266, [-34, -21, 21, 34].map(d => mangue(266 + d, 62, .85)).join(''), pose(4, `<rect x="224" y="73" width="84" height="31" rx="4" fill="${CREME}"/>`) + [1, 2, 3].map(n => pose(5 + n * 6, suite(n, k => mangue(238 + (n - 1) * 28 + (k - (n - 1) / 2) * 8.5, 82, .42)) + txt(233 + (n - 1) * 28, 101, n * 2, 13) + piece(243 + (n - 1) * 28, 96.5, 4))).join(''))}`;
    }],
    // même taille et même craie pour les trois
    'trois-ardoises': [104, () => {
      const saut = (x, haut) => `<path d="M${x - 5} ${haut ? 42 : 80} q19 ${haut ? -15 : 15} 38 0 m-8 ${haut ? -5 : 5} l8 ${haut ? 5 : -5} l1 ${haut ? -9 : 9}" fill="none" stroke="#7ff0b0" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
      return [['Zoé', 4, 12], ['Léo', 4, 10], ['Inès', 5, 12]].map(([nom, a, b], k) => {
        const x = 54 + k * 106, X = x - 5;
        return `${ardoise(x - 46, 6, 92, 92)}${txt(x, k || 1 ? 23 : 23, nom, 14, OR)}${boule(x - 33, 53, 6.5, '#ff9a3c', '#b35a12')}${piece(x - 33, 73, 6)}${[[2, X, 58], [6, X + 33, 58], [a, X, 79], [b, X + 33, 79]].map(([t, u, v]) => txt(u, v, t, 18, '#fff')).join('')}<path d="M${x - 40} 63 H${x + 40}" stroke="#fff" stroke-width="1.3" opacity=".4"/>
          ${k ? '' : pose(4, saut(X, 1) + txt(X + 14, 33, '× 3', 12, '#7ff0b0')) + pose(12, `<path d="M${X} 84 q16 10 32 0 m-8 -1 l8 1 l-1 7" fill="none" stroke="#7ff0b0" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>` + txt(X - 14, 95, '× 3', 12, '#7ff0b0'))}`;
      }).join('');
    }],
    // deux cageots de mangues ; sur l'étiquette du second s'écrit ce que tape le joueur (ds-saisie)
    'mangues-pieces': [92, () => {
      const G = [0, 1, 2, 3, 4].map(k => 28 + k * 21), D = [0, 1, 2, 3, 4, 5, 6].map(k => 170 + k * 21);
      const cageot = (x, l) => `<rect x="${x}" y="32" width="${l}" height="32" rx="4" fill="${BOIS}" stroke="${E}" stroke-width="2.5"/><path d="M${x + 3} 43 H${x + l - 3} M${x + 3} 54 H${x + l - 3}" stroke="${E}" stroke-width="1.5" opacity=".45"/>`;
      const sous = (x, k) => pose(k * 2.5, [-5, 0, 5].map(d => piece(x + d, 48, 4.5)).join(''));
      return `${[...G, ...D].map(x => mangue(x, 27)).join('')}${cageot(12, 116)}${cageot(154, 158)}${G.map(sous).join('')}${D.map((x, k) => sous(x, 5 + k)).join('')}
        ${etiquette(70, 76, '15 pièces', 74)}${avant(`<g class="ds-saisie">${etiquette(233, 76, '?', 82)}</g>`)}${apres(etiquette(233, 76, '21 pièces', 82))}`;
    }],
    // les six cordes sont à la même échelle que les quatre : 19 par mètre
    'cordes-bout': [106, () => `${mesure(16, 206, 22)}${etiquette(111, 14, '10 m', 46)}${suite(4, k => corde(16 + k * 47.5, 38, 47.5))}
      ${suite(6, k => corde(16 + k * 47.5, 68, 47.5))}<g class="ds-deroule">${regle(16, 80, 285, 19)}</g>
      ${avant(`<circle cx="16" cy="88" r="9" fill="${OR}" stroke="${E}" stroke-width="2"/><path d="M16 88 m-5 0 a5 5 0 1 1 5 5" fill="none" stroke="${E}" stroke-width="1.8"/>${txt(160, 97, '?', 20, '#c23b2e')}`)}${pose(16, etiquette(158, 98, '15 m', 46))}`],
    'miel-tableau': [104, () => {
      const plein = k => `<g class="ds-monte" style="--k:${k}"><path d="M-13.5 -18 H13.5 Q15 -9 12.5 -1 H-12.5 Q-15 -9 -13.5 -18Z" fill="#f5a623"/></g>`;
      const case_ = (x, y, l, t, f) => `<rect x="${x}" y="${y}" width="${l}" height="34" fill="${f}" stroke="${E}" stroke-width="1.8"/>${txt(x + l / 2, y + 23, t, l > 60 ? 13 : 20)}`;
      return `${planche(2, 90, 72, 10)}${pot(20, 90, .9, plein(0))}${pot(53, 90, 1.1, plein(1))}
        <rect x="80" y="10" width="174" height="84" rx="8" fill="${BOIS}" stroke="${E}" stroke-width="2.5"/>${case_(87, 17, 80, 'Masse (kg)', CLAIR)}${case_(167, 17, 40, 3, CREME)}${case_(207, 17, 40, 5, CREME)}${case_(87, 52, 80, 'Prix (pièces)', CLAIR)}${case_(167, 52, 40, 24, CREME)}${case_(207, 52, 40, 40, CREME)}
        <path d="M260 32 Q284 52 262 71 m1 -10 l-2 11 l11 0" fill="none" stroke="#c2255c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${avant(txt(298, 58, '× 💎', 18))}${apres(txt(296, 59, '× 8', 23, '#c2255c'))}`;
    }],
    'fromage-balance': [112, () => {
      const part = (x, l, trous) => `<rect x="${x}" y="28" width="${l}" height="30" fill="#ffd95e" stroke="#a8772a" stroke-width="2"/><path d="M${x} 28 l8 -9 h${l} l-8 9Z" fill="#fff0a8" stroke="#a8772a" stroke-width="2" stroke-linejoin="round"/><path d="M${x + l} 28 l8 -9 v30 l-8 9Z" fill="#e9b93a" stroke="#a8772a" stroke-width="2" stroke-linejoin="round"/>${trous.map(([a, b, r]) => `<circle cx="${x + a}" cy="${b}" r="${r}" fill="#e0a92e"/>`).join('')}`;
      return `<path d="M62 76 H146 L158 106 H50Z" fill="#e0457b" stroke="${E}" stroke-width="2.5" stroke-linejoin="round"/><path d="M96 66 H112 V78 H96Z" fill="#8fa3a8" stroke="${E}" stroke-width="2"/><rect x="72" y="82" width="64" height="19" rx="4" fill="#eafff3" stroke="${E}" stroke-width="2"/>${txt(104, 97, '1,5 kg', 15)}<path d="M36 59 H172 L164 67 H44Z" fill="#dfeaf0" stroke="${E}" stroke-width="2.5" stroke-linejoin="round"/>
        ${va(0, 9, 0, part(116, 26, [[9, 38, 3], [17, 50, 3.5]]))}${va(0, -9, 0, part(64, 52, [[12, 40, 4.5], [32, 48, 5], [42, 36, 3]]))}${pose(10, etiquette(80, 12, '12 pièces', 64) + txt(80, 49, '1 kg', 15))}${pose(18, etiquette(150, 12, '6 pièces', 58) + txt(138, 49, '½ kg', 11))}
        <path d="M208 100 L216 92 M302 100 L294 92" stroke="${E}" stroke-width="5" stroke-linecap="round"/>${ardoise(204, 26, 102, 64)}${txt(255, 55, '12 pièces', 18, '#fff')}${txt(255, 77, 'le kilo', 16, OR)}`;
    }],
    // six cageots de 10 fruits, dont 3 mangues ; la toile cache tout
    'etal-60': [100, () => {
      const cageot = (x, y) => suite(10, k => { const a = x + 9 + k % 5 * 14, b = y + 9 + (k > 4 ? 11 : 0); return [1, 5, 8].includes(k) ? `<g class="ds-brille" style="--k:${k}">${mangue(a, b, .72)}</g>` : k % 2 ? boule(a, b, 6, '#bfe08a', '#6d9a3f') : boule(a, b, 6, '#ff9f9f', '#b05050'); }) + `<path d="M${x - 1} ${y + 24} H${x + 75} V${y + 36} H${x - 1}Z M${x - 1} ${y + 30} H${x + 75}" fill="${BOIS}" stroke="${E}" stroke-width="1.8"/>`;
      return `${suite(6, k => cageot(6 + k % 3 * 80, 8 + (k > 2 ? 45 : 0)))}
        <g class="ds-part">${suite(8, k => `<path d="M${2 + k * 30.5} 4 h30.5 V92 q-15.2 9 -30.5 0Z" fill="${k % 2 ? '#fff' : BLEU}" stroke="${E}" stroke-width="1.5"/>`)}<path d="M20 22 Q26 50 18 82 M118 16 Q110 48 120 84 M212 20 Q206 52 214 80" stroke="${E}" stroke-width="2" fill="none" opacity=".18" stroke-linecap="round"/></g>
        ${ardoise(254, 12, 60, 54)}${txt(284, 28, '60 fruits', 12, '#fff')}${txt(284, 47, '30 %', 18, OR)}${txt(284, 61, 'de mangues', 10.5, '#fff')}<path d="M264 72 V96 M304 72 V96" stroke="${E}" stroke-width="4" stroke-linecap="round"/>${pose(14, etiquette(284, 87, '18', 36))}`;
    }],
    // vingt visiteurs, dont cinq avec un pot ; puis quatre groupes pareils
    'visiteurs-miel': [88, () => {
      const groupe = suite(20, k => { const x = 17 + k % 10 * 31.5, y = k > 9 ? 84 : 41; return passant(x, y, k * 3 + (k >> 2)) + ([1, 4, 8, 12, 17].includes(k) ? pot(x + 6, y - 1, .72) : ''); });
      const petit = (k, x, y) => pose(k, en(x, y, .325, groupe));
      return `<g class="ds-reduit" style="--s:.325">${groupe}</g>${petit(8, 108, 0)}${petit(14, 216, 0)}${petit(20, 0, 46)}${petit(26, 108, 46)}${pose(34, etiquette(266, 56, '25 sur 100', 84) + txt(266, 83, '= 25 %', 16, VERT))}`;
    }],
    'tissus-50': [104, () => {
      const TONS = ['#ff8fa8', '#ffd23f', '#7ac74f', '#ff9a3c', '#c9a27a'];
      const etal = `<path d="M8 14 V86 M150 14 V86" stroke="${E}" stroke-width="4"/>${suite(50, k => { const x = 12 + k % 10 * 13.6, y = 24 + Math.floor(k / 10) * 12.5, c = k < 20 ? BLEU : TONS[(k * 7 + (k / 10 | 0)) % 5]; return `<rect x="${x.toFixed(1)}" y="${y}" width="12" height="10.5" rx="2" fill="${c}" stroke="${E}" stroke-width="1"/><path d="M${(x + 2).toFixed(1)} ${y + 7} h8" stroke="#fff" stroke-width="1.3" opacity=".6"/>`; })}${auvent(2, 3, 154, 15, ROSE, 11)}`;
      return `<g class="ds-glisse" style="--x:81px">${etal}</g>${pose(8, en(162, 0, 1, etal))}${pose(18, etiquette(160, 98, '40 sur 100 = 40 %', 130))}`;
    }],
    // la règle : 30 par centimètre
    'carte-regle': [88, () => `${parchemin(88)}${palmier(96, 27, .62)}<path d="M130 26 l9 -14 l9 14Z M142 26 l7 -11 l7 11Z" fill="#b98a55" stroke="${E}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M40 56 H280" stroke="#c23b2e" stroke-width="3.5" stroke-dasharray="7 6" stroke-linecap="round"/><path d="M275 50 l11 11 m0 -11 l-11 11" stroke="#c23b2e" stroke-width="4" stroke-linecap="round"/>
      ${suite(8, k => pose(4 + k * 4.5, `<path d="M${70 + k * 30} 57 V40" stroke="${E}" stroke-width="2"/><path d="M${70 + k * 30} 40 h-9 l3 4 l-3 4 h9Z" fill="${ROSE}"/>${txt(55 + k * 30, 36, '50 m', 10)}`))}
      ${regle(40, 63, 240, 30, 13)}${suite(9, k => k && k < 8 ? txt(40 + k * 30, 74.6, k, 8) : '')}<g class="ds-avance" style="--x:246px;--d:2.3s">${exploratrice(40, 58)}</g>${avant(etiquette(238, 24, '1 cm = 50 m', 92))}`],
    'carte-phare': [104, () => `${parchemin(104)}${palmier(92, 44, .85)}<path d="M20 74 H52 V88 H20Z" fill="${BOIS}" stroke="${E}" stroke-width="1.8"/><path d="M22 62 V76 M50 62 V76" stroke="${E}" stroke-width="2.5"/>${[27, 36, 45].map(x => boule(x, 72, 4, '#ff9a3c', '#b35a12')).join('')}${auvent(15, 50, 42, 12, ROSE, 5)}
      <path d="M270 90 L274 50 H286 L290 90Z" fill="#fff" stroke="${E}" stroke-width="2"/><path d="M271.5 76 H288.5 L287.5 65 H272.5Z" fill="#ff5a4f"/><rect x="273" y="38" width="14" height="12" fill="#ffe56b" stroke="${E}" stroke-width="2"/><path d="M270 39 Q280 25 290 39Z" fill="#ff5a4f" stroke="${E}" stroke-width="2"/>
      <path d="M60 82 H262" stroke="#c23b2e" stroke-width="4" stroke-dasharray="8 7" stroke-linecap="round"/>
      ${suite(5, k => pose(3 + k * 6, `<path d="M${60 + k * 41} 82 h41" stroke="${k % 2 ? BLEU : '#c23b2e'}" stroke-width="7"/><path d="M${60 + k * 41} 75 v14 M${101 + k * 41} 75 v14" stroke="${E}" stroke-width="2.5"/>${txt(80.5 + k * 41, 71, '1 cm', 12)}`))}
      ${etiquette(178, 25, '1 cm = 200 m', 100)}${avant(txt(161, 72, '1 000 m en vrai', 14))}`],
    'charrette': [104, () => {
      const X = [60, 160, 260], verre = `<path d="M-10 -15 H10 Q10 -5 2 0 Q10 5 10 15 H-10 Q-10 5 -2 0 Q-10 -5 -10 -15Z"`;
      const sablier = (x, k) => en(x, 19, .95, `${verre} fill="#eafaff" stroke="none"/><g class="ds-vide" style="--k:${k * .875}"><path d="M-8.5 -10 H8.5 Q7 -4 0 0 Q-7 -4 -8.5 -10Z" fill="#f0b43c"/></g>${pose(4 + k * 12, '<path d="M-8.5 14 Q0 3 8.5 14Z" fill="#f0b43c"/>')}${verre} fill="none" stroke="#7f9aa3" stroke-width="1.8"/><path d="M-13 -16 H13 M-13 16 H13" stroke="${E}" stroke-width="4" stroke-linecap="round"/>`) + txt(x + 27, 25, '1 h', 14);
      const roue = x => `<g class="ds-roue" style="--a:900deg;--d:2.1s"><circle cx="${x}" cy="75" r="10" fill="${CLAIR}" stroke="${E}" stroke-width="3"/><path d="M${x - 9} 75 h18 M${x} 66 v18" stroke="${E}" stroke-width="2"/></g>`;
      return `${X.map(sablier).join('')}<path d="M6 87 H314" stroke="#cfa56a" stroke-width="7" stroke-linecap="round"/><path d="M10 87 H310" stroke="${CREME}" stroke-width="2" stroke-dasharray="8 8"/>
        ${X.map((x, k) => pose([9, 21, 31][k], `<path d="M${x - 49} 87 h98" stroke="${[ROSE, BLEU, FEUILLE][k]}" stroke-width="6"/>${txt(x, 103, '4 km', 14)}`)).join('')}${avant(txt(160, 103, '12 km', 14) + `<path d="M12 99 H134 M186 99 H308 M18 94 L12 99 L18 104 M302 94 L308 99 L302 104" stroke="${E}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`)}
        <path d="M304 87 V48" stroke="${E}" stroke-width="3"/><path d="M304 48 l-20 7 l20 7Z" fill="${ROSE}" stroke="${E}" stroke-width="1.5"/>
        <g class="ds-avance" style="--x:183px;--d:2.1s">${[[24, 53], [38, 52], [31, 47], [47, 54]].map(([a, b], i) => i % 2 ? pomme(a, b, .7) : mangue(a, b, .75)).join('')}<path d="M12 56 H58 L53 72 H17Z" fill="${BOIS}" stroke="${E}" stroke-width="2.5" stroke-linejoin="round"/><path d="M76 70 V84 M81 70 V84 M95 69 V84 M100 69 V84" stroke="#7b7f86" stroke-width="4" stroke-linecap="round"/><path d="M73 60 Q74 56 80 56 H95 L104 44 L101 35 Q106 36 108 42 L117 50 Q117 56 111 56 L104 68 Q103 72 98 72 H79 Q73 72 73 66 Q69 68 68 74 Q67 62 73 60Z" fill="#b9bdc4" stroke="${E}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="109" cy="47" r="1.5" fill="${E}"/><path d="M54 66 H92" stroke="${E}" stroke-width="4" stroke-linecap="round"/><path d="M92 56 V72" stroke="#c23b2e" stroke-width="3.5"/>${roue(24)}${roue(46)}</g>`;
    }],
    // 20 km font 86 ; sans bouée avant la réponse
    'bateau-horloge': [106, () => {
      const cadran = (x, moitie) => `<circle cx="${x}" cy="17" r="13" fill="#fff" stroke="${E}" stroke-width="2.5"/><path d="${moitie ? `M${x} 6.5 A10.5 10.5 0 0 1 ${x} 27.5Z` : `M${x - 10.5} 17 a10.5 10.5 0 1 0 21 0 a10.5 10.5 0 1 0 -21 0Z`}" fill="#ffd95e"/><path d="M${x} 17 V${moitie ? 25 : 9}" stroke="${E}" stroke-width="2.5" stroke-linecap="round"/><circle cx="${x}" cy="17" r="2" fill="${E}"/>`;
      const bouee = (x, t, k) => pose(k, `<path d="M${x - 7} 86 h14 l-4 -16 h-6Z" fill="#ff5a4f" stroke="${E}" stroke-width="1.8" stroke-linejoin="round"/><path d="M${x - 5} 79 h10" stroke="#fff" stroke-width="3"/><circle cx="${x}" cy="67" r="3" fill="${OR}" stroke="${E}" stroke-width="1.3"/>${txt(x, 101, t, 13)}`);
      return `${etiquette(178, 19, '2 h 30 min', 78)}${cadran(237)}${cadran(267)}${cadran(297, 1)}${mer(74, 106)}${bouee(141, '20 km', 10)}${bouee(227, '40 km', 22)}${bouee(270, '50 km', 30)}
        ${pose(32, `<path d="M304 62 H320 V96 Q320 106 310 106 H304Z" fill="${CLAIR}" stroke="${E}" stroke-width="2"/>`)}
        <g class="ds-avance" style="--x:215px;--d:2.6s"><g class="ds-tangue"><path d="M52 34 V72" stroke="${E}" stroke-width="3"/><path d="M55 34 Q82 46 78 66 H55Z" fill="#fff" stroke="${E}" stroke-width="2" stroke-linejoin="round"/><path d="M49 38 Q34 52 34 66 H49Z" fill="${ROSE}" stroke="${E}" stroke-width="2" stroke-linejoin="round"/><path d="M24 70 H86 Q80 86 70 86 H38 Q28 84 24 70Z" fill="${BOIS}" stroke="${E}" stroke-width="2.5" stroke-linejoin="round"/><path d="M29 76 H82" stroke="${OR}" stroke-width="3"/></g></g>
        <path d="M0 62 H18 V106 H10 Q0 106 0 96Z" fill="${CLAIR}" stroke="${E}" stroke-width="2"/><rect x="2" y="50" width="13" height="12" fill="${BOIS}" stroke="${E}" stroke-width="1.8"/>${avant(etiquette(196, 57, '20 km/h', 62))}`;
    }],
    'manege': [88, () => {
      const tours = suite(4, k => pose(16 + k * 7, piece(228 + k * 24, 74, 5) + piece(238 + k * 24, 74, 5)));
      return `<svg x="14" y="0" width="112" height="88" viewBox="14 0 112 88"><g class="ds-manege" style="--x:-111px">${suite(6, k => `<g class="ds-cheval" style="--k:${k}">${cheval(33 + k * 37, 62, ['#fff', '#ffd6e2', '#d9ecff'][k % 3])}</g>`)}</g></svg><path d="M16 30 V74 M124 30 V74" stroke="${ROSE}" stroke-width="4"/>${auvent(8, 12, 124, 18, ROSE, 9)}<path d="M70 12 V3" stroke="${E}" stroke-width="2.5"/><path class="ds-fanion" style="--k:0" d="M70 1 l16 4 l-16 5Z" fill="${OR}" stroke="${E}" stroke-width="1.2"/><path d="M8 74 H132 L126 85 H14Z" fill="${BOIS}" stroke="${E}" stroke-width="2.5" stroke-linejoin="round"/><path d="M14 78 H126" stroke="${OR}" stroke-width="3"/>
        ${ardoise(152, 7, 160, 50)}${txt(232, 27, '5 pièces pour entrer,', 14, '#fff')}${txt(232, 47, 'puis 2 pièces par tour', 14, OR)}${suite(5, k => pose(4 + k * 2, piece(154 + k * 11, 74, 5)))}${tours}${avant(`<path d="M172 60 V86 M292 60 V86" stroke="${E}" stroke-width="4" stroke-linecap="round"/>`)}`;
    }],
    'tableau-tours': [104, () => {
      const T = [[1, 4], [2, 7], [5, 16]], C = [138, 209, 280];
      return `<rect x="3" y="3" width="314" height="72" rx="8" fill="${BOIS}" stroke="${E}" stroke-width="2.5"/>${[[9, 'Tours', CLAIR], [40, 'Prix (pièces)', CLAIR]].map(([y, t, f]) => `<rect x="9" y="${y}" width="91" height="29" fill="${f}" stroke="${E}" stroke-width="1.5"/>${txt(54.5, y + 20, t, 14)}`).join('')}
        ${T.map(([a, b], k) => [[9, a], [40, b]].map(([y, t]) => `<rect x="${C[k] - 38 + 0.5 * k}" y="${y}" width="70" height="29" fill="${CREME}" stroke="${E}" stroke-width="1.5"/>${txt(C[k] - 3, y + 21, t, 19)}`).join('')).join('')}
        ${T.map(([a], k) => pose(4 + k * 9, `<path d="M${C[k] - 3} 77 v5" stroke="${VERT}" stroke-width="3" stroke-linecap="round"/>${txt(C[k] - 3, 98, `3 × ${a} + 1`, 14.5, VERT)}`)).join('')}${avant(fanions(110, 82, 9, 22))}`;
    }, 'Tableau. Tours : 1, 2, 5. Prix (pièces) : 4, 7, 16.'],
    'graphe-visiteurs': [160, () => {
      const { px, py } = graphe.repere(VISITEURS), x = (px(9) + px(10)) / 2, trait = (c, l) => `<path d="M${x} ${py(20)} V${py(50) + 4} m-6 7 l6 -7 l6 7" fill="none" stroke="${c}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;
      return `${graphe(VISITEURS)}${pose(2, graphe.suivi(VISITEURS, [9, 20], {}, true))}${pose(10, graphe.suivi(VISITEURS, [10, 50], {}, true))}${pose(18, trait('#fff', 8) + trait(VERT, 4) + etiquette(x, py(35) + 2, '+ 30', 42))}`;
    }, graphe.litGraphe(VISITEURS)],
    // mêmes axes pour les trois
    'trois-graphiques': [150, () => TROIS.map((points, k) => {
      const g = { x: { nom: 'kg', min: 0, max: 4, pas: 1 }, y: { nom: 'pièces', min: 0, max: 6, pas: 1 }, points }, t = { l: 104, h: 132, police: 11, rayon: 4 }, { px, py } = graphe.repere(g, t);
      const droite = (c, l) => `<path d="M${px(0)} ${py(0)} L${px(4)} ${py(6)}" stroke="${c}" stroke-width="${l}" stroke-linecap="round"/>`;
      return `<g transform="translate(${k * 108} 18)">${graphe(g, t)}${k === 1 ? pose(3, droite(E, 9) + droite(OR, 6) + [[0, 0], ...points].map(([a, b]) => `<circle class="gr-point" cx="${px(a)}" cy="${py(b)}" r="4"/>`).join('')) : ''}</g><circle cx="${k * 108 + 58}" cy="11" r="10" fill="${BLEU}"/>${txt(k * 108 + 58, 16, 'ABC'[k], 14, '#fff')}`;
    }).join(''), TROIS.map((points, k) => `Graphique ${'ABC'[k]}, le prix en fonction de la masse : ${points.map(([a, b]) => `${a} kg, ${String(b).replace('.', ',')} pièce${b < 2 ? '' : 's'}`).join(' ; ')}.`).join(' ')],
  });
})();
