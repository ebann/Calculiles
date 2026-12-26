/* Les illustrations des Ruines des Lettres : des pierres gravées, dans la jungle.
   Elles complètent la table de dessins.js et suivent ses règles : un dessin montre la situation, jamais la réponse.
   Leur style est dans dessins/lettres.css. Classes de fin (« gagne »), avec --k pour l'ordre :
   ds-pose apparaît, ds-va se déplace de (--x, --y), ds-part glisse et s'efface. */
(() => {
  const { table, aides: { E, txt, etiquette, avant, apres, piece, rubis, coffre, sac, balance } } = window.DESSINS;
  const PIERRE = '#dfe4d8', OMBRE = '#c9d2c4', BORD = '#5d6a60', FEUILLE = '#3dbb66', MOUSSE = '#5fae52', VERT = '#2fcf7c', OR = '#ffd23f';

  // une lettre qui tient la place d'un nombre s'écrit en italique ; pas le m des mètres
  const maths = t => t.replace(/[abnx]/g, '<tspan font-style="italic">$&</tspan>');
  const grave = (x, y, t, s, c) => txt(x, y, maths(t), s, c);
  const plaque = (x, y, t, l) => etiquette(x, y, maths(t), l);
  const suite = (n, f) => Array.from({ length: n }, (_, k) => f(k)).join('');
  const pose = (k, t) => `<g class="ds-pose" style="--k:${k}">${t}</g>`;
  const va = (k, x, y, t, cl = 'ds-va') => `<g class="${cl}" style="--k:${k};--x:${x}px;--y:${y}px">${t}</g>`;
  const sol = y => `<path d="M4 ${y} H316" stroke="${FEUILLE}" stroke-width="5" stroke-linecap="round"/>`;

  // une pierre taillée : (x, y) est son coin en haut à gauche
  const bloc = (x, y, l, h, f = PIERRE, r = 3) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" rx="${r}" fill="${f}" stroke="${BORD}" stroke-width="2"/><path d="M${x + 4} ${y + 3.5} H${x + l - 4}" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55"/>`;
  // une grande dalle ébréchée, avec un peu de mousse au pied
  const dalle = (x, y, l, h, f = PIERRE) => `<path d="M${x + 5} ${y} H${x + l * .62} l5 5 l7 -5 H${x + l - 7} L${x + l} ${y + 8} V${y + h - 5} L${x + l - 6} ${y + h} H${x + 6} L${x} ${y + h - 7} V${y + h * .5} l4 -5 l-4 -5 V${y + 6}Z" fill="${f}" stroke="${BORD}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M${x + 9} ${y + 5} H${x + l * .55}" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".6"/><path d="M${x + l - 38} ${y + h + 2} q3 -9 10 -7 q4 -7 11 -3 q9 -4 11 5 q5 1 4 5Z" fill="${MOUSSE}"/>`;
  const feuille = (x, y, a, s, c) => `<path d="M0 0 Q9 -13 28 -7 Q17 8 0 0Z" fill="${c}" stroke="#22804a" stroke-width="1.5" transform="translate(${x} ${y}) rotate(${a}) scale(${s})"/>`;
  // une touffe de jungle posée en (x, y)
  const touffe = (x, y, s = 1, k = 0) => `<g class="ds-feuillage" style="--k:${k}">${[-155, -120, -88, -50, -12].map((a, i) => feuille(x, y, a + 10, s * (i % 2 ? 1.1 : .9), i % 2 ? '#2a9d58' : FEUILLE)).join('')}</g>`;
  // un amas qui couvre un rectangle : de la mousse, ou du sable
  const amas = (x, y, l, h, [fond, clair, bord] = [MOUSSE, '#7cc668', '#3b7f3f']) => {
    const n = Math.round(l / 15), m = Math.max(1, Math.round(h / 15)), p = l / n, q = h / m;
    return `<path d="M${x} ${y} ${`q${p / 2} -8 ${p} 0 `.repeat(n)}${`q8 ${q / 2} 0 ${q} `.repeat(m)}${`q${-p / 2} 8 ${-p} 0 `.repeat(n)}${`q-8 ${-q / 2} 0 ${-q} `.repeat(m)}Z" fill="${fond}" stroke="${bord}" stroke-width="2" stroke-linejoin="round"/>${suite(Math.round(l * h / 240), k => `<circle cx="${(x + 5 + k * 37.7 % (l - 10)).toFixed(1)}" cy="${(y + 4 + k * 13.3 % (h - 8)).toFixed(1)}" r="${2.4 + k % 3 * .8}" fill="${clair}"/>`)}`;
  };
  const emeraude = (x, y, s = 1, cl = '', k = 0, vers = '') => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cl}" style="--k:${k};${vers}"><path d="M-8 -5 L-4 -10 H4 L8 -5 V5 L4 10 H-4 L-8 5Z" fill="#12b76a" stroke="#0b6b40" stroke-width="1.5" stroke-linejoin="round"/><path d="M-8 -5 L-4 -10 H4 L8 -5 L4 -4 H-4Z" fill="#a6f4c5"/><path d="M-4 -4 H4 V4 H-4Z" fill="#5fe3a0"/></g></g>`;
  // un sac marqué d'une lettre ; elle laisse la place à « fin » à la victoire
  const sacLettre = (x, y, l, s, fin) => { const t = u => grave(x, y - 12 * s, u, 28 * s); return sac(x, y, '', s) + (fin ? avant(t(l)) + apres(t(fin)) : t(l)); };
  // un × doré, qui brille
  const croix = (x, y, r) => [[E, r * .55 + 5], [OR, r * .55]].map(([c, l]) => `<path d="M${x - r} ${y - r} l${2 * r} ${2 * r} M${x + r} ${y - r} l${-2 * r} ${2 * r}" stroke="${c}" stroke-width="${l}" stroke-linecap="round"/>`).join('');
  const cadenas = (x, y, k) => `<g transform="translate(${x} ${y})"><path class="ds-anse" style="--k:${k}" d="M-5 0 V-5 a5 5 0 0 1 10 0 V0" fill="none" stroke="#fff6dc" stroke-width="3"/><rect x="-8" y="-2" width="16" height="13" rx="3" fill="${OR}" stroke="${E}" stroke-width="2"/><circle cy="4" r="2.2" fill="${E}"/></g>`;
  const cle = (x, y, t) => { const tige = 'M0 8 V44 M0 36 H8 M0 43 H10', trait = (c, l) => `<path d="${tige}" stroke="${c}" stroke-width="${l}" stroke-linecap="round" fill="none"/>`; return `<g transform="translate(${x} ${y})">${trait(E, 7)}${trait(OR, 3.5)}<circle r="12.5" fill="${OR}" stroke="${E}" stroke-width="2.5"/>${txt(0, 5.5, t, 16)}</g>`; };

  Object.assign(table, {
    // une ligne par étape : 3 pierres, puis 2 de plus à chaque fois
    'frise-pierres': [88, () => {
      const ligne = (e, une) => suite(3 + 2 * e, k => une(bloc(58 + k * 23, 3 + e * 17, 20, 14, e && k > 2 * e ? VERT : PIERRE), k));
      return suite(5, e => `<circle cx="36" cy="${10 + e * 17}" r="7.5" fill="${E}"/>${txt(36, 14 + e * 17, e + 1, 11, '#fff')}`)
        + suite(3, e => ligne(e, b => b)) + ligne(3, (b, k) => pose(4 + k, b)) + ligne(4, (b, k) => pose(13 + k, b))
        + `<g class="ds-part">${amas(56, 57, 252, 26)}</g>`;
    }],
    // la silhouette est un nuage : ni pierre à compter, ni hauteur à mesurer
    'tour-etapes': [108, () => {
      const rang = (x, r) => suite(3, k => bloc(x - 24 + k * 16, 80 - r * 11, 16, 11, r % 2 ? OMBRE : PIERRE, 2)), haut = (x, r) => bloc(x - 8, 80 - r * 11, 16, 11, PIERRE, 2);
      const nom = (x, e) => txt(x, 106, `étape ${e}`, 13);
      return `${sol(92)}${[36, 100, 164].map((x, i) => suite(i + 1, r => rang(x, r)) + haut(x, i + 1) + nom(x, i + 1)).join('')}${[200, 210, 220].map(x => `<circle cx="${x}" cy="82" r="3" fill="${E}"/>`).join('')}
        ${avant(`<path d="M234 88 Q222 66 234 52 Q226 28 248 20 Q262 4 280 18 Q302 26 292 50 Q306 68 292 88Z" fill="#c3c9c4" stroke="#8d968f" stroke-width="3" stroke-dasharray="5 7" stroke-linecap="round"/>${txt(263, 65, '?', 30, BORD)}`)}
        ${suite(6, r => pose(4 + r * 4, rang(260, r)))}${pose(28, haut(260, 6))}${nom(260, 6)}${pose(32, etiquette(302, 26, '19', 32))}`;
    }],
    'portes-verrous': [88, () => suite(4, p => {
      const x = 44 + p * 77, arche = `M${x - 29} 84 V34 Q${x - 29} 5 ${x} 5 Q${x + 29} 5 ${x + 29} 34 V84Z`;
      const porte = f => `<path d="${arche}" fill="${f}" stroke="${BORD}" stroke-width="6" stroke-linejoin="round"/>`;
      return `${porte('#b98a55')}<path d="M${x} 9 V82" stroke="${E}" stroke-width="2" opacity=".5"/>${suite(4, k => cadenas(x + (k % 2 ? 13 : -13), k < 2 ? 36 : 61, p * 3 + k))}${p ? avant(porte('#46554b') + txt(x, 56, '?', 28, OMBRE)) : ''}`;
    }) + sol(86)],
    // à l'échelle : 24 par mètre
    'dalle-perimetre': [106, () => {
      const tour = 'M46 26 H238 V98 H46Z', corde = plus => `<g class="ds-trait"><path pathLength="1" d="${tour}" fill="none" stroke="${E}" stroke-width="8" stroke-linejoin="round"${plus}/><path pathLength="1" d="${tour}" fill="none" stroke="#e8483a" stroke-width="4.5" stroke-linejoin="round"${plus}/></g>`;
      return `${bloc(46, 26, 192, 72, PIERRE, 4)}<path d="M62 42 H222 V82 H62Z" fill="none" stroke="#aab3a6" stroke-width="3" stroke-dasharray="12 8"/>${grave(142, 16, 'a = 8 m', 17)}${grave(281, 68, 'b = 3 m', 17)}
        <g fill="none" stroke-linecap="round"><path d="M46 26 m-14 0 a14 11 0 1 0 14 -11 a9 7 0 1 0 6 8" stroke="${E}" stroke-width="8"/><path d="M46 26 m-14 0 a14 11 0 1 0 14 -11 a9 7 0 1 0 6 8" stroke="#e8483a" stroke-width="4.5"/></g>
        ${corde('')}${pose(18, txt(142, 71, '22 m', 26, '#17774a'))}`;
    }],
    'coffre-n': [116, () => {
      const X = [88, 124, 160, 196, 232], Y = [26, 15, 12, 15, 26];
      return `${touffe(66, 112, 1.1)}${touffe(254, 112, 1.1, 1)}${X.map((x, k) => emeraude(x, Y[k], 1.1, 'ds-tombe', k, `--x:${(160 - x) / 1.1}px;--y:${(76 - Y[k]) / 1.1}px`)).join('')}
        ${coffre(160, 112, 1.45, 'ds-bon', [-14, 0, 14].map(x => emeraude(x, -24, .8)).join(''))}
        ${bloc(126, 85, 68, 25, '#fff6dc', 6)}${avant(grave(160, 105, 'n', 24))}${apres(grave(160, 104, 'n + 5', 21))}`;
    }],
    'stele-programme': [116, () => {
      const signes = [['n', 6], ['× 2', 44], ['+ 3', 82]], fleche = (y, c, l) => `<path d="M160 ${y + 28} V${y + 35} M154 ${y + 31} L160 ${y + 36} L166 ${y + 31}" fill="none" stroke="${c}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;
      return `${touffe(94, 113, 1.4)}${touffe(228, 113, 1.4, 1)}<path d="M106 114 V14 Q106 1 120 1 H200 Q214 1 214 14 V114Z" fill="${OMBRE}" stroke="${BORD}" stroke-width="3"/>
        ${signes.map(([t, y], k) => `${bloc(122, y, 76, 26, PIERRE, 6)}${pose(k * 7, bloc(122, y, 76, 26, '#7ff0b0', 6))}${grave(160, y + 20, t, 21)}${k < 2 ? fleche(y, BORD, 4) + pose(k * 7 + 4, fleche(y, '#0f9d58', 4)) : ''}`).join('')}
        <path d="M107 60 Q118 74 108 92 M213 22 Q200 34 212 52" fill="none" stroke="${FEUILLE}" stroke-width="5" stroke-linecap="round"/>`;
    }],
    'pierre-3n': [88, () => `${touffe(74, 85, 1.5)}${touffe(248, 85, 1.5, 1)}${dalle(82, 5, 156, 78)}${txt(120, 62, '3', 50)}${grave(202, 62, 'n', 50)}${pose(9, croix(160, 45, 10))}
      <g class="ds-liane"><path d="M160 0 Q147 22 160 44 T158 84" fill="none" stroke="#22804a" stroke-width="9" stroke-linecap="round"/><path d="M160 0 Q147 22 160 44 T158 84" fill="none" stroke="${FEUILLE}" stroke-width="5" stroke-linecap="round"/>${[[156, 18, 150], [156, 28, -10], [160, 44, 165], [160, 48, 0], [160, 36, -60], [162, 62, 175], [161, 64, 10], [158, 80, -20]].map(([x, y, a], i) => feuille(x, y, a, .95, i % 2 ? '#2a9d58' : FEUILLE)).join('')}</g>`],
    'pierre-2n5': [118, () => {
      const cube = '<path d="M-14 -10 L-7 -17 H21 L14 -10Z" fill="#fff6c4"/><path d="M14 -10 L21 -17 V11 L14 18Z" fill="#d9941c"/><path d="M-14 -10 H14 V18 H-14Z" fill="#ffd95e"/><path d="M-14 -10 L-7 -17 H21 V11 L14 18 H-14Z M-14 -10 H14 V18 M14 -10 L21 -17" fill="none" stroke="#6b3d1c" stroke-width="2.5" stroke-linejoin="round"/>';
      return `${touffe(62, 91, 1.4)}${touffe(258, 91, 1.4, 1)}${dalle(68, 38, 184, 50)}${va(1, -22, 0, txt(118, 76, '2', 38))}${avant(grave(144, 76, 'n', 38))}${txt(188, 76, '+', 34)}${txt(220, 76, '5', 38)}${pose(8, croix(121, 63, 7))}
        ${va(3, 4, 44, `<g transform="translate(144 20)">${cube}${txt(0, 12, '6', 22)}</g>`)}${pose(16, etiquette(160, 107, '= 17', 58))}`;
    }],
    // les quatre dalles sont dans l'ordre des réponses
    'quatre-steles': [98, () => `${['5 × n + 2', '2 + 5 × n', '5 × (n + 2)', 'n + 5 × 2'].map((t, k) => { const x = 8 + k % 2 * 156, y = 4 + (k >> 1) * 47; return dalle(x, y, 148, 40) + grave(x + 74, y + 27, t, 20); }).join('')}
      ${apres(`${dalle(8, 51, 148, 40, '#7ff0b0')}${txt(38, 78, '5', 20)}${grave(110, 78, '(n + 2)', 20)}`)}${pose(14, croix(61, 71, 6))}${pose(20, '<rect x="76" y="57" width="68" height="28" rx="8" fill="none" stroke="#c2255c" stroke-width="3"/>')}`],
    'sacs-n': [92, () => `${va(0, 20, 0, suite(3, k => sacLettre(32 + k * 54, 88, 'n', .88)))}${avant(txt(179, 72, '+', 32))}${va(0, -4, 0, suite(2, k => sacLettre(218 + k * 54, 88, 'n', .88)))}${rubis(300, 26, .8, 'ds-brille', 1)}${rubis(24, 20, .8, 'ds-brille', 3)}${pose(12, plaque(160, 18, '5n', 46))}`],
    'sacs-et-pieces': [84, () => `${suite(4, k => sacLettre(22 + k * 37, 80, 'n', .62))}${avant(txt(158, 72, '+', 24) + txt(228, 72, '+', 24))}
      ${va(4, 72, 0, suite(3, k => piece(176 + k * 17, 69, 8)))}${suite(2, k => va(8 + k * 3, -90, 0, sacLettre(260 + k * 37, 80, 'n', .62), 'ds-saut'))}
      ${apres(txt(233, 72, '+', 24))}${pose(18, plaque(114, 20, '6n', 46) + `<path d="M8 40 V34 H220 V40" fill="none" stroke="${E}" stroke-width="2.5"/>`)}${pose(22, etiquette(265, 20, '3', 30) + `<path d="M240 40 V34 H290 V40" fill="none" stroke="${E}" stroke-width="2.5"/>`)}`],
    // les coffres s'effacent ; les sacs se rangent en haut, les pièces en bas
    'coffres-ouverts': [104, () => suite(4, c => {
      const x = 42 + c * 79;
      return `<g class="ds-fond"><path d="M${x - 32} 62 V38 Q${x - 32} 22 ${x - 16} 22 H${x + 16} Q${x + 32} 22 ${x + 32} 38 V62Z" fill="#8a5428" stroke="${E}" stroke-width="3"/><path d="M${x - 24} 62 V38 Q${x - 24} 30 ${x - 14} 30 H${x + 14} Q${x + 24} 30 ${x + 24} 38 V62Z" fill="#5a2f14"/></g>
        ${va(c, 28 + c * 38 - (x - 13), -17, sacLettre(x - 13, 64, 'n', .6))}${suite(3, k => { const px = x + [10, 23, 17][k], py = [64, 64, 52][k]; return va(4 + c * 3 + k, 20 + (c * 3 + k) * 16.5 - px, 78 - py, piece(px, py, 7.5)); })}
        <g class="ds-fond"><rect x="${x - 34}" y="66" width="68" height="34" rx="5" fill="#c9803f" stroke="${E}" stroke-width="3"/><path d="M${x - 32} 72 H${x + 32}" stroke="${OR}" stroke-width="5"/><rect x="${x - 6}" y="67" width="12" height="13" rx="2" fill="#ffe88f" stroke="${E}" stroke-width="2"/></g>`;
    }) + pose(20, `${dalle(218, 34, 94, 38, '#7ff0b0')}${grave(265, 60, '4n + 12', 19)}`)],
    // 5 rangées pareilles ; le sable cache la fin de quatre d'entre elles
    'mosaique-5': [104, () => `${suite(5, r => { const y = 3 + r * 20; return bloc(52, y, 150, 17, r % 2 ? OMBRE : PIERRE) + grave(127, y + 14, 'n', 18) + suite(2, k => bloc(206 + k * 21, y, 18, 17, '#ffd95e') + pose(8 + r * 3 + k, bloc(206 + k * 21, y, 18, 17, VERT))); })}
      <g class="ds-part">${amas(203, 26, 52, 72, ['#eed39a', '#fbeac0', '#b98f4a'])}</g>${touffe(30, 100, 1.2)}${touffe(286, 100, 1.2, 1)}`],
    'rangees-6': [104, () => {
      // le tas : trois couches de 7, 6 et 5 carreaux
      const tas = [7, 6, 5].flatMap((n, c) => Array.from({ length: n }, (_, k) => [196 + c * 8.5 + k * 17, 84 - c * 16]));
      return `${sol(102)}${suite(6, r => bloc(12, 2 + r * 16.2, 108, 14, r % 2 ? OMBRE : PIERRE) + grave(66, 13.5 + r * 16.2, 'n', 16))}
        ${tas.map(([x, y], i) => { const k = 17 - i, r = Math.floor(k / 3); return va(k, 124 + k % 3 * 17 - x, 2 + r * 16.2 - y, bloc(x, y, 14, 14, '#ffd95e')); }).reverse().join('')}${avant(etiquette(255, 32, '18 carreaux', 88))}`;
    }],
    'balance-deux-expressions': [96, () => {
      const plateau = (x, t) => dalle(x - 45, 48, 90, 31) + grave(x, 70, t, 20);
      return `<g transform="translate(0 -14)">${balance(plateau(72, '2n + 1'), plateau(248, 'n + 4'))}</g>${avant(`<circle cx="160" cy="58" r="15" fill="#fff6dc" stroke="${E}" stroke-width="2.5"/>${txt(160, 66, '?', 22)}`)}${pose(10, `<circle cx="160" cy="58" r="17" fill="${VERT}" stroke="${E}" stroke-width="2.5"/><path d="M151 53 H169 M151 63 H169" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`)}`;
    }],
    'porte-cles': [116, () => {
      const cadran = (x, t) => `${bloc(x - 42, 6, 84, 27, '#fff6dc', 13)}${avant(grave(x, 26, t, 18))}${apres(txt(x, 26, '11', 19, '#17774a'))}`;
      return `<path d="M34 112 V36 H158 V112Z" fill="#fff0a8"/>${pose(24, grave(96, 83, 'n = 3', 25))}<g class="ds-battant g"><path d="M34 112 V38 H96 V112Z" fill="#b98a55" stroke="${E}" stroke-width="3"/><path d="M48 42 V110 M64 42 V110 M80 42 V110" stroke="${E}" stroke-width="2" opacity=".45"/></g><g class="ds-battant d"><path d="M96 112 V38 H158 V112Z" fill="#b98a55" stroke="${E}" stroke-width="3"/><path d="M112 42 V110 M128 42 V110 M144 42 V110" stroke="${E}" stroke-width="2" opacity=".45"/></g>
        ${avant(`<circle cx="96" cy="76" r="9" fill="${OR}" stroke="${E}" stroke-width="2.5"/><path d="M96 73 V81" stroke="${E}" stroke-width="4" stroke-linecap="round"/>`)}
        <path d="M22 114 V36 H34 V114Z M158 114 V36 H170 V114Z" fill="${OMBRE}" stroke="${BORD}" stroke-width="3" stroke-linejoin="round"/>${dalle(2, 1, 188, 37, OMBRE)}${cadran(50, '3n + 2')}${cadran(142, '5n − 4')}
        <path d="M206 20 H316" stroke="${E}" stroke-width="7" stroke-linecap="round"/>${[2, 3, 4, 5].map((t, k) => { const c = cle(220 + k * 28, 44, t) + `<path d="M${220 + k * 28} 20 V32" stroke="${E}" stroke-width="3"/>`; return t === 3 ? `<g class="ds-cle-bonne">${c}</g>` : `<g class="ds-pend" style="--k:${k}">${c}</g>`; }).join('')}`;
    }],
    'gravure-x8': [88, () => `${touffe(38, 84, 1.4)}${touffe(284, 84, 1.4, 1)}${dalle(28, 8, 264, 70)}${apres(txt(84, 58, '13', 40, '#17774a'))}${avant(grave(84, 58, 'x', 44))}${txt(192, 58, '+ 8 = 21', 40)}<g class="ds-part">${amas(58, 26, 48, 36)}</g>`],
    'sept-sacs': [100, () => `${suite(7, k => { const x = 26 + k * 44.6; return suite(8, r => `<g class="ds-pose" style="--k:${6 + k}">${rubis(x - 12 + r % 4 * 8, 37 + (r >> 2) * 10, .5)}</g>`) + sacLettre(x, 97, 'x', .7, '8'); })}${etiquette(160, 15, '56 en tout', 88)}`],
    'emeraudes-sacs': [104, () => `${[5, 4, 3, 2].flatMap((n, c) => Array.from({ length: n }, (_, k) => [14 + c * 7.5 + k * 15, 88 - c * 14])).map(([x, y], k) => emeraude(x, y, .85, 'ds-vole', k, `--x:${(117 + k % 6 * 37 - x) / .85}px;--y:${(28 - y) / .85}px`)).join('')}${etiquette(44, 22, '42', 36)}
      <path d="M84 52 H94 M88 45 L95 52 L88 59" stroke="${E}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${suite(6, k => `<g class="ds-sac" style="--k:${k}">${sacLettre(117 + k * 37, 62, 'x', .62)}</g>`)}${pose(22, dalle(158, 71, 112, 31, '#7ff0b0') + grave(214, 94, '6x = 42', 21))}`],
  });
})();
