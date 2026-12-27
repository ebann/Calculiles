/* Type « sentier » : on amène une exploratrice sur le bon cran d'un sentier vertical, puis ✓.
   Le 0 est l'entrée de la grotte : positifs au-dessus, négatifs en dessous.
   { id, type: 'sentier', mode: 'placer' | 'calcul', name, texte, min = -10, max = 10, depart = 0, pas, rep,
     coffres: [niveaux], indices: […], rappel: { t, x, h }, fact }
   mode calcul : pas est le déplacement signé, donc depart + pas = rep ; −2 − (−6) s'écrit depart: -2, pas: 6.
   À la victoire, l'exploratrice refait le trajet d'un saut par cran depuis son départ, puis le coffre apparait à côté d'elle
   et s'ouvre. coffres : quand l'énoncé en cite plusieurs, ils apparaissent tous, et celui du niveau rep s'ouvre.
   Le décor ne montre jamais de coffre avant la victoire. */
window.TYPES.sentier = ({ $, $$, Sound, shake, etat }) => {
  const L = 320, H = 360, HAUT = 42, BAS = 16;    // HAUT laisse la place de l'exploratrice sur le dernier cran
  const X = L / 2, COFFRE = 100;                  // le sentier, et l'écart entre le sentier et le coffre
  let pos, montre;                                // montre : l'indice payant affiche la valeur

  const bornes = q => ({ min: q.min ?? -10, max: q.max ?? 10, depart: q.depart ?? 0 });
  const nb = n => String(n).replace('-', '−');
  const terme = n => n < 0 ? `(${nb(n)})` : n;
  const yJeu = (n, { min, max }) => HAUT + (max - n) * (H - HAUT - BAS) / (max - min);
  const un = v => +v.toFixed(1);

  const PERSO = `<ellipse cy="1" rx="13" ry="3" fill="#1d1030" opacity=".28"/>
    <path d="M-13-24h8v15h-8z" fill="#e6884a" stroke="#a9562a" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M-4-9v8M4-9v8" stroke="#3a2a62" stroke-width="4" stroke-linecap="round"/>
    <path d="M-7-8q0-14 7-14t7 14z" fill="#2fbf9b" stroke="#17624f" stroke-width="1.2" stroke-linejoin="round"/>
    <circle cy="-27" r="8" fill="#ffd9bd" stroke="#8a5a3c" stroke-width="1.2"/>
    <path d="M-8-27q0 8-3 10M8-27q0 8 3 10" stroke="#8a4b2a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="-3" cy="-26" r="1.3" fill="#3a1d4d"/><circle cx="3" cy="-26" r="1.3" fill="#3a1d4d"/>
    <path d="M-2.5-22.5q2.5 2 5 0" stroke="#3a1d4d" fill="none" stroke-linecap="round"/>
    <path d="M-7-31q0-9 7-9t7 9z" fill="#f5c451" stroke="#a8772a" stroke-width="1.2"/><path d="M-12-31h24" stroke="#d99a2b" stroke-width="3" stroke-linecap="round"/>`;

  /* ---------- le décor : le dehors au-dessus du 0, la grotte en dessous ---------- */
  const E = '#4a3320';
  const en = (x, y, s, t) => `<g transform="translate(${un(x)} ${un(y)}) scale(${s})">${t}</g>`;
  const boucle = (classe, k, t) => `<g class="${classe}" style="--k:${k}">${t}</g>`;
  const eclat = (x, y, k, s = 1) => en(x, y, s, boucle('st-eclat', k, '<path d="M0-7L1.7-1.7L7 0L1.7 1.7L0 7L-1.7 1.7L-7 0L-1.7-1.7Z" fill="#fff"/>'));
  const nuage = (x, y, s, k) => en(x, y, s, boucle('st-nuage', k, '<path d="M-24 8Q-34 7-31-2Q-28-9-19-8Q-16-19-3-17Q8-22 14-9Q27-11 29 0Q30 8 20 8Z" fill="#fff" stroke="#bcdcee" stroke-width="1.5" stroke-linejoin="round"/>'));
  const touffe = (x, y, s = 1) => en(x, y, s, `<path d="M-9 0Q-9-9-12-12Q-5-10-3-3Q-3-13 1-16Q4-10 3-3Q6-10 12-11Q9-7 9 0Z" fill="#3dbb66" stroke="#1c6b3c" stroke-width="1.2" stroke-linejoin="round"/>`);
  const fleur = (x, y, c) => `<path d="M${x} ${un(y)}v-7" stroke="#1c6b3c" stroke-width="1.5"/><circle cx="${x}" cy="${un(y - 9)}" r="3.6" fill="${c}" stroke="${E}" stroke-width="1"/><circle cx="${x}" cy="${un(y - 9)}" r="1.3" fill="#ffe56b"/>`;
  const palmier = (x, y, s) => en(x, y, s, `<path d="M-4 0Q-9-28 3-58L9-56Q0-28 5 0Z" fill="#a06c3f" stroke="${E}" stroke-width="1.6" stroke-linejoin="round"/><path d="M-4-13l8 1M-5-27l8 1M-3-42l8 2" stroke="${E}" stroke-width="1.4"/>
    ${boucle('st-palme', 0, `${[-178, -138, -96, -48, -6].map((a, i) => `<path d="M0 0Q16-13 37 4Q17 3 0 0Z" fill="${i % 2 ? '#3dbb66' : '#2a9d58'}" stroke="#1c6b3c" stroke-width="1.2" stroke-linejoin="round" transform="translate(6-57) rotate(${a})"/>`).join('')}<circle cx="2" cy="-53" r="4" fill="#7d5230" stroke="${E}"/><circle cx="10" cy="-53" r="4" fill="#8a5a3c" stroke="${E}"/>`)}`);
  const torche = (x, y, k) => en(x, y, 1, `${boucle('st-halo', k, '<circle cy="-8" r="30" fill="#ffb347" opacity=".13"/><circle cy="-8" r="19" fill="#ffb347" opacity=".2"/>')}
    <path d="M-3.5 2H3.5L2 22H-2Z" fill="#a06c3f" stroke="${E}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-6-2H6L4 4H-4Z" fill="#8b8f9c" stroke="${E}" stroke-width="1.5" stroke-linejoin="round"/>
    ${boucle('st-flamme', k, '<path d="M0-22Q11-11 8-4Q6 0 0 0Q-6 0-8-4Q-9-10-3-15Q-2-10 0-11Q3-15 0-22Z" fill="#ff8c2e" stroke="#c9501a" stroke-width="1.2"/><path d="M0-12Q5-6 3-3Q2-1 0-1Q-3-1-3-4Q-3-8 0-12Z" fill="#ffe56b"/>')}`);
  const cristal = (x, y, s, c, clair, k) => en(x, y, s, `${boucle('st-halo', k, `<ellipse cy="-9" rx="22" ry="15" fill="${c}" opacity=".22"/>`)}
    <path d="M-13 0L-17-12L-12-18L-6-12L-5 0Z" fill="${c}" stroke="#211444" stroke-width="1.5" stroke-linejoin="round"/><path d="M-6 0L-8-21L-1-30L5-21L4 0Z" fill="${clair}" stroke="#211444" stroke-width="1.5" stroke-linejoin="round"/><path d="M-1-30L-1 0H4L5-21Z" fill="${c}"/>
    <path d="M4 0L8-14L14-18L16-9L12 0Z" fill="${c}" stroke="#211444" stroke-width="1.5" stroke-linejoin="round"/><path d="M-17 0H16" stroke="#211444" stroke-width="3" stroke-linecap="round"/>`) + eclat(x - 2 * s, y - 22 * s, k * 2 + 1, .7 * s);
  const pic = (x, y, l, h, c) => `<path d="M${x - l / 2} ${un(y)}Q${x - l / 8} ${un(y + h * .35)} ${x} ${un(y + h)}Q${x + l / 8} ${un(y + h * .35)} ${x + l / 2} ${un(y)}Z" fill="${c}" stroke="#211444" stroke-width="1.5" stroke-linejoin="round"/>`;

  function paysage(sol) {
    return `<rect width="${L}" height="${un(sol)}" fill="#bfe6ff"/><rect y="${un(sol - 100)}" width="${L}" height="100" fill="#d4efff"/><rect y="${un(sol - 52)}" width="${L}" height="52" fill="#e8f7fb"/>
      ${boucle('st-rayons', 0, `<path d="M42 20V13M59 27l5-5M66 44h7M59 61l5 5M42 68v7M25 61l-5 5M18 44h-7M25 27l-5-5" stroke="#ffb703" stroke-width="3.5" stroke-linecap="round"/>`)}
      <circle cx="42" cy="44" r="17" fill="#ffd23f" stroke="#e39a12" stroke-width="2"/>
      ${nuage(98, 82, .85, 0)}${nuage(232, 34, 1, 1)}${nuage(66, 132, .55, 2)}
      <path d="M214 30q5-6 9 0q4-6 9 0M236 50q4-5 7 0q3-5 7 0" stroke="#5b7f96" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <path d="M0 ${un(sol)}V${un(sol - 26)}Q34 ${un(sol - 50)} 76 ${un(sol - 26)}Q112 ${un(sol - 8)} 150 ${un(sol - 24)}Q196 ${un(sol - 44)} 244 ${un(sol - 18)}L262 ${un(sol)}Z" fill="#b5e3b0"/>
      <path d="M320 ${un(sol - 124)}Q300 ${un(sol - 132)} 292 ${un(sol - 112)}Q276 ${un(sol - 104)} 280 ${un(sol - 76)}Q262 ${un(sol - 66)} 266 ${un(sol - 40)}Q244 ${un(sol - 28)} 240 ${un(sol)}H320Z" fill="#e4ad6e" stroke="${E}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M320 ${un(sol - 100)}Q306 ${un(sol - 92)} 308 ${un(sol - 60)}Q296 ${un(sol - 40)} 302 ${un(sol)}H320Z" fill="#c98c4f"/>
      <path d="M284 ${un(sol - 74)}h16M270 ${un(sol - 38)}h20m10 0h9M252 ${un(sol - 16)}h13m20 4h18M298 ${un(sol - 106)}h12" stroke="#a8682f" stroke-width="2" stroke-linecap="round" opacity=".75"/>
      <path d="M320 ${un(sol - 126)}Q302 ${un(sol - 136)} 290 ${un(sol - 114)}Q296 ${un(sol - 106)} 300 ${un(sol - 115)}Q304 ${un(sol - 108)} 309 ${un(sol - 117)}Q313 ${un(sol - 110)} 320 ${un(sol - 116)}Z" fill="#3dbb66" stroke="#1c6b3c" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M292 ${un(sol - 112)}q-7 14 1 27q5 9-1 18" stroke="#2a9d58" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M287 ${un(sol - 100)}q-7 1-7 7q7 0 7-7M294 ${un(sol - 86)}q7 1 7 7q-7 0-7-7M290 ${un(sol - 72)}q-7 1-7 7q7 0 7-7" fill="#3dbb66"/>
      ${touffe(300, sol - 2, 1.5)}${touffe(78, sol - 1)}${palmier(30, sol - 2, 1.05)}${touffe(52, sol - 1, 1.2)}${touffe(13, sol - 1, 1.3)}${fleur(96, sol - 1, '#ff6fb5')}${fleur(105, sol, '#fff')}${fleur(232, sol - 1, '#c77dff')}${touffe(222, sol - 1, .8)}`;
  }

  function grotte(sol, fond) {
    const p = f => un(sol + (fond - sol) * f);    // une profondeur, en part de la grotte
    return `<rect y="${un(sol)}" width="${L}" height="${un(H - sol)}" fill="#55427f"/>
      <path d="M0 ${p(0)}H62Q50 ${p(.14)} 58 ${p(.24)}Q38 ${p(.34)} 48 ${p(.5)}Q62 ${p(.62)} 44 ${p(.74)}Q56 ${p(.9)} 84 ${H}H0Z" fill="#3c2d63"/>
      <path d="M320 ${p(0)}H286Q298 ${p(.18)} 284 ${p(.3)}Q306 ${p(.46)} 292 ${p(.6)}Q272 ${p(.76)} 296 ${p(.86)}Q286 ${p(.95)} 262 ${H}H320Z" fill="#3c2d63"/>
      <path d="M22 ${p(.2)}q9-7 20 0M12 ${p(.58)}q11-8 24 0M70 ${p(.4)}q8-6 17 0M228 ${p(.2)}q10-8 22 0M214 ${p(.62)}q8-6 18 0M300 ${p(.72)}q8-6 16 0M84 ${p(.74)}q8-5 15 0" stroke="#7b66ab" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>
      <rect y="${un(sol)}" width="${L}" height="9" fill="#8a5a3c"/>
      ${[[18, 10], [44, 14], [66, 9], [92, 13], [228, 12], [254, 9], [282, 15], [306, 10]].map(([x, h]) => pic(x, sol + 8, h * 1.1, h * 1.7, '#8d6a55')).join('')}
      <circle cx="30" cy="${un(sol + 5)}" r="2" fill="#c9a27a"/><circle cx="118" cy="${un(sol + 4)}" r="1.6" fill="#c9a27a"/><circle cx="204" cy="${un(sol + 5)}" r="2" fill="#c9a27a"/><circle cx="296" cy="${un(sol + 4)}" r="1.6" fill="#c9a27a"/>
      ${[[70, 20, 26], [88, 12, 16], [222, 14, 20]].map(([x, l, h]) => pic(x, H, l, -h, '#6a5598')).join('')}
      ${torche(40, sol + (fond - sol) * .34, 0)}${torche(297, sol + (fond - sol) * .4, 1)}
      ${cristal(30, H - 5, 1.15, '#2fd3c6', '#a5f4ec', 0)}${cristal(291, H - 4, 1, '#ff6fb5', '#ffc4e0', 1)}${cristal(20, sol + (fond - sol) * .7, .6, '#b48cff', '#e0cdff', 2)}${cristal(304, sol + (fond - sol) * .7, .55, '#2fd3c6', '#a5f4ec', 3)}
      ${eclat(96, sol + (fond - sol) * .3, 2, .45)}${eclat(246, sol + (fond - sol) * .52, 4, .4)}${eclat(72, sol + (fond - sol) * .86, 5, .5)}`;
  }

  // le paysage, le sentier avec un trait par cran, et les nombres tous les 5 crans
  function decor(q) {
    const b = bornes(q), y = n => un(yJeu(n, b)), sol = y(0), crans = [], reperes = [];
    for (let n = b.min; n <= b.max; n++) {
      crans.push(`<path class="st-cran${n % 5 ? '' : ' fort'}" d="M${X - 11} ${y(n)}h22"/>`);
      if (n % 5 === 0 || n === b.min || n === b.max) reperes.push(`<text class="st-repere${n < 0 ? ' nuit' : ''}" x="${X - 22}" y="${y(n)}">${nb(n)}</text>`);
    }
    return `${paysage(sol)}${grotte(sol, y(b.min))}
      <path class="st-herbe" d="M0 ${sol}h${L}"/><path class="st-bord" d="M${X} ${y(b.max)}V${y(b.min)}"/><path class="st-chemin" d="M${X} ${y(b.max)}V${y(b.min)}"/>${crans.join('')}
      <path d="M29 ${un(sol - 3)}V${un(sol - 14)}" stroke="${E}" stroke-width="4"/><rect x="5" y="${un(sol - 28)}" width="50" height="17" rx="4" fill="#f3d9a4" stroke="${E}" stroke-width="1.8"/>
      <text class="st-entree" x="30" y="${un(sol - 19)}">entrée</text>
      ${reperes.join('')}
      ${q.mode === 'calcul' ? `<text class="st-depart${b.depart < 0 ? ' nuit' : ''}" x="${L - 10}" y="${y(b.depart)}">🚩 départ</text>` : ''}`;
  }

  /* ---------- la victoire : les sauts, puis le coffre ---------- */
  const coffre = (x, y, ouvert, debut) => `<g transform="translate(${x} ${un(y + 4)})"><g class="st-coffre" style="--d:${debut}s">
    <path d="M-24 1H24Q18 10 6 8Q-2 12-10 8Q-20 9-24 1Z" fill="#b98a5c" stroke="${E}" stroke-width="1.8" stroke-linejoin="round"/>
    ${ouvert ? `<g class="st-lueur" style="--d:${+(debut + .35).toFixed(2)}s"><path d="M-13-14L-24-36M-4-15L-7-40M5-15L10-39M13-14L25-33" stroke="#ffe56b" stroke-width="3" stroke-linecap="round"/><path d="M-13-13Q-9-23-2-18Q3-25 8-18Q13-21 13-13Z" fill="#ffd23f" stroke="#c98a12" stroke-width="1.2"/><circle cx="-5" cy="-18" r="2.6" fill="#ff6fb5"/><circle cx="6" cy="-19" r="2.4" fill="#2fd3c6"/></g>` : ''}
    <path d="M-16-14H16V-1Q16 1 14 1H-14Q-16 1-16-1Z" fill="#c9803f" stroke="${E}" stroke-width="2" stroke-linejoin="round"/><path d="M-10-14V1M10-14V1" stroke="#f5c451" stroke-width="3"/>
    <g class="${ouvert ? 'st-couvercle' : ''}" style="--d:${+(debut + .35).toFixed(2)}s"><path d="M-16-14Q-16-25 0-25Q16-25 16-14Z" fill="#dc9450" stroke="${E}" stroke-width="2" stroke-linejoin="round"/><path d="M-10-23V-14M10-23V-14" stroke="#f5c451" stroke-width="3"/></g>
    <rect x="-3.5" y="-16" width="7" height="8" rx="1.5" fill="#ffd23f" stroke="${E}" stroke-width="1.4"/></g></g>`;

  // l'exploratrice part du départ et fait un saut par cran : chaque saut est un groupe qui ajoute son déplacement
  function victoire(q) {
    const b = bornes(q), y = n => yJeu(n, b), n = Math.abs(q.rep - b.depart), sens = Math.sign(q.rep - b.depart);
    const duree = Math.min(.2, +(1.4 / n).toFixed(3)), fin = +(.25 + n * duree).toFixed(2);
    let perso = `<g transform="translate(${X + 34} 1)">${PERSO}</g>`, trajet = `M${X + 8} ${un(y(b.depart))}`;
    for (let k = n - 1; k >= 0; k--) perso = `<g class="st-saut" style="--dy:${un(y(b.depart + sens * (k + 1)) - y(b.depart + sens * k))}px;--dur:${duree}s;--d:${+(.25 + k * duree).toFixed(3)}s">${perso}</g>`;
    for (let k = 0; k < n; k++) trajet += `Q${X + 26} ${un((y(b.depart + sens * k) + y(b.depart + sens * (k + 1))) / 2)} ${X + 8} ${un(y(b.depart + sens * (k + 1)))}`;
    return {
      perso: `<g transform="translate(0 ${un(y(b.depart))})">${perso}</g>`,
      trajet: `<path class="st-trajet" style="--dur:${+(n * duree).toFixed(2)}s" d="${trajet}" pathLength="1"/>`,
      coffres: (q.coffres || [q.rep]).map((c, k) => coffre(X + COFFRE, y(c), c === q.rep, +(fin + (c === q.rep ? 0 : .08 * (k + 1))).toFixed(2))).join(''),
    };
  }
  function feter(q) {
    const v = victoire(q), svg = $('#exercice .sentier');
    svg.classList.add('gagne');
    $$('#exercice .st-bouge').forEach(g => { g.style.display = 'none'; });
    svg.insertAdjacentHTML('beforeend', v.trajet + v.coffres + v.perso);
  }

  function placer(n) {
    const { q, busy } = etat(), b = bornes(q);
    n = Math.max(b.min, Math.min(b.max, n));
    if (busy || n === pos) return;
    pos = n;
    Sound.pop(2);
    $('#check-btn').classList.add('ready');
    dessiner();
  }
  function dessiner() {
    const y = yJeu(pos, bornes(etat().q));
    $$('#exercice .st-bouge').forEach(g => { g.style.transform = `translateY(${y}px)`; });
    $('#exercice .st-valeur').textContent = montre ? nb(pos) : '';
  }

  function glisser(ev) {
    if (etat().busy || !ev.isPrimary) return;
    Sound.init();
    const svg = ev.currentTarget, b = bornes(etat().q);
    const y = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()).y;
    const cran = (yJeu(b.min, b) - yJeu(b.max, b)) / (b.max - b.min);
    // attrapée par le chapeau, l'exploratrice ne saute pas : on garde l'écart avec ses pieds
    const ecart = ev.target.closest('.st-perso') ? y(ev) - yJeu(pos, b) : 0;
    const suivre = e => placer(Math.round(b.max - (y(e) - ecart - HAUT) / cran));
    const lacher = () => {
      svg.removeEventListener('pointermove', suivre);
      svg.removeEventListener('pointerup', lacher);
      svg.removeEventListener('pointercancel', lacher);
    };
    svg.setPointerCapture(ev.pointerId);
    svg.addEventListener('pointermove', suivre);
    svg.addEventListener('pointerup', lacher);
    svg.addEventListener('pointercancel', lacher);
    suivre(ev);
  }

  document.addEventListener('keydown', e => {
    const sens = { ArrowUp: 1, ArrowDown: -1 }[e.key];
    if (!sens || !$('#exercice .sentier') || $('#screen-game').hidden || $$('.modal, #tuto').some(m => !m.hidden)) return;
    e.preventDefault();
    Sound.init();
    placer(pos + sens);
  });

  const calcul = q => `${nb(bornes(q).depart)} + ${terme(q.pas)}`;
  const reponse = q => (q.mode === 'calcul' ? calcul(q) + ' = ' : '') + `<span class="c">${nb(q.rep)}</span>`;

  return {
    icone: '🧗',
    label: () => '🧗 Suis le sentier',
    build(zone, q) {
      pos = bornes(q).depart;
      montre = false;
      zone.innerHTML = `<div class="choix-texte sentier-texte">${q.texte}</div>
        <svg class="sentier" viewBox="0 0 ${L} ${H}" role="img" aria-label="Sentier gradué : flèches haut et bas pour déplacer l'exploratrice">
          ${decor(q)}
          <g class="st-bouge"><path class="st-ici" d="M${X - 13} 0h42"/></g>
          <g class="st-bouge st-perso"><g transform="translate(${X + 34} 1)"><rect x="-20" y="-42" width="40" height="46" fill="transparent"/>${PERSO}</g>
            <text class="st-valeur" x="${X + 52}" y="-18"></text></g>
        </svg>`;
      $('.sentier', zone).addEventListener('pointerdown', glisser);
      dessiner();
    },
    check() {
      const { q } = etat();
      if (pos === q.rep) { feter(q); return { ok: true, msg: 'Oui, tu es arrivée au bon endroit\u00a0!\u00a0🎉' }; }
      if (pos === bornes(q).depart) return { ok: false, neutre: true, msg: 'Déplace d\'abord l\'exploratrice, puis touche <b>✓</b>.' };
      $('#check-btn').classList.remove('ready');
      shake($('#exercice .sentier'));
      return { ok: false, msg: `Pas tout à fait ! Tu es <b>trop ${pos > q.rep ? 'haut' : 'bas'}</b> sur le sentier.` };
    },
    rappel: q => q.rappel,
    hint(step) {
      const { indices } = etat().q;
      montre = true;
      dessiner();
      return indices[Math.min(step, indices.length - 1)] + ' Je t\'affiche aussi où tu es.';
    },
    winText: reponse,
    // le même décor, cadré sur la partie du sentier qui sert : les sauts et le coffre s'y rejouent
    winScene(q) {
      const b = bornes(q), v = victoire(q), niveaux = [b.depart, q.rep, 0, ...(q.coffres || [])];
      let haut = yJeu(Math.max(...niveaux), b) - 46, bas = yJeu(Math.min(...niveaux), b) + 16;
      if (bas - haut < 170) { const plus = (170 - bas + haut) / 2; haut -= plus; bas += plus; }
      // aucun nombre coupé par le bord du cadre
      for (let n = b.min; n <= b.max; n += 5) {
        if (Math.abs(yJeu(n, b) - haut) < 12) haut = yJeu(n, b) - 12;
        if (Math.abs(yJeu(n, b) - bas) < 12) bas = yJeu(n, b) + 12;
      }
      const hh = Math.min(H, bas - haut);
      haut = Math.max(0, Math.min(haut, H - hh));
      return `<div class="scene choix-scene"><svg class="dessin sentier-mini gagne" viewBox="0 ${un(haut)} ${L} ${un(hh)}" aria-hidden="true">${decor(q)}${v.trajet}${v.coffres}${v.perso}</svg></div>`;
    },
    tuto: [['#exercice .sentier', 'Le <b>0</b> est l\'entrée de la grotte. <b>Fais glisser</b> l\'exploratrice, ou touche un cran du sentier.']],
    verifie(q) {
      const { min, max, depart } = bornes(q), dedans = n => Number.isInteger(n) && n >= min && n <= max;
      if (q.mode !== 'placer' && q.mode !== 'calcul') return 'mode inconnu';
      if (!Number.isInteger(min) || !Number.isInteger(max) || min >= max || !dedans(0)) return 'les bornes doivent être entières et entourer 0';
      if (!dedans(depart) || !dedans(q.rep)) return 'le départ ou la réponse est hors du sentier';
      if (q.mode === 'calcul' && depart + q.pas !== q.rep) return 'départ + pas ne donne pas la réponse';
      if (depart === q.rep) return 'l\'exploratrice est déjà arrivée';
      if (q.coffres && !(q.coffres.every(dedans) && q.coffres.includes(q.rep))) return 'les coffres doivent être sur le sentier, dont un à la réponse';
      if (!q.rappel || !q.indices || !q.indices.length) return 'il manque le rappel ou un indice';
      return null;
    },
  };
};
