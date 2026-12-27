/* Les illustrations du Phare des Algorithmes : la mer, le phare et ses machines en cuivre.
   Elles complètent la table de dessins.js et suivent ses règles : un dessin montre la situation, jamais la réponse.
   Leur style est dans dessins/algo.css. Classes de fin (« gagne ») : ds-pose apparaît à son tour (--k),
   ds-chiffre passe comme sur un compteur (--k, puis --d secondes à l'écran). */
(() => {
  const { table, aides: { E, txt, etiquette } } = window.DESSINS;
  const ENCRE = '#1d3b4a', CREME = '#fff6dc', JAUNE = '#ffd23f', ROUGE = '#ff6b5e', SABLE = '#f7dfa0', CUIVRE = '#e39a63', CUIVRE2 = '#b96a3a', LAITON = '#ffd98a';
  const OR = '#ffd21f', OR2 = '#e8920c', MER = '#7fd0ea', HERBE = '#a9dc8a', PIERRE = '#cfd5d8', NUIT = '#2b3a72';

  const suite = (n, f) => Array.from({ length: n }, (_, k) => f(k)).join('');
  const n1 = v => +v.toFixed(1);
  const pose = (k, t) => `<g class="ds-pose" style="--k:${k}">${t}</g>`;
  const en = (x, y, s, t) => `<g transform="translate(${x} ${y})${s === 1 ? '' : ` scale(${s})`}">${t}</g>`;
  const cadre = (h, f, reste = '') => `<rect width="320" height="${h}" rx="16" fill="${f}"/>${reste}`;
  const tournesur = (cl, x, y, t, reste = '') => `<g class="${cl}" style="--o:${x}px ${y}px;${reste}">${t}</g>`;
  // une pastille avec un nombre, pour ce qui se compte à la victoire
  const pastille = (x, y, t, l = 26, f = '#b8286a') => `<rect x="${x - l / 2}" y="${y - 9}" width="${l}" height="18" rx="9" fill="${f}" stroke="#fff" stroke-width="1.8"/>${txt(x, y + 4.6, t, 13, '#fff')}`;

  const vagues = (pts, c = '#fff', o = .8) => `<g class="ds-vague"><path d="${pts.map(([x, y]) => `M${x} ${y}q5 -4 10 0t10 0`).join('')}" stroke="${c}" stroke-width="2" fill="none" stroke-linecap="round" opacity="${o}"/></g>`;
  const etoiles = pts => pts.map(([x, y], k) => `<path class="ds-scintille" style="--k:${k}" d="M${x} ${y - 3.5}L${x + 1} ${y - 1}L${x + 3.5} ${y}L${x + 1} ${y + 1}L${x} ${y + 3.5}L${x - 1} ${y + 1}L${x - 3.5} ${y}L${x - 1} ${y - 1}Z" fill="#fff3a6"/>`).join('');
  const nuage = (x, y, s = 1, k = 0) => `<g class="ds-derive" style="--k:${k}">${en(x, y, s, '<path d="M-22 6Q-30 6 -28 -2Q-26 -8 -18 -7Q-14 -17 -3 -14Q8 -18 12 -7Q24 -8 24 1Q23 6 16 6Z" fill="#fff" opacity=".9"/>')}</g>`;
  const mouette = (x, y, s = 1, k = 0) => `<g class="ds-mouette" style="--k:${k}">${en(x, y, s, `<path d="M-11 -3Q-6 -9 0 -1Q6 -9 11 -3" stroke="${ENCRE}" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`)}</g>`;
  const coquillage = (x, y, s = 1, c = '#ffb3c7') => en(x, y, s, `<path d="M-7 3Q-8 -7 0 -8Q8 -7 7 3L2 6H-2Z" fill="${c}" stroke="${E}" stroke-width="1.3" stroke-linejoin="round"/><path d="M0 5V-6M-1 5L-5 -4M1 5L5 -4" stroke="${E}" stroke-width=".9"/>`);
  const etoileMer = (x, y, s = 1, c = '#ff9a5c') => en(x, y, s, `<path d="${suite(5, k => { const a = (k * 72 - 90) * Math.PI / 180, b = a + Math.PI / 5; return `${k ? 'L' : 'M'}${n1(8 * Math.cos(a))} ${n1(8 * Math.sin(a))}L${n1(3.8 * Math.cos(b))} ${n1(3.8 * Math.sin(b))}`; })}Z" fill="${c}" stroke="${E}" stroke-width="1.4" stroke-linejoin="round"/>`);
  const palmier = (x, y, s = 1, k = 0) => en(x, y, s, `<path d="M-3 0Q-6 -22 2 -42L7 -41Q1 -20 4 0Z" fill="#a06c3f" stroke="${E}" stroke-width="1.5"/><path d="M-3 -9L3 -8M-3 -19L3 -18M-1 -30L4 -29" stroke="${E}" stroke-width="1.3"/>
    <g class="ds-feuillage" style="--k:${k}">${[-172, -132, -92, -50, -10].map((a, i) => `<path d="M0 0Q14 -11 31 3Q14 2 0 0Z" fill="${i % 2 ? '#3dbb66' : '#2a9d58'}" stroke="#1c6b3c" stroke-width="1" transform="translate(4 -42) rotate(${a})"/>`).join('')}</g>`);
  // un crabe vu de face ; ses pinces claquent
  const crabe = (x, y, s = 1, k = 0) => en(x, y, s, `<path d="M-7 1l-6 4M-7 3l-4 6M7 1l6 4M7 3l4 6" stroke="#b8322a" stroke-width="2" stroke-linecap="round"/>
    ${[-1, 1].map(c => `<g transform="scale(${c} 1)"><g class="ds-pince" style="--k:${k}"><path d="M7 -2Q13 -4 13 -9" stroke="#b8322a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M13 -8Q8 -12 11 -17L13.5 -12.500L17 -16Q19 -10 13 -8Z" fill="#ff6b5e" stroke="#b8322a" stroke-width="1.3" stroke-linejoin="round"/></g></g>`).join('')}
    <ellipse cy="1" rx="9.5" ry="6.5" fill="#ff6b5e" stroke="#b8322a" stroke-width="1.6"/><path d="M-3 -5V-8M3 -5V-8" stroke="#b8322a" stroke-width="1.6"/><circle cx="-3" cy="-9" r="2.3" fill="#fff" stroke="#b8322a"/><circle cx="3" cy="-9" r="2.3" fill="#fff" stroke="#b8322a"/><circle cx="-3" cy="-8.8" r="1" fill="${ENCRE}"/><circle cx="3" cy="-8.8" r="1" fill="${ENCRE}"/><path d="M-2.5 2.500Q0 4.5 2.5 2.5" stroke="${E}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`);

  // Pépite de face, comme la mascotte du jeu, avec son chapeau d'exploratrice ; posée sur y, haute de 34
  const pepite = (x, y, s = 1) => en(x, y, s, `<g transform="scale(.34) translate(-50 -93)"><path d="M36 88V97M64 88V97" stroke="#a8690a" stroke-width="9" stroke-linecap="round"/><path d="M17 36L27 19L43 21L55 9L73 14L80 29L92 39L88 59L93 70L79 84L62 82L47 91L29 84L23 72L8 63L12 47Z" fill="${OR}" stroke="#a8690a" stroke-width="7" stroke-linejoin="round"/>
    <path d="M88 59L93 70L79 84L62 82L47 91L29 84L23 72L42 77L58 71L76 74Z" fill="${OR2}"/><ellipse cx="36" cy="50" rx="6" ry="8" fill="#3a1d4d"/><ellipse cx="64" cy="50" rx="6" ry="8" fill="#3a1d4d"/><circle cx="38" cy="47" r="2.5" fill="#fff"/><circle cx="66" cy="47" r="2.5" fill="#fff"/><path d="M43 62Q50 69 57 62" stroke="#3a1d4d" stroke-width="4" fill="none" stroke-linecap="round"/>
    <ellipse cx="24" cy="60" rx="6" ry="4" fill="#d6246f" opacity=".45"/><ellipse cx="76" cy="60" rx="6" ry="4" fill="#d6246f" opacity=".45"/>
    <path d="M27 25Q28 -8 50 -8Q72 -8 73 25Z" fill="#ff4f97" stroke="${E}" stroke-width="5" stroke-linejoin="round"/><path d="M27 21Q50 30 73 21V12Q50 21 27 12Z" fill="#ffd9e8"/><ellipse cx="50" cy="26" rx="41" ry="8" fill="#ff4f97" stroke="${E}" stroke-width="5"/></g>`);
  // Pépite vue de dessus, tournée vers la droite : la pointe de son chapeau montre où elle regarde
  const pepiteHaut = en(0, 0, .72, window.blocs.PEPITE);
  // Zoé, debout sur y
  const zoe = (x, y, s = 1) => en(x, y, s, `<path d="M-3 -9V0M3 -9V0" stroke="${ENCRE}" stroke-width="3.4" stroke-linecap="round"/><path d="M-6 -28H6L10 -8H-10Z" fill="#7b5cd6" stroke="${E}" stroke-width="1.2" stroke-linejoin="round"/><path d="M-5 -25L-10 -15" stroke="#ffe3c8" stroke-width="3.4" stroke-linecap="round"/><g class="ds-bras"><path d="M5 -25L16 -23" stroke="#ffe3c8" stroke-width="3.4" stroke-linecap="round"/></g>
    <path d="M-10 -38Q-15 -30 -12 -24M10 -38Q15 -30 12 -24" stroke="#7a3f1d" stroke-width="5" fill="none" stroke-linecap="round"/><circle cy="-36" r="9" fill="#ffe3c8" stroke="${E}" stroke-width="1.3"/><path d="M-9.5 -36Q-9 -47 0 -47Q9 -47 9.5 -36Q3 -39 1 -43Q-3 -38 -9.5 -36Z" fill="#7a3f1d"/><circle cx="-3" cy="-35" r="1.3" fill="${E}"/><circle cx="3.5" cy="-35" r="1.3" fill="${E}"/><path d="M-2 -31.500Q.5 -29.5 3 -31.5" stroke="${E}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`);

  // le phare de face, posé sur y, haut de 74 ; « lampe » : ce qui s'ajoute dans la lanterne
  const phare = (x, y, s = 1, lampe = '') => en(x, y, s, `<path d="M-13 0L-8 -48H8L13 0Z" fill="#fff" stroke="${E}" stroke-width="1.8" stroke-linejoin="round"/><path d="M-11.8 -11L-10.5 -23H10.500L11.8 -11Z M-9.3 -35L-8.2 -46H8.200L9.3 -35Z" fill="${ROUGE}"/><path d="M-4.5 0V-7Q0 -13 4.5 -7V0Z" fill="#6d4a35"/><rect x="-2.5" y="-32" width="5" height="6" rx="2.5" fill="${ENCRE}"/>
    <rect x="-11.5" y="-51" width="23" height="4.5" rx="2" fill="#6d5a8a"/><rect x="-7" y="-64" width="14" height="13" rx="2" fill="#dfeaf0" stroke="${E}" stroke-width="1.5"/>${lampe}<path d="M-9.5 -63Q0 -78 9.5 -63Z" fill="${ROUGE}" stroke="${E}" stroke-width="1.5" stroke-linejoin="round"/><circle cy="-72" r="2" fill="#6d5a8a"/>`);
  // le phare vu de dessus, de rayon 24
  const phareHaut = (x, y, s = 1) => en(x, y, s, `<circle r="24" fill="#fff" stroke="${E}" stroke-width="2"/><circle r="19" fill="none" stroke="${ROUGE}" stroke-width="6"/><path d="${suite(12, k => { const a = k * Math.PI / 6; return `M${n1(22 * Math.cos(a))} ${n1(22 * Math.sin(a))}L${n1(26 * Math.cos(a))} ${n1(26 * Math.sin(a))}`; })}" stroke="${E}" stroke-width="2" stroke-linecap="round"/><circle r="12" fill="#6d5a8a" stroke="${E}" stroke-width="2"/><circle r="7" fill="${JAUNE}" stroke="${E}" stroke-width="1.5"/><circle cx="-2" cy="-2.5" r="2" fill="#fff"/>`);
  // un bateau vu de dessus, l'avant vers la droite
  const bateauHaut = (x, y, a, feu = '#46587e') => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-17 -7H4Q14 -6 20 0Q14 6 4 7H-17Q-20 0 -17 -7Z" fill="#c9803f" stroke="${E}" stroke-width="2" stroke-linejoin="round"/><path d="M-14 -4H4Q10 -3 14 0Q10 3 4 4H-14Z" fill="#e8b274"/><rect x="-10" y="-4.5" width="11" height="9" rx="2" fill="#fff" stroke="${E}" stroke-width="1.5"/><rect x="-7.5" y="-2" width="6" height="4" rx="1" fill="${feu}"/></g>`;
  const engrenage = (x, y, r, c, sens = 1, dents = 8) => `<g transform="translate(${x} ${y})"><g class="ds-engrenage" style="--sens:${sens}"><circle r="${r + 4}" fill="none"/><path d="${suite(dents, k => { const a = k * 2 * Math.PI / dents, d = Math.PI / dents * .55, p = (R, b) => `${n1(R * Math.cos(b))} ${n1(R * Math.sin(b))}`; return `${k ? 'L' : 'M'}${p(r, a - d * 1.4)}L${p(r + 4, a - d)}L${p(r + 4, a + d)}L${p(r, a + d * 1.4)}`; })}Z" fill="${c}" stroke="${E}" stroke-width="1.5" stroke-linejoin="round"/><circle r="${n1(r * .38)}" fill="${CREME}" stroke="${E}" stroke-width="1.4"/></g></g>`;
  const fleur = (x, y, c, k) => `<g class="ds-pousse" style="--k:${k}"><path d="M${x} ${y + 6}V${y - 1}" stroke="#2a9d58" stroke-width="2" stroke-linecap="round"/>${suite(5, i => { const a = (i * 72 - 90) * Math.PI / 180; return `<circle cx="${n1(x + 3.4 * Math.cos(a))}" cy="${n1(y - 2 + 3.4 * Math.sin(a))}" r="2.6" fill="${c}"/>`; })}<circle cx="${x}" cy="${y - 2}" r="2.2" fill="${JAUNE}"/></g>`;
  const buisson = (x, y, s = 1) => en(x, y, s, `<circle r="9" fill="#2f9e58" stroke="#1c6b3c" stroke-width="1.5"/><circle cx="-2" cy="-2" r="5.5" fill="#48b970"/><circle cx="4" cy="3" r="1.6" fill="#ff9cc4"/><circle cx="-4" cy="3" r="1.6" fill="#ff9cc4"/>`);
  // un écran de compteur : les nombres passent l'un après l'autre, le dernier reste
  const compteur = (x, y, liste, s, c, pas, debut = 0) => liste.map((t, k) => `<g class="${k === liste.length - 1 ? 'ds-reste' : 'ds-chiffre'}" style="--t:${n1(debut + k * pas)}s;--d:${pas}s">${txt(x, y, t, s, c)}</g>`).join('');

  /* ---------- la machine du gardien : on tape à gauche, ça ressort à droite ----------
     etapes : [ce qui est tapé, …, ce qui s'affiche] */
  const jeton = t => `<rect x="59" y="39" width="22" height="20" rx="8" fill="#fff" stroke="${E}" stroke-width="2"/>${txt(70, 54.5, t, 16)}`;
  const machine = (etapes, nuit) => {
    const fin = etapes.length - 1, encre = nuit ? '#fff' : ENCRE;
    return `<path d="M20 100H300" stroke="${E}" stroke-width="3" stroke-linecap="round"/>${zoe(38, 98, .98)}
      <path d="M61 98V72M84 98V72" stroke="${CUIVRE2}" stroke-width="5"/><path d="M52 61H92L98 74H46Z" fill="${LAITON}" stroke="${E}" stroke-width="2" stroke-linejoin="round"/><path d="M57 65h5m4 0h5m4 0h5m4 0h4M55 70h5m4 0h5m4 0h5m4 0h6" stroke="${E}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M96 68H112" stroke="${E}" stroke-width="13"/><path d="M96 68H112" stroke="${CUIVRE}" stroke-width="9"/><path d="M200 60H216" stroke="${E}" stroke-width="13"/><path d="M200 60H216" stroke="${CUIVRE}" stroke-width="9"/>
      <g class="ds-ronronne"><path d="M128 24V11Q128 6 133 6H141Q146 6 146 11V24Z" fill="${CUIVRE2}" stroke="${E}" stroke-width="2"/>${suite(3, k => `<circle class="ds-bulle" style="--k:${k * 1.3}" cx="${136 + k * 2}" cy="4" r="${3 + k}" fill="#fff" stroke="#c9d6dc" stroke-width="1"/>`)}
        <rect x="108" y="22" width="96" height="74" rx="12" fill="${CUIVRE}" stroke="${E}" stroke-width="2.5"/><path d="M114 30Q114 27 118 27H170" stroke="#ffd0a6" stroke-width="3" fill="none" stroke-linecap="round"/>${[[115, 88], [197, 88], [197, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="${LAITON}" stroke="${E}"/>`).join('')}
        <rect x="118" y="35" width="76" height="46" rx="9" fill="#5b3a26" stroke="${E}" stroke-width="2"/>${engrenage(139, 57, 12, LAITON, 1, 9)}${engrenage(166, 65, 9, '#9fb3bd', -1, 7)}${engrenage(181, 46, 6, ROUGE, 1, 6)}</g>
      <path d="M239 98V82" stroke="${CUIVRE2}" stroke-width="7"/><rect x="212" y="36" width="54" height="46" rx="9" fill="${LAITON}" stroke="${E}" stroke-width="2.5"/><rect x="218" y="42" width="42" height="34" rx="5" fill="#12313a"/><g class="ds-avant"><g class="ds-curseur">${txt(239, 66, '_', 22, '#8dffc4')}</g></g>
      <g class="ds-jeton-entre">${jeton(etapes[0])}</g>
      ${etapes.slice(1, fin).map((t, k) => `<g class="ds-chiffre" style="--t:${1.1 + k * .8}s;--d:.8s"><rect x="138" y="46" width="36" height="24" rx="8" fill="${CREME}" stroke="${E}" stroke-width="2"/>${txt(156, 64, t, 18)}</g>`).join('')}
      <g class="ds-reste" style="--t:${n1(1.2 + (fin - 1) * .8)}s">${txt(239, 67, etapes[fin], 23, '#8dffc4')}</g>${pose(22, jeton(etapes[0]))}${pose(24, txt(72, 34, 'entrée', 12, encre))}${pose(34, txt(239, 31, 'sortie', 12, encre))}`;
  };

  /* ---------- les décors des grilles (type « blocs ») ----------
     Le type donne sa place à chaque chose : px(x) et py(y) sont le centre d'une case, « haut » est le bandeau libre au-dessus de la grille.
     Dans ce bandeau, le phare et ses cinq lanternes : celles déjà gagnées brillent, la suivante s'allume à la victoire. */
  const CIELS = { matin: ['#c5ecfb', '#52b9de', '#a9e3f5'], midi: ['#aee3fb', '#3fa9d6', '#9adcf2'], soir: ['#ffc9a3', '#d98a9c', '#ffd9b8'], nuit: ['#1c2656', '#24407f', '#5f7fc0'] };
  const lanterne = (x, y, feu) => `<path d="M${x} ${y - 4}V${y}" stroke="${E}" stroke-width="1.5"/><rect x="${x - 4.5}" y="${y}" width="9" height="11" rx="3" fill="${feu ? '#ffe56b' : '#8794a6'}" stroke="${E}" stroke-width="1.5"/><path d="M${x - 5.5} ${y}H${x + 5.5}" stroke="${E}" stroke-width="2.4" stroke-linecap="round"/>`;
  const halo = (x, y, k = 0) => `<circle class="ds-brille" style="--k:${k}" cx="${x}" cy="${y + 5.5}" r="11" fill="#ffe56b" opacity=".45"/>`;
  function bandeau({ largeur: L, haut }, heure, allumees, gagne) {
    const [ciel, mer, ecume] = CIELS[heure], X = L - 28, places = Array.from({ length: 5 }, (_, k) => [n1(20 + k * (L - 90) / 5), n1(7 + 7 * Math.sin((k + .6) / 5.2 * Math.PI))]);
    const grande = `<path d="M${X} 6L${X - 170} -6V26Z" fill="#fff08a" opacity=".5"/><rect x="${X - 5}" y="1" width="10" height="9" fill="#ffe56b" stroke="${E}" stroke-width="1.3"/>`;
    return `<path d="M0 0H${L}V${haut}H0Z" fill="${ciel}"/>${heure === 'nuit' ? etoiles([[L * .12, 6], [L * .31, 4], [L * .5, 8], [L * .66, 4]]) : ''}<path d="M0 21H${L}V${haut}H0Z" fill="${mer}"/><g class="ds-vague"><path d="M2 28${'q6 -4 12 0t12 0'.repeat(Math.ceil(L / 24) - 1)}" stroke="${ecume}" stroke-width="2" fill="none"/></g>
      <path d="M${X - 24} ${haut}Q${X - 18} 27 ${X} 27Q${X + 20} 27 ${X + 28} ${haut}Z" fill="${PIERRE}" stroke="#6d7f88" stroke-width="1.5"/><path d="M${X - 8} 31L${X - 5} 10H${X + 5}L${X + 8} 31Z" fill="#fff" stroke="${E}" stroke-width="1.5"/><path d="M${X - 6.6} 22L${X - 5.7} 15H${X + 5.7}L${X + 6.6} 22Z" fill="${ROUGE}"/><rect x="${X - 5}" y="1" width="10" height="9" fill="#8794a6" stroke="${E}" stroke-width="1.3"/>
      ${gagne === 'grande' ? `<g class="ds-reste" style="--t:.2s"><g class="ds-balaye" style="--o:${X}px 6px">${grande}</g></g>` : ''}<path d="M${X - 7} 1.5Q${X} -6 ${X + 7} 1.5Z" fill="${ROUGE}" stroke="${E}" stroke-width="1.3"/>
      <path d="M0 2${places.map(([x, y]) => `L${x} ${y - 3}`).join('')}L${X - 6} 9" stroke="${heure === 'nuit' ? '#e3b36a' : E}" stroke-width="1.6" fill="none" stroke-linejoin="round"/>
      ${places.map(([x, y], k) => (k < allumees ? halo(x, y, k) : '') + lanterne(x, y, k < allumees) + (gagne === true && k === allumees ? `<g class="ds-reste" style="--t:.35s">${halo(x, y)}${lanterne(x, y, true)}<path class="ds-gonfle" d="M${x - 12} ${y - 3}l-5 -3M${x + 12} ${y - 3}l5 -3M${x - 13} ${y + 8}l-6 2M${x + 13} ${y + 8}l6 2" stroke="#ff9d1f" stroke-width="2.4" stroke-linecap="round"/></g>` : '')).join('')}`;
  }
  // les places qui ne gênent personne : ni Pépite, ni le X, ni un rocher
  const libres = q => { const pris = [q.depart, q.tresor, ...(q.rochers || [])].filter(Boolean).map(([x, y]) => `${x};${y}`); return ([x, y]) => !pris.includes(`${Math.floor(x)};${Math.floor(y)}`); };
  const pose2 = ({ px, py }, q, liste) => liste.filter(([p]) => libres(q)(p)).map(([[x, y], f]) => f(n1(px(x)), n1(py(y)))).join('');
  // un sol qui remplit tout, sous le bandeau
  const sol = ({ largeur: L, hauteur: H, haut }, f) => `<path d="M0 ${haut}H${L}V${H}H0Z" fill="${f}"/>`;
  const ecume = ({ largeur: L, haut }, f, c = '#fffaf0') => `<g class="ds-vague"><path d="M0 ${haut - 4}${'q10 -5 20 0t20 0'.repeat(Math.ceil(L / 40))}V${haut + 5}H0Z" fill="${c}"/><path d="M0 ${haut}${'q10 -5 20 0t20 0'.repeat(Math.ceil(L / 40))}V${haut + 7}H0Z" fill="${f}"/></g>`;
  const ride = c => (x, y) => `<path d="M${x - 18} ${y + 14}q9 -4 18 0t18 0" stroke="${c}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  const grille = (allumees, gagne, heure, fond, dessus) => [330, (r, q) => { const f = fond(r, q); return [`${sol(r, f.sol)}${f.dessous || ''}${bandeau(r, heure, allumees, gagne)}${f.bord || ''}`, dessus ? dessus(r, q) : '']; }];
  const serviette = c => (x, y) => `<g transform="translate(${x} ${y}) rotate(-12)"><rect x="-11" y="-18" width="22" height="36" rx="3" fill="#fff" stroke="${E}" stroke-width="1.5"/><path d="M-10 -11H10M-10 -3H10M-10 5H10M-10 13H10" stroke="${c}" stroke-width="4"/></g>`;
  const flaque = (x, y) => `<path d="M${x - 19} ${y + 3}Q${x - 17} ${y - 12} ${x} ${y - 10}Q${x + 19} ${y - 13} ${x + 18} ${y + 3}Q${x + 14} ${y + 14} ${x - 2} ${y + 12}Q${x - 17} ${y + 14} ${x - 19} ${y + 3}Z" fill="#8edcf2" stroke="#e6c57e" stroke-width="3"/><path d="M${x - 8} ${y}q4 -3 8 0t8 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  const oyat = (x, y) => `<path d="M${x} ${y + 14}Q${x - 3} ${y} ${x - 12} ${y - 6}M${x} ${y + 14}Q${x} ${y - 4} ${x - 2} ${y - 14}M${x} ${y + 14}Q${x + 3} ${y + 2} ${x + 11} ${y - 7}" stroke="#7fb04f" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  // une étoile de mosaïque, prise dans le sol
  const mosaique = c => (x, y) => `<g opacity=".75"><circle cx="${x}" cy="${y}" r="16" fill="none" stroke="${c}" stroke-width="2.5"/><path d="${suite(8, k => { const a = k * Math.PI / 4, R = k % 2 ? 5 : 14; return `${k ? 'L' : 'M'}${n1(x + R * Math.cos(a))} ${n1(y + R * Math.sin(a))}`; })}Z" fill="${c}"/></g>`;
  const poisson = c => (x, y) => `<g class="ds-derive" style="--k:${x % 3}"><path d="M${x - 11} ${y}Q${x - 2} ${y - 9} ${x + 8} ${y}Q${x - 2} ${y + 9} ${x - 11} ${y}ZM${x + 6} ${y}L${x + 14} ${y - 6}V${y + 6}Z" fill="${c}" stroke="${E}" stroke-width="1.5" stroke-linejoin="round"/><circle cx="${x - 5}" cy="${y - 1.5}" r="1.4" fill="${E}"/></g>`;
  // de grandes pierres de sol : les joints évitent les traits de la grille
  const dallage = ({ px, py, pas }, q, c1, c2) => suite(q.l * q.h, k => { const x = k % q.l, y = k / q.l | 0; return `<rect x="${n1(px(x) - pas / 2 + 2.5)}" y="${n1(py(y) - pas / 2 + 2.5)}" width="${pas - 5}" height="${pas - 5}" rx="7" fill="${(x * 5 + y * 3) % 4 ? c1 : c2}"/>`; });
  const marche = ({ px, py, pas }, [x, y], k) => pose(k * 4, `<rect x="${n1(px(x) - pas / 2 + 2)}" y="${n1(py(y) - pas / 2 + 2)}" width="${pas - 4}" height="${pas - 4}" rx="6" fill="#ffd98a" stroke="${E}" stroke-width="2"/><path d="M${n1(px(x) - pas / 2 + 7)} ${n1(py(y) - pas / 2 + 8)}h${pas - 14}" stroke="#fff3cf" stroke-width="3" stroke-linecap="round"/><path d="M${n1(px(x) - pas / 2 + 4)} ${n1(py(y) + pas / 2 - 6)}h${pas - 8}" stroke="#d9a066" stroke-width="5"/>`);
  const engrenageAuSol = (r, c, sens) => (x, y) => `<g opacity=".8">${engrenage(x, y, r, c, sens, 10)}</g>`;

  // la grande lampe, vue de dessus, sur la case du X
  const lampe = (r, { tresor: [x, y] }, allumee) => en(r.px(x), r.py(y), 1, `${allumee ? '<circle r="26" fill="#ffe56b" opacity=".4"/>' : ''}<circle r="21" fill="#fff" stroke="${E}" stroke-width="2"/><circle r="16" fill="${allumee ? '#ffe56b' : '#cfd6ee'}" stroke="${E}" stroke-width="1.5"/>`);

  Object.assign(table, {
    // la mer la nuit, vue de dessus : un bateau de chaque côté, le faisceau part vers le haut
    'phare-dessus': [188, () => {
      const X = 160, Y = 94;
      return `${cadre(188, NUIT)}${vagues([[30, 34], [66, 150], [252, 28], [276, 142], [206, 166], [100, 22], [22, 118]], '#8fa6e6', .55)}${etoiles([[24, 60], [300, 60], [292, 176], [22, 172]])}
        <path d="M112 92Q112 60 138 54Q162 42 186 54Q212 66 208 98Q208 126 180 132Q156 144 134 132Q110 122 112 92Z" fill="#46609f"/><path d="M119 92Q120 66 142 61Q162 50 182 60Q203 70 201 96Q200 120 178 126Q156 136 138 126Q118 118 119 92Z" fill="${PIERRE}" stroke="#6d7f88" stroke-width="2"/><path d="M127 92Q129 72 146 68Q162 58 178 67Q195 76 193 96Q192 114 175 119Q156 128 142 119Q126 112 127 92Z" fill="#7fbf74"/>
        ${bateauHaut(X + 116, Y, 180)}${bateauHaut(X - 116, Y, 0)}${bateauHaut(X, Y + 76, 0)}
        ${tournesur('ds-faisceau', X, Y, `<g class="ds-brille" style="--k:0"><path d="M${X - 5} ${Y}L${X - 27} 6Q${X} -4 ${X + 27} 6L${X + 5} ${Y}Z" fill="#fff0a0" opacity=".62"/><path d="M${X - 2} ${Y}L${X - 11} 4Q${X} -1 ${X + 11} 4L${X + 2} ${Y}Z" fill="#fffbd6" opacity=".85"/></g>`)}
        ${phareHaut(X, Y)}<g class="ds-reste" style="--t:1.7s">${bateauHaut(X, Y + 76, 0, '#ffe56b')}<path d="M${X - 27} ${Y + 66}l-7 -4M${X - 28} ${Y + 76}h-8M${X - 27} ${Y + 86}l-7 4M${X + 27} ${Y + 66}l7 -4M${X + 28} ${Y + 76}h8M${X + 27} ${Y + 86}l7 4" stroke="${JAUNE}" stroke-width="2.5" stroke-linecap="round"/></g>`;
    }, 'Le phare vu de dessus. Son faisceau éclaire vers le haut. Il y a un bateau à droite, un en bas et un à gauche.'],

    // une case fait 20 : 4 cases, puis 3 vers le haut, puis 2
    'empreintes': [96, () => {
      const pas = [...suite4([28, 78], 4, [20, 0]), ...suite4([108, 78], 3, [0, -20]), ...suite4([108, 18], 2, [20, 0])];
      return `${cadre(96, SABLE)}<path d="M16 0H304Q320 0 320 16V20Q300 27 282 19T246 17T212 12T186 6T172 0Z" fill="${MER}"/><path d="M320 25Q300 32 282 24T246 22T212 17T182 8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/>${vagues([[226, 7], [272, 9]])}
        <path d="M44 24q7 -3 14 0t14 0M176 86q7 -3 14 0t14 0" stroke="#dcb468" stroke-width="2" fill="none" stroke-linecap="round"/>${palmier(24, 48, .78, 1)}${coquillage(74, 44, .8)}${etoileMer(188, 52, .9)}${coquillage(306, 82, .7, '#d9c2ff')}${crabe(150, 80, .72, 1)}
        ${pas.map(([x, y], k) => pose(k * 3.3 - 1, `<ellipse cx="${x - 3}" cy="${y + 2}" rx="2.5" ry="4" fill="#c08a3e"/><ellipse cx="${x + 4}" cy="${y - 1}" rx="2.5" ry="4" fill="#c08a3e"/>`)).join('')}
        <g class="ds-parcours"><g class="ds-trotte">${pepite(28, 88, .86)}</g></g>
        <path d="M222 44Q214 60 220 74" stroke="${E}" stroke-width="3" fill="none"/><rect x="218" y="33" width="74" height="54" rx="15" fill="${ROUGE}" stroke="${E}" stroke-width="2.5"/><path d="M226 41Q228 38 233 38H262" stroke="#ffc0b8" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="228" y="44" width="54" height="31" rx="7" fill="#d9f3d0" stroke="${E}" stroke-width="2"/>
        <g class="ds-eteint">${txt(255, 67, '0', 24)}</g>${compteur(255, 67, [...'123456789'], 24, ENCRE, .18, .32)}<circle cx="284" cy="81" r="2.5" fill="${JAUNE}" stroke="${E}"/>`;
    }],

    // 17 planches de 15 ; avant la victoire le ponton est lisse, on ne peut rien y compter
    'traversee': [96, () => {
      const X = 22, L = 15, planche = (k, f) => `<rect x="${X + k * L}" y="54" width="${L}" height="9" rx="1.5" fill="${f}" stroke="${E}" stroke-width="1.5"/>`;
      return `${cadre(96, '#cdeffa')}${nuage(70, 20, .8)}${nuage(196, 16, .62, 1)}${mouette(132, 24, .8)}${mouette(150, 14, .55, 1)}<path d="M0 62H320V80Q320 96 304 96H16Q0 96 0 80Z" fill="${MER}"/>${vagues([[40, 90], [110, 74], [214, 74], [160, 92]])}
        <path d="M252 96Q256 66 280 60Q306 56 320 66V80Q320 96 304 96Z" fill="${PIERRE}" stroke="#6d7f88" stroke-width="2"/><path d="M262 68Q280 54 320 64V60Q296 50 270 58Z" fill="#7fbf74"/>${phare(298, 59, .7, '<rect class="ds-brille" style="--k:0" x="-5.5" y="-62.5" width="11" height="10" fill="#ffe56b"/>')}
        <path d="${[34, 92, 163, 228].map(x => `M${x} 60V84`).join('')}" stroke="${E}" stroke-width="8" stroke-linecap="round"/><path d="${[34, 92, 163, 228].map(x => `M${x} 60V84`).join('')}" stroke="#a06c3f" stroke-width="5" stroke-linecap="round"/>
        <rect x="10" y="54" width="272" height="9" rx="3" fill="#d9a066" stroke="${E}" stroke-width="2"/><path d="M18 57.500H120M136 57.500H258M30 60.500H90M104 60.500H214" stroke="#a8713a" stroke-width="1.2" stroke-linecap="round"/>
        ${suite(5, i => pose(i * 5, planche(i * 3, i % 2 ? '#ffb347' : JAUNE) + planche(i * 3 + 1, i % 2 ? '#ffb347' : JAUNE) + planche(i * 3 + 2, i % 2 ? '#ffb347' : JAUNE)))}${pose(27, planche(15, '#ff8fb5') + planche(16, '#ff8fb5'))}
        ${[3, 6, 9, 12, 15].map((n, i) => pose(i * 5 + 1, pastille(X + (i + .5) * 3 * L, 74, n, 24, i % 2 ? '#a85408' : '#8a5a00'))).join('')}${pose(28, pastille(X + 16 * L, 74, 17, 28))}
        <g class="ds-bonds"><g class="ds-trotte">${pepite(16, 54, .84)}</g></g>`;
    }],

    // le jardin vu de dessus ; un côté du carré fait 3 cases de 24
    'jardin-phare': [112, () => {
      const X = 124, Y = 20, C = 72;
      return `${cadre(112, HERBE)}<path d="M10 40q6 -6 12 0M70 98q6 -6 12 0M236 22q6 -6 12 0M210 100q6 -6 12 0M96 30q5 -5 10 0" stroke="#7fc25f" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <path d="M0 78Q40 74 62 56T112 30" stroke="#f3dfb0" stroke-width="12" fill="none"/>${phareHaut(276, 40, .92)}<path d="M276 64V112" stroke="#f3dfb0" stroke-width="12"/><circle cx="50" cy="28" r="17" fill="${PIERRE}" stroke="#6d7f88" stroke-width="2"/><circle cx="50" cy="28" r="12" fill="${MER}"/><g class="ds-jet"><circle cx="50" cy="28" r="6" fill="none" stroke="#fff" stroke-width="2"/></g>
        ${[[14, 100], [36, 96], [100, 100], [236, 98], [308, 98], [222, 14], [90, 12]].map(([x, y], k) => buisson(x, y, k % 2 ? .75 : .95)).join('')}
        ${[[78, 78], [216, 62], [28, 66], [112, 60], [244, 74], [146, 104]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff"/><circle cx="${x}" cy="${y}" r="1.4" fill="${JAUNE}"/>`).join('')}<path d="M214 44h16l-2 -13h-12Z M229 40l9 -9M216 32Q208 34 214 42" fill="#9fd4e8" stroke="${E}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M235 28l6 6" stroke="${E}" stroke-width="2.4" stroke-linecap="round"/>
        <path class="ds-trace" pathLength="1" d="M${X} ${Y}h${C}v${C}h${-C}Z" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>${suite(9, k => fleur(X + 16 + k % 3 * 20, Y + 17 + (k / 3 | 0) * 20, ['#ff7fae', '#fff', '#a58bff', '#ff9a5c'][k % 4], k))}
        <g class="ds-papillon"><path d="M0 0Q-7 -8 -8 -1Q-7 4 0 0Q7 -8 8 -1Q7 4 0 0Z" fill="#ff9cc4" stroke="${E}" stroke-width="1"/></g>
        <g transform="translate(${X} ${Y})"><g class="ds-carre" style="--c:${C}px"><circle r="13" fill="#4b8b3c" opacity=".25" cy="2"/>${pepiteHaut}</g></g>`;
    }],

    // la corde vue de dessus : 3 cases de 20 par côté, puis 5
    'carre-corde': [116, () => {
      const X = 160, Y = 58, carre = c => `M${X - c} ${Y - c}H${X + c}V${Y + c}H${X - c}Z`, corde = d => `<path d="${d}" fill="none" stroke="${E}" stroke-width="7" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${LAITON}" stroke-width="4" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#a8772a" stroke-width="4" stroke-dasharray="1.8 5"/>`;
      return `${cadre(116, MER)}${vagues([[16, 24], [30, 92], [262, 20], [276, 98], [18, 60]])}<path d="M66 58Q58 18 96 8Q160 -2 226 8Q262 20 254 60Q260 100 222 109Q160 118 98 109Q60 98 66 58Z" fill="#fbeec6"/><path d="M74 58Q68 24 100 14Q160 5 220 14Q252 24 246 60Q250 94 218 103Q160 111 102 103Q68 94 74 58Z" fill="${SABLE}"/>
        ${coquillage(88, 30, .8)}${etoileMer(234, 88, .85)}${palmier(82, 98, .62, 1)}<g class="ds-tangue">${bateauHaut(290, 58, -90)}</g>
        ${phareHaut(X, Y, .78)}<g class="ds-ancien">${corde(carre(30))}</g>
        ${[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => `<g class="ds-ecarte" style="--x:${a * 20}px;--y:${b * 20}px"><circle cx="${X + a * 30}" cy="${Y + b * 30}" r="5.5" fill="#c9803f" stroke="${E}" stroke-width="2"/></g>`).join('')}<g class="ds-reste" style="--t:.9s">${corde(carre(50))}</g>
        ${[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b], k) => pose(12 + k, `<circle cx="${X + a * 50}" cy="${Y + b * 50}" r="5.5" fill="#c9803f" stroke="${E}" stroke-width="2"/>`)).join('')}
        <g class="ds-avant">${etiquette(X, Y - 32, '3', 22)}</g>${[[0, -50], [50, 0], [0, 50], [-50, 0]].map(([a, b], k) => pose(16 + k * 4, etiquette(X + a, Y + b + (k ? 0 : 3) - (k === 2 ? 3 : 0), '5', 22))).join('')}`;
    }],

    'machine-gardien': [104, () => `${cadre(104, '#fdeccb')}<path d="M0 88H320Q320 104 304 104H16Q0 104 0 88Z" fill="#e6c48f"/><g opacity=".55"><rect x="276" y="14" width="32" height="40" rx="16" fill="#bfe9f7" stroke="${E}" stroke-width="2"/><path d="M292 14V54M276 34H308" stroke="${E}" stroke-width="1.5"/></g>${machine(['6', '12'])}
      <g transform="translate(292 98)"><path d="M-9 0H9L7 -9H-7Z" fill="#4a6b78" stroke="${E}" stroke-width="1.5"/><path d="M-7 -9Q-7 -23 0 -23Q7 -23 7 -9Z" fill="#ffe56b" class="ds-brille" style="--k:1"/><path d="M-7 -9Q-7 -23 0 -23Q7 -23 7 -9M0 -23V-27" fill="none" stroke="${E}" stroke-width="1.8"/></g>`],

    // 25 étoiles, 5 bouquets de 5
    'machine-message': [112, () => `${cadre(112, NUIT)}<path d="M0 100H320Q318 112 304 112H16Q2 112 0 100Z" fill="#1d2a57"/>${en(0, 8, 1, machine(['7', '21', '25'], true))}${phare(294, 106, .86, `<rect x="-5.5" y="-62.5" width="11" height="10" fill="#6b7aa8"/><g class="ds-reste" style="--t:2s"><rect x="-5.5" y="-62.5" width="11" height="10" fill="#ffe56b"/></g>`)}
      ${suite(25, k => { const g = k / 5 | 0, i = k % 5, x = 176 + g * 24, y = 13 - Math.abs(g - 2) * -1.5, a = (i * 90) * Math.PI / 180, d = i < 4 ? 6.5 : 0; return `<g class="ds-eclat" style="--k:${k}"><circle cx="${n1(x + d * Math.cos(a))}" cy="${n1(y + d * Math.sin(a))}" r="2.6" fill="#ffe56b"/></g>`; })}`],

    // l'énoncé est dans le dessin : il se lit à voix haute
    'blocs-emboites': [104, () => `${cadre(104, '#cdeffa')}${nuage(178, 16, .7)}${mouette(284, 22, .8)}<path d="M0 84H320V88Q320 104 304 104H16Q0 104 0 88Z" fill="#d9a066"/><path d="M0 84H320M60 84V104M130 84V104M200 84V104M268 84V104" stroke="#a8713a" stroke-width="2"/>
      <path d="M20 84V8H118M20 26L38 8" stroke="${E}" stroke-width="8" fill="none" stroke-linejoin="round"/><path d="M20 84V8H118M20 26L38 8" stroke="${JAUNE}" stroke-width="4.5" fill="none" stroke-linejoin="round"/>
      <g class="ds-avant"><rect x="58" y="28" width="206" height="54" rx="27" fill="#7fdca0" stroke="#17774a" stroke-width="3"/><path d="M78 34H238" stroke="#d3f8e0" stroke-width="3" stroke-linecap="round"/>${txt(218, 63, '× 4', 25)}</g>
      <g class="ds-crochet"><path d="M116 8V30" stroke="${E}" stroke-width="2"/><path d="M116 29q6 1 5 6q-3 4 -7 1" stroke="${E}" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>
      <g class="ds-eteint"><rect x="69" y="37" width="100" height="36" rx="18" fill="#a9d8ff" stroke="#1f6fc0" stroke-width="3"/>${txt(119, 63, '2 + 3', 23)}</g>
      <g class="ds-chiffre" style="--t:.35s;--d:.9s"><rect x="58" y="28" width="206" height="54" rx="27" fill="#7fdca0" stroke="#17774a" stroke-width="3"/>${txt(218, 63, '× 4', 25)}<rect x="94" y="37" width="50" height="36" rx="18" fill="#a9d8ff" stroke="#1f6fc0" stroke-width="3"/>${txt(119, 63, '5', 25)}</g>
      <g class="ds-reste" style="--t:1.250s"><g class="ds-gonfle"><rect x="116" y="28" width="90" height="54" rx="27" fill="${JAUNE}" stroke="#a8690a" stroke-width="3"/>${txt(161, 65, '20', 30)}</g><path d="M104 40l-8 -5M100 55h-10M104 70l-8 5M218 40l8 -5M222 55h10M218 70l8 5" stroke="${OR2}" stroke-width="3" stroke-linecap="round"/></g>
      ${pepite(292, 86, .95)}`, 'Un bloc bleu, 2 + 3, est posé dans un bloc vert : le bloc bleu × 4.'],

    // 20 par mètre
    'terrasse': [122, () => {
      const X = 90, Y = 24, L = 140, H = 80, cote = (d, x, y, t) => `<path d="${d}" stroke="${ENCRE}" stroke-width="2" fill="none" stroke-linecap="round"/>${etiquette(x, y, t, 36)}`;
      return `${cadre(122, MER)}${vagues([[14, 22], [30, 100], [280, 24], [264, 108], [10, 64]])}<path d="M70 62Q60 14 104 10H224Q266 14 262 60Q268 108 222 114H102Q60 110 70 62Z" fill="#8fce7a" stroke="#5c9e52" stroke-width="2"/>
        <rect x="${X}" y="${Y}" width="${L}" height="${H}" fill="#f6e3c0" stroke="${E}" stroke-width="3"/><path d="M${X + 8} ${Y + 8}H${X + L - 8}V${Y + H - 8}H${X + 8}Z" fill="none" stroke="#e0bd86" stroke-width="2.5"/>${phareHaut(X + 70, Y + 40, .95)}
        ${[[108, 82], [212, 46]].map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="10" fill="${k ? '#4fb0ff' : ROUGE}" stroke="${E}" stroke-width="1.5"/><path d="M${x - 10} ${y}H${x + 10}M${x} ${y - 10}V${y + 10}M${x - 7} ${y - 7}l14 14M${x + 7} ${y - 7}l-14 14" stroke="#fff" stroke-width="1.8"/>`).join('')}${buisson(108, 42, .72)}${buisson(212, 86, .72)}
        <g class="ds-tangue">${bateauHaut(36, 62, 90)}</g>${cote(`M${X} 13V21M${X + L} 13V21M${X} 17H${X + L}`, X + 70, 17, '7 m')}${cote(`M242 ${Y}H250M242 ${Y + H}H250M246 ${Y}V${Y + H}`, 252, Y + 42, '4 m')}
        <path class="ds-trace ds-tour-terrasse" pathLength="1" d="M${X} ${Y}h${L}v${H}h${-L}Z" fill="none" stroke="#b8286a" stroke-width="4" stroke-linejoin="round"/>
        ${[[X + L - 4, Y + 2, 7], [X + L - 4, Y + H, 11], [X, Y + H, 18], [X - 26, Y, 22]].map(([x, y, t], k) => `<g class="ds-reste" style="--t:${[.86, 1.16, 1.72, 2.03][k]}s">${pastille(x, y, t, 28)}</g>`).join('')}<g transform="translate(${X} ${Y})"><g class="ds-tour-pepite">${pepiteHaut}</g></g>`;
    }, 'La terrasse, vue de dessus : un rectangle de 7 m sur 4 m, avec le phare au milieu.'],
    /* ---------- les décors des grilles ---------- */
    'algo-plage': grille(0, true, 'matin', (r, q) => ({ sol: SABLE, dessous: pose2(r, q, [[[4, 1], ride('#e2be78')], [[5, 2], serviette('#4fb0ff')], [[0, 3], (x, y) => coquillage(x, y, 1.2)], [[4, 5], (x, y) => etoileMer(x, y, 1.3)], [[0, 5], ride('#e2be78')], [[3, 3], ride('#e2be78')], [[2, 0], ride('#e2be78')]]), bord: ecume(r, SABLE) })),
    'algo-rochers': grille(1, true, 'matin', (r, q) => ({ sol: '#f3d694', dessous: pose2(r, q, [[[5, 5], flaque], [[0, 0], flaque], [[3, 5], (x, y) => etoileMer(x, y, 1.2, '#ff7fae')], [[5, 2], (x, y) => coquillage(x, y, 1.2, '#d9c2ff')], [[3, 2], ride('#d9b468')], [[1, 3], ride('#d9b468')]]), bord: ecume(r, '#f3d694') })),
    'algo-crique': grille(2, true, 'midi', (r, q) => ({ sol: SABLE, dessous: pose2(r, q, [[[0, 0], (x, y) => etoileMer(x, y, 1.2, '#ff7fae')], [[0, 1], serviette('#ff7fae')], [[5, 5], oyat], [[3, 5], (x, y) => coquillage(x, y, 1.2)], [[5, 2], ride('#e2be78')], [[0, 5], (x, y) => etoileMer(x, y, 1.2)], [[2, 1], ride('#e2be78')]]), bord: ecume(r, SABLE) })),
    'algo-dunes': grille(3, false, 'midi', (r, q) => ({ sol: '#f9e3ae', dessous: `<path d="M0 ${r.hauteur * .46}Q${r.largeur * .3} ${r.hauteur * .36} ${r.largeur * .6} ${r.hauteur * .5}T${r.largeur} ${r.hauteur * .44}V${r.hauteur}H0Z" fill="#f5d791"/><path d="M0 ${r.hauteur * .8}Q${r.largeur * .4} ${r.hauteur * .68} ${r.largeur} ${r.hauteur * .84}V${r.hauteur}H0Z" fill="#efcb7a"/>${pose2(r, q, [[[0, 3], oyat], [[5, 0], oyat], [[3, 5], oyat], [[0, 5], (x, y) => coquillage(x, y, 1.2, '#d9c2ff')], [[5, 5], ride('#dcb25c')], [[2, 3], ride('#dcb25c')]])}`, bord: ecume(r, '#f9e3ae') })),
    // des dalles entre deux vagues : la ligne du milieu
    'algo-dalles': grille(3, false, 'midi', (r, q) => ({ sol: '#5fc3e4', dessous: `${suite(q.l, k => `<rect x="${r.px(k) - 21}" y="${r.py(1) - 20}" width="42" height="42" rx="9" fill="#8fa3ad"/><rect x="${r.px(k) - 21}" y="${r.py(1) - 21}" width="42" height="38" rx="9" fill="${k % 2 ? '#dfe5e8' : '#cfd8dc'}"/>`)}<g class="ds-vague"><path d="${[[0, .1], [0, .8], [0, 1.9], [0, 2.75]].map(([, y]) => `M4 ${n1(r.py(y - .1))}${'q12 -6 24 0t24 0'.repeat(9)}`).join('')}" stroke="#d6f3fc" stroke-width="2.5" fill="none" opacity=".75"/></g>${pose2(r, q, [[[2, 0], poisson('#ffb347')], [[6, 2], poisson('#ff8fb5')], [[7, 0], poisson('#ffd23f')]])}` })),
    'algo-ponton': grille(3, false, 'soir', (r, q) => ({ sol: '#d9a066', dessous: `${suite(q.h * 2, k => `<path d="M0 ${r.haut + k * 24}H${r.largeur}V${r.haut + k * 24 + 24}H0Z" fill="${k % 2 ? '#d29457' : '#dfaa70'}"/><path d="M${30 + k * 53 % 90} ${r.haut + k * 24 + 13}h70M${220 + k * 37 % 80} ${r.haut + k * 24 + 9}h90" stroke="#b9793f" stroke-width="1.6" stroke-linecap="round"/>`)}${pose2(r, q, [[[8, 0], (x, y) => coquillage(x, y, 1.1)], [[1, 2], (x, y) => coquillage(x, y, 1.1, '#d9c2ff')], [[7, 2], (x, y) => etoileMer(x, y, 1.1, '#ffd98a')], [[3, 0], (x, y) => etoileMer(x, y, 1.1)]])}` })),
    // l'intérieur du phare ; les trois marches se construisent sur le trajet, à la victoire
    'algo-escalier': grille(3, false, 'soir', (r, q) => ({ sol: '#a9987f', dessous: `${dallage(r, q, '#e9dcc3', '#dccaa8')}${pose2(r, q, [[[5, 0], mosaique('#c9a469')], [[0, 5], mosaique('#c9a469')], [[5, 5], mosaique('#9bb08a')]])}${[[1, 0], [1, 1], [2, 1], [2, 2], [3, 2], [3, 3]].map((p, k) => marche(r, p, k)).join('')}` })),
    'algo-colimacon': grille(3, true, 'soir', (r, q) => ({ sol: '#8f8aa3', dessous: `${dallage(r, q, '#dcd8e6', '#cbc5da')}${pose2(r, q, [[[0, 5], mosaique('#a496c9')], [[5, 0], mosaique('#a496c9')], [[0, 3], mosaique('#c99bb8')]])}` })),
    'algo-atelier': grille(4, true, 'soir', (r, q) => ({ sol: '#c28a5c', dessous: `${dallage(r, q, '#f0d3b2', '#e6c29a')}${pose2(r, q, [[[1, 1], engrenageAuSol(17, LAITON, 1)], [[2, 2], engrenageAuSol(12, '#9fb3bd', -1)], [[5, 5], engrenageAuSol(14, ROUGE, 1)], [[0, 0], mosaique('#c08a58')], [[2, 5], (x, y) => `<path d="M${x - 14} ${y + 10}L${x + 6} ${y - 10}" stroke="${E}" stroke-width="8" stroke-linecap="round"/><path d="M${x - 14} ${y + 10}L${x + 6} ${y - 10}" stroke="#9fb3bd" stroke-width="5" stroke-linecap="round"/><path d="M${x + 13} ${y - 13}a8 8 0 1 0 2 9l-7 -2Z" fill="#9fb3bd" stroke="${E}" stroke-width="1.8" stroke-linejoin="round"/>`]])}` })),
    // la nuit : les cinq lanternes brillent déjà ; à la victoire, la grande lampe s'allume et son faisceau balaie la plage
    'algo-nuit': grille(5, 'grande', 'nuit', (r, q) => ({ sol: '#7f8fc4', dessous: `<path d="M0 ${r.hauteur * .55}Q${r.largeur * .35} ${r.hauteur * .45} ${r.largeur} ${r.hauteur * .6}V${r.hauteur}H0Z" fill="#7484bb"/>${q.rochers.map(([a, b]) => `<ellipse cx="${r.px(a)}" cy="${r.py(b) - 2}" rx="25" ry="24" fill="#eef1ff" opacity=".85"/>`).join('')}${lampe(r, q, false)}${pose2(r, q, [[[2, 1], ride('#6272ab')], [[5, 5], oyat], [[0, 1], (x, y) => coquillage(x, y, 1.2, '#d9c2ff')], [[0, 3], (x, y) => etoileMer(x, y, 1.2, '#e39ac0')], [[2, 4], ride('#6272ab')], [[4, 4], ride('#6272ab')]])}`, bord: ecume(r, '#7f8fc4', '#c9d4f5') }),
      (r, { tresor: [x, y] }) => { const X = r.px(x), Y = r.py(y); return `<g class="ds-reste" style="--t:.2s"><g class="ds-grand-faisceau" style="--o:${X}px ${Y}px"><path d="M${X} ${Y}L${X - 420} ${Y - 75}V${Y + 75}Z" fill="#fff08a" opacity=".45"/><path d="M${X} ${Y}L${X - 420} ${Y - 28}V${Y + 28}Z" fill="#fffbd6" opacity=".5"/></g></g><g class="ds-reste" style="--t:.2s">${lampe(r, { tresor: [x, y] }, true)}</g>`; }),
  });

  // les places de n pas à partir d'un point
  function suite4([x, y], n, [dx, dy]) { return Array.from({ length: n }, (_, k) => [x + dx * (k + 1), y + dy * (k + 1)]); }
})();
