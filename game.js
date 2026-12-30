/* Calculîles — la chasse au trésor des maths, sur le moteur Archipel (moteur/).
   Ici : la carte en parchemin, les décors, Pépite, les textes, les pierres de l'écrin et leurs défis.
   Chaque type d'exercice est un fichier de types/. */
(() => {
  'use strict';
  const { LEVELS, ISLANDS, QUESTIONS, NOTIONS, DEFIS } = window;
  const { blobPath, loop, sparkle, tree } = Archipel.svg;
  const SOLVED = 'Bravo\u00a0!\u00a0🎉';

  /* =========================================================
     LA CARTE : un parchemin de chasse au trésor
     ========================================================= */
  const MAP = {
    wide: { w: 1000, h: 640, R: 84, pos: { nombres: [180, 330], lettres: [395, 172], proportions: [410, 465], formes: [640, 165], hasard: [645, 445], algo: [834, 305] } },
    tall: { w: 600, h: 1000, R: 92, pos: { nombres: [165, 835], proportions: [430, 710], lettres: [160, 540], hasard: [435, 415], formes: [160, 245], algo: [440, 125] } },
  };
  const LINKS = [['nombres', 'lettres'], ['nombres', 'proportions'], ['lettres', 'proportions'], ['lettres', 'formes'], ['proportions', 'hasard'], ['formes', 'hasard'], ['hasard', 'algo']];
  const MAP_EXTRA = {
    wide: { compass: [915, 95], galion: [102, 102], islets: [[55, 585, 18], [945, 560, 20]] },
    tall: { compass: [530, 915], galion: [92, 92], islets: [[563, 565, 13], [52, 955, 12]] },
  };

  // le contour abîmé du parchemin ; le hasard vient de sinus, pour garder la même déchirure à chaque affichage
  function parchemin(w, h) {
    const PAS = 24, coins = [[0, 0], [w, 0], [w, h], [0, h]], pts = [];
    coins.forEach(([x1, y1], c) => {
      const [x2, y2] = coins[(c + 1) % 4], n = Math.round(Math.hypot(x2 - x1, y2 - y1) / PAS), dx = Math.sign(x2 - x1), dy = Math.sign(y2 - y1);
      for (let k = 0; k < n; k++) {
        const creux = 5 + 3 * Math.sin(k * 2.1 + c * 5) + 3 * Math.sin(k * .7 + c) + (k ? 0 : 5) + ((k + c * 3) % 13 === 6 ? 11 : 0);
        pts.push([x1 + dx * (k * PAS || creux) - dy * creux, y1 + dy * (k * PAS || creux) + dx * creux].map(n => n.toFixed(1)).join(' '));
      }
    });
    return `M${pts.join('L')}Z`;
  }

  // les trésors des îles : une pierre taillée, qui scintille
  const gem = (x, y, sc, c, clair) => `<g transform="translate(${x} ${y}) scale(${sc})"><path d="M-14 -5 L-8 -14 H8 L14 -5 L0 14Z" fill="${c}"/><path d="M-14 -5 L-8 -14 L-5 -5Z M5 -5 L8 -14 L14 -5Z M-5 -5 H5 L0 14Z" fill="${clair}" opacity=".6"/><path d="M-6 -12 H1 L-1 -7 H-8Z" fill="#fff" opacity=".7"/></g>${sparkle(x + 11 * sc, y - 13 * sc, (x + 100) % 7 / 5, '#fff')}`;
  const palm = (x, y, sc, b) => `<g transform="translate(${x} ${y}) scale(${sc})"><path d="M-4 0 Q-1 -24 5 -44 L10 -42 Q5 -22 5 0Z" fill="#a06c3f"/><path d="M-2 -10 L5 -9 M0 -20 L7 -19 M3 -31 L9 -30" stroke="#7d5230" stroke-width="2"/>
    <g transform="translate(7 -44)"><g><animateTransform attributeName="transform" type="rotate" values="-4;4;-4" dur="4s" begin="${b}s" repeatCount="indefinite"/>
    ${[-168, -128, -90, -52, -12].map((a, k) => `<path d="M0 0 Q16 -11 34 2 Q16 3 0 0Z" fill="${k % 2 ? '#3dbb66' : '#2f9e55'}" transform="rotate(${a + 8})"/>`).join('')}
    <circle cx="-3" cy="4" r="3.6" fill="#7d5230"/><circle cx="4" cy="4" r="3.6" fill="#8a5a3c"/></g></g></g>`;
  const waves = (y, w, c, dur) => `<g><animateTransform attributeName="transform" type="translate" values="-5 0;5 0;-5 0" dur="${dur}s" repeatCount="indefinite"/><path d="M${-w} ${y} ${`q${w / 8} -7 ${w / 4} 0 `.repeat(8)}" stroke="${c}" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>`;
  const clover = (x, y, sc, b) => `<g transform="translate(${x} ${y}) scale(${sc})"><g><animateTransform attributeName="transform" type="rotate" values="-7;7;-7" dur="3s" begin="${b}s" repeatCount="indefinite"/>
    <path d="M0 0 Q3 9 -1 18" stroke="#1f8a45" stroke-width="3" fill="none" stroke-linecap="round"/>${[0, 90, 180, 270].map(a => `<path d="M0 0 C-12 -5 -9 -17 0 -12 C9 -17 12 -5 0 0Z" fill="#2fbf5f" transform="rotate(${a + 45})"/>`).join('')}<circle r="2" fill="#8be89f"/></g></g>`;
  const die = (pips) => `<rect x="-11" y="-11" width="22" height="22" rx="5" fill="#fff" stroke="#d8c8f0" stroke-width="1.5"/>${pips.map(([x, y]) => `<circle cx="${x * 5.5}" cy="${y * 5.5}" r="2.3" fill="#8b5cf6"/>`).join('')}`;

  // les décors animés de chaque île (dessinés pour un rayon de 100)
  const DECOR = {
    // une crique de pirates : l'épave, le coffre, et un piquet gradué au-dessus et en dessous de la mer
    nombres: () => `<path d="M-80 16 Q-74 -30 -20 -32 Q48 -36 74 -4 Q88 30 46 50 Q-6 68 -52 52 Q-82 42 -80 16Z" fill="#fff1c9"/>
      <path d="M-64 16 Q-58 -14 -16 -14 Q30 -14 34 10 Q38 26 14 34 Q-14 46 -44 38 Q-66 32 -64 16Z" fill="#35aee8"/><path d="M-54 16 Q-48 -6 -16 -6 Q20 -6 24 10 Q24 20 4 26 Q-20 34 -40 29 Q-56 26 -54 16Z" fill="#6fd0f7"/>
      ${palm(66, 0, .95, 1)}
      <g transform="translate(-16 14) rotate(-13)"><path d="M-4 -4 L-9 -72 L-3 -72 L4 -4Z" fill="#8a5a3c"/><path d="M-34 -58 L24 -62 L23 -57 L-33 -53Z" fill="#a06c3f"/><path d="M-30 -54 L20 -57 Q26 -38 17 -22 L8 -29 L2 -18 L-6 -28 L-14 -17 L-20 -27 L-29 -20 Q-24 -38 -30 -54Z" fill="#fffaf0" stroke="#d9c9a4" stroke-width="2"/>
        <circle cx="-5" cy="-42" r="7" fill="#5b4636"/><path d="M-9 -37 H-1 V-32 H-9Z" fill="#5b4636"/><circle cx="-8" cy="-43" r="2" fill="#fffaf0"/><circle cx="-2" cy="-43" r="2" fill="#fffaf0"/><path d="M-8 -72 L14 -78 L10 -71 L15 -65 L-7 -66Z" fill="#c23b2e"/>
        <path d="M-46 -16 L-34 -12 L-28 -4 L-10 -8 L2 -3 L22 -8 L38 -18 Q38 6 20 16 H-24 Q-44 8 -46 -16Z" fill="#8a5a3c"/><path d="M-43 -4 Q0 8 36 -6 M-37 6 Q0 16 30 5" stroke="#5f3a22" stroke-width="2.5" fill="none"/><path d="M-12 1 L-2 -1 L2 6 L-6 12 L-14 8Z" fill="#3a2314"/></g>
      ${waves(26, 32, '#d4f5ff', 4)}
      <g transform="translate(-62 26)"><rect x="-4" y="-34" width="8" height="54" rx="3" fill="#fff" stroke="#8a5a3c" stroke-width="2"/><path d="M-4 -24 H4 M-4 -14 H4 M-4 6 H4 M-4 14 H4" stroke="#8a5a3c" stroke-width="2"/><path d="M-8 -4 H8" stroke="#c23b2e" stroke-width="4"/></g>
      <g transform="translate(46 36)"><path d="M-22 -8 L-18 -30 Q0 -38 20 -29 L22 -8Z" fill="#b97a3a" stroke="#5f3a22" stroke-width="2.5"/><path d="M-20 -6 Q-10 -20 0 -14 Q12 -20 20 -6Z" fill="#ffd23f"/>${[[-10, -11], [2, -14], [12, -9], [-2, -8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#ffe88f" stroke="#c98a12" stroke-width="1.5"/>`).join('')}
        <rect x="-23" y="-7" width="46" height="22" rx="4" fill="#c9803f" stroke="#5f3a22" stroke-width="2.5"/><path d="M-23 0 H23" stroke="#ffd23f" stroke-width="4"/><rect x="-5" y="-4" width="10" height="11" rx="2" fill="#ffe88f" stroke="#5f3a22" stroke-width="1.5"/></g>
      ${gem(14, 50, .6, '#ff3d62', '#ffb0bf')}${gem(74, 40, .6, '#ff3d62', '#ffb0bf')}${sparkle(40, 16, .3)}`,
    // des ruines : une lettre gravée cache un nombre
    lettres: () => `${[[-64, -14, 22], [64, -14, 22], [-44, -34, 20], [46, -36, 20]].map(([x, y, r], k) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${k % 2 ? '#1f8a4c' : '#2aa35b'}"/>`).join('')}${palm(-70, 34, .95, 0)}
      <path d="M-40 34 V-46 H-20 V-14 A20 20 0 0 1 20 -14 V-46 H40 V34 H20 V-12 A20 20 0 0 0 -20 -12 V34Z" fill="#aab3a6"/><path d="M-40 -46 H-20 V34 H-28 V-38 H-40Z M20 -46 H28 V34 H20Z" fill="#c3cabd"/><path d="M-48 -62 H22 L28 -56 H48 V-44 H-48Z" fill="#bcc4b6" stroke="#7f897f" stroke-width="2"/>
      <text y="-47" text-anchor="middle" font-size="14" font-weight="700" letter-spacing="5" fill="#4b5a4e">a b c</text><path d="M-48 -62 Q-44 -46 -38 -40 M44 -46 Q48 -28 40 -18" stroke="#3dbb66" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-52 -58 Q-34 -72 -12 -62 Q-30 -54 -52 -58Z" fill="#3dbb66"/>
      <g transform="translate(-44 44) rotate(-7)"><path d="M-17 0 V-30 Q-17 -46 0 -46 Q17 -46 17 -30 V0Z" fill="#dfe4d8" stroke="#7f897f" stroke-width="2.5"/><text y="-13" text-anchor="middle" font-size="32" font-weight="700" fill="#17774a">x</text></g>
      <g transform="translate(46 46) rotate(8)"><path d="M-17 0 V-34 L-6 -42 L4 -36 L17 -44 V0Z" fill="#dfe4d8" stroke="#7f897f" stroke-width="2.5"/><text y="-10" text-anchor="middle" font-size="30" font-weight="700" fill="#17774a">y</text></g>
      <g transform="translate(0 50)"><path d="M-22 0 L-19 -17 H19 L22 0Z" fill="#cfd5c8" stroke="#7f897f" stroke-width="2.5"/><text y="-3" text-anchor="middle" font-size="15" font-weight="700" fill="#4b5a4e">x = ?</text></g>
      <g transform="translate(20 -76)"><g><animateTransform attributeName="transform" type="rotate" values="-6;8;-6" dur="2.4s" repeatCount="indefinite"/><path d="M-3 6 L-12 26 L0 14Z" fill="#3f7bff"/><ellipse rx="10" ry="13" fill="#ff5a4f"/><path d="M-9 -2 Q-12 12 0 14 Q-2 4 -9 -2Z" fill="#ffd23f"/><circle cx="3" cy="-6" r="4" fill="#fff"/><circle cx="4" cy="-6" r="2" fill="#3a1d4d"/><path d="M8 -6 Q17 -5 10 3Z" fill="#ffb703"/></g></g>
      ${gem(0, 16, .9, '#12b76a', '#a6f4c5')}${gem(74, 48, .5, '#12b76a', '#a6f4c5')}`,
    // un marché : les étals, les prix et la balance
    proportions: () => `${[[-44, '#2f86e0', '#ff8f3f', '#ffb703'], [44, '#e0457b', '#7ac74f', '#b7e07a']].map(([x, c, f1, f2]) => `<g transform="translate(${x} 0)"><path d="M-32 -30 V28 M32 -30 V28" stroke="#8a5a3c" stroke-width="5"/>
        <rect x="-30" y="-24" width="60" height="30" fill="#5b4636" opacity=".55"/>${[-20, -7, 6, 19].map((q, k) => `<circle cx="${q}" cy="-1" r="7" fill="${k % 2 ? f1 : f2}"/>`).join('')}${[-13, 0, 13].map((q, k) => `<circle cx="${q}" cy="-10" r="7" fill="${k % 2 ? f2 : f1}"/>`).join('')}
        <path d="M-37 5 H37 V28 H-37Z" fill="#c9803f" stroke="#7d5230" stroke-width="2.5"/><path d="M-36 13 H36 M-36 21 H36" stroke="#7d5230" stroke-width="1.5" opacity=".6"/>
        <path d="M-34 -54 H34 L42 -28 H-42Z" fill="#fff"/>${[-3, -1, 1].map(k => `<path d="M${k * 34 / 3} -54 h${34 / 3} L${(k + 1) * 14} -28 h-14Z" fill="${c}"/>`).join('')}${[-3, -2, -1, 0, 1, 2].map(k => `<path d="M${k * 14} -28 a7 7 0 0 0 14 0Z" fill="${k % 2 ? c : '#fff'}"/>`).join('')}<path d="M-34 -54 H34 L42 -28 H-42Z" fill="none" stroke="#7d5230" stroke-width="2"/></g>`).join('')}
      <g transform="translate(-44 -65) rotate(-4)"><path d="M-12 6 V14 M12 6 V14" stroke="#8a5a2b" stroke-width="3"/><rect x="-23" y="-10" width="46" height="20" rx="4" fill="#fff6dc" stroke="#8a5a2b" stroke-width="1.5"/><text y="5" text-anchor="middle" font-size="14" font-weight="700" fill="#c2255c">−20 %</text></g>
      <g transform="translate(4 52)"><path d="M-16 4 H16 L10 -4 H-10Z M-3 -2 V-58 H3 V-2Z" fill="#c98a12" stroke="#7d5230" stroke-width="1.5"/><g transform="translate(0 -56)"><g><animateTransform attributeName="transform" type="rotate" values="-6;6;-6" dur="4s" repeatCount="indefinite"/><path d="M-32 -2 H32 V2 H-32Z" fill="#ffd23f" stroke="#7d5230" stroke-width="1.5"/>
        ${[-30, 30].map(x => `<path d="M${x} 0 L${x - 13} 26 M${x} 0 L${x + 13} 26" stroke="#7d5230" stroke-width="1.5"/><path d="M${x - 15} 26 H${x + 15} Q${x} 42 ${x - 15} 26Z" fill="#ffd23f" stroke="#7d5230" stroke-width="1.5"/>`).join('')}<circle cx="-34" cy="21" r="5" fill="#ffe88f" stroke="#c98a12" stroke-width="1.5"/><circle cx="-25" cy="21" r="5" fill="#ffe88f" stroke="#c98a12" stroke-width="1.5"/>${gem(30, 17, .6, '#2563eb', '#a9c8ff')}</g></g></g>
      ${gem(-66, 44, .7, '#2563eb', '#a9c8ff')}${gem(68, 44, .6, '#2563eb', '#a9c8ff')}`,
    // des pyramides, pour la géométrie
    formes: () => `<ellipse cx="0" cy="36" rx="88" ry="22" fill="#f7dfa0"/><circle cx="-54" cy="-50" r="13" fill="#ffd23f">${loop('r', '13;15;13', 3)}</circle>
      <path d="M34 -26 L-2 34 H82Z" fill="#e8bd62"/><path d="M34 -26 L48 34 H82Z" fill="#bd8a3a"/>
      <path d="M-14 -64 L-78 38 H22Z" fill="#f6d27c"/><path d="M-14 -64 L22 38 H52Z" fill="#cf9b45"/>${[-40, -18, 4, 22].map((y, k) => { const t = (y + 64) / 102; return `<path d="M${(-14 - 64 * t).toFixed(1)} ${y} L${(-14 + 36 * t).toFixed(1)} ${y} L${(-14 + 66 * t).toFixed(1)} ${y}" stroke="#a8772a" stroke-width="1.6" fill="none" opacity=".65"/>`; }).join('')}
      <path d="M-14 -64 L-26.500 -44 H-7Z" fill="#fff6c9"/><path d="M-14 -64 L-7 -44 H-1Z" fill="#ffd23f"/><path d="M-38 38 V22 L-28 12 L-18 22 V38Z" fill="#5b3d22"/>
      <path d="M58 44 L61 -4 L66 -13 L71 -4 L74 44Z" fill="#fff0c4" stroke="#a8772a" stroke-width="2"/><path d="M63 6 h6 M66 14 l4 6 h-8Z M62 28 h8 v6 h-8Z" stroke="#8a5a2b" stroke-width="1.8" fill="none"/>
      ${palm(-74, 48, .7, 0)}<g transform="translate(4 52)"><path d="M-22 0 V-22 L16 0Z" fill="#8a7bd0" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><path d="M-22 -7 H-15 V0" stroke="#fff" stroke-width="2" fill="none"/></g>
      <g><animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="2.6s" repeatCount="indefinite"/>${gem(-14, -84, .95, '#7fdcff', '#ffffff')}</g>`,
    // une fête foraine : la grande roue tourne, les dés sautent
    hasard: () => { const N = 8, R = 36, bouts = [...Array(N)].map((_, k) => [Math.cos(k * 2 * Math.PI / N) * R, Math.sin(k * 2 * Math.PI / N) * R]); return `<path d="M-26 -30 L-46 38 H-38 L-24 -10 L-10 38 H-2Z" fill="#6d5a8a"/>
      <g transform="translate(-24 -30)"><g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="24s" repeatCount="indefinite"/><circle r="${R}" fill="#fff" opacity=".35"/><circle r="${R}" fill="none" stroke="#a55fe0" stroke-width="5"/><circle r="22" fill="none" stroke="#a55fe0" stroke-width="2"/><path d="${bouts.map(([x, y]) => `M0 0L${x.toFixed(1)} ${y.toFixed(1)}`).join('')}" stroke="#a55fe0" stroke-width="2.5"/>
        ${bouts.map(([x, y], k) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="${['#ff5a4f', '#ffd23f', '#3dbb66', '#4fb0ff'][k % 4]}" stroke="#fff" stroke-width="2"/>`).join('')}<circle r="7" fill="#ffd23f" stroke="#fff" stroke-width="2"/></g></g>
      <g transform="translate(42 0)"><path d="M-32 -4 H32 L28 38 H-28Z" fill="#fff"/><path d="M-32 -4 h13 L-17 38 H-28Z M-6 -4 H6 V38 H-6Z M19 -4 H32 L28 38 H17Z" fill="#ff5a7a"/><path d="M0 -44 L-38 -2 H38Z" fill="#fff"/><path d="M0 -44 L-38 -2 H-20Z M0 -44 L-7 -2 H7Z M0 -44 L20 -2 H38Z" fill="#ff5a7a"/><path d="M0 -44 L-38 -2 H38Z" fill="none" stroke="#b03a63" stroke-width="2" stroke-linejoin="round"/><path d="M-9 38 Q-9 12 0 8 Q9 12 9 38Z" fill="#5b2a4d"/><path d="M0 -44 V-60 L16 -54 L0 -48" fill="#ffd23f" stroke="#8a5a2b" stroke-width="2" stroke-linejoin="round"/></g>
      <g transform="translate(14 44)"><g><animateTransform attributeName="transform" type="translate" values="0 0;0 -15;0 0;0 0" keyTimes="0;.2;.4;1" dur="2.2s" repeatCount="indefinite"/><g transform="rotate(12) scale(1.15)">${die([[-1, -1], [1, 1], [0, 0], [-1, 1], [1, -1]])}</g></g></g>
      <g transform="translate(-16 48) rotate(-14)">${die([[-1, -1], [0, 0], [1, 1]])}</g>
      ${gem(-62, 42, .8, '#a855f7', '#e4c8ff')}${gem(76, 44, .55, '#a855f7', '#e4c8ff')}${clover(44, 48, .7, 1.1)}`; },
    algo: () => `<path d="M-52 44 Q-48 18 -16 22 Q0 12 20 22 Q50 18 54 44 Q0 58 -52 44Z" fill="#9b958a"/><path d="M-52 44 Q-48 18 -16 22 Q-22 34 -10 50 Q-36 50 -52 44Z" fill="#b8b2a6"/>
      <g opacity=".75">${loop('opacity', '.85;.25;.85', 3)}<path d="M0 -56 L-84 -78 V-34Z M0 -56 L84 -78 V-34Z" fill="#fff3a6"/></g>
      <path d="M-17 28 L-11 -42 H11 L17 28Z" fill="#fff"/><path d="M-16.5 22 L-15 4 H15 L16.5 22Z M-14 -8 L-12.6 -25 H12.6 L14 -8Z" fill="#ff6b5e"/><path d="M4 -42 H11 L17 28 H8Z" fill="#3a2556" opacity=".1"/>
      <path d="M-6 28 V16 A6 6 0 0 1 6 16 V28Z" fill="#6d4a35"/><rect x="-16" y="-46" width="32" height="6" rx="3" fill="#6d5a8a"/><rect x="-10" y="-64" width="20" height="18" rx="3" fill="#ffe56b">${loop('fill', '#ffe56b;#fffbd6;#ffe56b', 3)}</rect><path d="M-14 -63 Q0 -86 14 -63Z" fill="#ff6b5e"/><circle cy="-77" r="3" fill="#6d5a8a"/>
      ${[['#4fb0ff', 28], ['#ffb703', 15], ['#3dbb66', 2]].map(([c, y], k) => `<path d="M35 ${y} h6 l3 3 h6 l3 -3 h${14 - k * 3} v12 h${k * 3 - 14} l-3 3 h-6 l-3 -3 h-6Z" fill="${c}" stroke="#fff" stroke-width="1.5"/>`).join('')}
      ${waves(50, 60, '#d4f3ff', 4)}<circle cx="-40" cy="28" r="8" fill="#ffe08a" stroke="#e0a93a" stroke-width="1.5"/><circle cx="-43" cy="25" r="2.5" fill="#fff"/>${sparkle(-32, 18, .4, '#fff')}`,
  };

  // les emojis semés le long du chemin de chaque île
  const PATH_DECO = {
    nombres: ['🏴‍☠️', '🐚', '🦀', '⚓', '🪙', '🦜', '🛶', '🌴'],
    lettres: ['🗿', '🦜', '📜', '🌿', '🗝️', '🦋', '🪨', '🐒'],
    proportions: ['⚖️', '🍎', '🧺', '🍋', '🪙', '🥖', '🏷️', '🧀'],
    formes: ['🏺', '🐪', '📐', '🌵', '🧭', '🦂', '🌴', '☀️'],
    hasard: ['🎡', '🎲', '🎪', '🍀', '🎯', '🎈', '🔮', '🍿'],
    algo: ['🐚', '⚙️', '🦭', '🧩', '🔦', '🐦', '⚓', '⭐'],
  };

  const ENCRE = '#8a5a2b';
  const compass = (x, y) => `<g transform="translate(${x} ${y})"><g><animateTransform attributeName="transform" type="rotate" values="-6;6;-6" dur="5s" repeatCount="indefinite"/>
    <circle r="31" fill="#fff3cf" stroke="${ENCRE}" stroke-width="2"/><circle r="25" fill="none" stroke="${ENCRE}" stroke-dasharray="1.5 5"/>
    <path d="M0 -13 L13 -13 L13 0 L13 13 L0 13 L-13 13 L-13 0 L-13 -13Z" fill="#e2b866" transform="rotate(45) scale(.8)"/>
    <path d="M0 -40 L7 0 L0 40 L-7 0Z M-40 0 L0 -7 L40 0 L0 7Z" fill="#fff8e6" stroke="${ENCRE}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M0 -40 L7 0 H0Z M0 40 L-7 0 H0Z M40 0 L0 7 V0Z M-40 0 L0 -7 V0Z" fill="#c23b2e"/><circle r="4.5" fill="#ffd23f" stroke="${ENCRE}" stroke-width="1.5"/></g>
    <text y="-45" font-size="17" font-weight="700" fill="${ENCRE}">N</text></g>`;
  // le galion : il tangue, ses voiles et son pavillon claquent
  const galion = (x, y) => `<g transform="translate(${x} ${y})"><g><animateTransform attributeName="transform" type="rotate" values="-3;3;-3" dur="4s" repeatCount="indefinite"/><g stroke="${ENCRE}" stroke-width="2" stroke-linejoin="round">
    <path d="M-22 6 V-46 M4 6 V-58 M27 6 V-42 M40 0 L62 -14" stroke-width="3.5" fill="none"/>
    ${[[-22, -40, 11, 17], [-22, -20, 14, 18], [4, -51, 12, 19], [4, -29, 16, 23], [27, -36, 9, 15], [27, -18, 11, 15]].map(([a, b, l, t]) => `<path d="M${a - l} ${b} H${a + l} Q${a + l + 7} ${b + t / 2} ${a + l} ${b + t} H${a - l} Q${a - l + 7} ${b + t / 2} ${a - l} ${b + t}Z" fill="#fffaf0"/>`).join('')}
    <path d="M36 -34 L60 -13 L38 -6Z" fill="#fffaf0"/><path d="M4 -66 L-15 -63 L-11 -58 L-16 -54 L4 -55Z" fill="#3a2a22">${loop('d', 'M4 -66 L-15 -63 L-11 -58 L-16 -54 L4 -55Z;M4 -66 L-14 -67 L-11 -62 L-15 -57 L4 -55Z;M4 -66 L-15 -63 L-11 -58 L-16 -54 L4 -55Z', 1.4)}</path>
    <path d="M-46 -14 H-28 V-2 H30 L48 -8 Q44 16 30 22 H-32 Q-44 12 -46 -14Z" fill="#a06c3f"/><path d="M-45 -5 H-28 M-43 6 Q0 12 43 4" stroke="#ffd23f" stroke-width="3" fill="none"/></g>
    ${[-26, -10, 6, 22].map(a => `<rect x="${a - 3}" y="11" width="6" height="6" rx="1" fill="#4a2c17"/>`).join('')}<rect x="-41" y="-11" width="7" height="5" rx="1" fill="#ffe88f"/></g>
    <path d="M-54 24 q9 -8 18 0 t18 0 t18 0 t18 0 t18 0 t18 0" stroke="${ENCRE}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/></g>`;
  const FOG = [[-58, -8, 44], [-14, -34, 54], [46, -14, 46], [-34, 28, 42], [24, 30, 48], [0, -2, 56]];
  const bulles = (plus, c) => FOG.map(([cx, cy, r], k) => `<circle cx="${cx}" cy="${cy}" r="${r + plus}" fill="${c}">${loop('cx', `${cx};${cx + 7};${cx}`, 4 + k % 3)}</circle>`).join('');
  const fogCloud = () => `<g class="fog">${bulles(3, '#b98d55')}${bulles(0, '#fffaf0')}
    <path d="M-20 -6 Q-14 -1 -8 -6 M8 -6 Q14 -1 20 -6" stroke="#3a1d4d" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M-5 8 Q0 12 5 8" stroke="#3a1d4d" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="-26" cy="5" r="6" fill="#ff8fc0" opacity=".45"/><circle cx="26" cy="5" r="6" fill="#ff8fc0" opacity=".45"/>
    <text x="34" y="-30" font-size="16" font-weight="700" fill="#b98d55">z<tspan dy="-8" font-size="12">z</tspan></text></g>`;
  // la progression d'une île : une pièce d'or, puis le compte
  const prog = (txt, crown) => { const x = -(txt.length * 6.4 + (crown ? 20 : 0)) / 2; return `<g transform="translate(${x - 5} 12.5)"><circle r="6" fill="#ffd23f" stroke="#c98a12" stroke-width="1.6"/><circle r="3" fill="#ffe88f"/></g><text class="il-prog" x="8" y="17">${txt}${crown ? ' 👑' : ''}</text>`; };
  const f0 = n => n.toFixed(0);
  // les morceaux de la carte que le moteur nous laisse dessiner
  const DESSIN_CARTE = {
    // le papier, la terre cernée à l'encre, les îlots, la boussole et le galion
    ground({ w, h, extra, land }) {
      const papier = parchemin(w, h);
      let s = `<defs><radialGradient id="papier" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#fbebc0"/><stop offset=".65" stop-color="#f3d899"/><stop offset="1" stop-color="#d9a95f"/></radialGradient><clipPath id="bords"><path d="${papier}"/></clipPath></defs>
        <path d="${papier}" fill="#5a3410" opacity=".22" transform="translate(4 7)"/><path d="${papier}" fill="url(#papier)"/><g clip-path="url(#bords)">`;
      // les taches du papier
      s += [[.12, .3, 46], [.9, .72, 60], [.52, .03, 38], [.3, .97, 52]].map(([x, y, r]) => `<circle cx="${f0(x * w)}" cy="${f0(y * h)}" r="${r}" fill="#c98f45" opacity=".13"/><circle cx="${f0(x * w)}" cy="${f0(y * h)}" r="${r}" fill="none" stroke="#a86f2c" stroke-width="3" opacity=".14"/>`).join('');
      for (let k = 0; k < 26; k++) {
        const x = A.rand(30, w - 50) | 0, y = A.rand(30, h - 30) | 0;
        s += `<path d="M0 0 q7 -6 14 0 t14 0" stroke="${ENCRE}" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round"><animateTransform attributeName="transform" type="translate" values="${x} ${y};${x + 9} ${y};${x} ${y}" dur="${A.rand(3, 6).toFixed(1)}s" repeatCount="indefinite"/></path>`;
      }
      // la terre, avec des lignes d'eau autour
      s += [[62, '#c4b27c'], [59, '#dfdcae'], [40, '#a9a87c'], [37, '#c2d9bb'], [18, ENCRE], [13, '#ffe7ae']]
        .map(([trait, c]) => `<g fill="${c}" stroke="${c}" stroke-width="${trait}" stroke-linejoin="round">${land}</g>`).join('') + `<g fill="#e3dc9c">${land}</g>`;
      s += extra.islets.map(([x, y, r], k) => `<g transform="translate(${x} ${y})"><path d="${blobPath(r + 6, k + 3)}" fill="#ffe7ae" stroke="${ENCRE}" stroke-width="2.5"/><path d="${blobPath(r, k + 3)}" fill="#e3dc9c"/>${k === 0 ? `<g transform="translate(2 4) scale(.45)">${tree(0, 0, 1, 0)}</g>` : ''}</g>`).join('');
      return s + compass(...extra.compass) + galion(...extra.galion);
    },
    region: (path, isl, open) => `<path ${path} fill="${open ? isl.land : '#ecd9a2'}" stroke="${ENCRE}" stroke-width="2.5" stroke-dasharray="2 8" stroke-linecap="round"/>`,
    road: (d, open) => `<path d="${d}" stroke="#c23b2e" stroke-width="${open ? 7 : 5}" stroke-dasharray="15 12" fill="none" stroke-linecap="round" opacity="${open ? 1 : .5}"/>`,
    fog: fogCloud,
    // le nom sur un ruban ; un X rouge marque la dernière île, où attend le trésor
    label: ({ isl, W, R }) => `${isl === ISLANDS[ISLANDS.length - 1] ? `<path d="M-15 -15 L15 15 M15 -15 L-15 15" transform="translate(${R * .98} ${R * .42 - f0(R * .86 + 24)})" stroke="#c23b2e" stroke-width="10" stroke-linecap="round"/>` : ''}
          <path d="M${-W / 2 + 8} -9 H${-W / 2 - 14} L${-W / 2 - 6} 9 L${-W / 2 - 14} 29 H${-W / 2 + 8}Z M${W / 2 - 8} -9 H${W / 2 + 14} L${W / 2 + 6} 9 L${W / 2 + 14} 29 H${W / 2 - 8}Z" fill="#e0b76c" stroke="${ENCRE}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M${-W / 2} -20 Q0 -25 ${W / 2} -20 V24 Q0 19 ${-W / 2} 24Z" fill="#fff6dc" stroke="${ENCRE}" stroke-width="2" stroke-linejoin="round"/>`,
    // les plis du papier et son bord, par-dessus tout
    over({ w, h, kind }) {
      const plis = (kind === 'tall' ? [[0, 1 / 3], [0, 2 / 3], [1 / 2, 0]] : [[1 / 3, 0], [2 / 3, 0], [0, 1 / 2]]).map(([x, y]) => x ? `M${f0(x * w)} 0V${h}` : `M0 ${f0(y * h)}H${w}`).join('');
      return `<path d="${plis}" stroke="#a86f2c" stroke-width="2" opacity=".22"/><path d="${plis}" stroke="#fff" stroke-width="2" opacity=".3" transform="translate(2 2)"/></g>
        <path d="${parchemin(w, h)}" fill="none" stroke="#a86f2c" stroke-width="4" stroke-linejoin="round"/>`;
    },
  };

  /* =========================================================
     MASCOTTE
     ========================================================= */
  // Pépite : un bloc d'or brut, tout cabossé. Les yeux, les sourcils et la bouche changent avec l'humeur.
  const TRAIT = 'fill="none" stroke="#3a1d4d" stroke-width="4" stroke-linecap="round"';
  const yeux = (rx, ry) => [36, 64].map(x => `<ellipse cx="${x}" cy="48" rx="${rx}" ry="${ry}" fill="#3a1d4d"/><circle cx="${x + 2}" cy="${48 - ry * .4}" r="${rx * .42}" fill="#fff"/>`).join('');
  const VISAGES = {
    normal: `<g class="m-eyes">${yeux(5.5, 7.5)}</g><path d="M43 61 Q50 68 57 61" ${TRAIT}/>`,
    happy: `<path d="M29 50 Q36 39 43 50 M57 50 Q64 39 71 50" ${TRAIT}/><path d="M39 58 H61 Q59 74 50 74 Q41 74 39 58Z" fill="#3a1d4d"/><path d="M44 70 Q50 64 56 70 Q50 76 44 70Z" fill="#ff9cc4"/>`,
    sad: `<g class="m-eyes">${yeux(5.5, 6.5)}</g><path d="M28 39 L40 34 M72 39 L60 34" ${TRAIT}/><path d="M43 67 Q50 59 57 67" ${TRAIT}/><path d="M73 54 q6 9 0 12 q-6 -3 0 -12Z" fill="#7fdcff" stroke="#fff" stroke-width="1"/>`,
    oh: `<g class="m-eyes">${yeux(6.5, 9)}</g><path d="M29 34 Q36 28 42 33 M71 34 Q64 28 58 33" ${TRAIT}/><ellipse cx="50" cy="66" rx="5" ry="6.5" fill="#3a1d4d"/>`,
  };
  const visage = mood => (VISAGES[mood] || VISAGES.normal) + '<ellipse cx="25" cy="58" rx="6" ry="4" fill="#d6246f" opacity=".45"/><ellipse cx="75" cy="58" rx="6" ry="4" fill="#d6246f" opacity=".45"/>';
  const BLOC = 'M17 36 L27 19 L43 21 L55 9 L73 14 L80 29 L92 39 L88 59 L93 70 L79 84 L62 82 L47 91 L29 84 L23 72 L8 63 L12 47Z';
  // petit : en pion, un contour blanc la détache du décor
  const pepite = (mood = 'normal', petit = false) => `${petit ? `<path d="${BLOC}" fill="#fff" stroke="#fff" stroke-width="22" stroke-linejoin="round"/>` : '<ellipse cx="50" cy="97" rx="26" ry="3" fill="rgba(60,40,20,.2)"/>'}
    <g class="m-body" stroke-linejoin="round"><path d="${BLOC}" fill="#ffd21f" stroke="#a8690a" stroke-width="12"/><path d="${BLOC}" fill="#ffd21f" stroke="#ffd21f" stroke-width="6"/>
      <g stroke-width="5"><path d="M88 59 L93 70 L79 84 L62 82 L47 91 L29 84 L23 72 L42 77 L58 71 L76 74Z" fill="#e8920c" stroke="#e8920c"/><path d="M80 29 L92 39 L88 59 L82 47Z M8 63 L12 47 L19 58 L23 72Z" fill="#f7b10f" stroke="#f7b10f"/>
      <path d="M17 36 L27 19 L43 21 L32 31Z M55 9 L73 14 L69 23 L54 20Z" fill="#fff3a3" stroke="#fff3a3"/></g>
      <path d="M43 21 L55 9 L54 20Z M73 14 L80 29 L69 23Z M47 91 L42 77 L58 71 L62 82Z" fill="#ffe25e"/>
      <path d="M21 32 L28 23" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
      <path d="M86 6 Q87 15 96 16 Q87 17 86 26 Q85 17 76 16 Q85 15 86 6Z M10 74 Q11 80 17 81 Q11 82 10 88 Q9 82 3 81 Q9 80 10 74Z" fill="#fff" stroke="#e0a020"/>
      <g class="m-face">${visage(mood)}</g>
      <path class="m-crown" d="M32 16 L35 -1 L43 8 L50 -5 L57 8 L65 -1 L68 16Z" fill="#ff86b9" stroke="#b8286a" stroke-width="2"/></g>`;
  const PION = `<svg viewBox="0 0 100 100" aria-hidden="true">${pepite('normal', true)}</svg>`;

  /* =========================================================
     LE JEU, POUR LE MOTEUR (le contrat est dans moteur/MOTEUR.md)
     ========================================================= */
  const PIECE = '<i class="piece"></i>';
  const A = Archipel.create({
    saveKey: 'calculiles.v1',      // ne jamais changer : la progression des joueuses est rangée là
    islands: ISLANDS,
    levels: LEVELS,
    questions: QUESTIONS,
    fitPage: true,
    // 'coach-<id d'une question>' guide geste par geste : ask pose une question, wait attend le geste
    tutos: {
      'coach-nombres-5e-12': [
        { sel: '#exercice .partage-texte', txt: 'Le nombre <b>du bas</b> dit en combien de parts égales découper. Pour 2/4, combien de parts ?', ask: [2, 4, 6], ok: 4 },
        { sel: '#exercice .pt-table', txt: 'Oui ! Touche 3 <b>traits</b> pour marquer <b>4 parts égales</b> : un trait tous les 3.', wait: () => [3, 6, 9].every(k => $(`#exercice .pt-trait[data-k="${k}"][aria-pressed="true"]`)) && $$('#exercice .pt-trait[aria-pressed="true"]').length === 3 || $$('#exercice .pt-coupes .pt-part').length === 4 },
        { sel: '#exercice .pt-couper', txt: 'Touche <b>✂️ Couper</b>.', wait: () => $$('#exercice .pt-part').length === 4 },
        { sel: '#exercice .pt-table|#exercice .pt-panier', txt: 'Le nombre <b>du haut</b> dit combien en prendre : mets <b>2 parts</b> dans le panier.', wait: () => $$('#exercice .pt-part').length === 4 && $$('#exercice .pt-panier .pt-part').length === 2 },
        { sel: '#check-btn', txt: '2 parts sur 4, c\'est la <b>moitié</b> du lingot. Touche <b>✓</b> !', wait: () => etat().busy },
      ],
      'coach-lettres-5e-18': [
        { sel: '#exercice .bl-scene', txt: 'La balance est droite : les deux côtés pèsent <b>pareil</b>. x est une masse cachée.' },
        { sel: '#exercice .bl-compteur', txt: 'Pour garder x seule, combien de poids faut-il enlever à gauche ?', ask: [5, 7, 12], ok: 5 },
        { sel: '#exercice .bl-commandes', txt: 'Règle le nombre sur <b>5</b>, puis enlève-les <b>de chaque côté</b>.', wait: () => $('#exercice .bl-masse') },
        { sel: '#check-btn|#exercice .bl-scene', txt: 'Compte ce qui reste à droite, règle la masse de x, puis touche <b>✓</b>.', wait: () => etat().busy },
      ],
      'coach-formes-5e-05': [{ sel: '#exercice .pl-cadre', txt: 'Ici, touche un des <b>ronds blancs</b>.' }],
      'coach-hasard-5e-03': [
        { sel: '#exercice .ba-colonne', txt: 'Fais <b>glisser</b> la barre, ou touche la hauteur que tu veux.' },
        { sel: '#check-btn', txt: 'Quand toutes les barres sont réglées, touche <b>✓</b>.' },
      ],
    },
    theme: {
      map: { ...MAP, extra: MAP_EXTRA, links: LINKS, linkSize: 1.15, landSize: 1.36, draw: DESSIN_CARTE },
      decor: DECOR,
      pathDeco: PATH_DECO,
      coin: PIECE,
      star: on => `<i class="piece${on ? ' on' : ''}"></i>`,
      islandProg: prog,
      marker: `<g transform="translate(-26 -30) scale(.52)">${pepite('normal', true)}</g>`,
      pion: `<i class="st-pion">${PION}</i>`,
      mascot: mood => pepite(mood),
      face: visage,
      tutoMascot: PION,
      colors: { fx: ['#ff6fa8', '#19b5c4', '#8ff0e6', '#ffd23f'], deco: ['#7fe3dc', '#ffffff', '#ffd23f', '#35c8d2', '#ff9cc4', '#a9ecff'] },
      texts: {
        hello: nom => `${nom ? `Bonjour <b>${nom}</b> ! ` : ''}Touche une île pour partir à la chasse au trésor !`,
        welcome: [
          'Coucou ! Moi, c\'est <b>Pépite</b> ✨',
          'On m\'a confié une vieille <b>carte au trésor</b>… mais elle est en morceaux !',
          'Ensemble, on va explorer l\'<b>archipel</b> et résoudre ses énigmes pour retrouver les pierres précieuses 💎'],
        welcomeAsk: 'Enchantée ! 💖',
        fogged: '☁️ à découvrir',
        start: 'À toi de jouer ! Réponds, puis touche <b>✓</b>.',
        bossStone: '🔐 Ouvre le coffre',
        bossIntro: '<b>Le coffre de l\'île !</b> Trouve son code à temps pour gagner un diadème 👑',
        bossLeft: s => `👑 Diadème à gagner : ${s} s`,
        bossLate: '⏳ Temps écoulé… finis tranquillement !',
        crownTitle: 'Diadème gagné ! <span class="diademe">👑</span>',
        solved: SOLVED,
        tutoBasics: ['#hint-btn|#check-btn', 'Perdu·e ? <b>💡</b> te fait un rappel. Et <b>✓</b> valide ta réponse.'],
        // au 2e essai raté, le moteur fait briller 💡 : pas de phrase en plus, qui couperait le message
        nudge: () => '',
        rappel: '📖 Un petit rappel, puis à toi ! Si tu bloques encore, rappuie sur 💡 pour un indice.',
        hintCost: ({ defi }) => '−' + (defi ? '💎' : PIECE),
        hintTitle: ({ defi }) => defi ? 'Indice (la réponse ne comptera pas)' : 'Indice (−1 pièce)',
        backTitle: 'Retour à l\'île',
        newRegion: '☀️ Les nuages s\'envolent !',
        regionWaits: 'L\'aventure continue sur la carte 🗺️',
      },
    },
    hooks: {
      boot: gagnePierres,
      totals: () => { $('#coffret-btn small').textContent = NOTIONS.filter(n => save.collection[n.id]).length; },
      coffret: () => openCoffret(),
      solved() { const neuves = gagnePierres(); return neuves.length ? decouverte(neuves) : null; },
      selfTest,
    },
  });
  const { $, $$, sleep, say, save, persist, Sound, FX, etat, centerOf, vt, types } = A;

  /* Les confettis attendent la fin des animations du dessin, 2,5 s au plus. Celles qui bouclent (flammes, nuages)
     ne comptent pas, et avec les animations réduites il n'y a rien à attendre. */
  const calme = matchMedia('(prefers-reduced-motion: reduce)');
  function finDuDessin() {
    const finies = calme.matches ? [] : $('#exercice').getAnimations({ subtree: true }).filter(a => Number.isFinite(a.effect.getComputedTiming().endTime));
    return Promise.race([Promise.all(finies.map(a => a.finished.catch(() => {}))), sleep(2500)]);
  }
  Object.values(types).forEach(type => {
    type.celebrate ||= async (q, state, msg) => {
      say(msg || SOLVED, 'happy');
      await Promise.all([sleep(700), finDuDessin()]);
    };
  });

  /* =========================================================
     DÉFIS : une bonne réponse du premier coup pour tailler une pierre, une autre pour la sertir
     ========================================================= */
  const SERIE = 1; // bonnes réponses du premier coup qu'il faut pour gagner un défi
  const NIVEAUX = {
    moyen: { rang: 2, nom: 'Défi moyen', bouton: '⛏️ Jouer le défi moyen', gagne: '⛏️ Pierre taillée !' },
    difficile: { rang: 3, nom: 'Défi difficile', bouton: '💍 Jouer le défi difficile', gagne: '💍 Pierre sertie !' },
  };
  const compteur = justes => Array.from({ length: SERIE }, (_, k) => `<i class="${k < justes ? 'on' : ''}">💎</i>`).join('');
  // chaque recette sert une fois avant de resservir
  function tireDefi(notion, niveau, sac) {
    const recettes = DEFIS[notion.id][niveau];
    if (!sac.length) sac.push(...Object.keys(recettes).map(c => [Math.random(), c]).sort((a, b) => a[0] - b[0]).map(x => x[1]));
    const code = sac.pop();
    return { code, type: 'nombre', name: notion.nom, rappel: { t: `📖 ${notion.nom}`, x: `<span>${notion.exemple}</span>`, h: [notion.fiche] }, ...recettes[code]() };
  }
  function startDefi(notion, niveau, { justes = 0, sac = [] } = {}) {
    const q = tireDefi(notion, niveau, sac), level = LEVELS.find(l => l.island.id === notion.ile);
    A.play(q, {
      level, defi: { notion, niveau, justes, sac }, noReset: true,
      label: `${NIVEAUX[niveau].nom} <span class="defi-compte">${compteur(justes)}</span>`,
      bubble: justes || sac.length < Object.keys(DEFIS[notion.id][niveau]).length - 1 ? 'Question suivante\u00a0!' : `Trouve la bonne réponse <b>du premier coup</b>, sans indice. Le rappel est permis\u00a0!`,
      back: () => quitteDefi(notion),
      onWin: winDefi,
    });
  }
  async function winDefi(msg) {
    const mine = etat(), { notion, niveau, sac } = mine.defi, compte = !mine.wrong && !mine.hintUsed;
    const justes = mine.defi.justes + compte, fini = justes === SERIE;
    mine.busy = true;
    $('#check-btn').disabled = true;
    const neuve = fini && save.collection[notion.id] < NIVEAUX[niveau].rang;
    if (neuve) { save.collection[notion.id] = NIVEAUX[niveau].rang; persist(); }
    if (compte) {
      $('.defi-compte').innerHTML = compteur(justes);
      Sound.star(justes - 1);
    } else Sound.pop(4);
    say(fini ? 'Défi réussi\u00a0!\u00a0🎉' : compte ? msg : 'C\'est juste\u00a0! Mais elle ne compte que du premier coup, sans indice. En voici une autre.', 'happy');
    const debut = performance.now();
    await finDuDessin();
    if (etat() !== mine) return;
    if (compte) FX.burst(...centerOf($('#exercice')), { n: 30, speed: 9, size: [3, 7], colors: ['#ff6fb5', '#ffd23f', notion.teinte] });
    // le temps de lire le message compte à partir de la bonne réponse, et les confettis se voient avant la suite
    await sleep(Math.max(900, (compte ? 1500 : 3200) - (performance.now() - debut)));
    if (etat() !== mine) return;
    if (!fini) { startDefi(notion, niveau, { justes, sac }); return; }
    Sound.win();
    FX.rain(['#ff6fb5', '#ffd23f', notion.teinte], 110);
    if (neuve) {
      const { items, ...options } = decouverte([notion], NIVEAUX[niveau].gagne);
      await A.discover(items, options);
      if (etat() !== mine) return;
    }
    quitteDefi(notion);
  }
  // un défi part de la fiche d'une pierre : on y revient
  function quitteDefi(notion) {
    A.goIsland(ISLANDS.findIndex(i => i.id === notion.ile));
    openCoffret(notion);
  }

  /* =========================================================
     ÉCRIN : une pierre par notion maîtrisée
     ========================================================= */
  // une pierre taillée, vue de dessus : la lumière vient d'en haut à gauche. Polie, elle a deux fois plus de facettes
  const taille = (c, bords, polie, q) => {
    const n = bords.length, trace = pts => 'M' + pts.join(' L') + 'Z', vers = (k, [x, y]) => [50 + (x - 50) * k, 50 + (y - 50) * k];
    const table = bords.map(p => vers(polie ? .5 : .56, p)), milieux = bords.map(([x, y], i) => vers(.8, [(x + bords[(i + 1) % n][0]) / 2, (y + bords[(i + 1) % n][1]) / 2]));
    const facette = (pts, x, y, force) => { const l = -(x + y) / Math.hypot(x, y) / 1.42; return `<path d="${trace(pts)}" fill="${l > 0 ? '#fff' : '#1a0a3a'}" opacity="${(Math.abs(l) * (l > 0 ? .6 : .4) * force).toFixed(2)}"/>`; };
    return `<path d="${trace(bords)}" fill="${c}"/>${bords.map((p, i) => {
      const j = (i + 1) % n, x = p[0] + bords[j][0] - 100, y = p[1] + bords[j][1] - 100;
      return polie ? facette([p, bords[j], milieux[i]], x, y, 1.35) + facette([table[i], milieux[i], table[j]], -x, -y, .9) + facette([milieux[(i + n - 1) % n], p, milieux[i], table[i]], p[0] - 50.1, p[1] - 50, .6)
        : facette([p, bords[j], table[j], table[i]], x, y, .9 + .35 * q);
    }).join('')}<path d="${trace(table)}" fill="#fff" opacity="${polie ? .16 : .25}"/>${polie ? table.map((p, i) => i % 2 ? '' : `<path d="${trace([p, table[(i + 1) % n], [50, 50]])}" fill="#fff" opacity="${p[0] + p[1] < 100 ? .5 : .22}"/>`).join('')
      : `<path d="${trace(bords)}" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" opacity=".55"/>`}`;
  };
  // un contour de n points autour du centre, à la distance rayon(angle) ; angle 0 : en haut
  const tour = (n, rayon, demi = 0) => [...Array(n)].map((_, k) => {
    const a = (k + demi) * 2 * Math.PI / n, [rx, ry = rx] = [rayon(a, k)].flat();
    return [Math.round(50 + rx * Math.sin(a)), Math.round(50 - ry * Math.cos(a))];
  });
  const COUPES = {
    ovale: tour(12, () => [44, 34], .5),
    ronde: tour(16, () => 42, .5),
    emeraude: [[32, 8], [68, 8], [82, 22], [82, 78], [68, 92], [32, 92], [18, 78], [18, 22]],
    baguette: [[14, 28], [86, 28], [95, 37], [95, 63], [86, 72], [14, 72], [5, 63], [5, 37]],
    carree: [[22, 12], [78, 12], [88, 22], [88, 78], [78, 88], [22, 88], [12, 78], [12, 22]],
    goutte: [[50, 5], [64, 24], [78, 46], [82, 64], [74, 82], [58, 92], [42, 92], [26, 82], [18, 64], [22, 46], [36, 24]],
    hexagone: [[50, 5], [82, 27], [82, 73], [50, 95], [18, 73], [18, 27]],
    pentagone: tour(5, () => 46),
    triangle: [[42, 10], [58, 10], [94, 74], [86, 88], [14, 88], [6, 74]],
    losange: [[50, 4], [84, 50], [50, 96], [16, 50]],
    navette: [[4, 50], [22, 31], [50, 22], [78, 31], [96, 50], [78, 69], [50, 78], [22, 69]],
    coeur: [[50, 27], [60, 15], [76, 12], [90, 21], [94, 38], [87, 56], [70, 74], [50, 92], [30, 74], [13, 56], [6, 38], [10, 21], [24, 12], [40, 15]],
    etoile: tour(10, (a, k) => k % 2 ? 26 : 47),
    fleur: tour(20, a => 37 + 8 * Math.cos(5 * a)),
    bouclier: [[50, 8], [84, 18], [84, 50], [72, 74], [50, 93], [28, 74], [16, 50], [16, 18]],
    eventail: [[6, 44], [16, 26], [32, 15], [50, 11], [68, 15], [84, 26], [94, 44], [60, 88], [40, 88]],
  };
  // le contour des deux pierres dessinées à part : le brillant, vu de profil, et la perle, sans facettes
  const CONTOURS = { ...COUPES, brillant: [[26, 18], [50, 18], [74, 18], [94, 42], [72, 66], [50, 90], [28, 66], [6, 42]], perle: tour(24, () => 40) };
  const DESSINS = {
    ...Object.fromEntries(Object.entries(COUPES).map(([nom, bords]) => [nom, (c, polie, q) => taille(c, bords, polie, q)])),
    brillant: (c, polie) => `<path d="M26 18 H74 L94 42 L50 90 L6 42Z" fill="${c}"/><path d="M26 18 L36 42 H6Z M50 18 L64 42 H36Z M36 42 H64 L50 90Z" fill="#fff" opacity=".5"/><path d="M74 18 L94 42 H64Z M64 42 H94 L50 90Z" fill="#1a0a3a" opacity=".2"/>${polie ? '<path d="M26 18 H50 L36 42Z M50 42 H64 L50 90Z M74 18 L80 42 H64Z" fill="#fff" opacity=".4"/><path d="M6 42 H22 L50 90Z M80 42 H94 L50 90Z" fill="#1a0a3a" opacity=".25"/>' : ''}<path d="M26 18 H74 L94 42 L50 90 L6 42Z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" opacity=".7"/>`,
    perle: c => `<circle cx="50" cy="50" r="40" fill="${c}"/><circle cx="47" cy="47" r="35" fill="#fff" opacity=".25"/><circle cx="43" cy="43" r="26" fill="#fff" opacity=".4"/><ellipse cx="36" cy="33" rx="12" ry="8" fill="#fff" opacity=".85" transform="rotate(-35 36 33)"/>`,
  };

  /* ---------- la pierre brute de chaque coupe : fêlée, ébréchée ----------
     pans : des faces [points, ton] d'une même matière ; ton va de -1 (ombre) à 1 (lumière) */
  const mele = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const ton = (c, t) => mele(c, t > 0 ? '#ffffff' : '#20103a', Math.abs(t));
  const pans = (c, ...faces) => faces.map(([d, t]) => `<path d="M${d}Z" fill="${ton(c, t)}" stroke="${ton(c, t)}" stroke-width=".6"/>`).join('');
  // une fêlure ; sa branche s'efface quand la pierre gagne en qualité (.fele, dans style.css)
  const fele = (d, l = 2) => {
    const points = d.split(' L').map(p => p.split(' ').map(Number)), [x, y] = points[points.length >> 1], trace = `<path d="M${d}" fill="none" stroke="#2a1533" stroke-width="${l}" stroke-linejoin="round" stroke-linecap="round"/>`;
    return `<g class="fele">${trace}<g class="branche" transform="translate(${x} ${y}) rotate(75) scale(.6) translate(${-x} ${-y})">${trace}</g></g>`;
  };
  const GRIS = '#8d8794', SABLE = '#b79a78', BRUN = '#8a6a55', ARDOISE = '#71808f';
  // un cristal planté en (x, y), penché de a degrés, long de l, large de 2 × e ; cassé, il a perdu sa pointe
  const cristal = (c, x, y, a, l, e, casse) => `<g transform="translate(${x} ${y}) rotate(${a})">${casse
    ? pans(c, [`${-e} 0 L${-e} ${-l * .8} L${-e * .1} ${-l * .7} L${-e * .1} 0`, .22], [`${-e * .1} 0 L${-e * .1} ${-l * .7} L${e} ${-l * .9} L${e} 0`, -.25], [`${-e} ${-l * .8} L${-e * .2} ${-l} L${e} ${-l * .9} L${-e * .1} ${-l * .7}`, .5])
    : pans(c, [`${-e} 0 L${-e} ${-l * .78} L0 ${-l} L${-e * .1} 0`, .22], [`${-e * .1} 0 L0 ${-l} L${e} ${-l * .74} L${e} 0`, -.25])}</g>`;
  const cube = (c, x, y, t) => `<g transform="translate(${x} ${y}) scale(${t})">${pans(c, ['0 -20 L18 -11 L0 -1 L-18 -11', .38], ['-18 -11 L0 -1 L0 21 L-18 10', .02], ['0 -1 L18 -11 L18 10 L0 21', -.3])}</g>`;
  const BRUTES = {
    // un galet poli par la mer, écorné
    ronde: c => pans(c, ['50 12 Q80 12 88 42 Q94 74 66 86 Q36 94 18 74 Q4 50 18 28 Q30 12 50 12', 0], ['88 42 Q94 74 66 86 Q36 94 18 74 Q50 82 70 64 Q84 54 88 42', -.28], ['22 36 Q30 18 48 18 Q36 26 32 42 Q26 46 22 36', .3], ['58 13 L82 28 L72 44 L54 32', .42], ['82 28 L89 46 L72 44', .12])
      + fele('54 32 L46 46 L52 58 L42 72') + '<g fill="#2a1533" opacity=".3"><circle cx="28" cy="58" r="3.5"/><circle cx="37" cy="66" r="2"/><circle cx="66" cy="62" r="2.8"/></g>',
    // une gangue fendue en deux
    coeur: c => pans(GRIS, ['44 14 L24 16 L8 36 L10 62 L28 84 L42 88 L34 66 L32 40', .12], ['8 36 L10 62 L28 84 L42 88 L34 66 L22 60', -.18], ['58 12 L78 14 L94 34 L92 60 L74 84 L56 90 L64 66 L68 38', -.05], ['94 34 L92 60 L74 84 L56 90 L64 66 L80 60', -.32])
      + pans(c, ['44 14 L38 32 L46 48 L39 66 L42 88 L28 70 L24 46 L32 26', .1], ['44 14 L38 32 L30 40 L32 26', .5], ['46 48 L39 66 L30 58', .35], ['58 12 L53 34 L59 50 L52 68 L56 90 L70 72 L76 46 L70 24', -.1], ['58 12 L53 34 L66 36 L70 24', .32], ['59 50 L52 68 L68 60', -.35]),
    // une colonne cassée net
    emeraude: c => pans(c, ['26 32 L42 40 L42 95 L28 86', .24], ['42 40 L62 37 L62 95 L42 95', 0], ['62 37 L76 27 L75 84 L62 95', -.32], ['26 32 L34 17 L43 25 L52 6 L60 20 L76 27 L62 37 L42 40', .5], ['52 6 L60 20 L56 32 L43 25', .2])
      + fele('46 58 L54 64 L50 76 L62 82') + fele('34 44 L34 78', 1.4),
    // un éclat, comme une larme
    goutte: c => pans(c, ['56 3 L42 26 L26 46 L46 52', .42], ['56 3 L46 52 L61 62 L73 34', .08], ['73 34 L82 64 L66 91 L61 62', -.38], ['26 46 L17 74 L38 96 L46 52', .16], ['46 52 L38 96 L66 91 L61 62', -.16], ['17 74 L38 96 L30 78', -.3]) + fele('46 52 L52 38 L47 28'),
    // une touffe d'aiguilles
    etoile: c => cristal(c, 34, 82, -62, 42, 7) + cristal(c, 66, 82, 60, 40, 7) + cristal(c, 40, 80, -28, 66, 8) + cristal(c, 62, 80, 32, 62, 8, 1) + cristal(c, 51, 82, 3, 78, 9)
      + pans(BRUN, ['14 82 L28 68 L40 74 L52 66 L66 74 L76 68 L88 84 L74 95 L28 95', .08], ['14 82 L40 84 L62 82 L88 84 L74 95 L28 95', -.2]),
    // un tronçon à six côtés
    hexagone: c => pans(c, ['16 34 L46 18 L84 26 L88 48 L56 64 L18 54', .34], ['18 54 L56 64 L56 92 L22 80', .02], ['56 64 L88 48 L85 74 L56 92', -.32], ['16 34 L18 54 L22 80 L14 66', -.15], ['70 23 L84 26 L88 48 L74 42', -.1])
      + `<path d="M32 38 L48 29 L66 32 L68 44 L54 52 L34 47Z" fill="none" stroke="${ton(c, -.2)}" stroke-width="2"/>` + fele('56 64 L48 72 L52 84'),
    // deux pyramides collées, la pointe arrachée
    brillant: c => pans(c, ['42 18 L6 52 L42 60', .36], ['42 18 L62 22 L42 60', .1], ['62 22 L94 50 L42 60', -.1], ['6 52 L42 60 L50 96', -.08], ['94 50 L42 60 L50 96', -.4], ['42 18 L50 8 L64 13 L62 22', .6]) + fele('62 22 L58 40 L68 50') + fele('24 70 L34 72 L36 82', 1.6),
    // une dent dans sa croûte
    triangle: c => pans(c, ['46 5 L18 74 L46 70', .32], ['46 5 L46 70 L64 76 L66 40', .02], ['66 40 L64 76 L86 74', -.35], ['46 5 L66 40 L58 42', .5])
      + pans(ARDOISE, ['6 84 L14 66 L30 74 L46 66 L62 76 L80 66 L95 82 L78 95 L24 95', .06], ['6 84 L36 84 L62 88 L95 82 L78 95 L24 95', -.22]) + fele('40 26 L48 38 L42 50'),
    // une géode : la croûte dehors, les cristaux dedans
    fleur: c => { const bord = tour(11, (a, k) => [46, 44, 47, 42][k % 4]), creux = tour(11, () => 33), fond = tour(11, (a, k) => k % 2 ? 21 : 13, .5);
      return pans(SABLE, [bord.join(' L'), -.05], [bord.slice(3, 9).concat(creux.slice(3, 9).reverse()).join(' L'), -.28]) + pans('#efe2d6', [tour(11, () => 36).join(' L'), -.05]) + pans(c, [creux.join(' L'), -.55],
        ...creux.flatMap((p, i) => { const q = creux[(i + 1) % 11], f = fond[i]; return [[[p, f, q].join(' L'), i < 3 || i > 8 ? -.12 : .3], [[p, f, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]].join(' L'), i < 3 || i > 8 ? .1 : .5]]; })) + fele('14 24 L24 30 L20 38'); },
    // un galet rayé, coupé dans la longueur
    ovale: c => pans(BRUN, ['6 52 Q8 28 40 24 Q76 20 92 40 Q100 60 78 72 Q44 84 18 74 Q6 68 6 52', -.05]) + pans(c, ['12 52 Q14 34 42 30 Q74 26 87 43 Q92 58 74 66 Q44 77 22 69 Q12 64 12 52', .55], ['19 52 Q21 40 44 36 Q70 33 80 45 Q84 56 70 61 Q44 70 27 63 Q19 60 19 52', 0], ['29 52 Q32 44 48 42 Q66 40 72 48 Q74 54 64 57 Q46 62 36 58 Q29 57 29 52', .4], ['40 51 Q48 46 60 48 Q62 52 54 54 Q44 56 40 51', -.2])
      + fele('70 24 L64 38 L72 50 L66 68'),
    // un cœur de couleur pris dans la roche
    bouclier: c => pans(GRIS, ['20 74 L10 52 L24 28 L46 14 L72 22 L90 46 L84 72 L58 88 L34 86', 0], ['24 28 L46 14 L72 22 L52 36', .35], ['58 88 L84 72 L90 46 L68 58', -.3], ['10 52 L24 28 L30 46 L34 66 L20 74', .12]) + pans(c, ['30 46 L52 36 L48 54', .4], ['52 36 L70 44 L68 58 L48 54', .05], ['30 46 L48 54 L54 74 L34 66', -.08], ['54 74 L68 58 L48 54', -.35]) + fele('68 58 L78 64 L76 74'),
    // une longue aiguille, couchée
    navette: c => cristal(c, 22, 82, 48, 92, 12) + pans(SABLE, ['6 78 L16 62 L28 68 L38 80 L34 92 L16 95', .02], ['6 78 L22 82 L38 80 L34 92 L16 95', -.24]) + fele('50 46 L58 56 L54 62') + fele('38 62 L46 70', 1.6),
    // un gros dé ébréché
    carree: c => pans(c, ['50 8 L90 25 L52 44 L10 28', .36], ['10 28 L52 44 L53 94 L15 74', .02], ['52 44 L90 25 L86 75 L53 94', -.32], ['36 38 L52 44 L68 36 L62 52 L52 62 L42 54', .58], ['52 62 L62 52 L68 36 L52 44', .2], ['15 74 L24 65 L32 84', -.35]) + fele('86 44 L76 54 L80 66 L70 78') + fele('22 42 L30 54', 1.6),
    // un coquillage de pierre
    eventail: c => pans(c, ['48 92 L4 50 L12 32 L22 24', .42], ['48 92 L22 24 L32 14 L44 14', .2], ['48 92 L44 14 L56 7 L66 14', 0], ['48 92 L66 14 L78 18 L84 30', -.18], ['48 92 L84 30 L96 40 L92 54', -.38]) + `<path d="M22 57 Q46 28 82 52 M34 72 Q48 54 68 70" fill="none" stroke="${ton(c, .5)}" stroke-width="2.5" opacity=".6"/>` + fele('60 9 L56 26 L62 36'),
    // deux cristaux croisés
    losange: c => cristal(c, 78, 92, -40, 100, 11, 1) + cristal(c, 22, 92, 40, 104, 12) + fele('46 58 L54 64 L50 72'),
    // un bâton cassé
    baguette: c => pans(c, ['5 42 L20 28 L78 24 L70 40', .34], ['5 42 L70 40 L74 64 L6 64', 0], ['6 64 L74 64 L66 78 L20 78', -.34], ['70 40 L78 24 L86 32 L84 42 L95 48 L86 56 L88 68 L66 78 L74 64', .18], ['86 32 L84 42 L74 46 L70 40', .55]) + fele('34 28 L30 42 L38 52 L34 64') + fele('54 42 L58 56', 1.6),
    // des dés empilés
    pentagone: c => cube(c, 50, 34, 1.25) + cube(c, 28, 62, 1.15) + cube(c, 71, 62, 1.25) + pans(ARDOISE, ['8 80 L22 72 L42 80 L56 74 L74 84 L90 72 L94 84 L78 95 L22 95', -.05], ['8 80 L48 88 L94 84 L78 95 L22 95', -.28]) + fele('66 60 L72 72 L68 80'),
    // une perle bosselée, encore sale
    perle: c => pans(c, ['40 14 Q64 6 76 26 Q94 40 86 62 Q80 88 54 86 Q28 94 18 70 Q4 50 18 34 Q22 16 40 14', 0], ['86 62 Q80 88 54 86 Q28 94 18 70 Q44 78 62 66 Q78 58 86 62', -.25], ['28 36 Q34 22 48 22 Q44 32 34 42 Q28 44 28 36', .5]) + pans(BRUN, ['60 12 Q72 16 76 26 Q84 34 87 44 L74 42 L66 30', 0], ['18 70 Q24 86 42 89 L36 78 L26 74', -.1]) + fele('66 30 L58 40 L62 50'),
  };

  /* ---------- la monture : un pendentif en or qui suit le bord de la pierre ---------- */
  const OR = [['#7d4a08', 15], ['#e8a823', 12], ['#ffd95e', 7], ['#fff6c4', 2]];
  const monture = (bords, q) => {
    const n = bords.length, trace = 'M' + bords.join(' L') + 'Z';
    // l'anneau se pose sur le bord du haut, au milieu
    const y = Math.min(...bords.flatMap(([x, y], i) => { const [u, v] = bords[(i + 1) % n]; return (x - 50) * (u - 50) > 0 ? [] : [x === u ? Math.min(y, v) : y + (v - y) * (50 - x) / (u - x)]; })) - 9;
    const griffes = bords.filter((p, i) => n < 9 || !(i % (n > 14 ? 4 : 2)));
    const trait = (d, k = 1) => OR.map(([c, l]) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${l * k}" stroke-linejoin="round" stroke-linecap="round"/>`).join('');
    const r = 4.4 + 1.4 * q;
    return { haut: y - 17, dessous: trait(`M-60 -40 Q10 ${y - 3} 50 ${y - 2} Q90 ${y - 3} 160 -40`, .36) + trait(trace) + trait(`M50 ${y - 6} a6 7 0 1 0 .1 0`, .42),
      dessus: griffes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#7d4a08"/><circle cx="${x}" cy="${y}" r="${r - 1.2}" fill="#ffd042"/><circle cx="${x - 1.2}" cy="${y - 1.3}" r="1.6" fill="#fffbe0"/>`).join('') };
  };
  const eclat = (x, y, t, plus = '') => `<path ${plus} d="M0 -9 L1.8 -1.8 L9 0 L1.8 1.8 L0 9 L-1.8 1.8 L-9 0 L-1.8 -1.8Z" fill="#fff" transform="translate(${x} ${y}) scale(${t})"/>`;
  const REFLETS = [[30, 34, 1.3], [68, 76, 1], [72, 30, .8], [26, 70, .7], [52, 52, .9]].map(([x, y, t], k) => eclat(x, y, t, `class="reflet" style="--d:${k * .7}s"`));

  // le nom de la pierre de chaque île ; sa forme et sa couleur viennent de la notion
  const PIERRES = { nombres: 'Rubis', lettres: 'Émeraude', proportions: 'Saphir', formes: 'Diamant', hasard: 'Améthyste', algo: 'Topaze' };
  // le rang d'une notion : celui de sa dernière question, qui donne la pierre. L'avancement va de 0, première pierre du niveau, à 1, dernière
  const RANGS = Object.fromEntries(LEVELS.flatMap(l => l.questions).map((q, i) => [q.notion, i]));
  const parRang = notions => notions.sort((a, b) => RANGS[a.id] - RANGS[b.id]);
  const AVANCEMENT = Object.fromEntries(LEVELS.flatMap((l, li) => {
    const fin = LEVELS.slice(0, li + 1).reduce((n, x) => n + x.questions.length, 0);
    const notions = parRang(NOTIONS.filter(({ id }) => RANGS[id] < fin && RANGS[id] >= fin - l.questions.length));
    return notions.map((n, i) => [n.id, notions.length > 1 ? i / (notions.length - 1) : 1]);
  }));
  // la taille d'une pierre, de la première à la dernière du niveau ; la plus grosse d'un état reste plus petite que la plus petite du suivant
  const TAILLES = { 1: [36, 50], 2: [60, 66], 3: [72, 79] };
  // la place que prend un dessin : ses bords, mesurés une fois par le navigateur
  const boites = {};
  const boite = (nom, contenu) => {
    if (!boites[nom]) {
      document.body.insertAdjacentHTML('beforeend', `<svg style="position:fixed;width:0;height:0"><g>${contenu}</g></svg>`);
      const svg = document.body.lastElementChild, { x, y, width, height } = svg.firstElementChild.getBBox();
      svg.remove();
      boites[nom] = { x, y, l: width, h: height };
    }
    return boites[nom];
  };
  // à chaque état, puis du début à la fin du niveau, la pierre grossit et s'embellit
  function pierre({ id, coupe, teinte }) {
    const etat = save.collection[id] || 1, q = AVANCEMENT[id] || 0, [mini, maxi] = TAILLES[etat], bord = etat === 3 ? 7.5 : 0;
    let dessin = etat === 1 ? BRUTES[coupe](mele(teinte, '#8a7a88', .5 - .32 * q)) : DESSINS[coupe](teinte, etat === 3, q);
    const { x, y, l, h } = boite(coupe + (etat === 1), dessin), t = (mini + (maxi - mini) * q) / Math.sqrt((l + 2 * bord) * (h + 2 * bord));
    let haut = y;
    if (etat === 1) dessin += q > .5 ? eclat(x + l * .46, y + h * .44, 1.4 * q, `opacity="${q * .8}"`) : '';
    else if (etat === 2) dessin += eclat(x + l * .74, y + h * .2, 1 + .7 * q);
    else {
      const m = monture(CONTOURS[coupe], q);
      haut = Math.min(y, m.haut + bord);
      dessin = m.dessous + dessin + m.dessus;
    }
    return `<svg viewBox="0 0 100 100" aria-hidden="true" class="${['', 'brute', 'taillee', 'bijou'][etat]}" style="--q:${q.toFixed(2)}"><g class="corps" transform="translate(50 50) scale(${t.toFixed(3)}) translate(${-x - l / 2} ${-(haut + y + h) / 2})">${dessin}</g>${etat === 3 ? REFLETS.slice(0, 2 + Math.round(3 * q)).join('') : ''}</svg>`;
  }
  // la case de la pierre : une pierre sertie a la sienne, en velours bordé d'or
  const etui = (classe, n, plus = '') => `<span class="${classe}${save.collection[n.id] === 3 ? ' sertie' : ''}">${pierre(n)}${plus}</span>`;
  const ETATS = [, 'Pierre brute', 'Pierre taillée', 'Pierre sertie'];
  const SUITES = [,
    `Ta pierre est encore <b>brute</b>. Gagne le défi moyen pour la <b>tailler</b> avec une bonne réponse du premier coup !`,
    `Ta pierre est <b>taillée</b>. Gagne le défi difficile pour la polir et la <b>sertir</b> sur un bijou en or avec une bonne réponse du premier coup !`,
    'Ta pierre est <b>sertie</b> : tu maîtrises cette notion ! Tu peux rejouer ses défis.'];

  // note les pierres gagnées et renvoie les nouvelles ; une pierre notée ne se perd jamais
  function gagnePierres() {
    const neuves = NOTIONS.filter(({ id }) => {
      const qs = QUESTIONS.filter(q => q.notion === id);
      return !save.collection[id] && qs.length && qs.every(q => save.stars[q.id]);
    });
    neuves.forEach(n => { save.collection[n.id] = 1; });
    return neuves;
  }

  // la taille ne s'apprend qu'à la quatrième pierre ; une partie qui a déjà taillé la garde
  const AVANT_TAILLE = 3;
  const tailleOuverte = () => { const etats = Object.values(save.collection); return etats.length > AVANT_TAILLE || etats.some(e => e > 1); };

  // ce que le moteur montre pour de nouvelles pierres ; s'il reste un défi à jouer, on le propose et on attend le choix
  function decouverte(notions, title = '✨ Nouvelle pierre !') {
    const aFaire = tailleOuverte() ? notions.find(n => DEFIS[n.id] && save.collection[n.id] < 3) : null, brute = aFaire && save.collection[aFaire.id] === 1;
    return {
      title,
      items: notions.map(n => ({ art: pierre(n), kind: PIERRES[n.ile], name: n.nom })),
      // un bijou fini se laisse admirer plus longtemps
      stay: notions.some(n => save.collection[n.id] === 3) ? 2000 : 0,
      choice: aFaire && {
        text: `${brute ? 'Cette pierre est encore <b>brute</b>.' : 'Cette pierre est <b>taillée</b>.'} Gagne son défi pour la ${brute ? 'tailler' : 'polir et la <b>sertir</b> sur un bijou en or'} avec une bonne réponse du premier coup !`,
        yes: `${brute ? '⛏️ Tailler' : '💍 Sertir'} maintenant`,
        no: 'Plus tard',
        play: () => startDefi(aFaire, brute ? 'moyen' : 'difficile'),
      },
    };
  }

  // ouverte : la notion dont la fiche s'affiche d'emblée
  function openCoffret(ouverte = null) {
    const host = $('#coffret-grid'), f = $('#fiche');
    host.innerHTML = '';
    f.hidden = true;
    ISLANDS.forEach(isl => {
      const notions = parRang(NOTIONS.filter(n => n.ile === isl.id));
      if (!notions.length) return;
      const h = document.createElement('h3');
      h.className = 'cof-sec';
      h.innerHTML = `${isl.emoji} ${isl.name} <small>${notions.filter(n => save.collection[n.id]).length} / ${notions.length}</small>`;
      const grid = document.createElement('div');
      grid.className = 'coffret-grid';
      notions.forEach(n => {
        const has = save.collection[n.id], defis = has && DEFIS[n.id] && tailleOuverte(), b = document.createElement('button');
        b.className = 'gem' + (has ? '' : ' locked');
        b.innerHTML = `${etui('gem-art', n, has ? defis && has < 3 ? '<i class="a-tailler">⛏️</i>' : '' : '<b>?</b>')}${has ? `<small>${n.nom}</small>` : ''}`;
        b.setAttribute('aria-label', has ? `${PIERRES[n.ile]} : ${n.nom}${defis ? `, ${ETATS[has].toLowerCase()}` : ''}` : 'Pierre à gagner');
        const montrer = () => {
          const reste = AVANT_TAILLE + 1 - Object.keys(save.collection).length;
          f.innerHTML = `${etui('fiche-art', n)}<div class="fiche-text"><b>${n.nom}</b><p>${n.fiche}</p><p class="fiche-ex">✏️ ${n.exemple}</p>${DEFIS[n.id] && !tailleOuverte() ? `<p class="fiche-suite">Tu apprendras à la tailler un peu plus loin : ramasse encore <b>${reste}\u00a0pierre${reste > 1 ? 's' : ''}</b>.</p>` : ''}${defis ? `<p class="fiche-suite">${SUITES[has]}</p>
            <div class="fiche-defis">${Object.entries(NIVEAUX).map(([niveau, { rang, bouton }]) => `<button class="btn${has === rang - 1 ? ' primary' : ''}" data-niveau="${niveau}" ${has < rang - 1 ? 'disabled' : ''}>${has < rang - 1 ? '🔒' : has >= rang ? '✅' : ''} ${bouton}</button>`).join('')}</div>` : ''}</div>`;
          $$('.fiche-defis .btn', f).forEach(d => d.addEventListener('click', () => {
            Sound.init(); Sound.click();
            vt('in', () => { $('#coffret-modal').hidden = true; startDefi(n, d.dataset.niveau); });
          }));
          f.hidden = false;
          $('#coffret-modal .modal-card').scrollTo({ top: 0, behavior: 'smooth' });
        };
        b.addEventListener('click', () => { if (has) { Sound.pop(3); montrer(); } else Sound.nope(); });
        if (n === ouverte) montrer();
        grid.appendChild(b);
      });
      host.append(h, grid);
    });
    $('#coffret-modal').hidden = false;
  }

  /* =========================================================
     VÉRIFICATION DES DONNÉES DU JEU (console)
     ========================================================= */
  function selfTest() {
    QUESTIONS.forEach(q => {
      if (!NOTIONS.some(n => n.id === q.notion)) console.error(`Question ${q.id} : ${q.notion ? `notion inconnue « ${q.notion} »` : 'sans notion'}`);
    });
    const codes = [...QUESTIONS.map(q => q.code), ...Object.values(DEFIS).flatMap(d => Object.values(d).flatMap(Object.keys))];
    codes.forEach((c, i) => {
      if (!/^([A-Z]\d\d|D\d{3})$/.test(c) || codes.indexOf(c) !== i) console.error(`Code « ${c} » : absent, mal formé ou en double`);
    });
    LEVELS.filter(l => l.bossTime && l.questions.length).forEach(l => {
      const q = l.questions[l.questions.length - 1], erreur = q.type === 'nombre' ? types.nombre.verifieBoss(q) : `un boss est de type « nombre », pas « ${q.type} »`;
      if (erreur) console.error(`Question ${q.id} : ${erreur}`);
    });
    NOTIONS.forEach((n, i) => {
      const bad = msg => console.error(`Notion ${n.id} : ${msg}`);
      if (!QUESTIONS.some(q => q.notion === n.id)) bad('sans question');
      if (!DESSINS[n.coupe] || !BRUTES[n.coupe]) bad(`coupe inconnue « ${n.coupe} »`);
      if (!/^#[0-9a-f]{6}$/i.test(n.teinte)) bad('teinte absente ou mal écrite');
      if (NOTIONS.findIndex(x => x.ile === n.ile && x.coupe === n.coupe) !== i) bad(`coupe « ${n.coupe} » déjà prise dans l'île`);
    });
    Object.keys(DEFIS).forEach(id => {
      const notion = NOTIONS.find(n => n.id === id);
      if (!notion) { console.error(`Défi ${id} : notion inconnue`); return; }
      Object.keys(NIVEAUX).forEach(niveau => {
        const sac = [];
        do {
          const q = tireDefi(notion, niveau, sac), erreur = types[q.type].verifie(q);
          if (erreur) console.error(`Défi ${id}, ${niveau} : ${erreur}`);
        } while (sac.length);
      });
    });
  }

  A.boot();
})();
