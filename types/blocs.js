/* Type « blocs » : une grille, Pépite et un programme en blocs. ✓ lance Pépite, qui l'exécute case par case.
   { id, type: 'blocs', mode: 'ranger' | 'prevoir' | 'regler', name, texte, l: 6, h: 6,
     depart: [0, 1, 'droite'], rochers: [[2, 4]], tresor: [2, 4],
     reserve: [['avance', 3], ['droite'], ['repete', 4]],               // ranger : on touche les blocs dans l'ordre
     programme: [['repete', '?', [['avance', 2]]]], debut: [1],          // regler : on change les '?', debut est affiché au départ
     programme: [['avance', 3], ['droite']], pieges: { '6;1': '<message>' },   // prevoir : on touche la case d'arrivée
     decor: '<nom, dans DESSINS>', indices: […], rappel: { t, x, h }, fact }
   Une seule règle : Pépite s'arrête sur le X, sans choc. Tout programme qui y arrive est juste.
   L'exécution, la recherche des programmes justes et l'écriture des blocs sont dans programme.js (window.blocs). */
window.TYPES.blocs = ({ $, $$, Sound, shake, sleep, etat }) => {
  const { blocs, SAISIE, DESSINS } = window, { simule, regle, solutions, repere, mots, ICONES, PEPITE, prog, REGARDS } = blocs;
  const CASE = 250, TOUR = 300, CHOC = 420, RESTE = 1000;      // les durées, en millisecondes
  const calme = matchMedia('(prefers-reduced-motion: reduce)');
  // suite : le programme rangé, [{ k, dans, ferme }] ; k : la place dans la réserve ; dans : le contenu d'une boucle
  let suite, nombres, choisi, choix, essais, course, joue;
  const VERS = { haut: 'le haut', droite: 'la droite', bas: 'le bas', gauche: 'la gauche' };
  const cle = p => p.join(';'), lieu = (x, y) => `colonne ${x + 1}, ligne ${y + 1}`;
  const enMots = b => mots(b).join(' ').replace(/\u00a0/g, ' '), boucle = () => suite.find(i => i.dans);
  const dire = t => { $('#exercice .bc-dit').textContent = t; };

  /* ---------- le dessin ---------- */
  const pierre = (x, y, k, crabe) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="15" rx="19" ry="6" fill="#5a3410" opacity=".25"/>
    ${crabe ? `<g class="bc-crabe" style="--k:${k}"><path d="M-11 -13Q-18 -17 -14 -23M11 -13Q18 -17 14 -23" stroke="#d8432c" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="-14" cy="-22" r="4" fill="#f0573f"/><circle cx="14" cy="-22" r="4" fill="#f0573f"/><ellipse cy="-10" rx="11" ry="8" fill="#f0573f"/><path d="M-4 -16V-20M4 -16V-20" stroke="#d8432c" stroke-width="2"/><circle cx="-4" cy="-20" r="2.6" fill="#fff"/><circle cx="4" cy="-20" r="2.6" fill="#fff"/><circle cx="-4" cy="-20" r="1.3" fill="#3a1d4d"/><circle cx="4" cy="-20" r="1.3" fill="#3a1d4d"/></g>` : ''}
    <path d="M-18 12Q-21 -4 -9 -11Q2 -17 11 -9Q21 -1 18 12Q0 20 -18 12Z" fill="#8c8798" stroke="#5d586b" stroke-width="2" stroke-linejoin="round"/><path d="M-12 -4Q-5 -12 5 -9Q-1 -5 -3 2Q-9 3 -12 -4Z" fill="#c3bfce"/><path d="M4 11Q7 3 15 2" stroke="#5d586b" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-17 11Q-12 5 -7 12Q-2 6 3 14Q-8 17 -17 11Z" fill="#6ba257"/></g>`;
  const X = 'M-11 -11L11 11M11 -11L-11 11';
  const gemme = (x, y, c, k) => `<g class="bc-gemme" style="--x:${x}px;--y:${y}px;--k:${k}"><path d="M-6 -2.5L-3.5 -6H3.5L6 -2.5L0 6Z" fill="${c}" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></g>`;
  const GEMMES = [[-26, -20, '#ff3d62'], [26, -22, '#2f86e0'], [-32, 6, '#12b76a'], [32, 4, '#a855f7'], [-15, -40, '#ffb703'], [17, -42, '#ff6fb5']];

  // la plage au pied du phare : la mer dans le bandeau, le sable sous la grille. Le phare s'allume à la victoire
  function plage({ largeur: L, hauteur: H, haut, px, py }, q) {
    const occupe = [q.depart, q.tresor, ...(q.rochers || [])].filter(Boolean).map(([x, y]) => `${x};${y}`), objets = [];
    for (let y = 0; y < q.h; y++) for (let x = 0; x < q.l; x++) if ((x * 7 + y * 5 + 3) % 13 === 0 && !occupe.includes(`${x};${y}`)) objets.push([x, y]);
    const vague = y => `M-40 ${y}${'q10 -6 20 0t20 0'.repeat(Math.ceil(L / 40) + 2)}`;
    return `<path d="M0 0H${L}V${H}H0Z" fill="#f8dfa2"/><path d="M0 0H${L}V${haut - 6}H0Z" fill="#c5ecfb"/>
      <path class="bc-soleil" d="M${L * .56} 3l2.5 5.5l5.5 -2l-2 5.5l5.5 2.5l-5.5 2.5l2 5.5l-5.5 -2l-2.5 5.5l-2.5 -5.5l-5.5 2l2 -5.5l-5.5 -2.5l5.5 -2.5l-2 -5.5l5.5 2Z" fill="#ffd23f"/>
      <path d="M0 17H${L}V${haut - 5}H0Z" fill="#52b9de"/><g class="bc-vagues"><path d="${vague(22)}" stroke="#a9e3f5" stroke-width="2" fill="none"/></g>
      <g transform="translate(${L * .32} 20)"><g class="bc-bateau"><path d="M-12 0H12L8 7H-8Z" fill="#c23b2e"/><path d="M0 -1V-17" stroke="#6b3d1c" stroke-width="2"/><path d="M2 -17Q12 -10 11 -3H2Z" fill="#fff"/><path d="M-2 -13L-9 -3H-2Z" fill="#ffe1ec"/></g></g>
      <g class="bc-vagues bc-lentes"><path d="${vague(haut - 6)}V${haut + 2}H-40Z" fill="#fffaf0"/><path d="${vague(haut - 3)}V${haut + 4}H-40Z" fill="#f8dfa2"/></g>
      <path class="ds-apres bc-rayon" d="M${L - 26} 9L${L - 26 - H * 1.2} ${9 - H * .16}V${9 + H * .16}Z" fill="#fff29a" fill-opacity=".5"/><g transform="translate(${L - 26} ${haut - 3})"><path d="M-19 2Q-15 -7 0 -7Q16 -7 19 2Z" fill="#9b958a"/><path d="M-7 -4L-4.5 -21H4.5L7 -4Z" fill="#fff" stroke="#6b3d1c" stroke-width="1.2"/><path d="M-6 -10H6L5.3 -15H-5.300Z" fill="#ff5a4f"/><rect x="-4" y="-28" width="8" height="7" fill="#7d8b98" stroke="#6b3d1c" stroke-width="1.2"/><rect class="ds-apres" x="-4" y="-28" width="8" height="7" fill="#ffe56b" stroke="#6b3d1c" stroke-width="1.2"/><path d="M-6 -28Q0 -35 6 -28Z" fill="#ff5a4f" stroke="#6b3d1c" stroke-width="1.2"/></g>
      ${objets.map(([x, y], k) => `<g transform="translate(${px(x) + 13} ${py(y) + 13}) rotate(${k * 47 % 60 - 30})" opacity=".8">${k % 2 ? '<path d="M0 -7L2 -2L7 -2L3 1.5L4.5 7L0 4L-4.5 7L-3 1.5L-7 -2L-2 -2Z" fill="#ff9d6b" stroke="#d9713e" stroke-width="1" stroke-linejoin="round"/>' : '<path d="M0 6L-7 -1Q-5 -7 0 -7Q5 -7 7 -1Z" fill="#ffd9e8" stroke="#d98aa9" stroke-width="1"/><path d="M0 5L-3.5 -4M0 5V-6M0 5L3.5 -4" stroke="#d98aa9" stroke-width="1"/>'}</g>`).join('')}`;
  }
  // les empreintes d'un trajet : une paire à chaque passage d'une case à la suivante
  function empreintes(q, pas) {
    const { px, py } = repere(q);
    let [x, y] = q.depart;
    return pas.map(p => {
      if (p.choc || (p.x === x && p.y === y)) return '<g></g>';
      const t = `<g transform="translate(${(px(x) + px(p.x)) / 2} ${(py(y) + py(p.y)) / 2}) rotate(${p.angle})"><path d="M-24 0H24"/><ellipse cx="-5" cy="-5" rx="5" ry="3"/><ellipse cx="6" cy="5" rx="5" ry="3"/></g>`;
      x = p.x; y = p.y;
      return t;
    }).join('');
  }
  const place = (r, x, y) => `translate(${r.px(x)}px, ${r.py(y)}px)`;
  // fin : le trajet déjà fait, pour la fenêtre de victoire
  function grille(q, fin) {
    const r = repere(q), { pas, marge, haut, largeur, hauteur, px, py } = r, { x, y } = fin || { x: q.depart[0], y: q.depart[1] };
    const cases = [...Array(q.l * q.h)].map((_, k) => [k % q.l, k / q.l | 0]);
    const decor = q.decor ? [DESSINS.table[q.decor][1](r, q)].flat() : [], habille = t => t ? `<g class="dessin ds-${q.decor}">${t}</g>` : '';
    const angle = fin && fin.pas.length ? fin.pas[fin.pas.length - 1].angle : (REGARDS.indexOf(q.depart[2]) - 1) * 90;
    return `<svg class="bc-dessin${q.decor ? ` bc-${q.decor}` : ''}" viewBox="0 0 ${largeur} ${hauteur}" aria-hidden="true">${decor.length > 1 ? habille(decor[0]) : plage(r, q)}
      <path class="bc-cases" d="${cases.filter(([a, b]) => (a + b) % 2).map(([a, b]) => `M${marge + a * pas} ${haut + b * pas}h${pas}v${pas}h${-pas}Z`).join('')}"/>
      <path class="bc-lignes" d="${[...Array(q.l + 1)].map((_, k) => `M${marge + k * pas} ${haut}V${haut + q.h * pas}`).join('')}${[...Array(q.h + 1)].map((_, k) => `M${marge} ${haut + k * pas}H${marge + q.l * pas}`).join('')}"/>
      ${decor.length === 1 ? habille(decor[0]) : ''}<g class="bc-but"></g><g class="bc-traces">${fin ? empreintes(q, fin.pas) : ''}</g>
      ${q.tresor ? `<g transform="translate(${px(q.tresor[0])} ${py(q.tresor[1])})"><g class="bc-x"><path d="${X}"/><path d="${X}"/></g></g>` : ''}
      ${(q.rochers || []).map(([a, b], k) => pierre(px(a), py(b), k, k % 2 === 0)).join('')}${habille(decor[1])}
      <g class="bc-pepite" style="transform:${place(r, x, y)}"><g class="bc-tourne" style="transform:rotate(${angle}deg)"><g class="bc-corps">${PEPITE}</g></g><g class="bc-etoiles">${[[-14, -20], [2, -26], [17, -18]].map(([a, b], k) => `<path style="--k:${k}" d="M${a} ${b - 6}l1.6 4.4l4.4 1.6l-4.4 1.6l-1.6 4.4l-1.6 -4.4l-4.4 -1.6l4.4 -1.600Z"/>`).join('')}</g></g>
      <g class="bc-gemmes" transform="translate(${px(x)} ${py(y)})">${q.tresor ? `<g class="bc-coffre">${DESSINS.aides.coffre(0, -18, .62)}</g>` : ''}${GEMMES.map((g, k) => gemme(...g, k)).join('')}</g></svg>`;
  }
  const litGrille = q => `Grille de ${q.l} colonnes et ${q.h} lignes. Pépite est ${lieu(...q.depart)}, et regarde vers ${VERS[q.depart[2]]}.${q.tresor ? ` Le X est ${lieu(...q.tresor)}.` : ''}${(q.rochers || []).length ? ` Rochers : ${q.rochers.map(([x, y]) => lieu(x, y)).join(' ; ')}.` : ''}`;

  /* ---------- les blocs ---------- */
  const contenu = b => `${ICONES[b[0]]}<span class="bc-mots"><span>${mots(b)[0]}</span> <span>${mots(b)[1]}</span></span>`;
  // un bloc du programme. place : [2], ou [0, 1] dans une boucle ; no : son numéro, dans l'ordre de lecture
  const CORBEILLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8.5L7 19.5H17L18 8.5M4.5 7H19.5M9.5 7V4.5H14.5V7M10 11V16.5M14 11V16.5"/></svg>';
  const numero = no => `<i class="bc-no">${no}</i>`;
  // le programme en cours : avec les nombres réglés, ou avec les blocs rangés
  function actuel() {
    const { q } = etat();
    if (q.mode === 'prevoir') return q.programme;
    if (q.mode === 'regler') return regle(q.programme, nombres);
    return suite.map(({ k, dans }) => dans ? ['repete', q.reserve[k][1], dans.map(i => q.reserve[i])] : q.reserve[k]);
  }
  // la place de chaque bloc, dans l'ordre de lecture : [[0], [0, 0], [0, 1], [1]]
  const places = p => p.flatMap(([, , dans], i) => [[i], ...(dans || []).map((_, j) => [i, j])]);

  function ecrireRanger() {
    const { q } = etat(), pris = suite.flatMap(i => [i.k, ...(i.dans || [])]), b = boucle(), ordre = places(actuel()).map(String);
    const bouton = (k, ou) => `<button class="bc-bloc bc-${q.reserve[k][0]}" data-place="${ou}" title="Enlever ce bloc" aria-label="Bloc ${ordre.indexOf(String(ou)) + 1} : ${enMots(q.reserve[k])}. Enlever.">${numero(ordre.indexOf(String(ou)) + 1)}${contenu(q.reserve[k])}</button>`;
    $('#exercice .bc-reserve').innerHTML = q.reserve.map((r, k) => `<button class="bc-bloc bc-${r[0]}${pris.includes(k) ? ' pris' : ''}" data-k="${k}" ${pris.includes(k) ? 'disabled' : ''} title="Ajouter (touche ${k + 1})" aria-label="${enMots(r)}. Ajouter.">${contenu(r)}</button>`).join('');
    $('#exercice .bc-programme').innerHTML = suite.map(({ k, dans, ferme }, i) => dans ? `<div class="bc-boucle${ferme ? '' : ' ouverte'}" role="group" aria-label="Boucle : ${enMots(q.reserve[k])}">
        <span class="bc-tete"><button class="bc-bloc bc-repete" data-place="${i}" title="${ferme ? 'Rouvrir la boucle' : 'La boucle est ouverte'}" aria-label="Bloc ${ordre.indexOf(String(i)) + 1} : ${enMots(q.reserve[k])}. Boucle ${ferme ? 'fermée. Rouvrir.' : 'ouverte.'}">${numero(ordre.indexOf(String(i)) + 1)}${contenu(q.reserve[k])}</button><button class="bc-oter" title="Enlever la boucle et ses blocs" aria-label="Enlever la boucle et ses blocs">${CORBEILLE}</button></span>
        ${dans.map((n, j) => bouton(n, [i, j])).join('')}${ferme ? '' : dans.length ? '<button class="bc-fermer" title="Fermer la boucle (touche F)">Fermer la boucle</button>' : '<span class="bc-vide">Les blocs suivants vont ici.</span>'}</div>` : bouton(k, [i])).join('')
      || '<span class="bc-vide">Ton programme s\'écrit ici.</span>';
    $('#exercice .bc-programme').classList.toggle('dans-boucle', !!b && !b.ferme);
  }
  function ecrireFixe(q) {
    const ordre = places(q.programme).map(String);
    let rang = 0;
    const bloc = (b, ou) => {
      const no = numero(ordre.indexOf(String(ou)) + 1), [debut, fin] = mots(b);
      if (b[1] !== '?') return `<div class="bc-bloc bc-${b[0]}" data-place="${ou}">${no}${contenu(b)}</div>`;
      const n = rang++, quoi = b[0] === 'repete' ? 'le nombre de répétitions' : `le nombre du bloc ${ordre.indexOf(String(ou)) + 1}`;
      return `<div class="bc-bloc bc-${b[0]} bc-reglage" data-place="${ou}">${no}${ICONES[b[0]]}<span>${debut}${b[0] === 'avance' ? ' de' : ''}</span>
        <span class="bc-molette" role="group" aria-label="Régler ${quoi}"><button class="bc-pas garde-focus entree-valide" data-n="${n}" data-de="-1" aria-label="Moins">−</button><output aria-live="polite">${nombres[n]}</output><button class="bc-pas garde-focus entree-valide" data-n="${n}" data-de="1" aria-label="Plus">+</button></span>${b[0] === 'repete' ? `<span>${fin.split('\u00a0')[1]}</span>` : ''}</div>`;
    };
    return q.programme.map((b, i) => b[0] === 'repete' ? `<div class="bc-boucle"><span class="bc-tete">${bloc(b, [i])}</span>${b[2].map((c, j) => bloc(c, [i, j])).join('')}</div>` : bloc(b, [i])).join('');
  }

  /* ---------- l'exécution ----------
     « course » est le trajet en cours. Chaque attente vérifie qu'il est toujours le dernier et que la joueuse est encore là :
     sinon tout s'arrête, sans bruit. */
  const bloc = ou => $(`#exercice .bc-programme [data-place="${ou}"]`);
  const encore = c => course === c && etat() === c.partie;
  function attendre(c, ms) {
    if (c.vite) return Promise.resolve(encore(c));
    return Promise.race([sleep(ms), new Promise(r => { c.reveil = r; })]).then(() => encore(c));
  }
  function passer() { if (course && course.enMarche) { course.vite = true; course.reveil(); } }
  function poser({ x, y, angle }, ms = 0) {
    const p = $('#exercice .bc-pepite'), t = $('#exercice .bc-tourne');
    [p, t].forEach(e => { e.style.transition = ms ? `transform ${ms}ms ${e === t ? 'ease-in-out' : 'linear'}` : 'none'; });
    p.style.transform = place(repere(etat().q), x, y);
    t.style.transform = `rotate(${angle}deg)`;
  }
  const audepart = q => ({ x: q.depart[0], y: q.depart[1], angle: (REGARDS.indexOf(q.depart[2]) - 1) * 90 });
  function eteindre() {
    $$('#exercice .bc-actif').forEach(e => e.classList.remove('bc-actif'));
    $$('#exercice .bc-repete[data-fin]').forEach(e => { [...$$('.bc-mots > span', e)].forEach((s, k) => { s.innerHTML = e.dataset.fin.split('|')[k]; }); delete e.dataset.fin; });
    $$('#exercice .bc-tours').forEach(e => e.remove());
  }
  // tout s'arrête, Pépite est au départ, plus rien n'est rouge
  function arreter() {
    const { q } = etat(), cadre = $('#exercice .bc-cadre');
    course = null;
    cadre.classList.remove('marche', 'cogne', 'part', 'faux');
    eteindre();
    $$('#exercice .bc-rouge').forEach(e => e.classList.remove('bc-rouge'));
    $('.bc-traces', cadre).innerHTML = '';
    poser(audepart(q));
  }
  function allumer(p, programme) {
    eteindre();
    const e = bloc(p.bloc), tete = p.bloc.length > 1 && bloc([p.bloc[0]]);
    if (e) e.classList.add('bc-actif');
    if (!tete) return;
    const sur = programme[p.bloc[0]][1], noms = $$('.bc-mots > span', tete);
    tete.classList.add('bc-actif');
    if (noms.length) {
      tete.dataset.fin = noms.map(s => s.innerHTML).join('|');
      noms[0].textContent = `tour\u00a0${p.tour}`;
      noms[1].textContent = `sur\u00a0${sur}`;
    } else tete.insertAdjacentHTML('beforeend', `<b class="bc-tours">tour\u00a0${p.tour} sur\u00a0${sur}</b>`);
  }
  // → le résultat de simule, ou null si le trajet a été abandonné. essai : seulement les pas gardés par ce filtre
  async function courir(programme, garde = null) {
    const c = { partie: etat(), enMarche: true, vite: false, reveil: () => {} }, { q } = c.partie, cadre = $('#exercice .bc-cadre'), sim = simule(q, programme);
    const pas = garde ? sim.pas.filter(garde) : sim.pas;
    arreter();
    course = c;
    void cadre.offsetWidth;
    cadre.classList.add('marche');
    $('.bc-traces', cadre).innerHTML = empreintes(q, pas).replace(/<g/g, '<g class="cache"');
    const traces = [...$('.bc-traces', cadre).children];
    if (!await attendre(c, 200)) return null;
    for (let k = 0; k < pas.length; k++) {
      const p = pas[k], neuf = !k || pas[k - 1].fois !== p.fois, fini = !pas[k + 1] || pas[k + 1].fois !== p.fois;
      const instruction = p.bloc.length > 1 ? programme[p.bloc[0]][2][p.bloc[1]] : programme[p.bloc[0]], tourne = instruction[0] !== 'avance';
      if (neuf && !c.vite) {
        allumer(p, programme);
        const d = pas.filter(o => o.fois === p.fois).pop();
        dire(`${p.tour ? `Tour ${p.tour}, ` : ''}${enMots(instruction)} : ${d.choc ? 'Pépite se cogne' : tourne ? `elle regarde vers ${VERS[d.regard]}` : lieu(d.x, d.y)}.`);
      }
      traces[k].classList.remove('cache');
      if (c.vite || (calme.matches && !fini)) continue;
      if (p.choc) {
        cadre.classList.add('cogne');
        Sound.tone(150, { dur: .16, type: 'square', vol: .07, to: 80 });
      } else {
        poser(p, calme.matches ? 0 : tourne ? TOUR : CASE);
        if (tourne) Sound.tone(420, { dur: .12, type: 'triangle', vol: .08, to: instruction[0] === 'droite' ? 620 : 300 });
        else Sound.tone(k % 2 ? 560 : 500, { dur: .06, type: 'triangle', vol: .1 });
      }
      if (!await attendre(c, calme.matches ? 450 : p.choc ? CHOC : tourne ? TOUR : CASE)) return null;
    }
    c.enMarche = false;
    cadre.classList.remove('marche');
    if (pas.length) {
      const d = pas[pas.length - 1];
      poser(d);
      if (c.vite) allumer(d, programme);
      cadre.classList.toggle('cogne', !!d.choc);
    }
    return sim;
  }
  // elle reste une seconde là où elle s'est arrêtée, puis revient au départ ; ses empreintes restent
  async function revenir() {
    const c = course, cadre = $('#exercice .bc-cadre');
    c.vite = false;
    if (!await attendre(c, RESTE)) return;
    cadre.classList.add('part');
    if (!await attendre(c, 220)) return;
    cadre.classList.remove('part', 'cogne');
    eteindre();
    poser(audepart(c.partie.q));
  }

  /* ---------- les gestes ---------- */
  const marque = () => etat().q.mode === 'prevoir' ? cle(choix) : JSON.stringify(actuel());
  function pret() {
    const { q } = etat(), b = q.mode === 'ranger' && boucle();
    const plein = q.mode === 'prevoir' ? !!choix : q.mode === 'regler' || (suite.length > 0 && !(b && !b.dans.length));
    $('#check-btn').classList.toggle('ready', plein && !essais.has(marque()));
  }
  // un geste sur le programme : Pépite revient au départ
  function changer(faire, son) {
    if (etat().busy) return;
    Sound.init();
    arreter();
    faire();
    son();
    pret();
  }
  // après un geste au clavier, le focus reste près de l'endroit où il était
  function garderFocus(ev, ...ou) {
    if (ev && !ev.detail) { const e = ou.map(s => $(`#exercice ${s}`)).find(Boolean) || $('#check-btn'); e.focus({ preventScroll: true }); }
  }
  function ajouter(k, ev) {
    const { q } = etat(), b = boucle();
    if (!q.reserve[k] || suite.some(i => i.k === k || (i.dans || []).includes(k))) { if (!etat().busy) Sound.nope(); return; }
    changer(() => {
      if (q.reserve[k][0] === 'repete') suite.push({ k, dans: [], ferme: false });
      else if (b && !b.ferme) b.dans.push(k);
      else suite.push({ k });
      ecrireRanger();
      dire(`${enMots(q.reserve[k])}, ajouté${b && !b.ferme ? ' dans la boucle' : ''}.`);
      garderFocus(ev, `.bc-reserve [data-k="${k}"] ~ :not([disabled])`, '.bc-reserve :not([disabled])', '.bc-fermer');
    }, () => Sound.pop(2 + places(actuel()).length % 5));
  }
  function enlever(ou, ev) {
    changer(() => {
      const [i, j] = ou, item = suite[i];
      if (j === undefined) suite.splice(i, 1);
      else { item.dans.splice(j, 1); if (!item.dans.length) item.ferme = false; }
      ecrireRanger();
      dire('Bloc enlevé.');
      garderFocus(ev, `.bc-programme [data-place="${ou}"]`, '.bc-programme button', '.bc-reserve :not([disabled])');
    }, () => Sound.unpop());
  }
  function enleverDernier() {
    const i = suite.length - 1;
    if (i < 0) { if (!etat().busy) Sound.nope(); return; }
    const { dans } = suite[i];
    enlever(dans && dans.length ? [i, dans.length - 1] : [i]);
  }
  function fermer(oui, ev) {
    const b = boucle();
    if (!b || b.ferme === oui || (oui && !b.dans.length)) return;
    changer(() => {
      b.ferme = oui;
      ecrireRanger();
      dire(oui ? 'Boucle fermée.' : 'Boucle ouverte.');
      garderFocus(ev, '.bc-reserve :not([disabled])', '.bc-repete');
    }, () => Sound.click());
  }
  function toucherProgramme(ev) {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.matches('.bc-oter')) enlever([suite.indexOf(boucle())], ev);
    else if (b.matches('.bc-fermer')) fermer(true, ev);
    else if (b.matches('.bc-repete')) fermer(false, ev);
    else enlever(b.dataset.place.split(',').map(Number), ev);
  }
  function regler(n, valeur) {
    if (etat().busy) return;
    choisi = n;
    if (valeur < 1 || valeur > 9) { Sound.init(); Sound.nope(); return; }
    if (valeur === nombres[n]) return;
    changer(() => { nombres[n] = valeur; afficherNombres(); }, () => Sound.pop(1 + valeur / 2));
  }
  function afficherNombres() {
    $$('#exercice .bc-molette').forEach((m, n) => {
      $('output', m).textContent = nombres[n];
      $$('.bc-pas', m).forEach(b => b.setAttribute('aria-disabled', nombres[n] + +b.dataset.de < 1 || nombres[n] + +b.dataset.de > 9));
    });
  }
  const estRocher = (q, x, y) => (q.rochers || []).some(r => r[0] === x && r[1] === y);
  function choisir(x, y) {
    const { q, busy } = etat();
    if (busy || (choix && choix[0] === x && choix[1] === y)) return;
    Sound.init();
    Sound.pop(2);
    arreter();
    choix = [x, y];
    // une seule case s'atteint avec Tab ; les flèches vont aux autres. Sur la case choisie, Entrée valide
    $$('#exercice .bc-case').forEach(b => { const ici = b.dataset.c === cle(choix); b.setAttribute('aria-pressed', ici); b.classList.toggle('entree-valide', ici); b.tabIndex = ici ? 0 : -1; });
    $('#exercice .bc-cadre').classList.toggle('faux', essais.has(cle(choix)));
    pret();
    return q;
  }
  function fleche(dx, dy) {
    const { q, busy } = etat();
    if (busy) return;
    let [x, y] = choix || q.depart;
    if (choix) do { x += dx; y += dy; } while (estRocher(q, x, y));
    if (x < 0 || y < 0 || x >= q.l || y >= q.h) return;
    choisir(x, y);
    $(`#exercice .bc-case[data-c="${cle(choix)}"]`).focus({ preventScroll: true });
  }
  const SENS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  SAISIE.clavier({
    $,
    actif: () => etat() && etat().q.type === 'blocs' && !$('#screen-game').hidden,
    geste(key) {
      const { mode } = etat().q, sens = SENS[key], n = /^[1-9]$/.test(key) ? +key : 0;
      if (course && course.enMarche && etat().busy) return key === ' ' || key === 'Escape' ? passer : null;
      if (mode === 'prevoir') return sens && (() => fleche(...sens));
      if (mode === 'regler') {
        if (n) return () => regler(choisi, n);
        if (sens && sens[1]) return () => regler(choisi, nombres[choisi] - sens[1]);
        return sens && (() => { const b = $$('#exercice .bc-pas[data-de="1"]'); choisi = (choisi + sens[0] + b.length) % b.length; b[choisi].focus({ preventScroll: true }); });
      }
      if (n) return () => ajouter(n - 1);
      if (key === 'Backspace') return enleverDernier;
      return /^f$/i.test(key) ? () => fermer(true) : null;
    },
  });

  /* ---------- le verdict ---------- */
  async function lancer(programme) {
    const { q } = etat(), prevoir = q.mode === 'prevoir', sim = await courir(programme);
    if (!sim) return { ok: false, neutre: true, msg: '' };      // la joueuse est partie : le moteur ignore ce résultat
    const cadre = $('#exercice .bc-cadre');
    if (prevoir || sim.reussi) {
      eteindre();
      joue = programme;
      const { px, py } = repere(q);
      $('.bc-gemmes', cadre).setAttribute('transform', `translate(${px(sim.x)} ${py(sim.y)})`);
      cadre.classList.add('gagne');
      $$('.dessin', cadre).forEach(d => d.classList.add('gagne'));
      return { ok: true, msg: prevoir ? 'Oui, bien prévu\u00a0!\u00a0🎉' : 'Oui, ton programme marche\u00a0!\u00a0🎉' };
    }
    if (sim.choc) bloc(sim.choc).classList.add('bc-rouge');
    revenir();
    if (sim.choc) return { ok: false, msg: `Aïe\u00a0! Pépite se cogne pendant le bloc\u00a0${places(programme).map(String).indexOf(String(sim.choc)) + 1}.` };
    if (sim.passe) return { ok: false, msg: 'Pépite est passée sur le X, mais elle a continué.' };
    return { ok: false, msg: q.mode === 'regler' ? 'Pépite s\'est arrêtée ailleurs. Change un nombre.' : 'Pépite s\'est arrêtée ailleurs. Change un bloc.' };
  }

  const tuto = {
    'coach-algo-5e-01': [
      { sel: '#exercice .bc-cadre', get txt() { return `Pépite regarde vers <b>${VERS[etat().q.depart[2]]}</b>. Elle doit rejoindre le <b>X</b>.`; } },
      ['#exercice .bc-reserve', 'Touche un bloc pour l\'<b>ajouter</b> à ton programme.'],
      ['#exercice .bc-programme', 'Touche un bloc ici pour l\'<b>enlever</b>.'],
      ['#check-btn', 'Touche <b>✓</b> pour lancer Pépite.'],
    ],
    'coach-algo-5e-05': [['#exercice .bc-cadre', 'Touche la <b>case</b> où Pépite s\'arrêtera.']],
    'coach-algo-5e-07': [['#exercice .bc-molette', 'Change le nombre avec <b>−</b> et <b>+</b>.']],
    'coach-algo-5e-11': [['#exercice .bc-reserve .bc-repete', 'Touche <b>répéter</b>\u00a0: les blocs suivants iront <b>dans la boucle</b>. Ferme-la quand elle est complète.']],
  };

  /* ---------- contrôler une question ---------- */
  const entier = n => Number.isInteger(n) && n >= 1 && n <= 9;
  // → un message si une liste d'instructions est mal écrite. inconnu : un '?' est permis ; reserve : une boucle s'y écrit sans contenu
  function verifieListe(liste, { inconnu, reserve }, dedans) {
    if (!Array.isArray(liste) || !liste.length) return 'le programme est vide';
    for (const b of liste) {
      const [nom, n, dans] = Array.isArray(b) ? b : [], attendu = { avance: 2, droite: 1, gauche: 1, repete: reserve ? 2 : 3 }[nom];
      if (!attendu) return `bloc inconnu « ${nom === undefined ? b : nom} »`;
      if (nom === 'repete' && dedans) return 'une boucle est dans une boucle';
      if (b.length !== attendu) return `bloc « ${nom} » mal écrit`;
      if (attendu > 1 && !entier(n) && !(inconnu && n === '?')) return `bloc « ${nom} » : ${n} n'est pas un nombre entre 1 et 9`;
      if (nom === 'repete' && !reserve) { const erreur = verifieListe(dans, { inconnu }, true); if (erreur) return erreur; }
    }
    return null;
  }
  // la réserve touchée dans l'ordre écrit, en fermant la boucle n'importe où, ou en s'arrêtant plus tôt
  function dejaRangee(q) {
    const b = q.reserve.findIndex(([nom]) => nom === 'repete'), essai = p => simule(q, p, false).reussi;
    for (let n = 1; n <= q.reserve.length; n++) {
      const debut = q.reserve.slice(0, n);
      if (b < 0 || b >= n) { if (essai(debut)) return true; continue; }
      for (let fin = b + 2; fin <= n; fin++) if (essai([...debut.slice(0, b), ['repete', q.reserve[b][1], debut.slice(b + 1, fin)], ...debut.slice(fin)])) return true;
    }
    return false;
  }

  return {
    icone: '🧩',
    label: ({ mode }) => ({ ranger: '🧩 Range les blocs', prevoir: '🧩 Prévois l\'arrivée', regler: '🧩 Règle les nombres' }[mode]),
    build(zone, q) {
      const { largeur, hauteur, pas, marge, haut } = repere(q), ranger = q.mode === 'ranger', avecBoucle = ranger && q.reserve.some(([nom]) => nom === 'repete');
      suite = [];
      nombres = [...(q.debut || [])];
      choisi = 0;
      choix = course = joue = null;
      essais = new Set();
      const cases = q.mode !== 'prevoir' ? '' : [...Array(q.l * q.h)].map((_, k) => [k % q.l, k / q.l | 0]).filter(([x, y]) => !estRocher(q, x, y)).map(([x, y]) =>
        `<button class="bc-case garde-focus" data-c="${x};${y}" tabindex="${x === q.depart[0] && y === q.depart[1] ? 0 : -1}" aria-pressed="false" aria-label="${lieu(x, y)}" style="left:${(marge + x * pas) / largeur * 100}%;top:${(haut + y * pas) / hauteur * 100}%;width:${pas / largeur * 100}%;height:${pas / hauteur * 100}%"></button>`).join('');
      zone.innerHTML = `<div class="bc-exo bc-${q.mode}${q.l > 6 ? ' bc-large' : ''}" style="--forme:${largeur / hauteur}${ranger ? `${avecBoucle ? ';--plus:27px' : ''};--rangs:${avecBoucle ? 3 : q.reserve.length > 4 ? 2 : 1};--rangs-pc:${avecBoucle ? 3 : q.reserve.length > 3 ? 2 : 1}` : ''}"><div class="choix-texte">${q.texte}</div>
        <div class="bc-cadre" role="group" aria-label="${litGrille(q)}">${grille(q)}${cases}<span class="bc-vite" aria-hidden="true">⏩</span></div>
        ${ranger ? `<div class="bc-reserve${q.reserve.length > 4 ? ' deux' : ''}" role="group" aria-label="Les blocs à ajouter"></div>` : ''}
        <div class="bc-programme" role="group" aria-label="${ranger ? 'Ton programme' : 'Le programme'}">${ranger ? '' : ecrireFixe(q)}</div><div class="bc-dit" aria-live="polite"></div></div>`;
      $('.bc-cadre', zone).addEventListener('click', passer);
      $$('.bc-case', zone).forEach(b => b.addEventListener('click', () => choisir(...b.dataset.c.split(';').map(Number))));
      $$('.bc-pas', zone).forEach(b => b.addEventListener('click', () => regler(+b.dataset.n, nombres[b.dataset.n] + +b.dataset.de)));
      if (q.mode === 'regler') afficherNombres();
      if (!ranger) return;
      ecrireRanger();
      $('.bc-reserve', zone).addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) ajouter(+b.dataset.k, ev); });
      $('.bc-programme', zone).addEventListener('click', toucherProgramme);
    },
    check() {
      const { q } = etat(), neutre = msg => ({ ok: false, neutre: true, msg });
      if (q.mode === 'prevoir' && !choix) return neutre('Touche d\'abord une case de la grille, puis <b>✓</b>.');
      if (q.mode === 'ranger') {
        if (!suite.length) return neutre('Touche des blocs pour écrire ton programme, puis touche <b>✓</b>.');
        if (boucle() && !boucle().dans.length) return neutre('Ta boucle est vide\u00a0: mets au moins un bloc dedans.');
      }
      if (essais.has(marque())) return neutre('Tu as déjà essayé ça\u00a0: change quelque chose.');
      $('#check-btn').classList.remove('ready');
      const juste = q.mode === 'prevoir' && cle(solutions(q)[0]) === cle(choix);
      if (!juste) essais.add(marque());
      if (q.mode !== 'prevoir' || juste) return lancer(actuel());
      arreter();
      $('#exercice .bc-cadre').classList.add('faux');
      shake($('#exercice .bc-case[aria-pressed="true"]'));
      return { ok: false, msg: (q.pieges || {})[cle(choix)] || 'Pas cette case\u00a0! Suis les blocs avec ton doigt.' };
    },
    rappel: q => q.rappel,
    // l'indice montre aussi le premier bloc, ou le premier tour de boucle : du programme écrit, ou d'un programme juste s'il est à ranger
    hint(step) {
      const { q } = etat(), { indices } = q;
      const justes = q.mode === 'ranger' ? solutions(q) : [], debut = q.mode === 'ranger' && suite.length ? String(actuel()[0]) : '';
      const p = q.mode === 'ranger' ? justes.find(s => String(s[0]) === debut) || justes[0] : actuel();
      courir(p, ({ bloc: [i], tour, choc }) => i === 0 && (tour || 1) === 1 && !choc).then(s => { if (s) { eteindre(); revenir(); } });
      return indices[Math.min(step, indices.length - 1)];
    },
    winText: q => q.mode === 'prevoir' ? 'Bien prévu\u00a0!' : q.mode === 'regler' ? `Réponse\u00a0: <span class="c">${nombres.join(' puis ')}</span>` : prog(joue),
    winScene: q => `<div class="scene choix-scene"><div class="bc-mini gagne${q.l > 6 ? ' bc-large' : ''}">${grille(q, simule(q, joue))}</div></div>`,
    tutos: tuto,
    // chaque geste a sa bulle, montrée une fois ; 🎓 la montre à nouveau
    tutoKind: ({ mode, reserve }) => mode === 'prevoir' ? 'coach-algo-5e-05' : mode === 'regler' ? 'coach-algo-5e-07' : reserve.some(([nom]) => nom === 'repete') ? 'coach-algo-5e-11' : 'coach-algo-5e-01',
    verifie(q) {
      const { mode, l, h, depart, rochers = [], tresor } = q;
      if (!['ranger', 'prevoir', 'regler'].includes(mode)) return `mode inconnu « ${mode} »`;
      if (!Number.isInteger(l) || !Number.isInteger(h) || l < 1 || h < 1 || l > 9 || h > 6) return 'la grille a au plus 9 colonnes et 6 lignes';
      const dedans = p => Array.isArray(p) && Number.isInteger(p[0]) && Number.isInteger(p[1]) && p[0] >= 0 && p[1] >= 0 && p[0] < l && p[1] < h, memes = (a, b) => a[0] === b[0] && a[1] === b[1];
      if (!dedans(depart)) return 'le départ est hors de la grille';
      if (!REGARDS.includes(depart[2])) return `direction inconnue « ${depart[2]} »`;
      if (!Array.isArray(rochers) || !rochers.every(r => dedans(r) && r.length === 2)) return 'un rocher est hors de la grille';
      if (rochers.some(r => memes(r, depart))) return 'un rocher est sur le départ';
      if (mode !== 'prevoir') {
        if (!dedans(tresor) || tresor.length !== 2) return 'le X est absent ou hors de la grille';
        if (memes(tresor, depart)) return 'le X est sur le départ';
        if (rochers.some(r => memes(r, tresor))) return 'le X est sur un rocher';
      } else if (tresor !== undefined) return 'une question « prevoir » n\'a pas de X : il donnerait la réponse';
      if (mode === 'ranger') {
        const erreur = verifieListe(q.reserve, { reserve: true });
        if (erreur) return erreur.replace('le programme', 'la réserve');
        const boucles = q.reserve.filter(([nom]) => nom === 'repete').length;
        if (boucles > 1) return 'la réserve a plus d\'une boucle';
        if (q.reserve.length - boucles > 6) return 'la réserve a plus de 6 blocs simples';
        if (!solutions(q).length) return 'aucun programme possible n\'atteint le X';
        if (dejaRangee(q)) return 'la réserve est déjà rangée dans un ordre juste';
      } else {
        const erreur = verifieListe(q.programme, { inconnu: mode === 'regler' });
        if (erreur) return erreur;
      }
      if (mode === 'prevoir') {
        const [arrivee] = solutions(q);
        if (!arrivee) return 'le programme se cogne';
        for (const p of Object.keys(q.pieges || {})) {
          const c = p.split(';').map(Number);
          if (cle(c) !== p || !dedans(c)) return `le piège « ${p} » est mal écrit ou hors de la grille`;
          if (cle(arrivee) === p) return `le piège « ${p} » est la case d'arrivée`;
        }
      }
      if (mode === 'regler') {
        const n = blocs.inconnues(q.programme), { debut } = q;
        if (!n) return 'aucun nombre à régler (« ? »)';
        if (n > 2) return 'plus de deux nombres à régler';
        if (!Array.isArray(debut) || debut.length !== n || !debut.every(entier)) return `« debut » doit avoir ${n} nombre${n > 1 ? 's' : ''} entre 1 et 9`;
        const justes = solutions(q);
        if (justes.some(s => cle(s) === cle(debut))) return 'les nombres de départ sont déjà justes';
        if (justes.length !== 1) return justes.length ? `${justes.length} réglages sont justes : il en faut un seul` : 'aucun réglage n\'est juste';
      }
      if (q.decor !== undefined && !Object.hasOwn(DESSINS.table, q.decor)) return `décor inconnu « ${q.decor} »`;
      if (!q.rappel || !q.indices || !q.indices.length) return 'il manque le rappel ou un indice';
      return null;
    },
  };
};
