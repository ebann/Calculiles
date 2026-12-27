/* Type « graphique » : on touche un point dessiné, ou on place un point sur le quadrillage, puis ✓.
   { id, type: 'graphique', mode: 'lire' | 'placer', name, texte,
     x: { nom: 'heure', min: 8, max: 12, pas: 1 }, y: { nom: 'visiteurs', min: 0, max: 50, pas: 10 },
     points: [[8, 10], [9, 20], …], relies: false, rep: [12, 30], indices: […], rappel: { t, x, h }, fact }
   En mode « placer », points contient les exemples déjà dessinés : on ne peut pas les déplacer.
   Pour demander un nombre lu sur un graphique : type « nombre » avec dessin: { graphe }. */
window.TYPES.graphique = ({ $, $$, Sound, shake, etat, save }) => {
  const { graphe, croisement, SAISIE } = window, PRES = 1e-6;
  let choix, essais, points;      // choix : [x, y], ou null ; points : ceux du mode « lire », de gauche à droite

  const egaux = (a, b) => Math.abs(a - b) < PRES;
  const memes = (p, q) => egaux(p[0], q[0]) && egaux(p[1], q[1]);
  const exemples = q => q.points || [];
  // deux traits voisins sont à 40 px au moins l'un de l'autre sur un téléphone
  const taille = q => ({ l: 320, h: Math.max(250, 57 + 38 * Math.round((q.y.max - q.y.min) / q.y.pas)), rayon: 7 });
  const places = q => { const r = graphe.repere(q, taille(q)); return { ...r, cols: r.xs.map(r.px), ligs: r.ys.map(r.py) }; };
  const boutons = () => $$('#exercice .gr-bouton');

  function choisir(p) {
    const { q, busy } = etat();
    if (busy || (choix && memes(p, choix))) return;
    Sound.init();
    Sound.pop(2);
    choix = p;
    const neuf = !essais.some(e => memes(e, p));
    $('#exercice .gr-cadre').classList.toggle('faux', !neuf);
    $('#check-btn').classList.toggle('ready', neuf);
    $('#exercice .gr-choix').innerHTML = graphe.suivi(q, p, taille(q));
    if (q.mode === 'placer') $('#exercice .gr-dit').textContent = graphe.lit(q, p);
    // sur le point choisi, Entrée valide ; sur un autre, elle le choisit
    boutons().forEach((b, k) => { const ici = points[k] === p; b.setAttribute('aria-pressed', ici); b.classList.toggle('entree-valide', ici); });
  }

  function viser(ev) {
    const { q } = etat(), { xs, ys, cols, ligs } = places(q), [i, j] = croisement($('#exercice .gr-cadre svg'), ev, cols, ligs);
    return { p: [xs[i], ys[j]], x: cols[i], y: ligs[j] };
  }
  // à la souris, le croisement visé s'éclaire
  function eclairer(ev) {
    const c = $('#exercice .gr-vise'), { x, y } = viser(ev);
    c.setAttribute('cx', x);
    c.setAttribute('cy', y);
    c.classList.toggle('vu', ev.pointerType === 'mouse' && !etat().busy);
  }

  function fleche(dx, dy) {
    const { q, busy } = etat();
    if (busy) return;
    if (q.mode === 'lire') {
      const b = boutons(), ici = b.indexOf(document.activeElement);
      if (dx) b[ici < 0 ? (dx > 0 ? 0 : b.length - 1) : (ici + dx + b.length) % b.length].focus({ preventScroll: true });
      return;
    }
    const { xs, ys } = graphe.repere(q, taille(q)), borne = (k, t) => t[Math.max(0, Math.min(t.length - 1, k))];
    const [a, b] = choix || [xs[0], ys[0]];
    choisir([borne(xs.indexOf(a) + dx, xs), borne(ys.indexOf(b) + dy, ys)]);
  }
  SAISIE.clavier({
    $,
    actif: () => etat() && etat().q.type === 'graphique' && !$('#screen-game').hidden,
    geste(key) {
      const sens = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[key];
      return sens && (() => fleche(...sens));
    },
  });

  function message([a, b], [x, y]) {
    if (egaux(a, y) && egaux(b, x)) return 'Tu as échangé les deux axes. Relis leurs noms.';
    if (egaux(a, x)) return 'C\'est la bonne colonne. Regarde la <b>hauteur</b> du point.';
    if (egaux(b, y)) return 'C\'est la bonne hauteur. Regarde l\'<b>axe du bas</b>.';
    return 'Suis les pointillés jusqu\'aux axes. Que lis-tu ?';
  }

  const TUTO = {
    axes: ['#exercice .gr-cadre', 'L\'axe du bas et l\'axe de gauche ont chacun leur nom : lis-les d\'abord.'],
    lire: ['#exercice .gr-lire', 'Touche un point : des pointillés le relient aux deux axes.'],
    placer: ['#exercice .gr-placer', 'Touche le quadrillage pour poser ton point. Touche ailleurs pour le déplacer.'],
  };

  return {
    icone: '📈',
    label: q => q.mode === 'lire' ? '📈 Lis le graphique' : '📈 Place le point',
    build(zone, q) {
      const t = taille(q), { px, py } = places(q), lire = q.mode === 'lire';
      choix = null;
      essais = [];
      points = lire ? [...q.points].sort((a, b) => a[0] - b[0] || a[1] - b[1]) : [];
      const exemple = !lire && exemples(q).length ? ` Déjà placé : ${exemples(q).map(p => graphe.lit(q, p)).join(' ; ')}.` : '';
      zone.innerHTML = `<div class="choix-texte">${q.texte}</div>
        <div class="gr-cadre gr-${q.mode}" style="--forme:${t.l / t.h}" ${lire ? 'role="group"' : 'role="application" tabindex="0"'} aria-label="Graphique. ${graphe.litAxes(q)}${exemple}${lire ? '' : ' Les flèches déplacent ton point.'}">
          <svg viewBox="0 0 ${t.l} ${t.h}" aria-hidden="true">${graphe(q, t)}<circle class="gr-vise" r="${t.rayon + 2}"/><g class="gr-choix"></g></svg>
          ${points.map((p, k) => `<button class="gr-bouton garde-focus" style="left:${px(p[0]) / t.l * 100}%;top:${py(p[1]) / t.h * 100}%" aria-pressed="false" aria-label="Point ${k + 1} sur ${points.length} : ${graphe.lit(q, p)}"></button>`).join('')}
          ${lire ? '' : '<div class="gr-dit" aria-live="polite"></div>'}
        </div>`;
      boutons().forEach((b, k) => b.addEventListener('click', () => choisir(points[k])));
      if (lire) return;
      const cadre = $('.gr-cadre', zone);
      cadre.addEventListener('click', ev => choisir(viser(ev).p));
      cadre.addEventListener('pointermove', eclairer);
      cadre.addEventListener('pointerleave', () => $('.gr-vise', cadre).classList.remove('vu'));
    },
    check() {
      const { q } = etat(), neutre = msg => ({ ok: false, neutre: true, msg }), cadre = $('#exercice .gr-cadre');
      if (!choix) return neutre(`Touche d'abord ${q.mode === 'lire' ? 'un point' : 'le quadrillage'}, puis <b>✓</b>.`);
      if (essais.some(e => memes(e, choix))) return neutre('Tu as déjà essayé ce point : choisis-en un autre.');
      $('#check-btn').classList.remove('ready');
      if (memes(choix, q.rep)) {
        cadre.classList.add('gagne');
        $('.gr-choix', cadre).innerHTML = graphe.suivi(q, choix, taille(q), true);
        return { ok: true, msg: 'Oui, c\'est le bon point\u00a0!\u00a0🎉' };
      }
      essais.push(choix);
      cadre.classList.add('faux');
      shake(cadre);
      return { ok: false, msg: message(choix, q.rep) };
    },
    rappel: q => q.rappel,
    hint: step => { const { indices } = etat().q; return indices[Math.min(step, indices.length - 1)]; },
    winText: q => `Réponse : <span class="c">${graphe.lit(q, q.rep, '\u00a0: ')}</span>`,
    winScene: q => `<div class="scene choix-scene"><svg class="dessin gagne" viewBox="0 0 320 160" aria-hidden="true">${graphe(q)}${graphe.suivi(q, q.rep, {}, true)}</svg></div>`,
    // chaque mode montre son geste une fois ; les axes ne sont expliqués qu'au premier des deux
    tutos: {
      'graphique-lire': [TUTO.axes, TUTO.lire],
      'graphique-placer': [TUTO.axes, TUTO.placer],
      'graphique-lire-suite': [TUTO.lire],
      'graphique-placer-suite': [TUTO.placer],
    },
    tutoKind(q) {
      const vus = save.tuto || {}, ici = `graphique-${q.mode}`, autre = `graphique-${q.mode === 'lire' ? 'placer' : 'lire'}`;
      return !vus[ici] && vus[autre] ? `${ici}-suite` : ici;
    },
    verifie(q) {
      if (q.mode !== 'lire' && q.mode !== 'placer') return 'mode inconnu';
      const erreur = graphe.verifie({ ...q, points: exemples(q) });
      if (erreur) return erreur;
      const { xs, ys } = graphe.repere(q), p = exemples(q), { rep } = q;
      if (!Array.isArray(rep) || rep.length !== 2 || !rep.every(Number.isFinite)) return 'la réponse n\'est pas un point';
      if (q.mode === 'placer') {
        if (!xs.some(v => egaux(v, rep[0])) || !ys.some(v => egaux(v, rep[1]))) return 'la réponse n\'est pas sur un croisement';
        if (p.some(e => memes(e, rep))) return 'la réponse est déjà prise par un point d\'exemple';
      } else {
        if (p.length < 3) return 'il faut au moins 3 points';
        if (p.some((e, k) => p.some((f, i) => i < k && memes(e, f)))) return 'deux points sont au même endroit';
        if (!p.some(e => memes(e, rep))) return 'la réponse n\'est pas un des points';
      }
      if (!q.rappel || !q.indices || !q.indices.length) return 'il manque le rappel ou un indice';
      return null;
    },
  };
};
