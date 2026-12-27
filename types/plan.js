/* Type « plan » : on pose un X sur un croisement du quadrillage, ou on touche un des ronds proposés, puis ✓.
   { id, type: 'plan', name, texte, min: -5, max: 5, axes: true,
     fond: [['point', [-2, 3], 'A'], ['segment', [-3, -1], [1, -2]], …], apres: […], decor: '<nom, dans DESSINS>',
     cibles: [[0, 1], [2, 2], [-2, 2]], rep: [3, 2], pieges: { '2;3': '<message>' }, indices: […], rappel: { t, x, h }, fact }
   Le plan se dessine dans dessins.js (window.plan), qui range aussi les formes de « fond » et d'« apres ».
   Sans « cibles », tous les croisements se touchent. Avec, chaque rond colorie l'angle où il est posé. */
window.TYPES.plan = ({ $, $$, Sound, shake, etat }) => {
  const { plan, croisement, SAISIE } = window;
  let choix, essais, ronds, montre;      // choix : [x, y], ou null ; ronds : les cibles, dans l'ordre de lecture ; montre : l'indice payant écrit les coordonnées

  const cle = p => p.join(';'), memes = (p, q) => cle(p) === cle(q);
  const parens = ([x, y]) => `(${[x, y].map(n => String(n).replace('-', '−')).join('\u00a0; ')})`;
  const boutons = () => $$('#exercice .pl-rond');

  // le X, ses deux lignes de guidage, et ses coordonnées si l'indice les montre
  function croix(q, p, coordonnees) {
    const { px, py } = plan.repere(q), x = px(p[0]), y = py(p[1]), trait = 'M-9 -9L9 9M9 -9L-9 9';
    return `<path class="pl-guide" d="M0 ${y}H320M${x} 0V320"/><g transform="translate(${x} ${y})"><g class="pl-x"><path d="${trait}"/><path d="${trait}"/></g></g>
      ${coordonnees ? `<g class="pl-coordonnees" transform="translate(${Math.max(36, Math.min(284, x))} ${y < 45 ? y + 28 : y - 28})"><rect x="-34" y="-12" width="68" height="24" rx="8"/><text y="5">${parens(p)}</text></g>` : ''}`;
  }
  const colorie = (q, p) => { const s = plan.secteur(q, p); return s ? plan.angle(q, s, 'var(--choisi)') : ''; };

  function choisir(p) {
    const { q, busy } = etat();
    if (busy || (choix && memes(p, choix))) return;
    Sound.init();
    Sound.pop(2);
    choix = p;
    dessiner();
    const neuf = !essais.some(e => memes(e, p));
    $('#exercice .pl-cadre').classList.toggle('faux', !neuf);
    $('#check-btn').classList.toggle('ready', neuf);
    if (!ronds) $('#exercice .pl-dit').textContent = `X en ${plan.lieu(p)}`;
  }
  function dessiner() {
    const { q } = etat();
    $('#exercice .pl-choix').innerHTML = ronds ? colorie(q, choix) : croix(q, choix, montre);
    // sur le rond choisi, Entrée valide ; sur un autre, elle le choisit
    boutons().forEach((b, k) => { const ici = memes(ronds[k], choix); b.setAttribute('aria-pressed', ici); b.classList.toggle('entree-valide', ici); });
  }

  // toucher ou glisser : le X saute au croisement le plus proche
  function glisser(ev) {
    if (etat().busy || !ev.isPrimary) return;
    const cadre = ev.currentTarget, svg = $('svg', cadre), { xs, ys, valeurs } = plan.repere(etat().q);
    const suivre = e => { const [i, j] = croisement(svg, e, xs, ys); choisir([valeurs[i], valeurs[j]]); };
    const lacher = () => {
      cadre.classList.remove('glisse');
      cadre.removeEventListener('pointermove', suivre);
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => cadre.removeEventListener(t, lacher));
    };
    cadre.setPointerCapture(ev.pointerId);
    cadre.classList.add('glisse');
    cadre.addEventListener('pointermove', suivre);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => cadre.addEventListener(t, lacher));
    suivre(ev);
  }

  function fleche(dx, dy) {
    const { q, busy } = etat();
    if (busy) return;
    if (ronds) {
      const ici = choix ? ronds.findIndex(r => memes(r, choix)) : -1, pas = dx - dy;      // droite et bas : le rond suivant
      const k = ici < 0 ? (pas > 0 ? 0 : ronds.length - 1) : (ici + pas + ronds.length) % ronds.length;
      choisir(ronds[k]);
      boutons()[k].focus({ preventScroll: true });
      return;
    }
    const { min, max } = plan.repere(q), borne = v => Math.max(min, Math.min(max, v)), centre = Math.round((min + max) / 2);
    choisir(choix ? [borne(choix[0] + dx), borne(choix[1] + dy)] : [centre, centre]);
  }
  SAISIE.clavier({
    $,
    actif: () => etat() && etat().q.type === 'plan' && !$('#screen-game').hidden,
    geste(key) {
      const sens = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[key];
      return sens && (() => fleche(...sens));
    },
  });

  function message(q, [a, b]) {
    const piege = (q.pieges || {})[cle([a, b])], [x, y] = q.rep;
    if (piege) return piege;
    if (q.cibles) return 'Pas celui-là\u00a0! Touche un autre angle.';
    if (!q.axes) return 'Pas tout à fait\u00a0! Regarde bien la figure, puis déplace le X.';
    if (a === x) return 'Le premier nombre est bon. Vérifie le second.';
    if (b === y) return 'Le second nombre est bon. Vérifie le premier.';
    return 'Aucun des deux nombres n\'est bon\u00a0: repars de 0.';
  }

  return {
    icone: '🧭',
    label: q => q.cibles ? '🧭 Touche l\'angle' : '🧭 Pose le X',
    build(zone, q) {
      const { px, py } = plan.repere(q);
      choix = null;
      essais = [];
      montre = false;
      ronds = q.cibles ? [...q.cibles].sort((a, b) => b[1] - a[1] || a[0] - b[0]) : null;
      zone.innerHTML = `<div class="choix-texte">${q.texte}</div>
        <div class="pl-cadre${ronds ? '' : ' pl-pose'}" ${ronds ? 'role="group"' : 'role="application" tabindex="0"'} aria-label="${plan.lit(q)}${ronds ? '' : ' Les flèches déplacent le X.'}">
          <svg viewBox="0 0 320 320" aria-hidden="true">${plan(q)}<g class="pl-choix"></g></svg>
          ${(ronds || []).map((p, k) => `<button class="pl-rond garde-focus" style="left:${px(p[0]) / 3.2}%;top:${py(p[1]) / 3.2}%" aria-pressed="false" aria-label="angle ${k + 1}, en ${plan.lieu(p)}"></button>`).join('')}
          ${ronds ? '' : '<div class="pl-dit" aria-live="polite"></div>'}
        </div>`;
      if (ronds) boutons().forEach((b, k) => b.addEventListener('click', () => choisir(ronds[k])));
      else $('.pl-cadre', zone).addEventListener('pointerdown', glisser);
    },
    check() {
      const { q } = etat(), neutre = msg => ({ ok: false, neutre: true, msg }), cadre = $('#exercice .pl-cadre');
      if (!choix) return neutre(ronds ? 'Touche d\'abord un rond blanc, puis touche <b>✓</b>.' : 'Touche d\'abord le plan pour poser le X, puis touche <b>✓</b>.');
      if (essais.some(e => memes(e, choix))) return neutre(ronds ? 'Tu as déjà essayé cet angle\u00a0: touches-en un autre.' : 'Tu as déjà essayé ici\u00a0: déplace le X.');
      $('#check-btn').classList.remove('ready');
      if (memes(choix, q.rep)) {
        cadre.classList.add('gagne');
        return { ok: true, msg: ronds ? 'Oui, c\'est le bon angle\u00a0!\u00a0🎉' : 'Oui, c\'est le bon endroit\u00a0!\u00a0🎉' };
      }
      essais.push(choix);
      cadre.classList.add('faux');
      shake(cadre);
      return { ok: false, msg: message(q, choix) };
    },
    rappel: q => q.rappel,
    hint(step) {
      const { q } = etat(), { indices } = q, indice = indices[Math.min(step, indices.length - 1)];
      if (!q.axes || ronds) return indice;
      montre = true;
      if (choix) dessiner();
      return indice + ' Je t\'affiche aussi les coordonnées du X.';
    },
    winText: q => q.cibles ? 'Bien trouvé\u00a0!' : q.axes ? `X en <span class="c">${parens(q.rep)}</span>` : 'Bien placé\u00a0!',
    winScene: q => `<div class="scene choix-scene"><svg class="pl-mini gagne" viewBox="0 0 320 320" aria-hidden="true">${plan(q)}<g class="pl-choix">${q.cibles ? colorie(q, q.rep) : croix(q, q.rep)}</g></svg></div>`,
    tuto: [
      ['#exercice .pl-cadre', 'Touche le plan\u00a0: un <b>X</b> se pose sur le croisement le plus proche.'],
      ['#exercice .pl-cadre', 'Tu peux le faire <b>glisser</b> pour bien le placer, puis touche <b>✓</b>.'],
    ],
    // les ronds ont leur propre bulle (game.js), qu'on revoit aussi avec 🎓
    tutoKind: q => q.cibles ? 'coach-formes-5e-05' : 'plan',
    verifie(q) {
      const erreur = plan.verifie(q);
      if (erreur) return erreur;
      const dedans = plan.dedans(q, true), { rep, cibles } = q;
      if (!dedans(rep)) return 'la réponse n\'est pas un croisement du plan';
      if ((q.fond || []).some(([forme, p]) => forme === 'point' && memes(p, rep))) return 'un point du fond est posé sur la réponse';
      if (cibles !== undefined) {
        if (!Array.isArray(cibles) || cibles.length < 3) return 'il faut au moins 3 cibles';
        if (!cibles.every(dedans)) return 'une cible n\'est pas un croisement du plan';
        for (const [k, c] of cibles.entries()) for (const d of cibles.slice(0, k)) {
          if (memes(c, d)) return `la cible ${cle(c)} est en double`;
          if (Math.hypot(c[0] - d[0], c[1] - d[1]) < 2) return `les cibles ${cle(d)} et ${cle(c)} sont à moins de 2 carreaux`;
        }
        if (!cibles.some(c => memes(c, rep))) return 'la réponse n\'est pas une des cibles';
      }
      for (const p of Object.keys(q.pieges || {})) {
        const lieu = p.split(';').map(Number);
        if (cle(lieu) !== p || !dedans(lieu)) return `le piège « ${p} » est mal écrit ou hors du plan`;
        if (memes(lieu, rep)) return `le piège « ${p} » est la bonne réponse`;
        if (cibles && !cibles.some(c => memes(c, lieu))) return `le piège « ${p} » n'est pas une des cibles`;
      }
      if (!q.rappel || !q.indices || !q.indices.length) return 'il manque le rappel ou un indice';
      return null;
    },
  };
};
