/* Les illustrations des questions : `dessin: '<nom>'` dans levels.js, ou `dessin: { tableau: [[titre, valeurs…], …] }`,
   `dessin: { graphe: { x, y, points } }` ou `dessin: { barres: { categories, valeurs, max, pas } }`.
   Chaque dessin montre la situation, jamais la réponse. La classe « gagne » lance l'animation de fin :
   ce qui porte « ds-apres » n'apparaît qu'à ce moment, à la place de « ds-avant ».
   Toutes les animations sont en CSS (style.css, « dessins ») : elles s'arrêtent si l'appareil demande moins de mouvement. */
(() => {
  const E = '#6b3d1c';      // le trait
  const txt = (x, y, t, s = 15, c = '#1d3b4a') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" fill="${c}">${t}</text>`;
  const frac = (x, y, n, d, s = 15) => `${txt(x, y - 3, n, s)}<path d="M${x - s * .5} ${y} h${s}" stroke="#1d3b4a" stroke-width="2"/>${txt(x, y + s * .9, d, s)}`;
  const etiquette = (x, y, t, l = 58) => `<rect x="${x - l / 2}" y="${y - 12}" width="${l}" height="20" rx="6" fill="#fff6dc" stroke="${E}" stroke-width="1.5"/>${txt(x, y + 3, t, 13)}`;
  const rubis = (x, y, s = 1, cl = '', k = 0, vers = '') => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cl}" style="--k:${k};${vers}"><path d="M-9 -4 L-5 -9 H5 L9 -4 L0 9Z" fill="#ff3d62" stroke="#fff" stroke-width="1"/><path d="M-9 -4 L-5 -9 L-3 -4Z M3 -4 L5 -9 L9 -4Z" fill="#ffb0bf"/></g></g>`;
  const avant = t => `<g class="ds-avant">${t}</g>`, apres = t => `<g class="ds-apres">${t}</g>`;
  const piece = (x, y, r = 8) => `<g transform="translate(${x} ${y}) scale(${r / 45}) translate(-50 -51)"><circle cx="50" cy="53" r="45" fill="#9a6410"/><circle cx="50" cy="49" r="45" fill="#f2b32c" stroke="#8a5409" stroke-width="4"/><circle cx="50" cy="49" r="33" fill="#ffd45c" stroke="#c98a1c" stroke-width="4"/><path d="M50 26 L56 41 L72 42 L60 53 L64 69 L50 60 L36 69 L40 53 L28 42 L44 41Z" fill="#fff0a8" stroke="#a86d10" stroke-width="4" stroke-linejoin="round"/></g>`;
  // un petit coffre posé en (x, y), de 60 de large ; son couvercle peut se lever sur ce qu'il y a dedans
  const coffre = (x, y, s = 1, cl = '', dedans = [-14, 0, 14].map(a => piece(a, -24, 7)).join('')) => `<g class="${cl}"><g transform="translate(${x} ${y}) scale(${s})"><path d="M-26 -22 H26 V-8 H-26Z" fill="#5a2f14"/><g class="ds-lueur">${dedans}</g>
    <path class="ds-couvercle" d="M-29 -20 V-28 Q-29 -44 -12 -44 H12 Q29 -44 29 -28 V-20Z" fill="#c9803f" stroke="${E}" stroke-width="2.5"/>
    <rect x="-29" y="-21" width="58" height="21" rx="4" fill="#c9803f" stroke="${E}" stroke-width="2.5"/><path d="M-28 -17 H28" stroke="#ffd23f" stroke-width="4"/><rect x="-5" y="-22" width="10" height="11" rx="2" fill="#ffe88f" stroke="${E}" stroke-width="1.5"/></g></g>`;
  const sac = (x, y, t, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 -46 Q-34 -26 -30 -6 Q-28 2 0 2 Q28 2 30 -6 Q34 -26 14 -46Z" fill="#d7a560" stroke="${E}" stroke-width="2.5"/><path d="M-18 -56 Q0 -50 18 -56 L12 -45 H-12Z" fill="#e8c086" stroke="${E}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-14 -45 H14" stroke="#c23b2e" stroke-width="4" stroke-linecap="round"/>${txt(0, -13, t, t.length > 3 ? 14 : 20)}</g>`;
  const lingot = (x, y) => `<path d="M${x - 26} ${y} L${x - 19} ${y - 20} H${x + 19} L${x + 26} ${y}Z" fill="#f7bd2e" stroke="#8a5a14" stroke-width="2.5" stroke-linejoin="round"/><path d="M${x - 15} ${y - 16} H${x + 4} L${x} ${y - 4} H${x - 19}Z" fill="#ffe88f"/>`;
  // la balance hésite tant qu'on n'a pas répondu ; « gagne » la fait pencher à gauche
  const balance = (g, d, noms = ['', '']) => `<path d="M136 108 H184 L174 98 H146Z M156 100 V24 H164 V100Z" fill="#c98a12" stroke="${E}" stroke-width="2"/>
    <g class="ds-fleau"><path d="M70 21 H250 V27 H70Z" fill="#ffd23f" stroke="${E}" stroke-width="2"/>${[[72, g], [248, d]].map(([x, c], k) => `<g class="ds-plateau" style="transform-origin:${x}px 24px"><path d="M${x} 24 L${x - 40} 82 M${x} 24 L${x + 40} 82" stroke="${E}" stroke-width="2"/>${c}<path d="M${x - 46} 80 H${x + 46} Q${x + 30} 96 ${x} 96 Q${x - 30} 96 ${x - 46} 80Z" fill="#ffd23f" stroke="${E}" stroke-width="2"/>${txt(x, 92, noms[k], 13)}</g>`).join('')}</g><circle cx="160" cy="24" r="8" fill="#c23b2e" stroke="${E}" stroke-width="2"/>`;
  const fleche = (x, y1, y2, c) => { const p = y2 + (y1 < y2 ? -8 : 8), d = `M${x} ${y1} V${y2} M${x - 7} ${p} L${x} ${y2} L${x + 7} ${p}`; return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="#1d3b4a" stroke-width="8"/><path d="${d}" stroke="${c}" stroke-width="4"/></g>`; };

  // chaque dessin : [hauteur, contenu, lu], pour une largeur de 320 ; lu : son texte à voix haute, s'il fait partie de l'énoncé
  const DESSINS = {
    'deux-coffres': [112, () => balance(coffre(72, 80, .9) + etiquette(72, 72, '4,7 kg'), coffre(248, 80, .9) + etiquette(248, 72, '4,65 kg', 64))],
    'deux-sacs': [84, () => `<g class="ds-gauche">${sac(92, 78, '35', 1.15)}</g>${avant(txt(160, 56, '+', 30))}<g class="ds-droite">${sac(228, 78, '35', 1.15)}</g>${[[30, 70], [160, 78], [292, 66], [46, 40], [278, 34]].map(([x, y], k) => rubis(x, y, .9, 'ds-brille', k)).join('')}`],
    'carte-dechiree': [100, () => `<path d="M26 8 L204 6 L196 26 L210 44 L198 64 L208 94 L24 92 L30 50Z" fill="#f3d899" stroke="${E}" stroke-width="2.5" stroke-linejoin="round"/><path d="M50 74 Q80 30 118 58 T186 36" stroke="#c23b2e" stroke-width="4" stroke-dasharray="9 8" fill="none" stroke-linecap="round"/><path d="M52 26 l8 -12 l8 12Z M66 28 l7 -10 l7 10Z" fill="#8a5a2b"/>${etiquette(116, 84, '64 morceaux', 92)}
      <g class="ds-morceau"><path d="M212 6 L296 8 L292 50 L298 92 L216 94 L206 64 L218 44 L204 26Z" fill="#fff6dc" stroke="${E}" stroke-width="2.5" stroke-dasharray="6 6" stroke-linejoin="round"/>${avant(txt(254, 62, '?', 38, '#c23b2e'))}${apres(txt(254, 60, '36', 30))}</g>`],
    pesee: [112, () => balance(lingot(72, 80) + frac(116, 58, 3, 4) + txt(134, 63, 'kg', 13), lingot(248, 80) + frac(291, 58, 5, 8) + txt(309, 63, 'kg', 13), ['Zoé', 'Léo'])],
    'rubis-ecrins': [94, () => `${etiquette(160, 14, '36 rubis', 72)}${[0, 1, 2, 3, 4, 5].map(k => { const x = 10 + k * 51, places = [0, 1, 2, 3, 4, 5].map(i => [x + 9 + (i % 3) * 13, 50 + Math.floor(i / 3) * 16]); return `<rect x="${x}" y="38" width="44" height="40" rx="6" fill="#5b2a6e" stroke="#c98a12" stroke-width="2.5"/>${places.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4.5" fill="#3d1a4c"/>`).join('')}${apres(places.map(([a, b], i) => rubis(a, b, .62, 'ds-brille', k + i)).join(''))}`; }).join('')}`],
    'quatre-coffres': [78, () => ['412', '528', '734', '621'].map((n, k) => coffre(42 + k * 79, 74, 1.1, k === 3 ? 'ds-bon' : '') + etiquette(42 + k * 79, 66, n, 42)).join('')],
    'cube-or': [128, () => {
      const c = 16, dx = c * .866, dy = c / 2, X = 160, Y = 60, p = (a, b) => `${(X + a).toFixed(1)} ${(Y + b).toFixed(1)}`;
      let s = '';
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const face = (o, u, v, f) => { const q = (m, n) => p(o[0] + u[0] * m + v[0] * n, o[1] + u[1] * m + v[1] * n); return `<path class="ds-brille" style="--k:${i + j}" d="M${q(i, j)}L${q(i + 1, j)}L${q(i + 1, j + 1)}L${q(i, j + 1)}Z" fill="${f}" stroke="#8a5a14" stroke-width="1.6" stroke-linejoin="round"/>`; };
        s += face([0, 0], [dx, -dy], [-dx, -dy], '#ffe88f') + face([0, 0], [-dx, -dy], [0, c], '#f7bd2e') + face([0, 0], [dx, -dy], [0, c], '#d9941c');
      }
      return `<g class="ds-cube">${s}</g>${txt(52, 60, '4³', 30)}${txt(52, 80, 'petits cubes', 13)}`;
    }],
    // à l'échelle : 11,5 par mètre
    plongee: [118, () => `<path d="M0 26 H320 V106 Q320 118 308 118 H12 Q0 118 0 106Z" fill="#7fd0f2"/><path d="M0 70 H320 V106 Q320 118 308 118 H12 Q0 118 0 106Z" fill="#3f9fd6"/><path class="ds-vague" d="M0 27 ${'q10 -9 20 0 t20 0 '.repeat(8)}V34 H0Z" fill="#d4f5ff"/>${txt(30, 18, '0 m')}<path d="M58 55 H262" stroke="#fff" stroke-width="2" stroke-dasharray="5 5"/>${txt(30, 60, '−2,5 m', 14)}
      ${apres(`<path d="M58 101 H262" stroke="#fff" stroke-width="2" stroke-dasharray="5 5"/>${txt(30, 106, '−6,5 m', 14, '#fff')}`)}
      <g class="ds-plongeur"><g transform="translate(148 55)"><path d="M-6 0 Q-28 -10 -38 6 M-6 4 Q-26 4 -36 16" stroke="#1d3b4a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-46 0 L-34 6 L-42 14Z M-44 14 L-32 16 L-40 25Z" fill="#ffb703"/><rect x="-10" y="-8" width="28" height="17" rx="8" fill="#1d3b4a"/><rect x="-10" y="-16" width="22" height="9" rx="4" fill="#ffd23f"/><circle cx="26" cy="0" r="10" fill="#ffd9b3"/><path d="M17 -5 Q26 -16 35 -5Z" fill="#8a5a3c"/><rect x="24" y="-5" width="13" height="9" rx="4" fill="#c4f1ff" stroke="#c23b2e" stroke-width="2.5"/></g>
        ${[0, 1, 2].map(k => `<circle class="ds-bulle" style="--k:${k}" cx="${190 + k * 7}" cy="46" r="${3 + k}" fill="#fff" opacity=".7"/>`).join('')}</g>${fleche(226, 58, 100, '#fff')}${txt(250, 86, '4 m', 17, '#fff')}<path d="M286 118 q-8 -14 0 -24 q8 -10 0 -20 M300 118 q8 -10 2 -20" stroke="#1f8a5c" stroke-width="5" fill="none" stroke-linecap="round"/>`],
    // à l'échelle : 9 par niveau, sans graduation pour ne pas donner la réponse
    ascenseur: [124, () => `<path d="M0 62 H320 V112 Q320 124 308 124 H12 Q0 124 0 112Z" fill="#a98058"/><path d="M0 59 H320 V67 H0Z" fill="#6bb84f"/><path d="M124 4 H196 V122 H124Z" fill="#cfe9f2"/><path d="M124 62 H196 V122 H124Z" fill="#4b382c"/><path d="M116 4 H204 M124 4 V122 M196 4 V122" stroke="${E}" stroke-width="5" stroke-linecap="round"/>${txt(78, 54, 'niveau 0', 14)}${txt(74, 94, 'niveau −3', 14, '#fff')}<path d="M110 89 H120" stroke="#fff" stroke-width="3"/>
      ${apres(`${txt(74, 112, 'niveau −5', 14, '#ffe56b')}<path d="M110 107 H120" stroke="#ffe56b" stroke-width="3"/>`)}
      <g class="ds-cabine"><path d="M160 -80 V76" stroke="#8a7a5a" stroke-width="2.5"/><rect x="138" y="75" width="44" height="28" rx="4" fill="#ffd23f" stroke="${E}" stroke-width="3"/><rect x="144" y="80" width="32" height="18" rx="2" fill="#fff6dc"/><path d="M152 98 Q160 88 168 98Z" fill="#2f86e0"/><circle cx="160" cy="89" r="5.5" fill="#ffd9b3"/><path d="M153 88 Q160 78 167 88Z" fill="#c23b2e"/></g>
      ${fleche(232, 89, 17, '#6fe3a0')}${txt(214, 40, '8', 18)}${fleche(282, 17, 107, '#ff9a8a')}${txt(262, 40, '10', 18)}${rubis(26, 108, .7, 'ds-brille', 1)}${rubis(222, 112, .6, 'ds-brille', 3)}`],
    phare: [104, () => `<path class="ds-rayon" d="M293 22 L200 4 V36Z" fill="#fff3a6"/><path d="M0 78 Q160 66 320 78 V104 H0Z" fill="#b7d98a"/><path d="M36 84 H266" stroke="#fff6dc" stroke-width="12" stroke-linecap="round"/><path d="M36 84 H220" stroke="#c23b2e" stroke-width="4" stroke-dasharray="9 7"/><path d="M224 84 H266" stroke="#2f86e0" stroke-width="4" stroke-dasharray="9 7"/><path d="M36 66 V60 H220 V66 M224 66 V60 H266 V66" stroke="${E}" stroke-width="2.5" fill="none"/>
      ${frac(122, 34, 2, 3)}${txt(144, 39, 'km', 13)}${frac(238, 34, 1, 6)}${txt(258, 39, 'km', 13)}<g class="ds-marche"><circle cx="36" cy="58" r="6" fill="#ffd9b3"/><path d="M27 57 H45 L40 50 H32Z" fill="#e0a93a"/><path d="M30 64 H42 L45 82 H27Z" fill="#17a398"/><path d="M33 82 V88 M39 82 V88" stroke="#1d3b4a" stroke-width="3"/></g>
      <path d="M282 90 L287 32 H299 L304 90Z" fill="#fff" stroke="${E}" stroke-width="2"/><path d="M284 72 H302 L301 58 H285.5Z M286 48 H300 L299.5 40 H286.5Z" fill="#ff5a4f"/><rect x="286" y="16" width="14" height="15" fill="#ffe56b" stroke="${E}" stroke-width="2"/><path d="M283 17 Q293 2 303 17Z" fill="#ff5a4f" stroke="${E}" stroke-width="2"/>`],
    corde: [108, () => { const bout = (x1, x2) => `<path d="M${x1} 58 H${x2}" stroke="${E}" stroke-width="15" stroke-linecap="round"/><path d="M${x1} 58 H${x2}" stroke="#e3b36a" stroke-width="11" stroke-linecap="round"/><path d="M${x1} 58 H${x2}" stroke="#a8772a" stroke-width="11" stroke-dasharray="2 9"/>`; return `<path d="M20 40 V34 H300 V40" stroke="${E}" stroke-width="2.5" fill="none"/>${frac(94, 14, 7, 8, 13)}${txt(114, 19, 'm', 13)}
      <g class="ds-coupe">${bout(148, 294)}<path d="M144 74 V80 H300 V74" stroke="${E}" stroke-width="2.5" fill="none"/><rect x="196" y="66" width="52" height="30" rx="6" fill="#fff6dc"/>${frac(214, 81, 1, 2, 13)}${txt(234, 86, 'm', 13)}</g>${bout(26, 132)}<path d="M20 74 V80 H136 V74" stroke="${E}" stroke-width="2.5" fill="none"/>${avant(txt(78, 98, '?', 20, '#c23b2e'))}${apres(frac(72, 93, 3, 8, 13) + txt(92, 98, 'm', 13))}
      <g transform="translate(-40 0)"><g class="ds-ciseaux"><path d="M172 36 L184 74 M188 36 L176 74" stroke="#8fa3a8" stroke-width="5" stroke-linecap="round"/><circle cx="169" cy="28" r="7" fill="none" stroke="#c23b2e" stroke-width="5"/><circle cx="191" cy="28" r="7" fill="none" stroke="#c23b2e" stroke-width="5"/></g></g>`; }],
    achats: [96, () => `<g class="ds-achat" style="--k:0"><g transform="translate(50 6)"><path d="M-28 6 L-10 0 L8 6 L28 0 V44 L8 50 L-10 44 L-28 50Z" fill="#f3d899" stroke="${E}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-10 0 V44 M8 6 V50" stroke="${E}" stroke-width="1.5" opacity=".5"/><path d="M-20 38 Q-6 14 6 28 T20 14" stroke="#c23b2e" stroke-width="3" stroke-dasharray="6 5" fill="none"/></g></g>${etiquette(42, 80, '3', 26)}${piece(66, 78)}
      ${txt(100, 42, '+', 24)}${[0, 1, 2, 3].map(k => `<g transform="translate(${138 + k * 48} 0)"><g class="ds-achat" style="--k:${k + 1}"><path d="M-5 32 H5 L3 62 H-3Z" fill="#8a5a3c" stroke="${E}" stroke-width="2"/><g class="ds-flamme" style="--k:${k}"><path d="M0 4 Q14 18 8 28 Q0 36 -8 28 Q-14 18 0 4Z" fill="#ff8f3f"/><path d="M0 14 Q7 22 4 28 Q0 32 -4 28 Q-7 22 0 14Z" fill="#ffe56b"/></g></g>${etiquette(-7, 80, '5', 24)}${piece(14, 78, 7)}</g>`).join('')}`],
    // une échelle de niveaux : celle ou celui qui porte « ds-grimpe » monte de --y à la fin
    'ecart-coffre': [130, () => {
      const y = n => 22 + (3 - n) * 12, X = 166;
      return `<path d="M0 0 H320 V${y(0)} H0Z" fill="#d4f5ff"/><path d="M0 ${y(0)} H320 V118 Q320 130 308 130 H12 Q0 130 0 118Z" fill="#a98058"/><path d="M0 ${y(0) - 3} H320 V${y(0) + 4} H0Z" fill="#6bb84f"/>
        <path d="M146 ${y(0)} H186 V130 H146Z" fill="#4b382c"/><path d="M${X - 8} ${y(2) - 6} V126 M${X + 8} ${y(2) - 6} V126 ${[2, 1, 0, -1, -2, -3, -4, -5].map(n => `M${X - 8} ${y(n) + 6} H${X + 8}`).join(' ')}" stroke="#e3b36a" stroke-width="2.5" fill="none"/>
        <path d="M186 ${y(2) + 2} H268 M198 ${y(2) + 2} V${y(0)} M256 ${y(2) + 2} V${y(0)}" stroke="${E}" stroke-width="4" stroke-linecap="round" fill="none"/>${coffre(228, y(2), .42)}
        <path d="M64 12 V126" stroke="#1d3b4a" stroke-width="2"/>${[3, 2, 1, 0, -1, -2, -3, -4, -5].map(n => `<path d="M58 ${y(n)} H70" stroke="#1d3b4a" stroke-width="2"/>${txt(44, y(n) + 4, String(n).replace('-', '−'), n === 2 || n === -4 ? 14 : 10, n === 2 || n === -4 ? '#c23b2e' : n < 0 ? '#fff' : '#1d3b4a')}`).join('')}
        <path d="M72 ${y(2)} H150 M72 ${y(-4)} H150" stroke="#c23b2e" stroke-width="1.8" stroke-dasharray="4 4"/>
        <g class="ds-grimpe" style="--y:${y(2) - y(-4)}px"><g transform="translate(${X} ${y(-4)})"><path d="M-6 -3 H6 L8 8 H-8Z" fill="#17a398" stroke="${E}" stroke-width="1.5"/><circle cx="0" cy="-9" r="6" fill="#ffd9b3" stroke="${E}" stroke-width="1.5"/><path d="M-8 -10 H8 L4 -16 H-4Z" fill="#e0a93a" stroke="${E}" stroke-width="1.5" stroke-linejoin="round"/></g></g>
        ${apres(etiquette(258, 100, '2 − (−4) = 6', 100))}`;
    }],
    'ecart-poisson': [126, () => {
      const y = n => 20 - n * 13, X = 170;
      return `<path d="M0 ${y(0)} H320 V114 Q320 126 308 126 H12 Q0 126 0 114Z" fill="#7fd0f2"/><path d="M0 ${y(-4)} H320 V114 Q320 126 308 126 H12 Q0 126 0 114Z" fill="#3f9fd6"/><path class="ds-vague" d="M0 ${y(0) + 1} ${'q10 -9 20 0 t20 0 '.repeat(8)}V${y(0) + 8} H0Z" fill="#d4f5ff"/>
        <path d="M64 ${y(0)} V122" stroke="#1d3b4a" stroke-width="2"/>${[0, -1, -2, -3, -4, -5, -6, -7].map(n => `<path d="M58 ${y(n)} H70" stroke="#1d3b4a" stroke-width="2"/>${txt(40, y(n) + 4, String(n).replace('-', '−') + (n ? '' : ' m'), n === -2 || n === -6 ? 14 : 10, n === -2 || n === -6 ? '#fff' : '#1d3b4a')}`).join('')}
        <path d="M72 ${y(-2)} H${X + 40} M72 ${y(-6)} H${X - 30}" stroke="#fff" stroke-width="1.8" stroke-dasharray="4 4"/>
        <g class="ds-brille"><g transform="translate(${X + 62} ${y(-2)})"><path d="M14 0 L26 -8 V8Z" fill="#ff8f3f" stroke="${E}" stroke-width="1.5" stroke-linejoin="round"/><ellipse cx="0" cy="0" rx="16" ry="9" fill="#ffd23f" stroke="${E}" stroke-width="1.5"/><circle cx="-8" cy="-2" r="2" fill="#1d3b4a"/></g></g>
        <g class="ds-grimpe" style="--y:${y(-2) - y(-6)}px"><g transform="translate(${X} ${y(-6)}) scale(.62)"><path d="M-6 0 Q-28 -10 -38 6 M-6 4 Q-26 4 -36 16" stroke="#1d3b4a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-46 0 L-34 6 L-42 14Z M-44 14 L-32 16 L-40 25Z" fill="#ffb703"/><rect x="-10" y="-8" width="28" height="17" rx="8" fill="#1d3b4a"/><rect x="-10" y="-16" width="22" height="9" rx="4" fill="#ffd23f"/><circle cx="26" cy="0" r="10" fill="#ffd9b3"/><path d="M17 -5 Q26 -16 35 -5Z" fill="#8a5a3c"/><rect x="24" y="-5" width="13" height="9" rx="4" fill="#c4f1ff" stroke="#c23b2e" stroke-width="2.5"/></g></g>
        ${apres(etiquette(252, 108, '−2 − (−6) = 4', 108))}`;
    }],
  };
  // ici, les dessins de la Crique ; chaque autre île a son fichier dans dessins/, qui complète la même table
  window.DESSINS = { table: DESSINS, aides: { E, txt, etiquette, avant, apres, piece, rubis, coffre, sac, balance } };

  /* ---------- un tableau de valeurs : [['Tours', '1', '2'], ['Prix (pièces)', '4', '7']] ----------
     La première case d'une ligne est son titre. Les cases acceptent un peu de HTML. */
  const page = new DOMParser();
  // le texte pur d'un bout de HTML, prêt pour un aria-label ; une fraction se lit « 3/4 »
  const texte = html => page.parseFromString(String(html).replace(/<span class="pt-frac"><b>(.*?)<\/b><b>(.*?)<\/b><\/span>/g, '$1/$2'), 'text/html')
    .body.textContent.replace(/\s+/g, ' ').trim().replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  // la première ligne donne les titres des colonnes ; cellule(contenu, ligne, colonne) → ce qu'on met dans une case
  const long = c => texte(c).length > 3 ? `<span class="tb-long">${c}</span>` : c;      // écrit plus petit
  const tableau = (lignes, cellule = long) => `<table class="tableau">${lignes.map((ligne, i) => `<tr>${ligne.map((c, j) =>
    j ? i ? `<td>${cellule(c, i, j)}</td>` : `<th scope="col">${cellule(c, i, j)}</th>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</table>`;
  // → un message si les lignes ne font pas un tableau lisible sur un téléphone, sinon null
  function verifieTableau(lignes) {
    if (!Array.isArray(lignes) || lignes.length < 2 || lignes.length > 3) return 'un tableau a 2 ou 3 lignes';
    if (!lignes.every(l => Array.isArray(l) && l.length >= 3 && l.length <= 6)) return 'un tableau a de 3 à 6 colonnes, titres compris';
    if (lignes.some(l => l.length !== lignes[0].length)) return 'les lignes du tableau n\'ont pas la même longueur';
    if (lignes.some(l => l.some(c => !['string', 'number'].includes(typeof c) || !texte(c)))) return 'une case du tableau n\'a pas de contenu';
    if (lignes.some(l => /^\?/.test(texte(l[0])))) return 'une ligne du tableau n\'a pas de titre';
    return null;
  }

  /* ---------- un graphique : { x: { nom, min, max, pas }, y: { nom, min, max, pas }, points: [[1, 20], …], relies } ----------
     Une seule fonction les trace tous. Elle rend un morceau de SVG de taille.l sur taille.h, sans la balise <svg> :
     on peut donc en poser plusieurs côte à côte. */
  const nb = v => String(v).replace('-', '−').replace('.', ',');
  const PRES = 1e-6, traits = ({ min, max, pas }) => Array.from({ length: Math.round((max - min) / pas) + 1 }, (_, k) => +(min + k * pas).toFixed(6));
  const TAILLE = { l: 320, h: 160, police: 13, rayon: 5.5 };
  const large = (v, police) => nb(v).length * police * .6;
  // où tombent les choses : les quatre bords du quadrillage, les nombres de chaque axe (xs, ys), et la place d'une valeur (px, py)
  function repere({ x, y }, taille) {
    const { l, h, police } = { ...TAILLE, ...taille }, xs = traits(x), ys = traits(y);
    const gauche = Math.max(...ys.map(v => large(v, police))) + 13, droite = l - Math.max(12, large(x.max, police) / 2 + 2), haut = police + 9, bas = h - 2 * police - 10;
    return { xs, ys, gauche, droite, haut, bas,
      px: v => gauche + (v - x.min) / (x.max - x.min) * (droite - gauche), py: v => bas - (v - y.min) / (y.max - y.min) * (bas - haut) };
  }
  function graphe(g, taille) {
    const { h, police, rayon } = { ...TAILLE, ...taille }, { xs, ys, gauche, droite, haut, bas, px, py } = repere(g, taille), { points = [] } = g;
    const mot = (x, y, t, cl, ancre) => `<text class="${cl}" x="${x}" y="${y}" text-anchor="${ancre}" font-size="${police}">${t}</text>`;
    return `<g class="graphe"><rect class="gr-fond" x="${gauche}" y="${haut}" width="${droite - gauche}" height="${bas - haut}"/>
      <path class="gr-grille" d="${xs.map(v => `M${px(v)} ${haut}V${bas + 4}`).join('')}${ys.map(v => `M${gauche - 4} ${py(v)}H${droite}`).join('')}"/>
      <path class="gr-axes" d="M${gauche} ${bas}V4m-4 6l4-6l4 6M${gauche} ${bas}H${droite + 9}m-6-4l6 4l-6 4"/>
      ${xs.map(v => mot(px(v), bas + police + 4, nb(v), 'gr-nombre', 'middle')).join('')}${ys.map(v => mot(gauche - 9, py(v) + police * .35, nb(v), 'gr-nombre', 'end')).join('')}
      ${mot(gauche + 9, police - 1, texte(g.y.nom), 'gr-nom', 'start')}${mot(droite, h - 4, texte(g.x.nom), 'gr-nom', 'end')}
      ${g.relies ? `<path class="gr-ligne" d="M${points.map(([a, b]) => `${px(a)} ${py(b)}`).join('L')}"/>` : ''}${points.map(([a, b]) => `<circle class="gr-point" cx="${px(a)}" cy="${py(b)}" r="${rayon}"/>`).join('')}</g>`;
  }
  // un point plus gros, relié aux deux axes par des pointillés ; valeurs : ses deux nombres s'affichent sur les axes
  function suivi(g, [a, b], taille, valeurs) {
    const { police, rayon } = { ...TAILLE, ...taille }, { gauche, bas, px, py } = repere(g, taille), x = px(a), y = py(b);
    const valeur = (v, cx, cy) => `<rect x="${cx - large(v, police) / 2 - 4}" y="${cy - police * .63}" width="${large(v, police) + 8}" height="${police * 1.26}" rx="5"/><text x="${cx}" y="${cy + police * .35}" text-anchor="middle" font-size="${police}">${nb(v)}</text>`;
    return `<g class="gr-suivi"><path d="M${x} ${y}V${bas}M${x} ${y}H${gauche}"/>${valeurs ? `<g class="gr-valeurs">${valeur(a, x, bas + police * .65 + 4)}${valeur(b, gauche - 9 - large(b, police) / 2, y)}</g>` : ''}<circle cx="${x}" cy="${y}" r="${rayon + 3}"/></g>`;
  }
  const lit = (g, [a, b], lien = ' ') => `${texte(g.x.nom)}${lien}${nb(a)}, ${texte(g.y.nom)}${lien}${nb(b)}`;
  const litAxes = ({ x, y }) => `Axe du bas : ${texte(x.nom)}, de ${nb(x.min)} à ${nb(x.max)}. Axe de gauche : ${texte(y.nom)}, de ${nb(y.min)} à ${nb(y.max)}.`;
  const litGraphe = g => `Graphique. ${litAxes(g)} Points${g.relies ? ' reliés' : ''} : ${g.points.map(p => lit(g, p)).join(' ; ')}.`;
  // → un message si le graphique ne se lit pas sur un téléphone, sinon null
  function verifieGraphe(g) {
    for (const [axe, nom] of [[g.x, 'du bas'], [g.y, 'de gauche']]) {
      if (!axe || !axe.nom || !texte(axe.nom)) return `l'axe ${nom} n'a pas de nom`;
      if (![axe.min, axe.max, axe.pas].every(Number.isFinite) || axe.pas <= 0) return `l'axe ${nom} a une borne illisible, ou un pas nul ou négatif`;
      const n = (axe.max - axe.min) / axe.pas;
      if (n < 1 - PRES || Math.abs(n - Math.round(n)) > PRES) return `l'axe ${nom} : l'écart entre min et max n'est pas un multiple du pas`;
      if (Math.round(n) > 6) return `l'axe ${nom} a plus de 7 traits`;
    }
    const dedans = (v, { min, max }) => Number.isFinite(v) && v >= min && v <= max;
    if (!Array.isArray(g.points) || !g.points.every(p => Array.isArray(p) && p.length === 2 && dedans(p[0], g.x) && dedans(p[1], g.y))) return 'un point du graphique est mal écrit ou hors du repère';
    return null;
  }
  window.graphe = Object.assign(graphe, { repere, suivi, lit, litAxes, litGraphe, verifie: verifieGraphe });

  /* ---------- un plan quadrillé : { min: -5, max: 5, axes, decor, fond: […], apres: […] } ----------
     Une seule fonction trace le plan de l'exercice, celui de la victoire et ceux des dessins nommés. Elle rend un morceau
     de SVG de 320 sur 320, sans la balise <svg>. plan.repere(q) donne px(x) et py(y), la place d'une valeur dans ce carré,
     et pas, la taille d'un carreau (29 quand le plan va de -5 à 5). */
  const COTE = 320, MARGE = 15, RONDS = 32;      // RONDS : le rayon d'un angle sur un plan sans ronds à toucher
  const COULEURS = { rouge: '#e0362c', bleu: '#2f86e0', vert: '#1f9d5a', or: '#e0a100', jaune: '#ffd23f', pierre: '#c7a877', vide: 'none' };
  function reperePlan({ min = -5, max = 5 }) {
    const pas = (COTE - 2 * MARGE) / (max - min), valeurs = Array.from({ length: max - min + 1 }, (_, k) => min + k);
    const px = v => MARGE + (v - min) * pas, py = v => COTE - MARGE - (v - min) * pas;
    return { min, max, pas, valeurs, px, py, xs: valeurs.map(px), ys: valeurs.map(py) };
  }
  const moins = ([a, b], [c, d]) => [a - c, b - d], croise = ([a, b], [c, d]) => a * d - b * c, long2 = ([a, b]) => Math.hypot(a, b);
  // tous les traits droits d'une liste d'éléments : [départ, arrivée, sans fin ?]
  const traitsDe = elements => elements.flatMap(([forme, a, b]) => forme === 'polygone' ? a.map((p, k) => [p, a[(k + 1) % a.length]]) : ['segment', 'pointille', 'droite'].includes(forme) ? [[a, b, forme === 'droite']] : []);
  // une droite, prolongée jusqu'aux bords du carré
  function prolonge([x1, y1], [x2, y2]) {
    const dx = x2 - x1, dy = y2 - y1, t = [];
    if (Math.abs(dx) > PRES) t.push(-x1 / dx, (COTE - x1) / dx);
    if (Math.abs(dy) > PRES) t.push(-y1 / dy, (COTE - y1) / dy);
    const dansLeCarre = t.map(k => [x1 + k * dx, y1 + k * dy]).filter(p => p.every(v => v > -PRES && v < COTE + PRES));
    return dansLeCarre.reduce((m, p) => dansLeCarre.reduce((n, r) => long2(moins(p, r)) > long2(moins(n[0], n[1])) ? [p, r] : n, m), [dansLeCarre[0], dansLeCarre[0]]);
  }

  // l'angle où un rond est posé → [sommet, un point sur chaque côté], ou null
  function secteur({ fond = [] }, rond) {
    const traits = traitsDe(fond), sommets = [];
    // les sommets : là où deux traits se rencontrent
    traits.forEach(([a, b, sansFin], i) => traits.slice(0, i).forEach(([c, d, sansFin2]) => {
      const u = moins(b, a), v = moins(d, c), n = croise(u, v);
      if (Math.abs(n) < PRES) return;
      const t = croise(moins(c, a), v) / n, s = croise(moins(c, a), u) / n, sur = (k, libre) => libre || (k > -PRES && k < 1 + PRES);
      if (sur(t, sansFin) && sur(s, sansFin2)) sommets.push([a[0] + t * u[0], a[1] + t * u[1]]);
    }));
    sommets.sort((a, b) => long2(moins(a, rond)) - long2(moins(b, rond)));
    for (const s of sommets) {
      const cotes = traits.flatMap(([a, b, sansFin]) => {
        const u = moins(b, a), l = long2(u), w = moins(s, a), t = (w[0] * u[0] + w[1] * u[1]) / l / l;
        if (Math.abs(croise(u, w)) / l > PRES || (!sansFin && (t < -PRES || t > 1 + PRES))) return [];
        return [sansFin || t < 1 - PRES ? u : null, sansFin || t > PRES ? [-u[0], -u[1]] : null].filter(Boolean);
      });
      const versRond = moins(rond, s), tour = v => Math.atan2(croise(versRond, v), versRond[0] * v[0] + versRond[1] * v[1]);
      // le côté le plus proche du rond en tournant dans un sens, puis dans l'autre
      const gauche = cotes.filter(v => tour(v) > PRES).sort((a, b) => tour(a) - tour(b))[0], droite = cotes.filter(v => tour(v) < -PRES).sort((a, b) => tour(b) - tour(a))[0];
      if (gauche && droite && tour(gauche) - tour(droite) < Math.PI - PRES) return [s, ...[gauche, droite].map(v => [s[0] + v[0], s[1] + v[1]])];
    }
    return null;
  }
  // tous les angles d'un plan ont le même rayon : celui qui va jusqu'au rond le plus loin de son sommet
  function rayonAngles(q, { pas }) {
    const loin = (q.cibles || []).map(c => [c, secteur(q, c)]).filter(([, s]) => s).map(([c, [s]]) => long2(moins(c, s)) * pas);
    return loin.length ? Math.max(...loin) : RONDS;
  }
  // un angle colorié. Le rouge a un double arc ; un angle droit est un carré
  function angle(q, [s, a, b], couleur) {
    const r = reperePlan(q), rayon = rayonAngles(q, r), S = [r.px(s[0]), r.py(s[1])];
    const [u, v] = [a, b].map(p => { const [x, y] = moins(p, s), l = Math.hypot(x, y); return [x / l, -y / l]; });
    const droit = Math.abs(u[0] * v[0] + u[1] * v[1]) < PRES, sens = croise(u, v) > 0 ? 1 : 0, f = n => +n.toFixed(2);
    const au = (l, w) => `${f(S[0] + l * w[0])} ${f(S[1] + l * w[1])}`;
    const arc = l => droit ? `${au(l * .65, u)}L${au(l * .65, [u[0] + v[0], u[1] + v[1]])}L${au(l * .65, v)}` : `${au(l, u)}A${f(l)} ${f(l)} 0 0 ${sens} ${au(l, v)}`;
    return `<g class="pl-angle" style="--c:${COULEURS[couleur] || couleur}"><path class="pl-plein" d="M${f(S[0])} ${f(S[1])}L${arc(rayon)}Z"/><path d="M${arc(rayon)}${couleur === 'rouge' ? `M${arc(rayon - 6)}` : ''}"/></g>`;
  }

  // le nom d'un point se met là où il est le plus loin des traits, des autres points et des ronds ; sur la réponse, il laisse la place du X
  function placeNom(q, point, elements) {
    const r = reperePlan(q), en = ([x, y]) => [r.px(x), r.py(y)], [X, Y] = en(point), ecart = q.rep && point[0] === q.rep[0] && point[1] === q.rep[1] ? 25 : 16;
    const lignes = traitsDe(elements).map(([a, b, sansFin]) => sansFin ? prolonge(en(a), en(b)) : [en(a), en(b)]);
    if (q.axes) lignes.push([[0, r.py(0)], [COTE, r.py(0)]], [[0, r.py(0) + 14], [COTE, r.py(0) + 14]], [[r.px(0), 0], [r.px(0), COTE]], [[r.px(0) - 13, 0], [r.px(0) - 13, COTE]]);
    const points = elements.filter(([f, p]) => f === 'point' && p !== point).map(e => en(e[1])), ronds = (q.cibles || []).map(en), cercles = elements.filter(([f]) => f === 'cercle');
    const aSegment = (p, [a, b]) => { const u = moins(b, a), w = moins(p, a), t = Math.max(0, Math.min(1, (w[0] * u[0] + w[1] * u[1]) / (u[0] ** 2 + u[1] ** 2 || 1))); return long2(moins(w, [t * u[0], t * u[1]])); };
    let mieux = [-1];
    for (let k = 0; k < 16; k++) {
      const a = (k * 5 % 16 - 6) * Math.PI / 8, p = [X + ecart * Math.cos(a), Y + ecart * Math.sin(a)];
      if (p.some(v => v < 9 || v > COTE - 9)) continue;
      const libre = Math.min(15, ...lignes.map(l => aSegment(p, l)), ...points.map(o => long2(moins(p, o)) - 4), ...ronds.map(o => long2(moins(p, o)) - 11),
        ...cercles.map(([, c, rayon]) => Math.abs(long2(moins(p, en(c))) - rayon * r.pas)));
      if (libre > mieux[0] + .5) mieux = [libre, p];
    }
    return mieux[1] || [X, Y - ecart];
  }

  // les éléments de fond et d'apres : chaque forme a son contrôle, son dessin et ce qu'en dit un lecteur d'écran
  const lieu = ([x, y]) => `${nb(x)}, ${nb(y)}`;
  const coul = (c, ...permises) => permises.includes(c), LIGNES = [undefined, 'rouge', 'bleu', 'vert', 'or'];
  const trait = cl => ({ bon: (d, [a, b, c], n) => n <= 4 && d(a) && d(b) && long2(moins(a, b)) > PRES && coul(c, ...LIGNES),
    trace: ({ en }, [a, b, c]) => { const [p, r] = cl === 'droite' ? prolonge(en(a), en(b)) : [en(a), en(b)]; return `<path class="pl-trait pl-${cl}" d="M${p}L${r}"${c ? ` style="stroke:${COULEURS[c]}"` : ''}/>`; } });
  const FORMES = {
    point: { bon: (d, [p, nom], n) => n <= 3 && d(p) && (nom === undefined || (typeof nom === 'string' && !!texte(nom))),
      trace({ en, q, elements }, [p, nom]) {
        const [x, y] = en(p), [a, b] = nom ? placeNom(q, p, elements) : [];
        return `<circle class="pl-point" cx="${x}" cy="${y}" r="4.5"/>${nom ? `<text class="pl-nom" x="${a.toFixed(1)}" y="${(b + 5.5).toFixed(1)}">${nom}</text>` : ''}`;
      }, lu: ([p, nom]) => `${nom ? texte(nom) : 'un point'} en ${lieu(p)}` },
    segment: { ...trait('segment'), lu: ([a, b]) => `segment de ${lieu(a)} à ${lieu(b)}` },
    pointille: { ...trait('pointille'), lu: ([a, b]) => `pointillé de ${lieu(a)} à ${lieu(b)}` },
    droite: { ...trait('droite'), lu: ([a, b, c]) => `droite${c === 'or' ? ' dorée' : c ? ` ${c}` : ''} qui passe par ${lieu(a)} et ${lieu(b)}` },
    polygone: { bon: (d, [ps, c], n) => n === 3 && Array.isArray(ps) && ps.length > 2 && ps.every(d) && coul(c, ...Object.keys(COULEURS)),
      trace: ({ en }, [ps, c]) => `<path class="pl-polygone" d="M${ps.map(en).join('L')}Z" fill="${COULEURS[c]}"${['pierre', 'vide'].includes(c) ? '' : ' stroke="none"'}/>`,
      lu: ([ps, c]) => `${{ 3: 'triangle', 4: 'quadrilatère' }[ps.length] || 'polygone'}${['pierre', 'vide'].includes(c) ? '' : ` ${c}`} de sommets ${ps.map(lieu).join(' ; ')}` },
    cercle: { bon: (d, [c, r], n) => n === 3 && d(c) && Number.isFinite(r) && r > 0 && d([c[0] - r, c[1] - r]) && d([c[0] + r, c[1] + r]),
      trace: ({ en, r }, [c, rayon]) => `<circle class="pl-cercle" cx="${en(c)[0]}" cy="${en(c)[1]}" r="${rayon * r.pas}"/>`,
      // le centre se tait s'il est la réponse
      lu: ([c, r], { rep }) => `cercle de ${nb(2 * r)} carreaux de large${rep && c[0] === rep[0] && c[1] === rep[1] ? '' : `, de centre ${lieu(c)}`}` },
    angle: { bon: (d, [s, a, b, c], n) => n === 5 && d(s) && d(a) && d(b) && Math.abs(croise(moins(a, s), moins(b, s))) > PRES && coul(c, 'rouge', 'bleu', 'vert', 'or'),
      trace: ({ q }, [s, a, b, c]) => angle(q, [s, a, b], c),
      lu: ([s, a, b, c]) => `angle ${c === 'or' ? 'doré' : c} de sommet ${lieu(s)}, entre ${lieu(a)} et ${lieu(b)}` },
    texte: { bon: (d, [p, t], n) => n === 3 && d(p) && typeof t === 'string' && !!texte(t),
      trace: ({ en }, [p, t]) => `<text class="pl-mot" x="${en(p)[0]}" y="${en(p)[1] + 5}">${t}</text>`, lu: ([, t]) => texte(t) },
  };
  // mots : les points et les textes de la liste, ou bien toutes ses autres formes ; elements : tout ce qu'un nom doit éviter
  function traceElements(q, liste, elements, mots, emballe = t => t) {
    const r = reperePlan(q), outils = { q, r, elements, en: ([x, y]) => [r.px(x), r.py(y)] };
    return liste.map(([forme, ...e], k) => ['point', 'texte'].includes(forme) === mots ? emballe(FORMES[forme].trace(outils, e), k) : '').join('');
  }
  function plan(q) {
    const r = reperePlan(q), { min, max, px, py, xs, ys, valeurs } = r, { fond = [], apres = [] } = q, bas = py(min), haut = py(max), zero = [px(0), py(0)];
    // les points et les noms passent par-dessus toutes les autres formes, même celles d'« apres »
    const couche = mots => `${traceElements(q, fond, fond, mots)}<g class="pl-apres">${traceElements(q, apres, [...fond, ...apres], mots, (t, k) => `<g style="--k:${k}">${t}</g>`)}</g>`;
    const axes = q.axes ? `<path class="pl-axes" d="M${xs[0] - 8} ${zero[1]}H${COTE - 7}M${zero[0]} ${bas + 8}V7"/>${valeurs.filter(v => v).map(v => `<text class="pl-nombre" x="${px(v)}" y="${zero[1] + 14}" text-anchor="middle">${nb(v)}</text><text class="pl-nombre" x="${zero[0] - 5}" y="${py(v) + 4}" text-anchor="end">${nb(v)}</text>`).join('')}<text class="pl-nombre" x="${zero[0] - 5}" y="${zero[1] + 14}" text-anchor="end">0</text>` : '';
    // un décor en deux morceaux : le premier passe sous le quadrillage, le second par-dessus la figure
    const decor = q.decor ? [DESSINS[q.decor][1](r, q)].flat() : [], habille = t => t ? `<g class="dessin ds-${q.decor}">${t}</g>` : '';
    return `<g class="plan">${decor.length > 1 ? habille(decor[0]) : ''}<path class="pl-grille" d="${xs.map(x => `M${x} ${haut}V${bas}`).join('')}${ys.map(y => `M${px(min)} ${y}H${px(max)}`).join('')}"/>${axes}
      ${decor.length === 1 ? habille(decor[0]) : ''}${couche(false)}${habille(decor[1])}${couche(true)}</g>`;
  }
  // ce qu'on voit avant de répondre, à voix haute ; « apres » n'en fait pas partie
  function litPlan(q) {
    const { min, max } = reperePlan(q), decor = q.decor && DESSINS[q.decor][2];
    return [`Plan quadrillé de ${nb(min)} à ${nb(max)}${q.axes ? ', avec deux axes' : ''}`, decor && String(decor).replace(/\.$/, ''), ...(q.fond || []).map(([forme, ...e]) => FORMES[forme].lu(e, q))]
      .filter(Boolean).map(t => t[0].toUpperCase() + t.slice(1)).join('. ') + '.';
  }
  const dansLePlan = ({ min = -5, max = 5 }, entier) => p => Array.isArray(p) && p.length === 2 && p.every(v => (entier ? Number.isInteger(v) : Number.isFinite(v)) && v >= min && v <= max);
  // → un message si le plan ne peut pas se dessiner, sinon null
  function verifiePlan(q) {
    const { min = -5, max = 5 } = q;
    if (!Number.isInteger(min) || !Number.isInteger(max)) return 'les bornes du plan doivent être entières';
    if (min >= max) return 'min doit être plus petit que max';
    if (max - min > 12) return 'le plan a plus de 12 carreaux de côté';
    if (q.axes && (min > 0 || max < 0)) return 'un plan avec des axes doit contenir 0';
    const d = dansLePlan(q);
    for (const nom of ['fond', 'apres']) {
      const liste = q[nom] === undefined ? [] : q[nom];
      if (!Array.isArray(liste)) return `${nom} n'est pas une liste`;
      for (const e of liste) {
        if (!Array.isArray(e) || !Object.hasOwn(FORMES, e[0])) return `${nom} : forme inconnue « ${Array.isArray(e) ? e[0] : e} »`;
        if (!FORMES[e[0]].bon(d, e.slice(1), e.length)) return `${nom} : « ${e[0]} » mal écrit, ou un de ses points est hors du plan`;
      }
    }
    if (q.decor !== undefined && !Object.hasOwn(DESSINS, q.decor)) return `décor inconnu « ${q.decor} »`;
    if (q.decor && DESSINS[q.decor][0] !== COTE) return `le décor « ${q.decor} » doit faire ${COTE} de haut`;
    return null;
  }
  window.plan = Object.assign(plan, { repere: reperePlan, secteur, angle, lit: litPlan, lieu, dedans: dansLePlan, verifie: verifiePlan });

  /* ---------- un diagramme en barres : { categories, noms, valeurs, max, pas, etiquettes, unite, couleurs, decor } ----------
     Une seule fonction trace celui de l'exercice, celui de la victoire et la figure d'une question. Elle rend un morceau de SVG
     de 320 de large, sans la balise <svg>. barres.repere(q) dit où tombent les barres et les graduations.
     Une barre est dessinée à la hauteur max, puis descendue (.ba-suit) : ce qui passe sous l'axe est caché. */
  const TEINTES = { violet: '#a78bfa', orange: '#ffab5c', lagon: '#4cc9d6', rose: '#ff8fbd', vert: '#6fcf7f', rouge: '#ff7a70', bleu: '#6fa8f7', jaune: '#ffd95e' };
  const PAR_DEFAUT = ['violet', 'orange', 'lagon', 'rose', 'vert'];
  // un motif par rang, pour ne jamais se fier à la seule couleur : points, rayures, vagues, croisillons, triangles
  const MOTIFS = ['M4 4h.01M12 12h.01', 'M-4 4L4 -4M0 16L16 0M12 20L20 12', 'M0 5q4 -5 8 0t8 0M0 13q4 -5 8 0t8 0', 'M0 0L16 16M16 0L0 16', 'M3 6l3 -5l3 5zM10 14l3 -5l3 5z'];
  const EMOJI = /\p{Extended_Pictographic}/u, POLICE_AXE = 12;
  let motifs = 0;      // un même diagramme peut être deux fois sur la page : chaque motif a son propre id
  const avecUnite = ({ unite }, v) => nb(v) + (unite ? `\u00a0${texte(unite)}` : '');
  // le nom lu à voix haute
  const nomBarre = ({ noms, categories }, k) => texte(noms ? noms[k] : categories[k]);
  // les hauteurs justes : la réponse d'un exercice à régler, sinon les valeurs du diagramme
  const hauteursJustes = q => q.mode === 'regler' ? q.rep : q.valeurs;
  // h : la hauteur totale. sommet : la place gardée au-dessus du diagramme pour le décor
  function repereBarres(q) {
    const sommet = q.decor ? DESSINS[q.decor][0] : 0, h = sommet + (!q.mode ? 172 : sommet || q.dessin ? 196 : 236), n = q.categories.length;
    const graduations = traits({ min: 0, max: q.max, pas: q.pas }), haut = sommet + 14, bas = h - (q.mode ? 36 : 30);      // un exercice garde la place d'une poignée sous l'axe
    const gauche = Math.max(...graduations.map(v => large(avecUnite(q, v), POLICE_AXE))) + 13, droite = COTE - 6, col = (droite - gauche) / n;
    const px = k => gauche + (k + .5) * col, py = v => bas - v / q.max * (bas - haut);
    return { h, sommet, gauche, droite, haut, bas, graduations, col, large: Math.min(56, col * .66), pas: (bas - haut) / (graduations.length - 1), px, py, xs: q.categories.map((_, k) => px(k)), ys: graduations.map(py), valeurs: hauteursJustes(q) };
  }
  // la taille d'un nom : il tient toujours dans sa colonne
  const policeNom = (nom, col) => EMOJI.test(nom) ? 20 : Math.min(15, (col - 5) / (nom.length * .58));
  // de combien descendre une barre dessinée à la hauteur max
  const descente = (r, v) => `transform:translateY(${(r.py(v) - r.haut).toFixed(2)}px)`;

  // hauteurs : celles des barres, si ce ne sont pas les bonnes. poignees : les barres se règlent
  function barres(q, { hauteurs = hauteursJustes(q), poignees } = {}) {
    const r = repereBarres(q), { gauche, droite, haut, bas, sommet, h, col, large: l, px } = r, serie = ++motifs;
    const rendu = q.decor ? DESSINS[q.decor][1](r, q) : {}, decor = typeof rendu === 'string' ? { dessous: rendu } : Array.isArray(rendu) ? { dessous: rendu[0], dessus: rendu[1] } : rendu;
    const habille = t => t ? `<g class="dessin ds-${q.decor}">${t}</g>` : '', chaque = f => q.categories.map((_, k) => f(k, px(k))).join('');
    const suit = (k, t) => `<g class="ba-suit" data-k="${k}" style="${descente(r, hauteurs[k])}">${t}</g>`;
    const corps = (x, cl, plus = '') => `<rect class="${cl}" x="${x - l / 2}" y="${haut}" width="${l}" height="${bas - haut + 20}" rx="4" ${plus}/>`;
    const id = k => `ba-motif-${serie}-${k}`;
    return `<g class="barres"><defs>${chaque(k => `<pattern id="${id(k)}" width="16" height="16" patternUnits="userSpaceOnUse"><path class="ba-motif" d="${MOTIFS[k]}"${k ? '' : ' stroke-width="5"'}/></pattern>`)}</defs>
      <rect class="ba-fond" x="${gauche}" y="${haut}" width="${droite - gauche}" height="${bas - haut}"/>${chaque((k, x) => `<rect class="ba-piste" data-k="${k}" x="${x - col / 2 + 2}" y="${sommet + 3}" width="${col - 4}" height="${h - sommet - 5}" rx="10"/>`)}
      ${habille(decor.dessous)}<path class="ba-grille" d="${r.ys.map(y => `M${gauche - 5} ${y}H${droite}`).join('')}"/>
      ${r.graduations.map((v, i) => i % Math.round((q.etiquettes || q.pas) / q.pas) ? '' : `<text class="ba-nombre" x="${gauche - 9}" y="${r.ys[i] + 4}" text-anchor="end" font-size="${POLICE_AXE}">${avecUnite(q, v)}</text>`).join('')}
      ${poignees ? chaque((k, x) => `<path class="ba-rail" d="M${x} ${bas}V${haut}"/>`) : ''}
      <svg class="ba-fosse" x="0" y="0" width="${COTE}" height="${bas}" viewBox="0 0 ${COTE} ${bas}">${chaque((k, x) => suit(k, `<g class="ba-barre" data-k="${k}">${decor.barres ? `<g class="dessin ds-${q.decor}">${decor.barres(k, r, q)}</g>`
        : corps(x, 'ba-couleur', `fill="${TEINTES[(q.couleurs || PAR_DEFAUT)[k]]}"`) + corps(x, '', `fill="url(#${id(k)})"`)}${corps(x, 'ba-bord')}${corps(x, 'ba-or')}</g>`))}</svg>
      <path class="ba-axe" d="M${gauche} ${bas}V${sommet + 5}M${gauche} ${bas}H${droite}"/>${habille(decor.dessus)}
      ${poignees ? chaque((k, x) => suit(k, `<g class="ba-poignee"><rect x="${x - 16}" y="${haut - 9}" width="32" height="18" rx="9"/><path d="M${x - 5} ${haut - 2}l5 -4l5 4M${x - 5} ${haut + 2}l5 4l5 -4"/></g>`)) : ''}
      ${chaque((k, x) => { const t = avecUnite(q, hauteurs[k]), w = Math.max(30, avecUnite(q, q.max).length * 8 + 8); return suit(k, `<g class="ba-valeur"><rect x="${x - w / 2}" y="${haut - 10}" width="${w}" height="20" rx="8"/><text data-k="${k}" x="${x}" y="${haut + 5}" text-anchor="middle" font-size="14">${t}</text></g>`); })}
      ${chaque((k, x) => { const nom = texte(q.categories[k]), s = policeNom(nom, col); return `<text class="ba-nom" x="${x}" y="${(h + bas) / 2 + (q.mode ? 4 : 0) + s * .36}" text-anchor="middle" font-size="${s.toFixed(1)}">${nom}</text>`; })}</g>`;
  }
  // ce qu'on voit, à voix haute ; un exercice tait ses valeurs : chaque barre dit la sienne
  function litBarres(q) {
    const decor = q.decor && DESSINS[q.decor][2];
    return `Diagramme en barres. Axe de 0 à ${avecUnite(q, q.max)}, une ligne tous les ${avecUnite(q, q.pas)}.${decor ? ` ${texte(decor).replace(/\.$/, '')}.` : ''}${q.mode ? '' : ` ${q.valeurs.map((v, k) => `${nomBarre(q, k)} : ${avecUnite(q, v)}`).join('. ')}.`}`;
  }
  const multiple = (a, b) => Number.isFinite(a) && a > 0 && Math.abs(a / b - Math.round(a / b)) < PRES;
  // → le message d'une liste de hauteurs mal écrite, sinon null
  function verifieHauteurs({ categories, max, pas }, liste, nom) {
    if (!Array.isArray(liste) || liste.length !== categories.length) return `${nom} : il faut une hauteur par barre`;
    if (!liste.every(v => Number.isFinite(v) && v >= 0 && v <= max)) return `${nom} : une hauteur n'est pas entre 0 et ${max}`;
    if (!liste.every(v => v === 0 || multiple(v, pas))) return `${nom} : une hauteur est entre deux graduations`;
    return null;
  }
  // → un message si le diagramme ne se lit pas sur un téléphone, sinon null
  function verifieBarres(q) {
    const { categories, noms, max, pas, etiquettes, unite, couleurs, decor } = q;
    if (!Array.isArray(categories) || categories.length < 2 || categories.length > 5) return 'il faut de 2 à 5 catégories';
    if (!categories.every(c => typeof c === 'string' && texte(c))) return 'une catégorie n\'a pas de nom';
    if (new Set(categories.map(texte)).size < categories.length) return 'deux catégories sont pareilles';
    if (noms !== undefined && (!Array.isArray(noms) || noms.length !== categories.length || !noms.every(c => typeof c === 'string' && texte(c)))) return 'il faut un nom à lire par catégorie';
    if (!noms && categories.some(c => EMOJI.test(c))) return 'une catégorie est un dessin : il manque noms, pour la lire à voix haute';
    if (!Number.isFinite(pas) || pas <= 0) return 'le pas est nul, négatif ou illisible';
    if (!multiple(max, pas)) return 'max n\'est pas un multiple de pas';
    if (etiquettes !== undefined && !multiple(etiquettes, pas)) return 'etiquettes n\'est pas un multiple de pas';
    if (Math.round(max / pas) > 12) return 'l\'axe a plus de 12 graduations';
    if (unite !== undefined && (typeof unite !== 'string' || !texte(unite))) return 'l\'unité est vide ou illisible';
    if (unite === '%' && max !== 100) return 'avec des %, max doit être 100';
    if (couleurs !== undefined && (!Array.isArray(couleurs) || couleurs.length !== categories.length || !couleurs.every(c => Object.hasOwn(TEINTES, c)) || new Set(couleurs).size < couleurs.length)) return 'il faut une couleur connue et différente par catégorie';
    if (decor !== undefined) {
      if (!Object.hasOwn(DESSINS, decor)) return `décor inconnu « ${decor} »`;
      if (DESSINS[decor][0] > (q.mode ? 100 : 0)) return `le décor « ${decor} » prend plus de ${q.mode ? 100 : 0} de haut au-dessus des barres`;
    }
    const { col } = repereBarres(q), trop = categories.map(texte).find(c => policeNom(c, col) < 11);
    if (trop) return `le nom « ${trop} » est trop long pour sa colonne`;
    return q.mode ? null : verifieHauteurs(q, q.valeurs, 'valeurs');
  }
  window.barres = Object.assign(barres, { repere: repereBarres, descente, avecUnite, nom: nomBarre, lit: litBarres, verifie: verifieBarres, verifieHauteurs });

  // → le dessin, ou '' si la question n'en a pas ; un { tableau }, un { graphe } ou un { barres } fait partie de l'énoncé, il se lit donc à voix haute
  window.dessin = (nom, gagne) => {
    const cl = gagne ? ' gagne' : '';
    if (nom && nom.tableau) {
      const lu = nom.tableau.map(([titre, ...cases]) => `${texte(titre)} : ${cases.map(c => texte(c) === '?' ? 'inconnu' : texte(c)).join(', ')}.`).join(' ');
      return `<div class="dessin ds-tableau${cl}" role="img" aria-label="Tableau. ${lu}">${tableau(nom.tableau)}</div>`;
    }
    const [h, contenu, lu] = nom && nom.graphe ? [TAILLE.h, () => graphe(nom.graphe), litGraphe(nom.graphe)]
      : nom && nom.barres ? [repereBarres(nom.barres).h, () => barres(nom.barres), litBarres(nom.barres)] : DESSINS[nom] || [];
    if (!contenu) return '';
    return `<svg class="dessin ds-${nom.graphe ? 'graphe' : nom.barres ? 'barres' : nom}${cl}" viewBox="0 0 320 ${h}" ${lu ? `role="img" aria-label="${lu}"` : 'aria-hidden="true"'}>${contenu()}</svg>`;
  };
  // → un message si le dessin d'une question ne peut pas s'afficher, sinon null
  window.dessin.erreur = nom => !nom || (typeof nom === 'string' && nom in DESSINS) ? null : nom.tableau ? verifieTableau(nom.tableau) : nom.graphe ? verifieGraphe(nom.graphe) : nom.barres ? verifieBarres({ ...nom.barres, mode: undefined }) : `dessin inconnu « ${typeof nom === 'string' ? nom : JSON.stringify(nom)} »`;
  Object.assign(window.dessin, { tableau, long, verifieTableau, texte });
})();
