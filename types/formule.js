/* Type « formule » : on complète les cases d'un calcul avec le pavé de touches, puis ✓. Le jeu finit le calcul.
   { id, type: 'formule', name, texte, formule: ['aire = 3,14 ×', '?25'], resultat: '78,5', unite: 'm²',
     noms: ['rayon × rayon'], echange: true, touches: ',', pieges: { '<réponse fausse>': '<message>' },
     dessin, indices: […], rappel: { t, x, h }, fact }
   Dans formule, '?25' est une case vide dont la réponse est 25. noms : un mot sous chaque case, dans l'ordre.
   echange : les cases peuvent être remplies dans n'importe quel ordre. */
window.TYPES.formule = ({ $, $$, Sound, shake, etat }) => {
  const { dessin, SAISIE } = window;
  const { normal, lire, egal } = SAISIE, MAX = 4, MAX_VIDES = 3;
  let cases = [], choisie = 0;                     // { rep, saisie, etat: '' | 'fausse' | 'juste' }

  const estVide = t => /^\?/.test(String(t));
  const vides = q => q.formule.filter(estVide).map(t => ({ rep: normal(String(t).slice(1)), saisie: '', etat: '' }));
  const bouton = k => $(`#exercice .fm-case[data-k="${k}"]`);
  const fin = q => `= <b>${normal(q.resultat)}</b>${q.unite ? `\u00a0${q.unite}` : ''}`;
  const entier = q => `${q.formule.map(t => estVide(t) ? normal(String(t).slice(1)) : t).join(' ')} ${fin(q)}`;

  function afficher() {
    cases.forEach((c, k) => {
      const b = bouton(k);
      b.textContent = c.saisie;
      b.className = `fm-case tb-case garde-focus entree-valide${c.saisie.length > 3 ? ' long' : ''}${c.etat === 'juste' ? ' right' : c.etat ? ' wrong' : ''}${k === choisie && c.etat !== 'juste' ? ' choisie' : ''}`;
      b.disabled = c.etat === 'juste';
      b.setAttribute('aria-label', `Case ${k + 1} : ${c.saisie || 'vide'}${{ juste: ', juste', fausse: ', à corriger' }[c.etat] || ''}`);
      b.setAttribute('aria-pressed', k === choisie);
    });
    $('#check-btn').classList.toggle('ready', cases.every(c => c.etat !== 'fausse' && SAISIE.complet(c.saisie)) && cases.some(c => !c.etat));
  }
  function choisir(k, suivre = document.activeElement.matches('.fm-case')) {
    choisie = k;
    afficher();
    if (suivre) bouton(k).focus({ preventScroll: true });
  }
  function toucher(k) {
    if (etat().busy || cases[k].etat === 'juste') return;
    if (k !== choisie) { Sound.init(); Sound.click(); }
    choisir(k);
  }
  function deplacer(sens) {
    if (etat().busy) return;
    let k = choisie;
    do k = (k + sens + cases.length) % cases.length; while (cases[k].etat === 'juste');
    toucher(k);
  }
  function taper(t) {
    const c = cases[choisie];
    if (etat().busy || c.etat === 'juste') return;
    Sound.init();
    const suite = SAISIE.ajouter(c.etat && t !== '⌫' ? '' : c.saisie, t, MAX);
    if (suite === null) { Sound.nope(); return; }
    c.saisie = suite;
    c.etat = '';
    Sound.click();
    afficher();
    // une case pleine à un chiffre près : on ne passe pas seul à la suivante, la joueuse choisit
  }

  SAISIE.clavier({
    $,
    actif: () => etat() && etat().q.type === 'formule' && !$('#screen-game').hidden,
    geste(key) {
      const sens = { ArrowLeft: -1, ArrowRight: 1 }[key];
      if (sens) return () => deplacer(sens);
      const t = SAISIE.duClavier(key, normal(etat().q.touches || ''));
      return t && (() => taper(t));
    },
  });

  // juge les cases qui ont changé ; avec « echange », chaque réponse attendue ne sert qu'une fois
  function juger(q, neuves) {
    if (!q.echange) { neuves.forEach(c => { c.etat = egal(lire(c.saisie), lire(c.rep)) ? 'juste' : 'fausse'; }); return; }
    const reste = cases.map(c => c.rep);
    cases.filter(c => c.etat === 'juste').forEach(c => reste.splice(reste.findIndex(r => egal(lire(r), lire(c.saisie))), 1));
    neuves.forEach(c => {
      const i = reste.findIndex(r => egal(lire(r), lire(c.saisie)));
      c.etat = i < 0 ? 'fausse' : 'juste';
      if (i >= 0) reste.splice(i, 1);
    });
  }

  return {
    icone: '🧮',
    label: () => '🧮 Complète le calcul',
    build(zone, q) {
      cases = vides(q);
      choisie = 0;
      let k = 0;
      const ligne = q.formule.map(t => {
        if (!estVide(t)) return `<span>${t}</span>`;
        const nom = (q.noms || [])[k];
        return `<span class="fm-trou"><button class="fm-case" data-k="${k++}"></button>${nom ? `<small>${nom}</small>` : ''}</span>`;
      }).join('');
      zone.innerHTML = `<div class="choix-texte">${q.texte}</div>${dessin(q.dessin)}
        <div class="nombre-saisie fm-ligne">${ligne}<span class="fm-fin attend">${fin(q)}</span></div>
        ${SAISIE.pave(normal(q.touches || ''))}`;
      cases.forEach((c, i) => {
        bouton(i).addEventListener('click', () => toucher(i));
        bouton(i).addEventListener('focus', () => { if (i !== choisie) toucher(i); });
      });
      $$('.touche', zone).forEach(b => b.addEventListener('click', () => taper(b.dataset.t)));
      afficher();
    },
    check() {
      const { q } = etat(), neutre = msg => ({ ok: false, neutre: true, msg });
      const vide = cases.findIndex(c => !c.saisie), coupe = cases.findIndex(c => !lire(c.saisie));
      if (vide >= 0) { choisir(vide); return neutre(cases.length > 1 ? 'Il reste une case à remplir.' : 'Tape d\'abord ton nombre, puis touche <b>✓</b>.'); }
      if (coupe >= 0) { choisir(coupe); return neutre('Ton nombre n\'est pas fini : complète-le, puis touche <b>✓</b>.'); }
      const neuves = cases.filter(c => !c.etat);
      juger(q, neuves);
      const fausses = neuves.filter(c => c.etat === 'fausse'), rouge = cases.findIndex(c => c.etat === 'fausse');
      choisir(Math.max(0, rouge));
      if (rouge < 0) {
        $('#check-btn').classList.remove('ready');
        $('#exercice .fm-fin').classList.remove('attend');
        $('#exercice .fm-ligne').classList.add('right');
        if (q.dessin) $('#exercice .dessin').classList.add('gagne');
        return { ok: true, msg: 'Oui, le calcul est bon\u00a0!\u00a0🎉' };
      }
      if (!fausses.length) return neutre('Tu as déjà essayé ce nombre : change ta réponse.');
      fausses.forEach(c => shake(bouton(cases.indexOf(c))));
      return { ok: false, msg: fausses.map(c => SAISIE.piege(q.pieges, lire(c.saisie))).find(Boolean) || 'Regarde bien la case rouge : ce n\'est pas encore ça.' };
    },
    rappel: q => q.rappel,
    hint: step => { const { indices } = etat().q; return indices[Math.min(step, indices.length - 1)]; },
    winText: q => `<span class="c">${entier(q)}</span>`,
    winScene: q => `<div class="scene choix-scene">${dessin(q.dessin, true) || `<b>${entier(q)}</b>`}</div>`,
    tuto: [
      ['#exercice .fm-ligne', 'Touche une <b>case dorée</b> et tape le nombre qui manque.'],
      ['#exercice .nombre-pave', 'Toi, tu trouves le nombre. Le jeu finit le <b>calcul</b> !'],
    ],
    verifie(q) {
      if (!Array.isArray(q.formule) || !q.formule.length) return 'il manque la formule';
      const v = vides(q);
      if (!v.length || v.length > MAX_VIDES) return `il faut de 1 à ${MAX_VIDES} cases vides`;
      if (!q.resultat || !lire(normal(q.resultat))) return 'il manque le résultat';
      for (const { rep } of v) {
        const mauvaise = SAISIE.verifie(rep, q.touches, MAX) || SAISIE.verifiePieges(q.pieges, rep);
        if (mauvaise) return mauvaise;
      }
      if (dessin.erreur(q.dessin)) return dessin.erreur(q.dessin);
      return q.rappel && q.indices?.length ? null : 'il manque le rappel ou un indice';
    },
  };
};
