/* Les illustrations de la Fête du Hasard : des stands, des roues, des ballons et des guirlandes.
   Elles complètent la table de dessins.js et suivent ses règles : un dessin montre la situation, jamais la réponse.
   Les secteurs, les parts, les hauteurs et les jauges sont à la bonne mesure. Leur style est dans dessins/hasard.css. */
(() => {
  const { table, aides: { E, txt, etiquette, avant } } = window.DESSINS;
  const ENCRE = '#1d3b4a', CREME = '#fff6dc', OR = '#ffd23f', ROSE = '#ff6fa8', ROUGE = '#ff5a7a', VIOLET = '#a55fe0', BLEU = '#4fb0ff', VERT = '#3dbb66', NUIT = '#3a2a6e', PRUNE = '#5b2a4d', BOIS = '#c9803f';
  const COULEURS = [ROUGE, OR, BLEU, VERT, VIOLET];

  const suite = (n, f) => Array.from({ length: n }, (_, k) => f(k)).join('');
  const n1 = v => +v.toFixed(1);
  const pose = (k, t) => `<g class="ds-pose" style="--k:${k}">${t}</g>`;
  const en = (x, y, s, t) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})">${t}</g>`;
  const tourne = ([x, y], vers, t) => `<g class="ds-tourne" style="--o:${x}px ${y}px;${vers}">${t}</g>`;
  // les angles se comptent en degrés à partir du haut, dans le sens des aiguilles d'une montre
  const vers = ([x, y], r, a) => [x + r * Math.sin(a * Math.PI / 180), y - r * Math.cos(a * Math.PI / 180)];
  const secteur = (c, r, a, b, f, reste = 'stroke="#fff" stroke-width="1.5"') => `<path d="M${c.join(' ')}L${vers(c, r, a).map(n1).join(' ')}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${vers(c, r, b).map(n1).join(' ')}Z" fill="${f}" stroke-linejoin="round" ${reste}/>`;
  const frac = (x, y, n, d, s = 15, c = ENCRE) => `${txt(x, y - 4, n, s, c)}<path d="M${x - s * .5} ${y}h${s}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>${txt(x, y + s * .95, d, s, c)}`;

  // une guirlande d'ampoules, qui pend de (x1, y1) à (x2, y2)
  const guirlande = (x1, y1, x2, y2, creux, n) => {
    const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 + creux * 2;
    return `<path d="M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}" stroke="#7a5a8a" stroke-width="1.5" fill="none"/>${suite(n, k => {
      const t = (k + .5) / n, u = 1 - t, x = n1(u * u * x1 + 2 * u * t * cx + t * t * x2), y = n1(u * u * y1 + 2 * u * t * cy + t * t * y2 + 4);
      return `<g class="ds-ampoule" style="--k:${k}"><circle cx="${x}" cy="${y}" r="6" fill="${COULEURS[k % 5]}" opacity=".3"/><circle cx="${x}" cy="${y}" r="3.2" fill="${COULEURS[k % 5]}" stroke="#fff" stroke-width=".8"/></g>`;
    })}`;
  };
  // le store rayé d'un stand : l de large, n bandes
  const store = (x, y, l, h, n, c) => { const p = l / n; return `<g>${suite(n, k => `<path d="M${n1(x + k * p)} ${y}h${n1(p)}v${h}a${n1(p / 2)} ${n1(p / 2)} 0 0 1 ${n1(-p)} 0Z" fill="${k % 2 ? '#fff' : c}" stroke="${E}" stroke-width="1"/>`)}<path d="M${x - 2} ${y}h${l + 4}" stroke="${E}" stroke-width="3" stroke-linecap="round"/></g>`; };
  const ballon = (x, y, r, c, k = 0, fil = 0) => `<g class="ds-flotte" style="--k:${k}">${fil ? `<path d="M${x} ${y + r}q4 ${fil / 3} 0 ${fil / 2}t0 ${fil / 2}" stroke="#7a5a8a" stroke-width="1.2" fill="none"/>` : ''}<path d="M${x - 2.5} ${n1(y + r * 1.18 + 2.5)}h5l-2.5 -4Z" fill="${c}" stroke="${E}" stroke-width=".8"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${n1(r * 1.15)}" fill="${c}" stroke="${E}" stroke-width="1.1"/><ellipse cx="${n1(x - r * .35)}" cy="${n1(y - r * .45)}" rx="${n1(r * .22)}" ry="${n1(r * .34)}" fill="#fff" opacity=".75"/></g>`;
  // un ours en peluche assis, posé sur y
  const ours = (x, y, s = 1, c = '#c98a4b') => en(x, y, s, `<g stroke="${E}" stroke-width="1.4"><circle cx="-7.5" cy="-30" r="4" fill="${c}"/><circle cx="7.5" cy="-30" r="4" fill="${c}"/><ellipse cx="0" cy="-9" rx="9.5" ry="10" fill="${c}"/><circle cy="-23" r="9.5" fill="${c}"/><ellipse cx="-9" cy="-3" rx="5" ry="3.8" fill="${c}"/><ellipse cx="9" cy="-3" rx="5" ry="3.8" fill="${c}"/></g><ellipse cy="-9" rx="5" ry="6" fill="#ffe3c8"/><ellipse cy="-20" rx="4.5" ry="3.5" fill="#ffe3c8"/><circle cx="-3.5" cy="-25" r="1.2" fill="${E}"/><circle cx="3.5" cy="-25" r="1.2" fill="${E}"/><ellipse cy="-21.5" rx="1.7" ry="1.2" fill="${E}"/>`);
  // un enfant debout, posé sur y ; lève : le bras droit en l'air
  const enfant = (x, y, s, habit, cheveux, natte) => en(x, y, s, `<path d="M-3 -9V0M3 -9V0" stroke="${ENCRE}" stroke-width="3" stroke-linecap="round"/><path d="M-6 -23L-11 -14M6 -23L12 -29" stroke="#ffd9b3" stroke-width="3" stroke-linecap="round"/><path d="M-6 -25H6L8 -8H-8Z" fill="${habit}" stroke="${E}" stroke-width="1"/>${natte ? `<path d="M-7 -33q-6 4 -4 11M7 -33q6 4 4 11" stroke="${cheveux}" stroke-width="4" fill="none" stroke-linecap="round"/>` : ''}<circle cy="-32" r="7.5" fill="#ffe3c8" stroke="${E}" stroke-width="1.2"/><path d="M-7.8 -32Q-8 -41 0 -41Q8 -41 7.8 -32Q4 -37 -1 -37Q-5 -37 -7.8 -32Z" fill="${cheveux}"/><circle cx="-2.6" cy="-31" r="1" fill="${E}"/><circle cx="2.6" cy="-31" r="1" fill="${E}"/><path d="M-2 -28q2 1.8 4 0" stroke="${E}" stroke-width="1" fill="none" stroke-linecap="round"/>`);
  const etoile = (x, y, r, c = OR, trait = E) => `<path d="M${suite(10, k => `${k ? 'L' : ''}${vers([x, y], k % 2 ? r * .45 : r, k * 36).map(n1).join(' ')}`)}Z" fill="${c}" stroke="${trait}" stroke-width="1.3" stroke-linejoin="round"/>`;
  // la nuit de la fête : le ciel, ses étoiles et le sol
  const nuit = h => `<rect x="2" y="2" width="316" height="${h - 4}" rx="16" fill="${NUIT}"/>${[[22, 40], [60, 22], [98, 46], [238, 30], [272, 52], [302, 34], [40, 74], [286, 84]].map(([x, y], k) => `<circle class="ds-brille" style="--k:${k}" cx="${x}" cy="${y}" r="${1 + k % 2 * .6}" fill="#fff"/>`).join('')}<path d="M2 ${h - 14}Q160 ${h - 22} 318 ${h - 14}V${h - 18}V${h - 18}Q318 ${h - 2} 302 ${h - 2}H18Q2 ${h - 2} 2 ${h - 18}Z" fill="#57408f"/>`;
  // le jour de la fête : un ciel clair et de l'herbe
  const jour = h => `<rect x="2" y="2" width="316" height="${h - 4}" rx="16" fill="#efe3ff"/><path d="M2 ${h - 16}Q160 ${h - 24} 318 ${h - 16}V${h - 18}Q318 ${h - 2} 302 ${h - 2}H18Q2 ${h - 2} 2 ${h - 18}Z" fill="#a9dc8f"/>`;

  // la face d'un dé, dans un carré de 40 centré sur 0
  const POINTS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
  const face = (n, f = '#fff') => `<rect x="-20" y="-20" width="40" height="40" rx="6" fill="${f}" stroke="${E}" stroke-width="2"/>${POINTS[n].map(([a, b]) => `<circle cx="${a * 10.5}" cy="${b * 10.5}" r="4.2" fill="${PRUNE}"/>`).join('')}`;
  // un dé vu de trois quarts, d'arête 40 : les trois faces visibles se touchent en (0, 0)
  const DE3D = `<g transform="matrix(.866 .5 -.866 .5 0 -20)">${face(1, '#fff')}</g><g transform="matrix(.866 .5 0 1 -17.32 10)">${face(2, '#f1e4ff')}</g><g transform="matrix(.866 -.5 0 1 17.32 10)">${face(3, '#dcc4f7')}</g>`;
  const deQuiSaute = (x, y, s) => `<ellipse class="ds-ombre-de" cx="${x}" cy="${y}" rx="${n1(24 * s)}" ry="${n1(5 * s)}" fill="#1a0a3a" opacity=".22"/>${en(x, y - 40 * s, s, `<g class="ds-de-saute">${DE3D}</g>`)}`;

  // une roue de loterie sur son pied : disque rend ce qui tourne ; la flèche du haut ne bouge pas
  const roue = ([x, y], r, sol, a, disque) => `<path d="M${x} ${y}L${x - r * .62} ${sol}H${x - r * .36}L${x} ${y + 14}L${x + r * .36} ${sol}H${x + r * .62}Z" fill="${BOIS}" stroke="${E}" stroke-width="2" stroke-linejoin="round"/>
    <g class="ds-roue-hesite" style="--o:${x}px ${y}px"><g class="ds-roue-lance" style="--o:${x}px ${y}px;--a:${a}deg"><circle cx="${x}" cy="${y}" r="${r + 5}" fill="${PRUNE}" stroke="${E}" stroke-width="1.5"/>${disque}
    ${suite(24, k => { const [u, v] = vers([x, y], r + 2.6, k * 15 + 7.5); return `<circle class="ds-ampoule" style="--k:${k}" cx="${n1(u)}" cy="${n1(v)}" r="1.7" fill="${k % 2 ? OR : '#fff'}"/>`; })}</g></g>
    <circle cx="${x}" cy="${y}" r="8" fill="${OR}" stroke="${E}" stroke-width="2"/><circle cx="${x - 2}" cy="${y - 2}" r="2.2" fill="#fff"/>
    <path d="M${x - 9} ${y - r - 13}H${x + 9}L${x} ${y - r + 5}Z" fill="#ff3d62" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`;

  // une barbe à papa, son bâton posé en (x, y)
  const barbe = (x, y, s = 1) => en(x, y, s, `<path d="M0 0L-2.5 -18H2.5Z" fill="${CREME}" stroke="${E}" stroke-width="1"/><path d="M-10 -18Q-16 -24 -11 -30Q-11 -39 -2 -38Q8 -42 11 -33Q17 -27 11 -21Q6 -14 -1 -17Q-6 -14 -10 -18Z" fill="#ffa6cf" stroke="#d6246f" stroke-width="1.2"/><path d="M-7 -24Q-5 -32 2 -32M1 -22Q7 -23 7 -29" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>`);
  const sucette = (x, y, s, c) => en(x, y, s, `<path d="M0 0V-18" stroke="${E}" stroke-width="2.5" stroke-linecap="round"/><circle cy="-26" r="9.5" fill="${c}" stroke="${E}" stroke-width="1.2"/><path d="M0 -26a3 3 0 0 1 5 2a6 6 0 0 1 -11 1a8 8 0 0 1 8 -10" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>`);

  // les deux faces d'un jeton, de rayon 20 et centrées sur 0
  const jeton = (bord, fond, t) => `<circle r="20" fill="${bord}" stroke="${E}" stroke-width="1.8"/><circle r="16" fill="${fond}"/>${t}`;
  const SOLEIL = jeton('#e39a12', '#ffe88f', `<path d="${suite(8, k => `M${vers([0, 0], 9, k * 45).map(n1).join(' ')}L${vers([0, 0], 13, k * 45).map(n1).join(' ')}`)}" stroke="#ff8c2e" stroke-width="2.8" stroke-linecap="round"/><circle r="6.8" fill="#ff8c2e"/>`);
  const LUNE = jeton('#6d7fd6', '#dfe5ff', '<path d="M4 -11A11.5 11.5 0 1 0 11 5A9.5 9.5 0 0 1 4 -11Z" fill="#5a4aa8"/>');

  // par : combien de billes par rangée, une fois rangées
  const sacDeBilles = (r, billes, par) => {
    const T = { R: '#e8344a', B: '#2f7de0', V: '#1f9d5a' }, S = 'RBV', vus = { R: 0, B: 0, V: 0 };
    const place = k => k < 4 ? [130 + k * 20, 67] : k < 7 ? [140 + (k - 4) * 20, 50] : [140 + (k - 7) * 20, 32];
    return ['', `<rect x="4" y="3" width="312" height="78" rx="14" fill="#efe3ff"/><path d="M4 70H316V67Q316 81 302 81H18Q4 81 4 67Z" fill="#a9dc8f"/>${enfant(28, 78, 1.1, '#17a398', '#8a4a2b')}
      ${avant(`${ballon(276, 32, 12, ROSE, 0, 34)}${ballon(252, 44, 9, OR, 2, 26)}<path d="M138 12Q134 20 124 26Q104 44 110 66Q113 79 128 79H192Q207 79 210 66Q216 44 196 26Q186 20 182 12Z" fill="#fff" fill-opacity=".7" stroke="${VIOLET}" stroke-width="2.5" stroke-linejoin="round"/><path d="M134 18H186" stroke="${OR}" stroke-width="4" stroke-linecap="round"/><path d="M186 18q10 2 8 12" stroke="${OR}" stroke-width="3" fill="none" stroke-linecap="round"/>`)}
      ${[...billes].map((c, k) => {
        const n = vus[c]++, total = billes.split(c).length - 1, rang = n / par | 0, l = Math.min(par, total - rang * par), x = r.px(S.indexOf(c)) + (n % par - (l - 1) / 2) * 20, y = 67 - rang * 20, [a, b] = place(k);
        return `<g class="ds-rejoint" style="--k:${k};--x:${n1(a - x)}px;--y:${b - y}px;--s:1"><circle cx="${n1(x)}" cy="${y}" r="9.3" fill="${T[c]}" stroke="${E}" stroke-width="1.4"/><path d="M${n1(x - 6)} ${y - 3}a6.5 6.5 0 0 1 4 -3.6" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".85"/>${txt(n1(x), y + 4.6, c, 12.5, '#fff')}</g>`;
      }).join('')}`];
  };

  Object.assign(table, {
    'page-tachee': [116, () => {
      const X = [10, 78, 128, 178, 254, 310], C = X.slice(1).map((v, k) => (X[k] + v) / 2), T = [['Manège', 'Roue', 'Train', 'Carrousel', 'Total'], ['Enfants', '9', '13', '', '30']];
      const cheval = (x, k, c, criniere) => `<g class="ds-cheval" style="--k:${k}"><path d="M${x} 11V38" stroke="#c98a12" stroke-width="2"/><path d="M${x - 11} 21Q${x - 15} 24 ${x - 12} 30" stroke="${criniere}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M${x - 8} 27L${x - 11} 35M${x - 5} 28L${x - 5} 36M${x + 4} 28L${x + 8} 34M${x + 2} 28L${x + 2} 36" stroke="${E}" stroke-width="2.4" stroke-linecap="round"/><path d="M${x - 10} 28Q${x - 13} 19 ${x - 5} 19Q${x + 1} 20 ${x + 3} 14Q${x + 6} 8 ${x + 9} 12L${x + 14} 17L${x + 11} 20L${x + 8} 18Q${x + 9} 28 ${x + 2} 29Z" fill="${c}" stroke="${E}" stroke-width="1.3" stroke-linejoin="round"/><path d="M${x + 5} 11Q${x} 14 ${x} 19" stroke="${criniere}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M${x - 5} 18h6v5h-6Z" fill="${OR}" stroke="${E}" stroke-width=".8"/><circle cx="${x + 8.5}" cy="14.5" r=".9" fill="${E}"/></g>`;
      return `<rect x="2" y="2" width="316" height="112" rx="12" fill="#fffdf4" stroke="#d9a441" stroke-width="2"/>
        <g transform="translate(${C[1]} 26)"><path d="M0 0L-9 16M0 0L9 16" stroke="${E}" stroke-width="2.5" stroke-linecap="round"/><g class="ds-grande-roue"><circle r="15" fill="#fff" stroke="${VIOLET}" stroke-width="2.5"/><path d="${suite(6, k => `M0 0L${vers([0, 0], 15, k * 60).map(n1).join(' ')}`)}" stroke="${VIOLET}" stroke-width="1.5"/>${suite(6, k => { const [a, b] = vers([0, 0], 15, k * 60); return `<circle cx="${n1(a)}" cy="${n1(b)}" r="4" fill="${COULEURS[k % 5]}" stroke="${E}" stroke-width=".8"/>`; })}</g><circle r="3" fill="${OR}"/></g>
        <g class="ds-marche-train"><g transform="translate(${C[2] - 1} 40)"><path d="M-20 -14H-4V-3H-20Z" fill="${BLEU}" stroke="${E}" stroke-width="1.3"/><path d="M0 -20H10V-13H19V-3H0Z" fill="${ROUGE}" stroke="${E}" stroke-width="1.3" stroke-linejoin="round"/><path d="M3 -17h4v4h-4ZM13 -20h4v7h-4Z" fill="${OR}" stroke="${E}" stroke-width="1"/><path d="M-4 -5H0" stroke="${E}" stroke-width="2"/>${[-16, -8, 4, 14].map(a => `<circle cx="${a}" cy="-1.5" r="3.2" fill="${ENCRE}"/>`).join('')}</g><circle class="ds-bulle" style="--k:0" cx="${C[2] + 14}" cy="17" r="3" fill="#c9bcd8"/></g>
        ${ballon(44, 20, 10, OR, 2, 14)}${cheval(C[3] - 15, 0, '#fff', VIOLET)}${cheval(C[3] + 15, 2, '#ffd0e4', BLEU)}<path d="M${C[3] - 34} 11L${C[3]} 4L${C[3] + 34} 11Z" fill="${ROSE}" stroke="${E}" stroke-width="1.3" stroke-linejoin="round"/><path d="M${C[3] - 32} 39H${C[3] + 32}" stroke="${E}" stroke-width="2.5" stroke-linecap="round"/>
        ${enfant(C[4] - 11, 43, .72, BLEU, '#8a5a3c')}${enfant(C[4] + 11, 43, .72, ROSE, '#f0b429', true)}
        <path d="M10 46H310V76H10Z" fill="#fff3d6"/><path d="M10 46H78V106H10Z" fill="#ffe7ae"/><path d="M10 46H310V106H10ZM10 76H310${X.slice(1, 5).map(v => `M${v} 46V106`).join('')}" fill="none" stroke="#d9a441" stroke-width="2" stroke-linejoin="round"/>
        ${T.map((l, i) => l.map((t, k) => txt(C[k], i ? 97 : 66, t, i && k ? 18 : 14)).join('')).join('')}
        ${pose(9, txt(C[3], 97, '8', 19, '#17774a'))}<g class="ds-part"><path d="M${C[3] - 27} 92Q${C[3] - 35} 83 ${C[3] - 23} 80Q${C[3] - 15} 73 ${C[3] - 3} 78Q${C[3] + 9} 72 ${C[3] + 17} 79Q${C[3] + 33} 80 ${C[3] + 27} 91Q${C[3] + 33} 102 ${C[3] + 17} 102Q${C[3] + 5} 110 ${C[3] - 7} 103Q${C[3] - 25} 107 ${C[3] - 27} 92Z" fill="#ffa6cf" stroke="#e0689f" stroke-width="1.5"/><circle cx="${C[3] + 35}" cy="104" r="2.5" fill="#ffa6cf"/><path d="M${C[3] - 18} 87q4 -5 9 -3" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>${txt(C[3], 98, '?', 19, PRUNE)}</g>`;
    }, 'Tableau. Manège : Roue, Train, Carrousel, Total. Enfants : 9, 13, case tachée, 30.'],

    // 4 rangées de 5, dont 6 crevés ; à la fin, le mur devient un cinquième de cent ballons
    'mur-ballons': [128, () => {
      const CREVES = [1, 4, 8, 12, 15, 18], pas = 28, h = 22, L = 5 * pas, X = 90, Y = 27, s = .38;
      const mur = `<rect x="-3" y="-3" width="${L + 6}" height="${4 * h + 6}" rx="5" fill="#8fd0f2" stroke="${E}" stroke-width="2.5"/>${suite(20, k => {
        const x = (k % 5 + .5) * pas, y = ((k / 5 | 0) + .5) * h;
        return CREVES.includes(k) ? `<g class="ds-creve" transform="translate(${x} ${y})"><path d="M-9 -3L-4 -4L-3 -9L1 -4L7 -7L4 -1L9 3L3 4L2 9L-2 4L-7 7L-5 1Z" fill="#fff" stroke="#b03a63" stroke-width="1.6" stroke-linejoin="round"/><circle r="2.3" fill="#b03a63"/></g>` : `<ellipse cx="${x}" cy="${y}" rx="8" ry="9" fill="${COULEURS[(k * 3 + 1) % 5]}" stroke="${E}" stroke-width="1.2"/><ellipse cx="${x - 3}" cy="${y - 4}" rx="1.8" ry="2.8" fill="#fff" opacity=".8"/>`;
      })}`;
      return `${jour(128)}${avant(`${store(82, 7, 156, 9, 13, ROUGE)}<path d="M85 115V124M235 115V124" stroke="${E}" stroke-width="5" stroke-linecap="round"/>${ballon(280, 48, 11, OR, 1, 30)}${ballon(22, 38, 10, BLEU, 2, 28)}`)}
        ${enfant(38, 120, 1.05, VIOLET, '#8a4a2b', true)}<g class="ds-vise"><path d="M52 88L68 82" stroke="${E}" stroke-width="2.5" stroke-linecap="round"/><path d="M68 82l7 -2.6" stroke="#8fa3a8" stroke-width="2" stroke-linecap="round"/><path d="M52 88l-6 -1l2 3l-2 3Z" fill="${ROUGE}" stroke="${E}" stroke-width=".8"/></g>${ours(270, 122, 1)}${ours(296, 122, .8, '#ffb0d0')}
        ${suite(4, k => pose(9 + k * 4, `<g transform="translate(${n1(9 + (k + 1) * 61.6)} 33) scale(${s})"><g class="ds-crevees">${mur}</g></g>`))}
        <g class="ds-range" style="--x:9px;--y:33px;--s:${s};--dx:${X}px;--dy:${Y}px"><g class="ds-crevees">${mur}</g></g>
        ${pose(0, guirlande(14, 12, 306, 12, 8, 14))}${pose(28, etiquette(158, 98, '30 crevés sur 100 ballons', 176))}`;
    }],

    // chaque fléchette lancée est sur le panneau : dans la cible, ou à côté
    'deux-cibles': [138, () => {
      const stand = (X, nom, score, n, dedans, dehors, c, p, k2) => {
        const O = [X + 74, 70], dard = (x, y, f) => `<g transform="translate(${x} ${y})"><path d="M0 0L6 -7" stroke="${E}" stroke-width="1.8" stroke-linecap="round"/><path d="M5 -9l5 -1l-1 5l-3 1Z" fill="${f}" stroke="${E}" stroke-width=".7"/><circle r="1.5" fill="${ENCRE}"/></g>`;
        return `<rect x="${X + 4}" y="20" width="140" height="86" rx="6" fill="#e3a05c" stroke="${E}" stroke-width="2"/><path d="M${X + 6} 52h136M${X + 6} 78h136" stroke="#b8763a" stroke-width="1.3"/>
          ${[[32, '#fff'], [24, c], [16, '#fff'], [8, c]].map(([r, f]) => `<circle cx="${O[0]}" cy="${O[1]}" r="${r}" fill="${f}" stroke="${E}" stroke-width="1.2"/>`).join('')}
          ${dedans.map(([a, r]) => dard(...vers(O, r, a).map(n1), OR)).join('')}${dehors.map(([a, b]) => dard(X + a, b, '#c9bcd8')).join('')}
          ${store(X + 2, 4, 144, 7, 12, c)}<rect x="${X + 20}" y="18" width="108" height="19" rx="6" fill="${CREME}" stroke="${E}" stroke-width="1.5"/>${txt(X + 74, 32, `${nom} : ${score} sur ${n}`, 13)}
          <rect x="${X + 14}" y="112" width="86" height="13" rx="6.5" fill="#fff" stroke="${E}" stroke-width="1.8"/>${suite(4, k => `<path d="M${n1(X + 14 + 17.2 * (k + 1))} 113v11" stroke="#d9cbe8" stroke-width="1"/>`)}<g class="ds-deroule"><rect x="${X + 15}" y="113" width="${n1(84 * p / 100)}" height="11" rx="2" fill="${c}"/></g>${pose(17, txt(X + 123, 124, `${p}\u00a0%`, 15))}${avant(ours(X + 122, 129, .5, k2))}`;
      };
      return `${jour(138)}${stand(6, 'Zoé', 6, 10, [[20, 4], [80, 19], [150, 12], [215, 24], [290, 15], [340, 26]], [[18, 54], [22, 90], [124, 52], [128, 94]], VIOLET, 60, '#c98a4b')}
        ${stand(166, 'Lina', 9, 20, [[10, 20], [55, 9], [95, 26], [130, 17], [170, 26], [205, 10], [245, 22], [290, 26], [325, 13]], [[14, 52], [28, 64], [12, 76], [30, 90], [15, 98], [33, 48], [118, 50], [132, 62], [116, 78], [130, 92], [112, 98]], '#17a398', 45, '#ffb0d0')}`;
    }],

    // à la fin, la part s'ouvre à partir du rayon tracé, jusqu'à 120°
    'disque-gourmand': [128, () => {
      const O = [160, 65], R = 55, choisi = suite(8, k => barbe(19 + k % 4 * 21, 52 + (k / 4 | 0) * 52, .72)), autres = suite(16, k => sucette(241 + k % 4 * 20, 34 + (k / 4 | 0) * 28.5, .62, [BLEU, VERT, OR, '#ff9a4d'][(k + (k / 4 | 0)) % 4]));
      return `<rect x="2" y="2" width="316" height="124" rx="16" fill="#efe3ff"/>${choisi}${autres}
        <circle cx="${O[0]}" cy="${O[1]}" r="${R + 5}" fill="${VIOLET}"/><circle cx="${O[0]}" cy="${O[1]}" r="${R}" fill="${CREME}" stroke="${E}" stroke-width="2"/>
        ${suite(20, k => { const [x, y] = vers(O, R + 2.7, k * 18 + 9); return `<circle class="ds-ampoule" style="--k:${k}" cx="${n1(x)}" cy="${n1(y)}" r="1.6" fill="${k % 2 ? OR : '#fff'}"/>`; })}
        <g transform="rotate(-90 ${O.join(' ')})"><circle class="ds-eventail" pathLength="360" cx="${O[0]}" cy="${O[1]}" r="${R / 2}" fill="none" stroke="#ffa6cf" stroke-width="${R}"/></g>
        ${pose(20, `<path d="M${O.join(' ')}L${vers(O, R, 240).map(n1).join(' ')}" stroke="${E}" stroke-width="1.8" stroke-dasharray="4 4"/>`)}
        ${tourne(O, '--a:120deg;--t:.3s;--d:1.2s', `<path d="M${O.join(' ')}V${O[1] - R}" stroke="${E}" stroke-width="2.5"/>`)}<path d="M${O.join(' ')}V${O[1] - R}" stroke="${E}" stroke-width="2.5"/>
        ${avant(barbe(160, 96, 1.2))}${pose(18, `${txt(187, 55, '120°', 16, PRUNE)}`)}`;
    }],

    // un anneau par point : 5,6 de haut ; à la fin, chaque pile rejoint la hauteur 9,5
    anneaux: [128, () => {
      const e = 5.6, B = 110, ligne = B - 9.5 * e, S = [[8, ROUGE], [11, BLEU], [7, VERT], [12, VIOLET]];
      return `${jour(128)}${guirlande(8, 8, 312, 8, 7, 17)}<path d="M16 ${B}H262L272 119H6Z" fill="${BOIS}" stroke="${E}" stroke-width="2" stroke-linejoin="round"/>
        ${S.map(([n, c], k) => { const x = 46 + k * 61; return `<path d="M${x - 3} ${B}V34a3 3 0 0 1 6 0V${B}Z" fill="${OR}" stroke="${E}" stroke-width="1.5"/>
          <g class="ds-nivelle" style="--s:${n1(9.5 / n * 1000) / 1000}">${suite(n, i => `<rect x="${x - 19}" y="${n1(B - (i + 1) * e)}" width="38" height="${e}" rx="2.8" fill="${c}" stroke="${E}" stroke-width="1"/><path d="M${x - 14} ${n1(B - (i + 1) * e + 1.8)}h14" stroke="#fff" stroke-width="1.2" opacity=".7" stroke-linecap="round"/>`)}</g>
          <g class="ds-tourne" style="--y:${n1((n - 9.5) * e)}px;--t:.4s;--d:1s"><rect x="${x - 14}" y="${n1(B - n * e - 20)}" width="28" height="18" rx="6" fill="${CREME}" stroke="${E}" stroke-width="1.5"/>${avant(txt(x, n1(B - n * e - 6), n, 14.5))}${pose(16, txt(x, n1(B - n * e - 6), '9,5', 13.5))}</g>`; }).join('')}
        ${pose(18, `<path d="M14 ${n1(ligne)}H262" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M14 ${n1(ligne)}H262" stroke="#e08a00" stroke-width="2.5" stroke-dasharray="7 5" stroke-linecap="round"/>`)}
        ${enfant(293, 122, 1, OR, '#6b3d1c')}<g class="ds-flotte" style="--k:1"><ellipse cx="272" cy="72" rx="13" ry="5" fill="none" stroke="${E}" stroke-width="6"/><ellipse cx="272" cy="72" rx="13" ry="5" fill="none" stroke="${ROSE}" stroke-width="3.5"/></g>`;
    }],

    'quatre-parties': [116, () => {
      const N = [4, 9, 5, 6], x = k => 32 + k * 50;
      return `${jour(116)}${guirlande(6, 6, 314, 6, 6, 18)}
        ${N.map((n, k) => `<g class="ds-carte-dos" style="--k:${k}"><rect x="${x(k) - 20}" y="24" width="40" height="54" rx="7" fill="${VIOLET}" stroke="${E}" stroke-width="2"/><rect x="${x(k) - 15}" y="29" width="30" height="44" rx="4" fill="none" stroke="#e4c8ff" stroke-width="1.5"/><g class="ds-brille" style="--k:${k * 2}">${etoile(x(k), 51, 11)}</g></g>
          <g class="ds-carte-face" style="--k:${k}"><rect x="${x(k) - 20}" y="24" width="40" height="54" rx="7" fill="${CREME}" stroke="${E}" stroke-width="2"/>${txt(x(k), 60, n, 25)}</g>${avant(txt(x(k), 95, `partie\u00a0${k + 1}`, 12))}`).join('')}
        ${N.map((n, k) => pose(18 + k * 3, txt(x(k), 97, n, 18) + txt(x(k) + 25, 97, k < 3 ? '+' : '=', 18))).join('')}${pose(31, `<rect x="238" y="80" width="52" height="24" rx="8" fill="${OR}" stroke="${E}" stroke-width="2"/>${txt(264, 98, '24', 18)}`)}
        <path d="M264 66V${80}" stroke="${E}" stroke-width="6"/><path d="M264 66V80" stroke="${BOIS}" stroke-width="3"/>${avant(`<path d="M264 78V104" stroke="${E}" stroke-width="6" stroke-linecap="round"/><path d="M264 78V104" stroke="${BOIS}" stroke-width="3"/>`)}<rect x="228" y="26" width="76" height="42" rx="8" fill="${CREME}" stroke="${E}" stroke-width="2"/>${txt(266, 43, 'moyenne :', 12.5)}${txt(266, 60, '6 points', 15)}`;
    }],

    'de-tournant': [128, () => `${nuit(128)}${guirlande(8, 10, 312, 10, 8, 16)}
      <path d="M2 18Q2 2 18 2H34Q40 40 14 98L2 104Z" fill="#c2255c" stroke="${E}" stroke-width="1.5"/><path d="M318 18Q318 2 302 2H286Q280 40 306 98L318 104Z" fill="#c2255c" stroke="${E}" stroke-width="1.5"/><path d="M12 4Q16 50 6 98M24 4Q28 40 14 80M308 4Q304 50 314 98M296 4Q292 40 306 80" stroke="#8f1a5a" stroke-width="1.8" fill="none"/>
      ${avant(`${deQuiSaute(160, 114, .95)}${[[84, 66], [234, 62], [106, 96], [216, 98]].map(([x, y], k) => `<g class="ds-brille" style="--k:${k * 2}">${etoile(x, y, 5, OR, 'none')}</g>`).join('')}`)}
      ${suite(6, k => pose(4 + k * 3, `<g class="${k % 2 ? 'ds-face-paire' : ''}" style="--k:${k}">${en(50 + k * 44, 74, .92, face(k + 1, k % 2 ? '#ffe88f' : '#fff'))}</g>`))}`],

    // au repos, le secteur 1 est en haut ; à la fin, la roue s'arrête sur le 11 et les secteurs après 8 s'allument
    'roue-12': [140, () => {
      const O = [160, 72], R = 56, F = ['#fff6dc', '#e4c8ff'], bord = k => [k * 30 - 15, k * 30 + 15];
      return `${nuit(140)}${guirlande(6, 10, 92, 22, 8, 6)}${guirlande(228, 22, 314, 10, 8, 6)}${ours(38, 130, 1.1)}${ballon(70, 74, 12, ROSE, 0, 50)}${enfant(268, 132, 1.1, '#17a398', '#3a1d2a')}${ballon(296, 70, 11, OR, 2, 40)}
        ${roue(O, R, 134, 780, `${suite(12, k => secteur(O, R, ...bord(k), F[k % 2], `stroke="${E}" stroke-width="1.2"`))}${[8, 9, 10, 11].map((k, i) => `<g class="ds-allume" style="--k:${i}">${secteur(O, R, ...bord(k), OR, `stroke="${E}" stroke-width="1.8"`)}</g>`).join('')}
          ${suite(12, k => { const [x, y] = vers(O, 43, k * 30).map(n1); return `<g class="ds-reste-droit" style="--o:${x}px ${y}px;--a:-780deg">${txt(x, y + 5, k + 1, 14)}</g>`; })}`)}`;
    }],

    // les trois évènements se posent à 1/6, 3/6 et 4/6 de l'échelle, qui mesure 252
    'echelle-de': [136, () => {
      const G = 34, L = 252, Y = 88, X = p => G + L * p / 6;
      const drapeau = (k, p, t, l, haut) => pose(k, `<path d="M${X(p)} ${Y}V${haut}" stroke="${E}" stroke-width="2.5" stroke-linecap="round"/><circle cx="${X(p)}" cy="${Y}" r="6" fill="${OR}" stroke="${E}" stroke-width="2"/>${etiquette(X(p), haut, t, l)}${frac(X(p), 111, p, 6, 13.5)}`);
      return `${jour(136)}${guirlande(6, 6, 314, 6, 6, 18)}<rect x="${G - 8}" y="${Y - 6}" width="${L + 16}" height="12" rx="6" fill="#fff" stroke="${E}" stroke-width="2"/>${suite(18, k => `<rect class="ds-ampoule" style="--k:${k}" x="${n1(G + k * 14)}" y="${Y - 3}" width="14" height="6" fill="hsl(${265 + k * 5} 80% ${84 - k * 1.5}%)"/>`)}
        <path d="M${G} ${Y - 9}V${Y + 9}M${G + L} ${Y - 9}V${Y + 9}" stroke="${E}" stroke-width="3" stroke-linecap="round"/>${txt(G, 113, '0', 17)}${txt(G + L, 113, '1', 17)}${txt(G + 6, 76, 'impossible', 12)}${txt(G + L, 76, 'certain', 12)}
        ${avant(deQuiSaute(160, 81, .62))}${drapeau(4, 1, 'obtenir 6', 68, 50)}${drapeau(12, 3, 'pair', 38, 50)}${drapeau(20, 4, 'moins de 5', 78, 27)}`;
    }],

    // huit secteurs égaux ; à la fin, la roue s'arrête sur une étoile
    'roue-etoiles': [136, () => {
      const O = [160, 70], R = 55, ETOILES = [1, 4, 6], bord = k => [k * 45 - 22.5, k * 45 + 22.5];
      return `${nuit(136)}${guirlande(6, 10, 94, 22, 8, 6)}${guirlande(226, 22, 314, 10, 8, 6)}${enfant(44, 128, 1.1, ROSE, '#f0b429', true)}${ballon(76, 72, 12, BLEU, 1, 48)}${ours(278, 127, 1.1, '#ffb0d0')}${ballon(246, 70, 11, VERT, 2, 46)}
        ${roue(O, R, 130, 900, `${suite(8, k => secteur(O, R, ...bord(k), ETOILES.includes(k) ? '#c79bf2' : k % 2 ? '#ffd9ec' : CREME, `stroke="${E}" stroke-width="1.3"`))}${ETOILES.map((k, i) => `<g class="ds-allume" style="--k:${i}">${secteur(O, R, ...bord(k), '#ff9cc4', `stroke="${E}" stroke-width="1.8"`)}</g>`).join('')}
          ${ETOILES.map(k => { const [x, y] = vers(O, 37, k * 45); return `<g class="ds-brille" style="--k:${k}"><g transform="rotate(${k * 45} ${n1(x)} ${n1(y)})">${etoile(n1(x), n1(y), 12)}</g></g>`; }).join('')}`)}`;
    }],

    // les enveloppes sortent de la boite et se rangent : 5 lignes de 4, une gagnante par ligne
    enveloppes: [132, () => {
      const TICKETS = [2, 4, 11, 13, 18], place = k => [92 + k % 4 * 42, 21 + (k / 4 | 0) * 24];
      return `${jour(132)}${enfant(40, 124, 1.15, '#17a398', '#8a4a2b')}${ballon(280, 58, 13, ROSE, 0, 50)}${ballon(258, 78, 10, OR, 2, 34)}${avant(`${guirlande(8, 8, 312, 8, 9, 16)}<path d="M88 66H232L224 118H96Z" fill="#8f5a2c" stroke="${E}" stroke-width="2.5" stroke-linejoin="round"/>`)}
        ${suite(20, k => {
          const [x, y] = place(k), a = 112 + k % 5 * 24 + (k * 7 % 5 - 2) * 2, b = 53 + (k / 5 | 0) * 10, gagne = TICKETS.includes(k);
          return `<g class="ds-sort" style="--k:${k};--x:${n1(a - x)}px;--y:${n1(b - y)}px;--a:${(k * 37 % 50) - 25}deg"><g transform="translate(${x} ${y})">
            ${gagne ? '<path class="ds-rabat" d="M-15 -9L0 -19L15 -9Z" fill="#ffc7dd" stroke="#6b3d1c" stroke-width="1.3" stroke-linejoin="round"/>' : ''}<rect x="-15" y="-9" width="30" height="19" rx="2" fill="${gagne ? '#ffc7dd' : '#fff6dc'}" class="${gagne ? 'ds-env-gagne' : ''}" stroke="${E}" stroke-width="1.3"/>
            ${gagne ? `<g class="ds-ticket"><rect x="-11" y="-8" width="22" height="12" rx="2" fill="${OR}" stroke="${E}" stroke-width="1.2"/>${etoile(0, -2, 4.5, '#ff5a7a', 'none')}</g>` : ''}<path d="M-15 10L-3 0M15 10L3 0" stroke="${E}" stroke-width="1.1"/><path class="${gagne ? 'ds-ferme' : ''}" d="M-15 -9L0 3L15 -9" fill="#ffe7ae" stroke="${E}" stroke-width="1.3" stroke-linejoin="round"/></g></g>`;
        })}
        ${avant(`<path d="M86 86H234L226 122H94Z" fill="${BOIS}" stroke="${E}" stroke-width="2.5" stroke-linejoin="round"/><path d="M92 104H228" stroke="#8a5a2b" stroke-width="1.5"/>${etoile(160, 104, 11)}`)}`;
    }],

    // les dix derniers lancers : sept soleils et trois lunes ; à la fin, les deux faces du jeton se séparent
    'jeton-en-l-air': [138, () => {
      const L = 'SLSSLSSLSS';
      return `${nuit(138)}${guirlande(6, 8, 314, 8, 9, 17)}${avant(`<path d="M128 80Q132 96 128 100M192 80Q188 96 192 100M160 92V100" stroke="#c9b6f2" stroke-width="2" stroke-linecap="round" fill="none"/><g transform="translate(160 56) scale(1.15)"><g class="ds-lance-jeton"><g class="ds-cote">${SOLEIL}</g><g class="ds-cote ds-envers">${LUNE}</g></g></g>`)}
        ${pose(2, `<g transform="translate(84 58)">${SOLEIL}</g>${frac(120, 58, 1, 2, 17, '#fff')}`)}${pose(8, `<g transform="translate(202 58)">${LUNE}</g>${frac(238, 58, 1, 2, 17, '#fff')}`)}
        <rect x="14" y="102" width="292" height="29" rx="14" fill="#fff" fill-opacity=".16"/>${[...L].map((c, k) => en(33 + k * 28.2, 116.5, .58, c === 'S' ? SOLEIL : LUNE)).join('')}`;
    }, 'Les dix derniers lancers : sept soleils et trois lunes.'],

    /* ---------- les décors des diagrammes en barres : r est le repère du diagramme (window.barres.repere) ---------- */

    // un cube par visiteur, donc deux par graduation ; à la fin, une guirlande va de la barre à l'axe et le stand s'allume
    'tours-de-cubes': [48, (r, q) => {
      const C = [VIOLET, '#ff9a4d', BLEU, '#ff8fbd'], l = r.large / 2, x = k => r.px(k), y = r.py(r.valeurs[q.rep]);
      const EMBLEMES = [`${suite(6, k => { const [a, b] = vers([0, 0], 9, k * 60).map(n1); return `<path d="M0 0L${a} ${b}" stroke="${E}" stroke-width="1.2"/><circle cx="${a}" cy="${b}" r="2.8" fill="${COULEURS[k % 5]}" stroke="${E}" stroke-width=".7"/>`; })}<circle r="2" fill="${OR}"/>`, en(0, 0, .46, face(5)),
        [[-7, 4, ROUGE], [7, 4, VERT], [0, -5, BLEU]].map(([a, b, c]) => `<circle cx="${a}" cy="${b}" r="6" fill="${c}" stroke="${E}" stroke-width="1"/><circle cx="${a - 2}" cy="${b - 2}" r="1.6" fill="#fff"/>`).join(''), [[11, ROUGE], [7.5, '#fff'], [4, ROUGE]].map(([a, c]) => `<circle r="${a}" fill="${c}" stroke="${E}" stroke-width=".8"/>`).join('')];
      const stand = (k, fond) => `<rect x="${n1(x(k) - 27)}" y="12" width="54" height="34" fill="${fond}" stroke="${E}" stroke-width="1.5"/>`;
      return { dessous: `${EMBLEMES.map((t, k) => `${stand(k, '#f4eaff')}${k === q.rep ? pose(18, stand(k, '#ffe873')) : ''}${en(x(k), 32, 1, k ? t : `<g class="ds-grande-roue">${t}</g>`)}${store(n1(x(k) - 30), 4, 60, 8, 8, C[k])}`).join('')}<path d="M${r.gauche} 46H${r.droite}" stroke="#8fc97a" stroke-width="3" stroke-linecap="round"/>`,
        dessus: suite(7, k => { const a = n1(x(q.rep) - r.large / 2 - 5 - k * (x(q.rep) - r.large / 2 - 5 - r.gauche) / 6); return pose(2 + k * 2, `<circle cx="${a}" cy="${n1(y)}" r="6.5" fill="${COULEURS[k % 5]}" opacity=".35"/><circle cx="${a}" cy="${n1(y)}" r="4" fill="${COULEURS[k % 5]}" stroke="${E}" stroke-width="1"/>`); }),
        barres: k => suite((r.graduations.length - 1) * 2, i => { const a = n1(x(k) - l + i % 2 * l), b = n1(r.haut + (i >> 1) * r.pas), h = n1(r.pas); return `<rect x="${a}" y="${b}" width="${n1(l)}" height="${h}" rx="2.5" fill="${C[k]}" stroke="${E}" stroke-width="1"/><path d="M${n1(a + 4)} ${n1(b + 4.5)}h${n1(l - 9)}" stroke="#fff" stroke-width="2.4" opacity=".65" stroke-linecap="round"/>`; }) };
    }],

    // cinq personnes par rangée : une rangée par graduation ; à la fin, ce qui dépasse clignote
    'files-attente': [0, r => {
      const H = [BLEU, ROSE, OR, VERT, VIOLET], T = ['#6b3d1c', '#f0b429', '#3a1d2a', '#b5562b'], [a, b] = r.valeurs, p = r.large / 5, g = r.px(0) - r.large / 2, ya = n1(r.py(a)), yb = n1(r.py(b));
      return { barres: k => `<rect x="${n1(r.px(k) - r.large / 2)}" y="${r.haut}" width="${n1(r.large)}" height="${n1(r.bas - r.haut)}" fill="${k ? '#fff0dc' : '#f0e6ff'}"/>${suite((r.graduations.length - 1) * 5, i => {
        const x = n1(r.px(k) - r.large / 2 + (i % 5 + .5) * p), y = n1(r.haut + ((i / 5 | 0) + 1) * r.pas - .8), n = i * 7 + k * 3 + (i / 5 | 0);
        return `<path d="M${n1(x - 3.8)} ${y}v-3a3.8 3.8 0 0 1 7.6 0v3Z" fill="${H[n % 5]}"/><circle cx="${x}" cy="${n1(y - 9.3)}" r="3.4" fill="#ffdcb8"/><path d="M${n1(x - 3.6)} ${n1(y - 9.2)}a3.6 3.6 0 0 1 7.2 0q-3.6 -2.4 -7.2 0Z" fill="${T[n % 4]}"/>`;
      })}`,
      dessus: `${pose(2, `<path d="M${n1(r.px(1))} ${yb}H${n1(g)}" stroke="#c2255c" stroke-width="2.5" stroke-dasharray="6 4"/>`)}<g class="ds-depasse"><rect x="${n1(g)}" y="${ya}" width="${n1(r.large)}" height="${n1(yb - ya)}" fill="${OR}" fill-opacity=".55" stroke="#c2255c" stroke-width="2.5"/></g>${pose(12, `<path d="M${n1(g + r.large + 7)} ${n1(ya + 2)}h7V${n1(yb - 2)}h-7" stroke="#c2255c" stroke-width="2.5" fill="none" stroke-linejoin="round"/>${txt(n1(g + r.large + 34), n1((ya + yb) / 2 + 6), '15', 18, '#c2255c')}`)}` };
    }],

    // à la fin, chaque lot saute du bassin sur sa barre
    'bassin-peche': [74, r => {
      const L = [0, 1, 0, 2, 0, 1, 0, 1, 2, 1, 0, 0], S = ['🧸', '🎈', '🪀'], vus = [0, 0, 0];
      return { dessous: `<rect x="4" y="3" width="312" height="68" rx="20" fill="#7d8fe0" stroke="${E}" stroke-width="2"/><rect x="10" y="9" width="300" height="56" rx="15" fill="#8fd9f5"/>${[[22, 34], [128, 36], [232, 34], [70, 61], [180, 62], [262, 61]].map(([x, y], k) => `<path class="ds-vague" style="animation-delay:${-k * .5}s" d="M${x} ${y}q6 -5 12 0t12 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`).join('')}${suite(18, k => `<circle class="ds-ampoule" style="--k:${k}" cx="${20 + k * 16.5}" cy="68" r="1.8" fill="${k % 2 ? OR : '#fff'}"/>`)}`,
        barres: k => `<rect x="${n1(r.px(k) - r.large / 2)}" y="${r.haut}" width="${n1(r.large)}" height="${n1(r.bas - r.haut)}" fill="${['#eadcff', '#ffe3c4', '#cdf1f4'][k]}"/>`,
        dessus: L.map((l, k) => {
          const n = vus[l]++, x = r.px(l), y = (r.ys[n] + r.ys[n + 1]) / 2;
          return `<g class="ds-rejoint" style="--k:${k};--x:${n1(37 + k % 6 * 49 - x)}px;--y:${n1((k < 6 ? 23 : 50) - y)}px;--s:1.5"><g class="ds-flotte" style="--k:${k}">${txt(n1(x), n1(y + 5.3), S[l], 15)}</g></g>`;
        }).join('') };
    }, 'Les lots flottent dans un bassin : ours, ballon, ours, yoyo, ours, ballon, ours, ballon, yoyo, ballon, ours, ours'],

    // cinq balles sur les boites, trois sur le mur, deux par terre ; à la fin, elles forment une jauge de 100 %
    'chamboule-tout': [80, () => {
      const B = [[139, 60], [167, 57], [148, 40], [162, 39], [155, 21], [246, 24], [282, 36], [258, 52], [84, 70], [206, 70]], F = [['#a78bfa', 5, '50'], ['#ffab5c', 3, '30'], ['#4cc9d6', 2, '20']], X = 20, p = 28;
      const boite = (x, y, k) => `<g class="ds-boite-tombe" style="--k:${k};--x:${[-26, 8, 30, -18, 24, -6][k]}px"><rect x="${x - 8}" y="${y - 17}" width="16" height="17" rx="2" fill="${COULEURS[k % 5]}" stroke="${E}" stroke-width="1.3"/><path d="M${x - 8} ${y - 11}h16M${x - 8} ${y - 6}h16" stroke="#fff" stroke-width="2"/></g>`;
      let d = 0;
      return `<rect x="4" y="3" width="312" height="74" rx="14" fill="#efe3ff"/><path d="M4 66H316V63Q316 77 302 77H18Q4 77 4 63Z" fill="#a9dc8f"/>
        ${avant(`<path d="M226 12H306V66H226Z" fill="#e8b58a" stroke="${E}" stroke-width="1.8"/><path d="M226 25H306M226 39H306M226 53H306M246 12V25M280 12V25M236 25V39M266 25V39M294 25V39M250 39V53M282 39V53M236 53V66M266 53V66M296 53V66" stroke="#b8763a" stroke-width="1.4"/><path d="M122 66H188V71H122Z" fill="${BOIS}" stroke="${E}" stroke-width="1.5"/>${enfant(34, 71, 1.05, ROSE, '#8a4a2b', true)}`)}
        ${[[137, 66], [155, 66], [173, 66], [146, 49], [164, 49], [155, 32]].map(([x, y], k) => boite(x, y, k)).join('')}
        ${F.map(([c, n, t], k) => { const g = X + d * p; d += n; return pose(12 + k * 4, `<rect x="${g}" y="22" width="${n * p}" height="28" fill="${c}" stroke="${E}" stroke-width="1.5"/>${txt(g + n * p / 2, 66, `${t}\u00a0%`, 14)}`); }).join('')}${pose(26, txt(160, 17, '10 balles : 100\u00a0%', 13))}
        ${B.map(([x, y], k) => `<g class="ds-rejoint" style="--k:${k};--x:${x - X - p / 2 - k * p}px;--y:${y - 36}px;--s:.68"><circle cx="${X + p / 2 + k * p}" cy="36" r="10" fill="#ff5a7a" stroke="${E}" stroke-width="1.8"/><path d="M${X + p / 2 + k * p - 6} 33a7 7 0 0 1 6 -4" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>`).join('')}`;
    }],

    // un disque coupé par deux diamètres : une moitié et deux quarts ; à la fin, chaque part se vide dans sa barre
    'roue-partagee': [100, r => {
      const O = [160, 50], R = 41, P = [[0, 180, '#a78bfa', 'Roue', 181, 55], [180, 270, '#ffab5c', 'Dés', 142, 72], [270, 360, '#4cc9d6', 'Billes', 141, 39]];
      return ['', `<path d="M160 50L122 98M160 50L198 98" stroke="${BOIS}" stroke-width="6" stroke-linecap="round"/>${ballon(286, 34, 13, ROSE, 0, 42)}${ballon(262, 52, 10, OR, 2, 30)}${[[24, BLEU, '#6b3d1c'], [44, ROSE, '#f0b429', true], [64, VERT, '#3a1d2a']].map(([x, c, t, n]) => enfant(x + 4, 92, .85, c, t, n)).join('')}${etiquette(48, 38, '40 visiteurs', 86)}
        <g class="ds-tour-lent" style="--o:${O[0]}px ${O[1]}px"><circle cx="${O[0]}" cy="${O[1]}" r="${R + 3}" fill="none" stroke="${PRUNE}" stroke-width="3"/>${suite(12, k => { const [x, y] = vers(O, R + 3, k * 30).map(n1); return `<circle cx="${x}" cy="${y}" r="4.4" fill="${COULEURS[k % 5]}" stroke="${E}" stroke-width="1"/>`; })}</g>
        <circle cx="${O[0]}" cy="${O[1]}" r="${R}" fill="#fff"/>${P.map(([a, b, c]) => `<g opacity=".4">${secteur(O, R, a, b, c)}</g>`).join('')}
        ${P.map(([a, b, c], k) => { const m = vers(O, R / 2, (a + b) / 2); return `<g class="ds-verse" style="--k:${k};--x:${n1(r.px(k) - m[0])}px;--y:${n1(r.py(r.valeurs[k] / 2) - m[1])}px">${secteur(O, R, a, b, c)}</g>`; }).join('')}
        <path d="M${O[0]} ${O[1] - R}V${O[1] + R}M${O[0] - R} ${O[1]}H${O[0] + R}" stroke="${E}" stroke-width="1.6" stroke-dasharray="4 3.5"/><circle cx="${O[0]}" cy="${O[1]}" r="${R}" fill="none" stroke="${E}" stroke-width="2"/><rect x="163" y="41.5" width="36" height="18" rx="6" fill="#efe9ff"/>${P.map(([, , , t, x, y]) => txt(x, y, t, t === 'Billes' ? 11.5 : 13)).join('')}`];
    }, 'Un disque coupé en trois parts. Roue : une moitié. Dés : un quart. Billes : un quart'],

    // une bille par graduation ; à la fin, deux billes de Léo sautent chez Zoé, et le trait de la moyenne se pose
    'tubes-billes': [0, r => {
      const C = ['#a55fe0', '#ff9a4d', '#17a398'], R = r.pas / 2 - .8, milieu = n => r.py(n - .5);
      const bille = (x, y, c) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(R)}" fill="${c}" stroke="${E}" stroke-width="1.3"/><circle cx="${n1(x - R * .35)}" cy="${n1(y - R * .35)}" r="${n1(R * .26)}" fill="#fff" opacity=".85"/><path d="M${n1(x - R * .1)} ${n1(y + R * .6)}q${n1(R * .5)} 0 ${n1(R * .6)} ${n1(-R * .6)}" stroke="#fff" stroke-width="2" opacity=".5" fill="none" stroke-linecap="round"/>`;
      return { dessous: r.xs.map(x => `<path d="M${n1(x - R - 4)} ${r.haut - 5}V${r.bas}H${n1(x + R + 4)}V${r.haut - 5}" fill="#dff3fb" stroke="#8fb9cc" stroke-width="2.5"/>`).join(''),
        barres: k => suite(r.graduations.length - 1, i => bille(r.px(k), r.haut + (i + .5) * r.pas, C[k])),
        dessus: `${[4, 5].map((n, k) => `<g class="ds-bond" style="--k:${k};--x:${n1(r.px(1) - r.px(0))}px;--y:${n1(milieu(n + 2) - milieu(n))}px">${bille(r.px(0), milieu(n), C[1])}</g>`).join('')}${pose(16, `<path d="M${r.gauche} ${n1(r.py(5))}H${r.droite}" stroke="#fff" stroke-width="6"/><path d="M${r.gauche} ${n1(r.py(5))}H${r.droite}" stroke="#e08a00" stroke-width="3.5" stroke-linecap="round"/>${txt(n1((r.px(0) + r.px(1)) / 2), n1(r.py(5) - 6), 'moyenne', 12.5, '#a35b00')}`)}` };
    }],

    // dix billes dans un sac transparent, l'initiale de leur couleur dessus ; à la fin, elles se rangent au-dessus de leur barre
    'sac-rouge': [84, r => sacDeBilles(r, 'RRRRRRRRRR', 5)],
    'sac-melange': [84, r => sacDeBilles(r, 'RBBRVBRBRB', 3)],

    // les dix lancers dans l'ordre ; à la fin, chaque jeton rejoint sa barre : un jeton sur dix, c'est 10 %
    'jetons-lances': [80, r => {
      const L = 'SLSSLSLSSS', vus = [0, 0];
      return { dessous: `<rect x="4" y="3" width="312" height="74" rx="14" fill="${NUIT}"/>${[[30, 28], [74, 20], [112, 32], [214, 30], [252, 20], [292, 30]].map(([x, y], k) => `<circle class="ds-brille" style="--k:${k}" cx="${x}" cy="${y}" r="1.5" fill="#fff"/>`).join('')}${guirlande(10, 8, 310, 8, 3, 15)}<rect x="10" y="42" width="300" height="30" rx="15" fill="#fff" fill-opacity=".16"/>
          ${avant(en(160, 27, .58, `<g class="ds-lance-jeton"><g class="ds-cote">${SOLEIL}</g><g class="ds-cote ds-envers">${LUNE}</g></g>`))}`,
        barres: k => `<rect x="${n1(r.px(k) - r.large / 2)}" y="${r.haut}" width="${n1(r.large)}" height="${n1(r.bas - r.haut)}" fill="${k ? '#dfe5ff' : '#fff0b8'}"/>`,
        dessus: [...L].map((c, k) => {
          const l = c === 'S' ? 0 : 1, n = vus[l]++, x = r.px(l), y = (r.ys[n] + r.ys[n + 1]) / 2;
          return `<g class="ds-rejoint" style="--k:${k};--x:${n1(29 + k * 29.1 - x)}px;--y:${n1(57 - y)}px;--s:1.85">${en(x, y, .33, l ? LUNE : SOLEIL)}</g>`;
        }).join('') };
    }, 'Les dix lancers, dans l\'ordre : soleil, lune, soleil, soleil, lune, soleil, lune, soleil, soleil, soleil'],
  });
})();
