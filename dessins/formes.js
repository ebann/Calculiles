/* Les illustrations des Pyramides des Formes : du sable, des pierres et une oasis.
   Elles complètent la table de dessins.js et suivent ses règles : un dessin montre la situation, jamais la réponse.
   Les longueurs et les angles sont à la bonne mesure. Leur style est dans dessins/formes.css. Classes de fin (« gagne ») :
   ds-pose apparaît à son tour (--k), ds-tourne va de (--x, --y) en tournant de --a autour du point --o.
   Les décors des questions « plan » sont à la fin. */
(() => {
  const { table, aides: { E, txt, etiquette, avant, apres, coffre } } = window.DESSINS;
  const BLEU = '#7db8f5', ROUGE = '#ff8f80', JAUNE = '#ffd95e', VERT = '#17774a', CREME = '#fff6dc', ENCRE = '#1d3b4a';
  const SABLE = '#f7dfa0', PIERRE = '#f0cf8a', OMBRE = '#cf9b45', JOINT = '#a8772a', BOIS = '#c9803f', CORDE = '#e3b36a';

  let numero = 0;      // un même tapis peut être deux fois sur la page : l'exercice et la victoire
  const suite = (n, f) => Array.from({ length: n }, (_, k) => f(k)).join('');
  const n1 = v => +v.toFixed(1);
  const pose = (k, t) => `<g class="ds-pose" style="--k:${k}">${t}</g>`;
  const tourne = (o, vers, t) => `<g class="ds-tourne" style="--o:${o.map(v => n1(v) + 'px').join(' ')};${vers}">${t}</g>`;
  const en = (x, y, s, t) => `<g transform="translate(${x} ${y}) scale(${s})">${t}</g>`;
  const poly = (pts, reste) => `<path d="M${pts.map(p => p.map(n1).join(' ')).join('L')}Z" stroke-linejoin="round" ${reste}/>`;
  // les angles sont en degrés, comptés comme en maths : 0 à droite, 90 en haut
  const vers = ([x, y], r, a) => [x + r * Math.cos(a * Math.PI / 180), y - r * Math.sin(a * Math.PI / 180)];
  const secteur = (c, r, a, b, f, trait = E) => `<path d="M${c.map(n1).join(' ')}L${vers(c, r, a).map(n1).join(' ')}A${r} ${r} 0 0 0 ${vers(c, r, b).map(n1).join(' ')}Z" fill="${f}" stroke="${trait}" stroke-width="1.8" stroke-linejoin="round"/>`;
  // une longueur entre deux petits traits, avec son étiquette au milieu, ou décalée de (dx, dy)
  const cote = ([x1, y1], [x2, y2], t, l, dx = 0, dy = 0) => {
    const d = Math.hypot(x2 - x1, y2 - y1), a = (y1 - y2) / d * 5, b = (x2 - x1) / d * 5;
    return `<path d="M${n1(x1)} ${n1(y1)}L${n1(x2)} ${n1(y2)}M${n1(x1 - a)} ${n1(y1 - b)}l${n1(2 * a)} ${n1(2 * b)}M${n1(x2 - a)} ${n1(y2 - b)}l${n1(2 * a)} ${n1(2 * b)}" stroke="${ENCRE}" stroke-width="2" fill="none" stroke-linecap="round"/>${t ? etiquette(n1((x1 + x2) / 2 + dx), n1((y1 + y2) / 2 + 2 + dy), t, l) : ''}`;
  };
  // le petit carré de l'angle droit, au point (x, y), ouvert vers (sx, sy)
  const equerre = (x, y, sx, sy, c = 9) => `<path d="M${x + sx * c} ${y}v${sy * c}h${-sx * c}" stroke="#d3372a" stroke-width="2.2" fill="none" stroke-linejoin="round"/>`;
  const point = (x, y, r = 4.5, c = '#e8483a') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#fff" stroke-width="1.8"/>`;
  const nom = (x, y, t, s = 16) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="700" fill="${ENCRE}" stroke="#fff6dc" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke">${t}</text>`;

  const corde = (x1, y1, x2, y2, l = 6) => { const d = `M${n1(x1)} ${n1(y1)}L${n1(x2)} ${n1(y2)}`; return `<path d="${d}" stroke="${E}" stroke-width="${l + 3}" stroke-linecap="round"/><path d="${d}" stroke="${CORDE}" stroke-width="${l}" stroke-linecap="round"/><path d="${d}" stroke="${JOINT}" stroke-width="${l}" stroke-dasharray="1.8 5"/>`; };
  const palmier = (x, y, s = 1, k = 0) => en(x, y, s, `<path d="M-3 0Q-6 -22 2 -42L7 -41Q1 -20 4 0Z" fill="#a06c3f" stroke="${E}" stroke-width="1.5"/><path d="M-3 -9L3 -8M-3 -19L3 -18M-1 -30L4 -29" stroke="${E}" stroke-width="1.3"/>
    <g class="ds-feuillage" style="--k:${k}">${[-172, -132, -92, -50, -10].map((a, i) => `<path d="M0 0Q14 -11 31 3Q14 2 0 0Z" fill="${i % 2 ? '#3dbb66' : '#2a9d58'}" stroke="#1c6b3c" stroke-width="1" transform="translate(4 -42) rotate(${a})"/>`).join('')}<circle cx="1" cy="-39" r="3" fill="#7d5230"/><circle cx="8" cy="-39" r="3" fill="#8a5a3c"/></g>`);
  const soleil = (x, y, r) => `<g class="ds-soleil"><path d="${suite(8, k => { const a = vers([x, y], r * 1.35, k * 45), b = vers([x, y], r * 1.75, k * 45); return `M${a.map(n1).join(' ')}L${b.map(n1).join(' ')}`; })}" stroke="#ffb703" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${r}" fill="#ffd23f" stroke="#e39a12" stroke-width="2"/></g>`;
  const pyramide = (x, y, l) => `<path d="M${x} ${y - l * .62}L${x - l / 2} ${y}H${x + l * .14}Z" fill="${PIERRE}"/><path d="M${x} ${y - l * .62}L${x + l * .14} ${y}H${x + l / 2}Z" fill="${OMBRE}"/>`;
  // l'exploratrice du jeu, debout sur y
  const exploratrice = (x, y, s = 1) => en(x, y, s, `<path d="M-3 -8V0M3 -8V0" stroke="${ENCRE}" stroke-width="3" stroke-linecap="round"/><path d="M-6 -24H6L9 -6H-9Z" fill="#17a398"/><circle cy="-29" r="6.5" fill="#ffe3c8" stroke="${E}" stroke-width="1.3"/><circle cx="-2.3" cy="-28.5" r="1" fill="${E}"/><circle cx="2.3" cy="-28.5" r="1" fill="${E}"/><path d="M-9 -31H9L4 -38H-4Z" fill="#e0a93a" stroke="${E}" stroke-width="1"/>`);
  // un chat assis, de face, posé sur y ; sa queue bat
  const chat = (x, y, s = 1) => en(x, y, s, `<g class="ds-remue" style="--o:100% 100%"><path d="M9 -3Q22 -2 20 -15" stroke="#3b3350" stroke-width="4" fill="none" stroke-linecap="round"/></g><path d="M-10 0Q-12 -17 0 -20Q12 -17 10 0Z" fill="#3b3350"/><path d="M-10 -35L-9 -24Q-8 -16 0 -16Q8 -16 9 -24L10 -35L4 -30H-4Z" fill="#3b3350"/><path d="M-7 -17Q0 -12 7 -17L6 -13Q0 -9 -6 -13Z" fill="${JAUNE}"/><circle cx="-3.5" cy="-24" r="1.9" fill="#ffe56b"/><circle cx="3.5" cy="-24" r="1.9" fill="#ffe56b"/><path d="M-1.5 -20.5h3l-1.5 1.8Z" fill="#ff9cc4"/>`);
  // un scarabée vu de dessus, tourné vers la droite
  const scarabee = `<path d="M-5 -5l-3 -5M1 -6l1 -5M6 -4l4 -4M-5 5l-3 5M1 6l1 5M6 4l4 4" stroke="${ENCRE}" stroke-width="1.8" stroke-linecap="round"/><ellipse rx="9" ry="6.5" fill="#17a398" stroke="${ENCRE}" stroke-width="1.6"/><path d="M-9 0H4" stroke="${ENCRE}" stroke-width="1.2"/><path d="M4 -5.5Q11 -5 11 0Q11 5 4 5.5Z" fill="#0f7d86" stroke="${ENCRE}" stroke-width="1.6"/>`;

  // un chameau couché, tourné vers la gauche, posé sur y : deux bosses, un tapis entre les deux
  const chameau = (x, y, s) => en(x, y, s, `<g class="ds-remue" style="--o:0% 0%"><path d="M23 -14Q30 -11 28 -3" stroke="#a8713a" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>
    <path d="M24 -4Q27 -16 19 -18Q16 -30 9 -19Q5 -15 1 -18Q-3 -30 -9 -17Q-13 -13 -16 -17Q-18 -22 -17 -30Q-17 -37 -23 -37L-31 -34Q-34 -31 -31 -28L-25 -27Q-26 -13 -19 -5Q-16 0 -9 0H19Q23 0 24 -4Z" fill="#e0a860" stroke="${E}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M-1 -17Q5 -13 10 -19L13 -7Q5 -3 -4 -7Z" fill="#c2255c" stroke="${E}" stroke-width="1.3"/><path d="M-3 -9Q5 -6 12 -9" stroke="${JAUNE}" stroke-width="2" fill="none"/><path d="M-14 -1Q-6 -8 2 -1M10 -1Q16 -8 22 -1" stroke="${E}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <g class="ds-oreille"><path d="M-18 -35Q-14 -42 -12 -37Q-13 -33 -18 -33Z" fill="#c98a45" stroke="${E}" stroke-width="1.4"/></g><path d="M-26 -33q2 -2 4 0" stroke="${E}" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M-32 -30.5q3 1.5 5 0" stroke="${E}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`);

  // une statue de sphinx vue du dessus, tournée vers la droite, sur son socle
  const sphinx = `<rect x="-29" y="-20" width="58" height="40" rx="7" fill="#dcb468" stroke="${E}" stroke-width="2"/><rect x="-25" y="-16" width="50" height="32" rx="5" fill="${PIERRE}"/>
    <path d="M-20 0Q-30 -3 -26 -10" stroke="#8a5a2b" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="2" y="-13" width="23" height="7" rx="3.5" fill="#e8bd62" stroke="${E}" stroke-width="1.6"/><rect x="2" y="6" width="23" height="7" rx="3.5" fill="#e8bd62" stroke="${E}" stroke-width="1.6"/>
    <path d="M-21 0Q-21 -13 -9 -12Q2 -13 7 -9V9Q2 13 -9 12Q-21 13 -21 0Z" fill="#e8bd62" stroke="${E}" stroke-width="1.8"/><path d="M-2 -10Q8 -14 11 -6Q17 -4 17 0Q17 4 11 6Q8 14 -2 10Q-6 0 -2 -10Z" fill="#2f86e0" stroke="${E}" stroke-width="1.8"/><path d="M1 -10Q-1 0 1 10M6 -9.5Q4 0 6 9.5" stroke="#ffd23f" stroke-width="2" fill="none"/><path d="M11 -5Q17 -4 17 0Q17 4 11 5Q9 0 11 -5Z" fill="#ffd9b3" stroke="${E}" stroke-width="1.4"/>`;

  // un mur ou une poutre à l'horizontale : (x, y) est son coin en haut à gauche
  const poutre = (x, y, l, h) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" rx="2.5" fill="${BOIS}" stroke="${E}" stroke-width="2"/><path d="M${x + 8} ${y + 4}h${l * .3}m14 0h${l * .35}M${x + 26} ${y + h - 3.5}h${l * .4}m16 0h${l * .2}" stroke="#8a5a2b" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>`;
  const pilier = (x, y, l, h) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" fill="${PIERRE}" stroke="${E}" stroke-width="2"/><path d="${suite(Math.floor(h / 13), k => `M${x} ${y + 13 * (k + 1)}h${l}M${x + l * (k % 2 ? .35 : .65)} ${y + 13 * k}v13`)}" stroke="${JOINT}" stroke-width="1.3"/>`;

  // les briques d'un triangle de base [x1, x2] posée sur y et de sommet (xs, ys)
  const briques = (x1, x2, y, xs, ys, rang) => {
    const n = Math.round((y - ys) / rang), h = (y - ys) / n, bord = v => { const t = (y - v) / (y - ys); return [x1 + (xs - x1) * t, x2 + (xs - x2) * t]; };
    return `<path d="${suite(n, k => { const bas = y - k * h, [a, b] = bord(bas), [c, d] = bord(bas - h); return (k ? `M${n1(a)} ${n1(bas)}H${n1(b)}` : '') + suite(20, i => { const v = x1 + (i + (k % 2 ? .5 : 0)) * 19 + 8; return v > c + 3 && v < d - 3 ? `M${n1(v)} ${n1(bas)}V${n1(bas - h)}` : ''; }); })}" stroke="${JOINT}" stroke-width="1.2" fill="none" opacity=".75"/>`;
  };

  // un pavé de petits cubes vu en perspective : a vers la droite, b vers la gauche, z vers le haut
  const cubes = (X, Y, c) => {
    const dx = c * .866, p = (a, b, z) => [X + (a - b) * dx, Y + (a + b) * c / 2 - z * c];
    const face = (pts, f) => poly(pts, `fill="${f}" stroke="${E}" stroke-width="1.2"`);
    return {
      p,
      // la couche z, de l sur m cubes
      couche: (l, m, z) => suite(l * m, k => { const a = k % l, b = k / l | 0; return face([p(a, b, z + 1), p(a + 1, b, z + 1), p(a + 1, b + 1, z + 1), p(a, b + 1, z + 1)], (a + b) % 2 ? '#f9e0a4' : '#fbe9bd'); })
        + suite(l, a => face([p(a, m, z), p(a + 1, m, z), p(a + 1, m, z + 1), p(a, m, z + 1)], (a + z) % 2 ? '#e6bb66' : '#edc678'))
        + suite(m, b => face([p(l, b, z), p(l, b + 1, z), p(l, b + 1, z + 1), p(l, b, z + 1)], (b + z) % 2 ? '#bd8a3a' : '#c99747')),
    };
  };

  Object.assign(table, {
    // 21 par carreau, de −5 à 5
    'chameau-plan': [236, () => {
      const C = 21, X = 160, Y = 117, px = v => X + v * C, py = v => Y - v * C, V = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5], x = px(-4), y = py(3);
      const nb = v => String(v).replace('-', '−'), jeton = (a, b, t) => `<rect x="${a - 11}" y="${b - 10}" width="22" height="17" rx="6" fill="#d3372a"/>${txt(a, b + 3, t, 13, '#fff')}`;
      return `<path d="M42 4Q100 0 160 3T278 4L281 80L278 150L280 230Q200 234 150 231T41 231L39 150L43 90Z" fill="#fbeec6" stroke="${E}" stroke-width="2.5" stroke-linejoin="round"/>
        <g opacity=".6">${pyramide(226, 93, 62)}${pyramide(256, 93, 38)}<path d="M181 93H276" stroke="${OMBRE}" stroke-width="2"/></g>${palmier(246, 210, .85, 1)}<ellipse cx="231" cy="213" rx="22" ry="6" fill="#6fc4ee" stroke="#3f9fd6" stroke-width="1.5"/>
        <path d="${[...V, 0].map(v => `M${px(v)} ${py(5)}V${py(-5)}M${px(-5)} ${py(v)}H${px(5)}`).join('')}" stroke="#b98d55" stroke-width="1" opacity=".65"/>
        <path d="M${px(-5) - 4} ${Y}H${px(5) + 9}m-6 -4l6 4l-6 4M${X} ${py(-5) + 4}V${py(5) - 8}m-4 6l4 -6l4 6" stroke="${E}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        ${V.map(v => txt(px(v) - (v < 0 ? 2 : 0), Y + 13, nb(v), 11.5) + txt(X - 10, py(v) + 4, nb(v), 11.5)).join('')}${txt(X - 7, Y + 12, '0', 11.5)}
        ${chameau(x + 5, y - 3, .92)}
        ${pose(4, `<path d="M${x} ${y}V${Y}" stroke="#d3372a" stroke-width="3" stroke-dasharray="6 5"/>`)}${pose(12, jeton(x - 1, Y + 11, '−4'))}
        ${pose(20, `<path d="M${x} ${y}H${X}" stroke="#d3372a" stroke-width="3" stroke-dasharray="6 5"/>`)}${pose(26, jeton(X - 11, y + 1, '3'))}
        <circle class="ds-appel" cx="${x}" cy="${y}" r="7" fill="#e8483a"/><circle cx="${x}" cy="${y}" r="6" fill="#e8483a" stroke="#fff" stroke-width="2"/>`;
    }, 'Plan gradué de −5 à 5. Le point rouge est à 4 carreaux à gauche de l\'axe vertical et à 3 carreaux au-dessus de l\'axe horizontal.'],

    // vue de dessus, 28 par mètre
    'deux-statues': [108, () => `<rect x="4" y="8" width="312" height="92" rx="16" fill="${SABLE}"/><path d="M20 24q12 -5 24 0t24 0M250 90q12 -5 24 0t24 0M150 18q10 -4 20 0t20 0" stroke="#dcb468" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M62 54H258" stroke="${E}" stroke-width="2" stroke-dasharray="3 6" stroke-linecap="round"/>
      ${en(62, 54, .9, sphinx)}${en(258, 54, .9, `<g transform="rotate(180)">${sphinx}</g>`)}${point(62, 54, 4)}${point(258, 54, 4)}
      ${nom(20, 60, 'A')}${nom(301, 60, 'A′')}<g class="ds-aiguille"><circle cx="160" cy="54" r="13" fill="${CREME}" stroke="${E}" stroke-width="2"/><path d="M151 54a9 9 0 0 1 16 -5m1 -5l-.5 6l-6 -.5M169 54a9 9 0 0 1 -16 5m-1 5l.5 -6l6 .5" stroke="#8a7bd0" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>${point(160, 54, 3.5)}${nom(141, 38, 'O')}
      ${tourne([160, 54], '--a:180deg;--d:1.2s', cote([62, 86], [160, 86]))}${cote([62, 86], [160, 86], '3,5 m', 48)}${pose(18, etiquette(209, 24, '3,5 m', 48))}`],

    // les angles se mesurent au-dessus de chaque poutre ; le rayon fait 62° avec elles
    'rayon-poutres': [118, () => {
      const P = [186, 53], pente = Math.tan(62 * Math.PI / 180), Q = [P[0] - 49 / pente, 102], S = [P[0] + 39 / pente, 14], bas = [Q[0] - 14 / pente, 116];
      const large = (d, f, o) => poly([[S[0] - d, S[1]], [S[0] + d, S[1]], [bas[0] + d, bas[1]], [bas[0] - d, bas[1]]], `fill="${f}" opacity="${o}"`);
      const bleu = secteur(P, 33, 62, 180, BLEU, '#1c5da5') + txt(P[0] - 14, P[1] - 9, '118°', 13.5);
      return `<path d="M22 12H298V116H22Z" fill="#fff0c4" opacity=".75"/>${pilier(8, 10, 24, 106)}${pilier(288, 10, 24, 106)}${poutre(28, P[1], 264, 11)}${poutre(28, Q[1], 264, 11)}
        <g class="ds-rayon-large">${large(11, '#ffe56b', .55)}</g>${bleu}${secteur(Q, 33, 0, 62, ROUGE, '#b3271b')}
        ${tourne(P, `--x:${n1(Q[0] - P[0])}px;--y:49px;--d:1.1s`, bleu)}
        <path d="M${S.map(n1).join(' ')}L${bas.map(n1).join(' ')}" stroke="#e39a12" stroke-width="4.5" stroke-linecap="round"/><path d="M${S.map(n1).join(' ')}L${bas.map(n1).join(' ')}" stroke="#ffd23f" stroke-width="2.5" stroke-linecap="round"/>
        ${avant(txt(Q[0] + 19, Q[1] - 6, '?', 17))}${pose(20, txt(Q[0] + 20, Q[1] - 5, '62°', 12.5))}${soleil(S[0], S[1], 9)}
        ${[[112, 80], [240, 40], [70, 34], [262, 88], [86, 92]].map(([a, b], k) => `<circle class="ds-brille" style="--k:${k}" cx="${a}" cy="${b}" r="2" fill="#e8bd62"/>`).join('')}`;
    }],

    // 73° et 71° : prolongés, les murs se coupent à 1 800 du premier angle, à droite
    'murs-corde': [132, () => {
      const P = [150, 36], rad = a => a * Math.PI / 180, Q = [P[0] - 62 / Math.tan(rad(73)), 98], pente = Math.tan(rad(2)), bas = x => Q[1] - (x - Q[0]) * pente, R = [Q[0] + (Q[1] - P[1]) / pente, P[1]];
      const D = -200, F = 2150, mur = (y1, y2, s) => { const e = s * 16; return poly([[D, y1], [F, y2], [F, y2 + e], [D, y1 + e]], `fill="${PIERRE}" stroke="none"`) + `<path d="${suite(80, k => { const x = D + k * 29, y = y1 + (y2 - y1) * (x - D) / (F - D); return `M${n1(x)} ${n1(y)}v${e / 2}m14 0v${e / 2}`; })}M${D} ${n1(y1 + e / 2)}L${F} ${n1(y2 + e / 2)}" stroke="${JOINT}" stroke-width="1.4"/><path d="M${D} ${n1(y1)}L${F} ${n1(y2)}" stroke="${E}" stroke-width="3" vector-effect="non-scaling-stroke"/>`; };
      return `<svg x="0" y="0" width="320" height="132"><rect width="320" height="132" rx="12" fill="${SABLE}"/>
        <g class="ds-recule">${mur(P[1], P[1], -1)}${mur(bas(D), bas(F), 1)}${secteur(P, 34, 180, 253, BLEU, '#1c5da5')}${secteur(Q, 34, 2, 73, ROUGE, '#b3271b')}${corde(...vers(P, 60, 73), ...vers(Q, 60, 253), 4)}
          ${txt(P[0] - 19, P[1] + 18, '73°', 13.5)}${txt(Q[0] + 21, Q[1] - 8, '71°', 13.5)}<circle class="ds-pose" style="--k:24" cx="${n1(R[0])}" cy="${R[1]}" r="46" fill="#e8483a" stroke="#fff" stroke-width="12"/></g>
        ${avant(`<g class="ds-trottine"><g transform="translate(214 66)">${scarabee}</g></g>`)}${pose(26, etiquette(236, 96, 'ils se coupent', 108))}</svg>`;
    }, 'Deux murs coupés par une corde. Entre les murs, l\'angle à gauche de la corde mesure 73° et l\'angle à droite mesure 71°.'],

    // 48° à gauche, 67° à droite
    facade: [120, () => {
      const A = [16, 110], B = [143.2, 110], S = [102.4, 14], V = [246, 102], r = 34;
      const coin = (c, a, b, f, trait, mot) => secteur(c, r, a, b, f, trait) + (mot || '');
      const va = (c, a) => `--x:${n1(V[0] - c[0])}px;--y:${n1(V[1] - c[1])}px;--a:${a}deg;--d:1.3s`;
      const gauche = coin(A, 0, 48, BLEU, '#1c5da5', txt(A[0] + 22, A[1] - 5, '48°', 12.5)), droite = coin(B, 113, 180, JAUNE, '#a86a1e', txt(B[0] - 19, B[1] - 6, '67°', 13)), haut = coin(S, 228, 293, ROUGE, '#b3271b');
      return `${soleil(30, 22, 9)}<path d="M4 110H316" stroke="#dcb468" stroke-width="5" stroke-linecap="round"/>${poly([A, B, S], `fill="${PIERRE}" stroke="none"`)}${briques(A[0], B[0], 110, S[0], S[1], 12)}
        <path d="M78 110V92L87 83L96 92V110Z" fill="#5b3d22" stroke="${E}" stroke-width="1.8"/>${gauche}${droite}${haut}${poly([A, B, S], `fill="none" stroke="${E}" stroke-width="2.5"`)}
        ${avant(palmier(278, 110, 1.05) + palmier(200, 110, .72, 1) + exploratrice(236, 110))}
        ${pose(0, `<rect x="178" y="102" width="136" height="13" rx="3" fill="${JAUNE}" stroke="${E}" stroke-width="2"/><path d="${suite(13, k => `M${186 + k * 10} 103v${k % 2 ? 4 : 6}`)}" stroke="${E}" stroke-width="1.4"/>`)}
        ${tourne(A, va(A, 0), gauche)}${tourne(B, va(B, 0), droite)}${tourne(S, va(S, 180), haut)}${avant(txt(S[0] - 3, S[1] + 27, '?', 17))}${pose(20, txt(V[0] + 4, V[1] - 17, '65°', 12.5))}${pose(26, etiquette(V[0], 50, 'en tout : 180°', 96))}`;
    }],

    // 16 par mètre ; le sommet est à 3 m du coin gauche
    toile: [114, () => {
      const G = 64, D = 192, S = 112, H = 11, B = 91, rideau = 8;
      const bande = k => poly([[S, H], [G + k * 16, B], [G + (k + 1) * 16, B]], `fill="${k % 2 ? '#fff' : '#ff9fb4'}" stroke="none"`);
      const pli = (c, pts, k) => `<g class="ds-pose" style="--k:${k}">${tourne(c, '--a:180deg;--t:1.3s;--d:1s', poly(pts, 'fill="#8a7bd0" fill-opacity=".62" stroke="#5a4aa8" stroke-width="1.8"'))}</g>`;
      return `<path d="M6 92H314" stroke="#dcb468" stroke-width="6" stroke-linecap="round"/>${pose(0, `<rect x="${G}" y="${H}" width="${D - G}" height="${B - H}" fill="${CREME}" stroke="#5a4aa8" stroke-width="2" stroke-dasharray="5 4"/>`)}
        <path d="M${G} ${B}L46 97M${D} ${B}L210 97" stroke="${CORDE}" stroke-width="3" stroke-linecap="round"/><path d="M44 91l3 9M212 91l-3 9" stroke="${E}" stroke-width="3.5" stroke-linecap="round"/>
        ${suite(rideau, bande)}${poly([[G, B], [D, B], [S, H]], `fill="none" stroke="${E}" stroke-width="2.5"`)}
        ${pli([(G + S) / 2, (H + B) / 2], [[G, B], [G, H], [S, H]], 6)}${pli([(D + S) / 2, (H + B) / 2], [[D, B], [D, H], [S, H]], 6)}
        <path d="M${S} ${H}V${B}" stroke="${ENCRE}" stroke-width="2.2" stroke-dasharray="6 4"/>${equerre(S, B, 1, -1)}${etiquette(S + 1, 60, '5 m', 34)}${cote([G, 103], [D, 103], '8 m', 36)}
        <path d="M${S} ${H}V1" stroke="${E}" stroke-width="2.5"/><path class="ds-fanion" style="--k:0" d="M${S} 0l15 4l-15 5Z" fill="#2f86e0" stroke="${E}" stroke-width="1.2"/>
        ${exploratrice(254, 92)}<path d="M276 91L292 85M276 85L292 91" stroke="${E}" stroke-width="4.5" stroke-linecap="round"/><g class="ds-flamme" style="--k:1"><path d="M284 58Q296 71 291 80Q284 87 277 80Q272 71 284 58Z" fill="#ff8f3f"/><path d="M284 69Q290 76 287 81Q284 84 281 81Q278 76 284 69Z" fill="#ffe56b"/></g>`;
    }],

    // A (52 ; 94), B (212 ; 94), C (268 ; 18), D (108 ; 18) : O est le milieu de [AC] et de [BD]
    'cordes-croisees': [112, () => {
      const A = [52, 94], B = [212, 94], C = [268, 18], D = [108, 18], O = [160, 56];
      const piquet = ([x, y]) => `<ellipse cx="${x}" cy="${y + 6}" rx="9" ry="3" fill="#b98a45" opacity=".6"/><path d="M${x - 4.5} ${y - 9}h9l-1.5 15h-6Z" fill="${BOIS}" stroke="${E}" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="${x}" cy="${y - 9}" rx="4.5" ry="2" fill="#e3a05c" stroke="${E}" stroke-width="1.5"/>`;
      return `<rect x="3" y="3" width="314" height="106" rx="16" fill="${SABLE}"/>${poly([A, B, C, D], `fill="#f3cf86" stroke="${E}" stroke-width="2" stroke-dasharray="7 5"`)}<path d="M20 40q8 -4 16 0t16 0M262 88q8 -4 16 0t16 0" stroke="#dcb468" stroke-width="2" fill="none" stroke-linecap="round"/>
        ${corde(...B, ...D)}${corde(...A, ...O)}${tourne(O, '--a:-180deg;--d:1.3s', corde(...O, ...C))}
        ${avant(cote([A[0] - 4, A[1] - 12], [C[0] - 4, C[1] - 12], '13 m', 44, 40, -14))}${pose(20, etiquette(105, 58, '6,5 m', 46))}
        ${[A, B, C, D].map(piquet).join('')}<circle cx="160" cy="56" r="6.5" fill="#c23b2e" stroke="${E}" stroke-width="2"/>${nom(34, 100, 'A')}${nom(232, 101, 'B')}${nom(287, 24, 'C')}${nom(89, 24, 'D')}${nom(158, 82, 'O')}`;
    }],

    // deux diagonales de 120, qui s'ouvrent et se referment ; à la fin, elles s'arrêtent à 28° puis à 50° (formes.css)
    'batons-croises': [140, () => {
      const bois = (sens, c) => `<g class="ds-baton" style="--s:${sens}"><path d="M-60 0H60" stroke="${E}" stroke-width="10" stroke-linecap="round"/><path d="M-60 0H60" stroke="${CORDE}" stroke-width="6" stroke-linecap="round"/><path d="M-40 -3V3M40 -3V3M-20 -3V3M20 -3V3" stroke="${JOINT}" stroke-width="1.5"/>${[-60, 60].map(x => `<circle cx="${x}" r="6" fill="${c}" stroke="${E}" stroke-width="2"/>`).join('')}</g>`;
      const elastique = (a, cl) => { const [x, y] = [60 * Math.cos(a * Math.PI / 180), 60 * Math.sin(a * Math.PI / 180)].map(n1); return `<g class="${cl}"><path d="M${-x} ${-y}H${x}V${y}H${-x}Z" fill="#fff" fill-opacity=".6" stroke="#8a7bd0" stroke-width="4"/>${[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => equerre(u * x, v * y, -u, -v, 15)).join('')}</g>`; };
      return `<rect x="4" y="3" width="312" height="134" rx="16" fill="${SABLE}"/><path d="M22 30q9 -4 18 0t18 0M258 116q9 -4 18 0t18 0M30 112q7 -3 14 0t14 0" stroke="#dcb468" stroke-width="2" fill="none" stroke-linecap="round"/>${palmier(286, 74, .9, 1)}${en(44, 82, 1.2, `<g transform="rotate(-20)">${scarabee}</g>`)}
        <g transform="translate(160 70)">${elastique(28, 'ds-ouvert-un')}${elastique(50, 'ds-ouvert-deux')}${bois(1, '#2f86e0')}${bois(-1, '#17a398')}<circle r="5.5" fill="#ffd23f" stroke="${E}" stroke-width="2"/><circle r="1.8" fill="${E}"/></g>`;
    }],

    // 17 par mètre : un rectangle de 9 sur 4, penché de façon que l'autre côté fasse 5
    tapis: [112, () => {
      const G = 56, B = 88, L = 153, H = 68, T = B - H;
      return `<rect x="3" y="4" width="314" height="105" rx="16" fill="#f3e3c8"/><path d="M3 34H317M3 66H317M60 4V34M180 4V34M270 34V66M22 34V66M40 66V109M250 66V109" stroke="#e0c79c" stroke-width="1.5"/>
        <g class="ds-penche"><path d="${suite(9, k => `M${G} ${T + 4 + k * 7.5}h-7M${G + L} ${T + 4 + k * 7.5}h7`)}" stroke="#e0a93a" stroke-width="2.5" stroke-linecap="round"/><rect x="${G}" y="${T}" width="${L}" height="${H}" fill="#c2255c" stroke="${E}" stroke-width="2.5"/><rect x="${G + 7}" y="${T + 7}" width="${L - 14}" height="${H - 14}" fill="none" stroke="#ffd23f" stroke-width="3"/>
          <rect x="${G + 13}" y="${T + 13}" width="${L - 26}" height="${H - 26}" fill="#8f1a5a"/>${suite(4, k => `<g class="ds-brille" style="--k:${k}"><path d="M${G + 28 + k * 32.4} ${T + 16}l13 18l-13 18l-13 -18Z" fill="${k % 2 ? '#17a398' : '#ffd23f'}" stroke="#fff6dc" stroke-width="1.5"/><circle cx="${G + 28 + k * 32.4}" cy="${T + 34}" r="4" fill="#fff6dc"/></g>`)}</g>
        <path d="M107 ${T}V${B}" stroke="#fff" stroke-width="5"/><path d="M107 ${T}V${B}" stroke="${ENCRE}" stroke-width="2.4" stroke-dasharray="6 4"/><path d="M99 ${B}v-8h8" stroke="#fff" stroke-width="4.5" fill="none"/>${equerre(107, B, -1, -1, 8)}${etiquette(107, 56, '4 m', 34)}
        ${cote([G, 99], [G + L, 99], '9 m', 36)}${avant(cote([G - 9, B - 5], [G + 42, T - 5], '5 m', 34, -8, -4))}${chat(290, 104, .95)}`;
    }],

    // une cour vue du dessus : 11,2 par mètre
    'cour-ronde': [124, () => {
      const O = [160, 62], anneau = (r, n, k) => { const p = 2 * Math.PI * r / n; return `<g class="ds-anneau" style="--k:${k};--a:${k % 2 ? 50 : -50}deg"><circle cx="160" cy="62" r="${r}" fill="none" stroke="${JOINT}" stroke-width="14"/><circle cx="160" cy="62" r="${r}" fill="none" stroke="${k % 2 ? '#f0b98a' : '#ffe2a8'}" stroke-width="12.4" stroke-dasharray="${n1(p - 1.6)} 1.6"/></g>`; };
      const cime = (x, y, r, k) => `<g class="ds-cime" style="--k:${k}">${suite(7, i => `<path d="M${x} ${y}Q${vers([x, y], r * .6, i * 51.4 + 14).map(n1).join(' ')} ${vers([x, y], r, i * 51.4).map(n1).join(' ')}Q${vers([x, y], r * .6, i * 51.4 - 14).map(n1).join(' ')} ${x} ${y}Z" fill="${i % 2 ? '#3dbb66' : '#2a9d58'}" stroke="#1c6b3c" stroke-width="1"/>`)}<circle cx="${x}" cy="${y}" r="3" fill="#7d5230"/></g>`;
      return `<rect x="3" y="2" width="314" height="120" rx="16" fill="${SABLE}"/><path d="M4 62H100M220 62H316" stroke="#fbeec6" stroke-width="22"/><path d="${suite(4, k => `M${14 + k * 22} 51v22M${240 + k * 22} 51v22`)}" stroke="#dcb468" stroke-width="2"/>
        <circle cx="160" cy="62" r="56" fill="#fbeec6" stroke="none"/>${anneau(7, 5, 0)}${anneau(21, 11, 1)}${anneau(35, 17, 2)}${anneau(49, 23, 3)}<circle cx="160" cy="62" r="56" fill="none" stroke="${E}" stroke-width="3"/>
        ${cime(48, 26, 21, 0)}${cime(270, 98, 22, 1)}${cime(292, 24, 16, 2)}${cime(30, 102, 15, 3)}
        <path d="M160 62H216" stroke="#fff6dc" stroke-width="6.5" stroke-linecap="round"/><path d="M160 62H216" stroke="#d3372a" stroke-width="3.5" stroke-linecap="round"/><circle class="ds-appel" cx="160" cy="62" r="6" fill="#d3372a"/>${point(160, 62, 5, '#d3372a')}${etiquette(189, 48, '5 m', 34)}`;
    }],

    // un pavé de 5 sur 3 sur 4
    'mur-cubes': [132, () => {
      const { p, couche } = cubes(140, 70, 13), bout = (q, dx, dy, t) => { const [a, b] = q; return nom(n1(a + dx), n1(b + dy), t, 15); };
      return `<path d="M8 126Q90 116 160 122T312 124" stroke="#dcb468" stroke-width="5" fill="none" stroke-linecap="round"/>
        ${suite(4, z => `<g class="ds-couche" style="--k:${z}">${couche(5, 3, z)}</g>`)}
        ${avant(bout(p(2.5, 3, 0), -11, 17, '5') + bout(p(5, 1.5, 0), 12, 16, '3') + bout(p(0, 3, 2), -13, 5, '4'))}
        ${suite(4, z => { const [x, y] = p(5, 0, z); return pose(8 + z * 9, etiquette(n1(x + 26), n1(y - 2 - z * 7), '15', 30)); })}
        ${exploratrice(48, 124)}<g class="ds-martele"><path d="M60 104L76 92" stroke="#8a5a3c" stroke-width="3" stroke-linecap="round"/><path d="M70 84l10 13l5 -4l-10 -13Z" fill="#8fa3a8" stroke="${E}" stroke-width="1.5" stroke-linejoin="round"/></g>${palmier(283, 124, 1, 1)}`;
    }],

    // un prisme couché : 11 par mètre pour la face de devant
    rampe: [118, () => {
      const F = [[54, 102], [120, 102], [54, 58]], V = [128, -38], plus = ([x, y], t) => [x + V[0] * t, y + V[1] * t], fond = F.map(q => plus(q, 1));
      const tranche = k => pose(k * 3, poly([plus(F[2], k / 10), plus(F[1], k / 10), plus(F[1], (k + 1) / 10), plus(F[2], (k + 1) / 10)], `fill="${k % 2 ? '#f0cf8a' : '#f7dfa0'}" stroke="#c99747" stroke-width=".8"`) + (k ? '' : poly(F, 'fill="#e8bd62" stroke="none"')));
      return `<path d="M8 108H312" stroke="#dcb468" stroke-width="4" stroke-linecap="round" opacity=".6"/>${soleil(30, 22, 9)}${palmier(284, 106, .9, 1)}
        ${poly([F[2], F[1], fond[1], fond[2]], 'fill="#fff" fill-opacity=".55" stroke="none"')}<path d="M${fond[0].join(' ')}L${F[0].join(' ')}M${fond[0].join(' ')}L${fond[1].join(' ')}M${fond[0].join(' ')}L${fond[2].join(' ')}" stroke="${E}" stroke-width="1.6" stroke-dasharray="4 4" fill="none"/>
        ${suite(10, i => tranche(9 - i))}${poly(F, `fill="${BLEU}" fill-opacity=".85" stroke="${E}" stroke-width="2.2"`)}${poly([F[2], F[1], fond[1], fond[2]], `fill="none" stroke="${E}" stroke-width="2.2"`)}
        ${tourne(F[0], `--x:${V[0]}px;--y:${V[1]}px;--d:1.7s;--t:.4s`, poly(F, `fill="${BLEU}" fill-opacity=".6" stroke="#1c5da5" stroke-width="2.2"`))}
        ${equerre(54, 102, 1, -1)}${cote([54, 111], [120, 111], '6 m', 32, 0, -1)}${cote([44, 102], [44, 58], '4 m', 32, -6)}${cote([129, 107], [257, 69], '10 m', 40)}`;
    }],

    // 9,6 par mètre : rayon 28,8 et hauteur 96
    colonne: [122, () => {
      const X = 150, R = 28.8, ry = 7.5, H = 13, B = 109;
      const colonnade = x => `<path d="M${x - 15} 24h30l-4 -9h-22ZM${x - 17} 116h34v-8h-34Z" fill="#e8bd62" stroke="${E}" stroke-width="2" stroke-linejoin="round"/><rect x="${x - 11}" y="24" width="22" height="84" fill="${PIERRE}" stroke="${E}" stroke-width="2"/><path d="M${x - 5} 26v80M${x} 26v80M${x + 5} 26v80" stroke="${JOINT}" stroke-width="1.3" opacity=".6"/><path d="M${x - 10} 38h20M${x - 10} 94h20" stroke="#2f86e0" stroke-width="5"/><path d="M${x - 10} 45h20M${x - 10} 87h20" stroke="#c2255c" stroke-width="3"/>`;
      const disque = k => { const y = B - k * 9.6, h = 9.6; return pose(k * 3, `<path d="M${X - R} ${n1(y)}A${R} ${ry} 0 0 0 ${X + R} ${n1(y)}V${n1(y - h)}H${X - R}Z" fill="${k % 2 ? '#4fb0ea' : '#6fc4ee'}"/><ellipse cx="${X}" cy="${n1(y - h)}" rx="${R}" ry="${ry}" fill="#a8e0fa" stroke="#3f9fd6" stroke-width="1"/>`); };
      return `<path d="M8 117H312" stroke="#dcb468" stroke-width="6" stroke-linecap="round"/>${colonnade(46)}${colonnade(272)}
        <path d="M${X - R} ${H}V${B}A${R} ${ry} 0 0 0 ${X + R} ${B}V${H}Z" fill="#eafaff" fill-opacity=".8"/><path d="M${X - R} ${B}A${R} ${ry} 0 0 1 ${X + R} ${B}" stroke="#7f9aa3" stroke-width="1.5" stroke-dasharray="4 4" fill="none"/>${suite(10, disque)}
        <path d="M${X - R} ${H}V${B}A${R} ${ry} 0 0 0 ${X + R} ${B}V${H}" stroke="${E}" stroke-width="2.5" fill="none"/><ellipse cx="${X}" cy="${H}" rx="${R}" ry="${ry}" fill="#fff" fill-opacity=".35" stroke="${E}" stroke-width="2.5"/><path class="ds-brille" style="--k:0" d="M${X - 20} 30V88" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
        <path d="M${X} ${H}H${X - R}" stroke="#d3372a" stroke-width="3" stroke-linecap="round"/>${point(X, H, 3.5, '#d3372a')}${etiquette(X - 50, 14, '3 m', 34)}${cote([X + 42, H], [X + 42, B], '10 m', 42, 12)}<path d="M${X + R + 3} ${H}h8M${X + R + 3} ${B}h8" stroke="${ENCRE}" stroke-width="1.3" stroke-dasharray="2 3"/>
        ${pose(34, en(X + 14, 13, .8, '<path d="M-11 2Q-9 -7 -3 -3Q0 -12 3 -3Q9 -7 11 2Q0 7 -11 2Z" fill="#ff9cc4" stroke="#b8286a" stroke-width="1.5" stroke-linejoin="round"/>'))}`;
    }],

    // un cube de 80 de côté, et un petit cube 10 fois plus court
    oasis: [122, () => {
      const X = 112, B = 112, C = 8, U = 3.5, W = -2.4, p = (a, b, z) => [X + a * C + b * U, B - z * C + b * W];
      const face = (q, f, l = .5) => poly(q, `fill="${f}" stroke="#1c6ea5" stroke-width="${l}"`);
      // un bloc d'eau, de a1 à a2, de b1 à b2 et de z1 à z2, avec ses trois faces visibles
      const bloc = (a1, a2, b1, b2, z1, z2) => face([p(a1, b1, z1), p(a2, b1, z1), p(a2, b1, z2), p(a1, b1, z2)], '#6fc4ee') + face([p(a1, b1, z2), p(a2, b1, z2), p(a2, b2, z2), p(a1, b2, z2)], '#b5e6fb') + face([p(a2, b1, z1), p(a2, b2, z1), p(a2, b2, z2), p(a2, b1, z2)], '#3f9fd6');
      const traits = z => `<path d="${suite(9, k => `M${p(k + 1, 0, z).map(n1).join(' ')}L${p(k + 1, 0, z + 1).map(n1).join(' ')}M${p(10, k + 1, z).map(n1).join(' ')}L${p(10, k + 1, z + 1).map(n1).join(' ')}`)}" stroke="#1c6ea5" stroke-width=".5"/>`;
      const dessus = z => `<path d="${suite(9, k => `M${p(k + 1, 0, z).map(n1).join(' ')}L${p(k + 1, 10, z).map(n1).join(' ')}M${p(0, k + 1, z).map(n1).join(' ')}L${p(10, k + 1, z).map(n1).join(' ')}`)}" stroke="#1c6ea5" stroke-width=".5"/>`;
      const arete = (...q) => `M${q.map(v => v.map(n1).join(' ')).join('L')}`;
      return `<ellipse cx="160" cy="112" rx="152" ry="9" fill="${SABLE}"/><ellipse cx="48" cy="111" rx="38" ry="7" fill="#6fc4ee" stroke="#3f9fd6" stroke-width="1.8"/><path class="ds-vague" d="M22 110q6 -4 12 0t12 0t12 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>${palmier(36, 104, 1.2)}${palmier(272, 112, 1.3, 1)}
        ${poly([p(0, 0, 0), p(10, 0, 0), p(10, 10, 0), p(10, 10, 10), p(0, 10, 10), p(0, 0, 10)], 'fill="#fff" fill-opacity=".6" stroke="none"')}<path d="${arete(p(0, 0, 0), p(0, 10, 0), p(10, 10, 0))}${arete(p(0, 10, 0), p(0, 10, 10))}" stroke="${E}" stroke-width="1.4" stroke-dasharray="4 4" fill="none"/>
        ${suite(9, i => pose(12 + (8 - i) * 1.4, bloc(0, 10, 9 - i, 10 - i, 0, 1)))}${suite(9, i => pose(1 + i, bloc(i + 1, i + 2, 0, 1, 0, 1)))}${pose(26, bloc(0, 10, 0, 10, 0, 1) + traits(0) + dessus(1))}${suite(9, i => pose(28 + i * 1.7, bloc(0, 10, 0, 10, i + 1, i + 2) + traits(i + 1) + dessus(i + 2)))}
        ${avant(`<g class="ds-brille" style="--k:0">${bloc(0, 1, 0, 1, 0, 1)}</g>`)}
        <path d="${arete(p(0, 0, 0), p(10, 0, 0), p(10, 0, 10), p(0, 0, 10), p(0, 0, 0))}${arete(p(0, 0, 10), p(0, 10, 10), p(10, 10, 10), p(10, 0, 10))}${arete(p(10, 10, 10), p(10, 10, 0), p(10, 0, 0))}" stroke="${E}" stroke-width="2.2" fill="none" stroke-linejoin="round"/>
        ${avant(etiquette(152, 80, '1 dm', 42) + `<path d="M136 90L122 102m7 -1l-7 1l1 -7" stroke="${E}" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`)}${cote([103, B], [103, B - 80], '1 m', 34, -8, -20)}${pose(48, etiquette(152, 76, '1 000 cubes', 84))}`;
    }],
  });

  /* ---------- les décors des questions sur plan : 320 sur 320, un carreau fait 29 ----------
     Chacun rend deux morceaux : le premier va sous le quadrillage, le second par-dessus la figure.
     Ils n'attirent pas l'œil sur la réponse avant la victoire : rien n'y est posé, et rien ne la désigne. */
  const sol = f => `<rect width="320" height="320" fill="${f}"/>`;
  const rides = (...pts) => `<path d="${pts.map(([x, y]) => `M${x} ${y}q9 -5 18 0t18 0`).join('')}" stroke="#e2bb70" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  const cailloux = (...pts) => pts.map(([x, y], k) => `<ellipse cx="${x}" cy="${y}" rx="${4 + k % 3}" ry="${3 + k % 2}" fill="#dcb87a" stroke="#b98d55" stroke-width="1.2"/>`).join('');
  const flamme = (x, y, k = 0, s = 1) => en(x, y, s, `<g class="ds-flamme" style="--k:${k}"><path d="M0 -15Q9 -5 7 2Q5 8 0 8Q-5 8 -7 2Q-8 -4 -3 -8Q-2 -4 0 -5Q2 -9 0 -15Z" fill="#ff8c2e" stroke="#c9501a" stroke-width="1.2"/><path d="M0 -6Q4 0 3 4Q2 7 0 7Q-3 7 -3 3Q-3 0 0 -6Z" fill="#ffe56b"/></g>`);
  // une lampe à huile vue de dessus : son bec et sa flamme sont en haut à droite
  const lampe = `<g transform="rotate(48)"><circle cy="15" r="6" fill="none" stroke="${E}" stroke-width="6.5"/><circle cy="15" r="6" fill="none" stroke="#f0b429" stroke-width="3.5"/><path d="M-6 -7L-3.5 -21H3.5L6 -7Z" fill="#f0b429" stroke="${E}" stroke-width="2" stroke-linejoin="round"/><circle r="12" fill="#ffd23f" stroke="${E}" stroke-width="2"/><circle r="7" fill="none" stroke="#c98a12" stroke-width="1.8"/></g><g transform="translate(18 -19) scale(.75)">${flamme(0, 0)}</g>`;
  const plante = (x, y, k) => en(x, y, 1, `<circle r="15" fill="#b5673a" stroke="${E}" stroke-width="2"/><g class="ds-cime" style="--k:${k}">${suite(7, i => `<path d="M0 0Q8 -9 19 0Q8 6 0 0Z" fill="${i % 2 ? '#3dbb66' : '#2a9d58'}" stroke="#1c6b3c" stroke-width="1" transform="rotate(${i * 360 / 7})"/>`)}</g>`);
  // le tapis de l'île : des bandes à l'horizontale, dont le motif se répète à chaque carreau
  const bandes = (x, y, h, coul) => { const l = h / 8; return coul.map((c, k) => `<path d="M${x} ${y + (k + .5) * l}h232" stroke="${c}" stroke-width="${l + .5}"/>`).join('') + `<path d="M${x} ${y + 1.5 * l}${'l7.25 -9l7.25 9'.repeat(16)}M${x} ${y + 7 * l}${'l7.25 -9l7.25 9'.repeat(16)}" stroke="#fff6dc" stroke-width="2.2" fill="none"/>${suite(8, k => `<path d="M${x + 14.5 + k * 29} ${y + 4 * l - 10}l8 10l-8 10l-8 -10Z" fill="#fff6dc"/>`)}`; };

  Object.assign(table, {
    'coffre-enfoui': [320, ({ px, py }) => [`${sol('#f9e7b6')}<path d="M0 0H320V44Q250 58 190 40T60 46T0 38Z" fill="#f4d995"/>${rides([200, 60], [40, 196], [196, 200], [96, 300], [250, 128])}${cailloux([98, 232], [205, 290], [30, 160], [288, 200])}
        <g opacity=".75">${pyramide(74, 118, 96)}${pyramide(122, 118, 48)}<path d="M20 118H150" stroke="${OMBRE}" stroke-width="2"/></g><ellipse cx="70" cy="282" rx="42" ry="13" fill="#7fd0f2" stroke="#3f9fd6" stroke-width="2"/>${palmier(38, 284, 1.15, 0)}${palmier(104, 280, .85, 2)}${chameau(262, 288, 1)}`,
      `${pose(8, `<ellipse cx="${px(3)}" cy="${py(2) + 24}" rx="42" ry="12" fill="#c98f3c"/><ellipse cx="${px(3)}" cy="${py(2) + 23}" rx="34" ry="8" fill="#7a5220"/>`)}${pose(15, coffre(px(3), py(2) + 25, 1, 'ds-tresor'))}`]],

    // la dalle est ronde et centrée en O : elle tourne vraiment, avec la lampe
    'dalle-ronde': [320, ({ px, py }) => {
      const O = [px(1), py(1)], L = [px(-2), py(3)], demi = t => tourne(O, '--a:180deg;--d:1.3s;--t:.15s', t);
      const rayons = (n, a, r1, r2) => suite(n, k => { const p = vers(O, r1, a + k * 360 / n), q = vers(O, r2, a + k * 360 / n); return `M${p.map(n1).join(' ')}L${q.map(n1).join(' ')}`; });
      return [`${sol('#f7dfa0')}${rides([14, 270], [70, 300], [20, 60], [250, 300], [200, 282])}${cailloux([24, 230], [60, 250], [296, 268], [16, 110])}${palmier(34, 316, 1, 1)}<circle cx="${O[0]}" cy="${O[1] + 4}" r="117" fill="#cf9b45"/>
        ${demi(`<circle cx="${O[0]}" cy="${O[1]}" r="114" fill="#f3e3c3" stroke="${E}" stroke-width="2.5"/><circle cx="${O[0]}" cy="${O[1]}" r="92" fill="#ecd3a2" stroke="${JOINT}" stroke-width="1.6"/><circle cx="${O[0]}" cy="${O[1]}" r="46" fill="#f3e3c3" stroke="${JOINT}" stroke-width="1.6"/><path d="${rayons(12, 0, 92, 113)}${rayons(8, 22.5, 46, 92)}" stroke="${JOINT}" stroke-width="1.6"/>
        <path d="${suite(8, k => { const p = vers(O, 38, k * 45), q = vers(O, 14, k * 45 + 22.5); return `${k ? 'L' : 'M'}${p.map(n1).join(' ')}L${q.map(n1).join(' ')}`; })}Z" fill="#7cc7c0" stroke="#2c8c86" stroke-width="1.5" stroke-linejoin="round"/>`)}`,
      `<circle class="ds-ombre-lampe" cx="${L[0]}" cy="${L[1]}" r="13" fill="none" stroke="#b98d55" stroke-width="2" stroke-dasharray="4 4"/>${demi(en(...L, .95, lampe))}`];
    }],

    // l'angle rouge fait un demi-tour autour du milieu du couloir : il recouvre son alterne-interne
    'murs-couloir': [320, ({ px, py }, q) => {
      const mur = y => `<g><rect x="-4" y="${y - 9}" width="328" height="18" fill="#dc9a63" stroke="${E}" stroke-width="1.5"/><path d="M0 ${y}H320${suite(12, k => `M${k * 29 + 8} ${y - 9}v9M${k * 29 + 22} ${y}v9`)}" stroke="#a5643a" stroke-width="1.4"/></g>`;
      const bord = d => `M${px(-2.5) + d} 320L${px(2.75) + d} ${320 - 5.25 * 58}`;
      return [`${sol('#efd6a0')}<rect y="${py(2)}" width="320" height="116" fill="#faeccb"/>${rides([20, 40], [230, 24], [40, 300], [180, 296])}${cailloux([40, 74], [280, 262], [90, 270])}${mur(py(2))}${mur(py(-2))}
        <path d="M${px(-2.75)} 319.5L${px(2.75)} 0.5" stroke="#fdf6e3" stroke-width="22"/><path d="M${px(-2.75) - 12} 319.5L${px(2.75) - 12} 0.5M${px(-2.75) + 12} 319.5L${px(2.75) + 12} 0.5" stroke="#cda56a" stroke-width="1.6"/>
        ${flamme(24, 92)}${flamme(296, 92, 1)}${flamme(24, 208, 2)}${flamme(296, 208, 3)}${chat(272, 306, 1.05)}`,
      tourne([px(0), py(0)], '--a:180deg;--d:1.2s;--t:.2s', window.plan.angle(q, [[1, 2], [-1, 2], [-1, -2]], 'rouge'))];
    }],

    // les angles en B et en C font chacun un demi-tour autour du milieu de leur côté : ils se rangent en A
    'facade-angles': [320, ({ px, py }, q) => {
      const A = [0, 3], B = [-4, -2], C = [3, -2], a = (s, u, v, c) => window.plan.angle(q, [s, u, v], c), y = py(-2);
      return [`${sol('#d5eef7')}<rect y="${y}" width="320" height="110" fill="#f7dfa0"/>${soleil(34, 36, 13)}<g opacity=".6">${pyramide(282, y, 76)}</g>${rides([20, 262], [150, 296], [230, 262])}${cailloux([120, 262], [206, 300])}${palmier(292, 304, 1.1, 1)}${exploratrice(52, 298, .95)}
        ${poly([[px(-4), y], [px(3), y], [px(0), py(3)]], `fill="${PIERRE}"`)}${briques(px(-4), px(3), y, px(0), py(3), 18)}`,
      `${tourne([px(-2), py(.5)], '--a:180deg;--d:.9s;--t:.1s', a(B, C, A, 'rouge'))}<g class="ds-pose" style="--k:0">${tourne([px(1.5), py(.5)], '--a:180deg;--d:.9s;--t:.6s', a(C, B, A, 'bleu'))}</g>${pose(0, a(C, B, A, 'bleu'))}${pose(20, a(A, B, C, 'or'))}
        ${pose(22, `<rect x="${px(0) - 27}" y="${py(4) - 25}" width="54" height="23" rx="8" fill="#fff6dc" stroke="${E}" stroke-width="1.6"/>${txt(px(0), py(4) - 8, '180°', 16)}`)}`];
    }],

    'corde-hauteur': [320, ({ px, py }) => {
      const [x, haut, bas] = [px(2), py(3), py(-2)];
      return [`${sol('#d5eef7')}<rect y="${bas}" width="320" height="110" fill="#f7dfa0"/>${soleil(40, 42, 14)}<g opacity=".55">${pyramide(76, bas, 90)}</g>${rides([30, 262], [150, 296], [250, 250])}${cailloux([110, 262], [286, 296])}${palmier(296, 312, 1, 1)}<g class="ds-trottine">${en(250, 284, -1, scarabee)}</g>
        ${poly([[px(-4), bas], [px(4), bas], [x, haut]], `fill="${PIERRE}"`)}${briques(px(-4), px(4), bas, x, haut, 18)}`,
      `${exploratrice(px(.75), py(1.96), 1)}<path d="M${px(.75) + 7} ${py(1.96) - 17}Q${x - 14} ${haut + 2} ${x} ${haut}" stroke="${JOINT}" stroke-width="3" fill="none" stroke-linecap="round"/>
        <g class="ds-descend">${corde(x, haut + 4, x, bas - 3, 5)}</g>${pose(15, equerre(x, bas, -1, -1, 18))}${pose(18, `<g transform="translate(${x - 13} ${(haut + bas) / 2 + 12}) rotate(-90)">${nom(0, 0, 'hauteur', 15)}</g>`)}`];
    }],

    // les deux parts ont la même aire : le sable y monte en même temps, jusqu'en haut
    'salle-partagee': [320, ({ px, py }) => {
      const A = [px(1), py(4)], B = [px(-4), py(-2)], C = [px(4), py(-2)], M = [px(0), py(-2)], part = (p, r, f) => `<g class="ds-sable">${poly([A, p, r], `fill="${f}"`)}</g>`;
      return [`${sol('#f7dfa0')}${rides([18, 60], [36, 110], [262, 90], [60, 284], [190, 290])}${cailloux([26, 160], [292, 150], [130, 270], [250, 262])}${palmier(292, 317, 1, 1)}${chat(44, 300, 1)}${poly([A, B, C], 'fill="#fbf0d4" stroke="#a8772a" stroke-width="17"')}${poly([A, B, C], 'fill="#fbf0d4" stroke="#e0b06a" stroke-width="12"')}
        ${part(B, M, '#ffc94d')}${part(M, C, '#f2a65a')}`,
      `<g class="ds-trait"><path pathLength="1" d="M${A.join(' ')}L${M.join(' ')}" stroke="${E}" stroke-width="10" stroke-linecap="round"/><path pathLength="1" d="M${A.join(' ')}L${M.join(' ')}" stroke="#e0b06a" stroke-width="6" stroke-linecap="round"/></g>${pose(18, etiquette(px(-1.75), py(-1), '12 carreaux', 82) + etiquette(px(1.75), py(-1), '12 carreaux', 82))}`];
    }],

    'cour-nuit': [320, ({ px, py }) => {
      const feu = (x, y, k) => `${[34, 25, 17].map((r, i) => `<circle class="ds-brille" style="--k:${k + i}" cx="${px(x)}" cy="${py(y)}" r="${r}" fill="#ffb347" fill-opacity="${n1(.25 + i * .15)}"/>`).join('')}<circle cx="${px(x)}" cy="${py(y)}" r="12" fill="#3a2a35" stroke="#e39a12" stroke-width="2.5"/>${flamme(px(x), py(y) - 8, k, 1.05)}`;
      const BC = `<path d="M${px(1)} ${py(-2)}L${px(4)} ${py(2)}" stroke="#ff9cc4" stroke-width="7" stroke-linecap="round"/>`;
      return [`${sol('#2a3d6b')}<path d="${suite(8, k => suite(4, i => `M${(i * 2 + k % 2) * 40} ${k * 40}h40v40h-40Z`))}" fill="#31477a"/><circle cx="268" cy="272" r="33" fill="#8fa3c8" stroke="#1c2a50" stroke-width="2"/><circle cx="268" cy="272" r="26" fill="#3f78b8"/><g class="ds-vague"><path d="M276 257a14 14 0 1 0 8 20a12 12 0 0 1 -8 -20Z" fill="#fff3c4"/></g>${plante(30, 30, 0)}${plante(290, 32, 2)}${plante(30, 290, 1)}`,
      `<g class="ds-pose" style="--k:0">${tourne([0, 0], `--x:${px(-3) - px(1)}px;--y:${py(-1) - py(-2)}px;--d:.7s;--t:.9s`, BC)}</g>${feu(-3, -1, 0)}${feu(1, -2, 1)}${feu(4, 2, 2)}${pose(6, feu(0, 3, 3))}`];
    }],

    'vitrail': [320, ({ px, py }) => {
      const p = (x, y) => [px(x), py(y)], O = p(-1, 0), verre = (a, b, f, k) => pose(k, poly([O, a, b], `fill="${f}" stroke="#4a3b2a" stroke-width="2.5"`)), [A, B, C, D] = [p(-1, 4), p(-4, 0), p(-1, -4), p(2, 0)];
      const angle = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0H34Q30 30 0 34Z" fill="#8f7bd0" stroke="#4a3b2a" stroke-width="2.5"/><path d="M0 0H17Q15 15 0 17Z" fill="#ffd23f" stroke="#4a3b2a" stroke-width="2"/></g>`;
      return [`${sol('#cbb48a')}<path d="M0 40H15M0 110H15M0 180H15M0 250H15M305 40H320M305 110H320M305 180H320M305 250H320M60 0V15M140 0V15M220 0V15M60 305V320M140 305V320M220 305V320" stroke="#93784a" stroke-width="2"/><rect x="11" y="11" width="298" height="298" rx="5" fill="#e6f4f8" stroke="#4a3b2a" stroke-width="5"/><g class="ds-brille" style="--k:0"><path d="M30 13H96L13 150V44ZM250 13H284L13 307V268Z" fill="#fff" opacity=".7"/></g>
        ${angle(13, 13, 0)}${angle(307, 13, 90)}${angle(307, 307, 180)}${angle(13, 307, 270)}`,
      `${pose(16, poly([A, B, C, D], 'fill="none" stroke="#ffe56b" stroke-width="34" opacity=".3"') + poly([A, B, C, D], 'fill="none" stroke="#ffe56b" stroke-width="18" opacity=".55"'))}${verre(A, B, '#ff7a6b', 0)}${verre(B, C, '#ffcf3d', 6)}${verre(C, D, '#4fc47f', 12)}${verre(D, A, '#5aa9f0', 18)}
        ${pose(24, [[-2, 1.3], [0, 1.2], [-1.9, -1.2], [.1, -1.3]].map(([x, y], k) => `<path class="ds-brille" style="--k:${k * 2}" transform="translate(${px(x)} ${py(y)})" d="M0 -10L2.5 -2.5L10 0L2.5 2.5L0 10L-2.5 2.5L-10 0L-2.5 -2.5Z" fill="#fff"/>`).join(''))}`];
    }],

    // le triangle jaune glisse de 6 carreaux ; le motif se répète à chaque carreau, il se raccorde donc tout seul
    'tapis-recousu': [320, ({ px, py }) => {
      const p = (x, y) => [px(x), py(y)], h = 116, haut = py(3), franges = (x1, x2, y, s) => `<path d="${suite(Math.round((x2 - x1) / 7.25), k => `M${n1(x1 + 3.6 + k * 7.25)} ${y}v${s * 8}`)}" stroke="#a8772a" stroke-width="2" stroke-linecap="round"/>`;
      const tissu = (id, pts, coul) => `<clipPath id="${id}"><path d="M${pts.map(v => v.join(' ')).join('L')}Z"/></clipPath><g clip-path="url(#${id})">${bandes(px(-4), haut, h, coul)}</g>${poly(pts, `fill="none" stroke="${E}" stroke-width="3"`)}`;
      const id = `tapis${++numero}`;
      return [`${sol('#efe0c4')}<path d="${suite(6, k => `M0 ${k * 58 + 15}H320`)}${suite(6, k => suite(3, i => `M${(i * 2 + k % 2) * 58 + 15} ${k * 58 + 15}v58`))}" stroke="#dcc7a0" stroke-width="2"/>${chat(48, 292, 1.15)}${en(250, 282, 1, `<ellipse cy="6" rx="34" ry="9" fill="#cdb488"/><rect x="-32" y="-14" width="64" height="20" rx="10" fill="#8a7bd0" stroke="${E}" stroke-width="2"/><path d="M-20 -14V6M20 -14V6" stroke="${JAUNE}" stroke-width="3"/>`)}
        ${franges(px(-2), px(4), haut, -1)}${franges(px(-2), px(2), haut + h, 1)}${tissu(id + 'a', [p(-2, 3), p(4, 3), p(2, -1), p(-2, -1)], ['#8e2f55', '#c2255c', '#d9567f', '#2c7f8c', '#2c7f8c', '#d9567f', '#c2255c', '#8e2f55'])}
        ${tourne([0, 0], '--x:174px;--d:1.1s;--t:.3s', franges(px(-4), px(-2), haut + h, 1) + tissu(id + 'b', [p(-4, -1), p(-2, -1), p(-2, 3)], ['#d99a12', '#f0b429', '#ffd23f', '#e9a820', '#e9a820', '#ffd23f', '#f0b429', '#d99a12']))}`,
      `<g class="ds-ciseaux"><g transform="translate(${px(-2)} ${haut - 24}) scale(.8)"><path d="M-5 0L5 20M5 0L-5 20" stroke="#8fa3a8" stroke-width="4" stroke-linecap="round"/><circle cx="-8" cy="-5" r="5.5" fill="none" stroke="#c23b2e" stroke-width="4"/><circle cx="8" cy="-5" r="5.5" fill="none" stroke="#c23b2e" stroke-width="4"/></g></g>
        ${pose(20, `<path d="M${p(4, 3)}L${p(2, -1)}" stroke="#fff6dc" stroke-width="3.5" stroke-dasharray="6 6"/>`)}`];
    }],

    'puits-dessus': [320, ({ px, py, pas }) => {
      const c = [px(-1), py(1)], R = 3 * pas, rond = (r, reste) => `<circle cx="${c[0]}" cy="${c[1]}" r="${n1(r)}" ${reste}/>`;
      return [`${sol('#f7dfa0')}${rides([230, 60], [250, 150], [150, 270], [30, 300], [220, 236])}${cailloux([272, 100], [250, 200], [120, 292])}${palmier(276, 304, 1.25, 1)}${exploratrice(206, 300, 1.1)}<path d="M20 268q3 -12 0 -18m5 18q0 -10 6 -15M184 262q3 -12 0 -18m5 18q0 -10 6 -15" stroke="#2a9d58" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        ${rond(R + 21, 'fill="#cf9b45"')}${rond(R + 17, `fill="#d9c4a0" stroke="${E}" stroke-width="2"`)}<path d="${suite(16, k => { const a = vers(c, R, k * 22.5 + 11), b = vers(c, R + 17, k * 22.5 + 11); return `M${a.map(n1).join(' ')}L${b.map(n1).join(' ')}`; })}" stroke="#8a7350" stroke-width="1.8"/>${rond(R, 'fill="#9adcf2"')}<g class="ds-vague"><path d="M70 90q9 -6 18 0t18 0M140 178q9 -6 18 0t18 0M82 186q7 -5 14 0t14 0" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`,
      `<g transform="rotate(-90 ${c.join(' ')})"><circle class="ds-balaie" pathLength="1" cx="${c[0]}" cy="${c[1]}" r="${R / 2}" fill="none" stroke="#ffd23f" stroke-width="${R}"/></g>
        ${pose(0, `<g class="ds-tour" style="--o:${c[0]}px ${c[1]}px"><path d="M${c.join(' ')}V${c[1] - R}" stroke="#d3372a" stroke-width="4" stroke-linecap="round"/></g>`)}
        <g class="ds-seau"><circle cx="${c[0]}" cy="${c[1]}" r="16" fill="#c9803f" stroke="${E}" stroke-width="2.5"/><circle cx="${c[0]}" cy="${c[1]}" r="11" fill="#5bb8e6" stroke="${E}" stroke-width="1.5"/></g>${pose(20, point(...c, 5) + nom(c[0] + 27, c[1] - R / 2 + 4, 'rayon', 15))}`];
    }],
  });
})();
