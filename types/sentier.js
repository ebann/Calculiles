/* Type « sentier » : on amène une exploratrice sur le bon cran d'un sentier vertical, puis ✓.
   Le 0 est l'entrée de la grotte : positifs au-dessus, négatifs en dessous.
   { id, type: 'sentier', mode: 'placer' | 'calcul', name, texte, min = -10, max = 10, depart = 0, pas, rep,
     indices: […], rappel: { t, x, h }, fact }
   mode calcul : pas est le déplacement signé, donc depart + pas = rep ; −2 − (−6) s'écrit depart: -2, pas: 6. */
window.TYPES.sentier = ({ $, $$, Sound, shake, etat }) => {
  const L = 320, H = 360, HAUT = 42, BAS = 16;    // HAUT laisse la place de l'exploratrice sur le dernier cran
  let pos, montre;                                // montre : l'indice payant affiche la valeur

  const bornes = q => ({ min: q.min ?? -10, max: q.max ?? 10, depart: q.depart ?? 0 });
  const nb = n => String(n).replace('-', '−');
  const terme = n => n < 0 ? `(${nb(n)})` : n;
  const hauteur = (n, min, max, h, haut, bas) => haut + (max - n) * (h - haut - bas) / (max - min);
  const yJeu = (n, { min, max }) => hauteur(n, min, max, H, HAUT, BAS);

  const PERSO = `<path d="M-13-24h8v15h-8z" fill="#e6884a" stroke="#a9562a"/>
    <path d="M-4-9v8M4-9v8" stroke="#5b3b86" stroke-width="4" stroke-linecap="round"/>
    <path d="M-7-8q0-14 7-14t7 14z" fill="#2fbf9b"/>
    <circle cy="-27" r="8" fill="#ffd9bd"/>
    <path d="M-8-27q0 8-3 10M8-27q0 8 3 10" stroke="#8a4b2a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="-3" cy="-26" r="1.3" fill="#3a1d4d"/><circle cx="3" cy="-26" r="1.3" fill="#3a1d4d"/>
    <path d="M-2.5-22.5q2.5 2 5 0" stroke="#3a1d4d" fill="none" stroke-linecap="round"/>
    <path d="M-7-31q0-9 7-9t7 9z" fill="#f5c451"/><path d="M-12-31h24" stroke="#d99a2b" stroke-width="3" stroke-linecap="round"/>`;

  // le ciel, la grotte et le sentier avec un trait par cran ; x = le milieu du sentier
  function decor(l, h, x, min, max, y) {
    const sol = y(0), crans = [];
    for (let n = min; n <= max; n++) crans.push(`<path class="st-cran${n % 5 ? '' : ' fort'}" d="M${x - 11} ${y(n)}h22"/>`);
    return `<rect class="st-ciel" width="${l}" height="${h}"/>
      <rect class="st-grotte" y="${sol}" width="${l}" height="${h - sol}"/>
      <path class="st-herbe" d="M0 ${sol}h${l}"/>
      <path class="st-chemin" d="M${x} ${y(max)}V${y(min)}"/>${crans.join('')}`;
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
      const b = bornes(q), y = n => yJeu(n, b);
      pos = b.depart;
      montre = false;
      const reperes = [];
      for (let n = b.min; n <= b.max; n++) if (n % 5 === 0 || n === b.min || n === b.max) {
        reperes.push(`<text class="st-repere${n < 0 ? ' nuit' : ''}" x="138" y="${y(n)}">${nb(n)}</text>`);
      }
      zone.innerHTML = `<div class="choix-texte sentier-texte">${q.texte}</div>
        <svg class="sentier" viewBox="0 0 ${L} ${H}" role="img" aria-label="Sentier gradué : flèches haut et bas pour déplacer l'exploratrice">
          ${decor(L, H, L / 2, b.min, b.max, y)}${reperes.join('')}
          <text class="st-entree" x="10" y="${y(0) - 8}">entrée</text>
          ${q.mode === 'calcul' ? `<text class="st-depart${b.depart < 0 ? ' nuit' : ''}" x="${L - 10}" y="${y(b.depart)}">🚩 départ</text>` : ''}
          <g class="st-bouge"><path class="st-ici" d="M${L / 2 - 13} 0h42"/></g>
          <g class="st-bouge st-perso"><g transform="translate(${L / 2 + 34} 1)"><rect x="-20" y="-42" width="40" height="46" fill="transparent"/>${PERSO}</g>
            <text class="st-valeur" x="${L / 2 + 54}" y="-18"></text></g>
        </svg>`;
      $('.sentier', zone).addEventListener('pointerdown', glisser);
      dessiner();
    },
    check() {
      const { q } = etat();
      if (pos === q.rep) return { ok: true, msg: 'Oui, tu es arrivée au bon endroit ! 🎉' };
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
    // le trajet, un petit saut par cran, cadré sur la partie utile du sentier
    winScene(q) {
      const { depart } = bornes(q), min = Math.min(depart, q.rep, 0) - 1, max = Math.max(depart, q.rep, 0) + 1;
      const y = n => hauteur(n, min, max, 150, 8, 8), sens = Math.sign(q.rep - depart);
      let sauts = `M81 ${y(depart)}`;
      for (let n = depart; n !== q.rep; n += sens) sauts += `Q100 ${(y(n) + y(n + sens)) / 2} 81 ${y(n + sens)}`;
      const nom = n => `<text class="st-repere${n < 0 ? ' nuit' : ''}" x="54" y="${y(n)}">${nb(n)}</text>`;
      return `<div class="scene sentier-scene"><svg viewBox="0 0 130 150">${decor(130, 150, 70, min, max, y)}
          ${nom(depart)}${nom(q.rep)}<path class="st-trajet" d="${sauts}" pathLength="1"/>
          <circle class="st-arrivee" cx="70" cy="${y(q.rep)}" r="5"/></svg>
        <div><span>${q.texte}</span>${q.mode === 'calcul' ? `<b>${reponse(q)}</b>` : ''}</div></div>`;
    },
    tuto: [['#exercice .sentier', 'Le <b>0</b> est l\'entrée de la grotte. <b>Fais glisser</b> l\'exploratrice, ou touche un cran du sentier.']],
    verifie(q) {
      const { min, max, depart } = bornes(q), dedans = n => Number.isInteger(n) && n >= min && n <= max;
      if (q.mode !== 'placer' && q.mode !== 'calcul') return 'mode inconnu';
      if (!Number.isInteger(min) || !Number.isInteger(max) || min >= max || !dedans(0)) return 'les bornes doivent être entières et entourer 0';
      if (!dedans(depart) || !dedans(q.rep)) return 'le départ ou la réponse est hors du sentier';
      if (q.mode === 'calcul' && depart + q.pas !== q.rep) return 'départ + pas ne donne pas la réponse';
      if (depart === q.rep) return 'l\'exploratrice est déjà arrivée';
      if (!q.rappel || !q.indices || !q.indices.length) return 'il manque le rappel ou un indice';
      return null;
    },
  };
};
