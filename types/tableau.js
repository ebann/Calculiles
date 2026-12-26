/* Type « tableau » : on remplit les cases vides d'un tableau avec le pavé de touches, puis ✓.
   { id, type: 'tableau', name, texte, lignes: [['Pommes', '2', '4', '6'], ['Prix (pièces)', '3', '?6', '?9']], touches: ',-/',
     indices: […], rappel: { t, x, h }, pieges: { '1,2': { '<réponse fausse>': '<message>' } },
     dessin: '<nom, dans dessins.js>', fact }
   La première case d'une ligne est son titre. '?6' est une case vide dont la réponse est 6.
   Dans pieges, '1,2' veut dire ligne 1, colonne 2, comptées à partir de 0, titre compris. */
window.TYPES.tableau = ({ $, $$, Sound, shake, etat }) => {
  const { dessin, SAISIE } = window;
  const { normal, lire, egal } = SAISIE, { texte } = dessin, MAX = 5, MAX_VIDES = 3;
  // les cases vides, dans l'ordre : { cle: '1,2', rep, saisie, etat: '' | 'fausse' | 'juste' }
  let cases = [], choisie = 0;

  const estVide = c => /^\?/.test(String(c));
  const vides = q => q.lignes.flatMap((ligne, i) => ligne.flatMap((c, j) => j && estVide(c) ? [{ cle: `${i},${j}`, i, j, rep: normal(String(c).slice(1)), saisie: '', etat: '' }] : []));
  const trouves = q => { const n = vides(q).map(c => c.rep); return n.length < 2 ? n.join('') : `${n.slice(0, -1).join(', ')} et ${n[n.length - 1]}`; };
  const bouton = c => $(`#exercice .tb-case[data-cle="${c.cle}"]`);

  // « Prix (pièces), Pommes 4 » : la ligne, puis le nombre connu de la même colonne
  function nom({ i, j }) {
    const { lignes } = etat().q, repere = lignes.find((l, k) => k !== i && !estVide(l[j]));
    return `${texte(lignes[i][0])}, ${repere ? `${texte(repere[0])} ${texte(repere[j])}` : `colonne ${j}`}`;
  }
  function afficher() {
    cases.forEach((c, k) => {
      const b = bouton(c);
      b.textContent = c.saisie;
      b.className = `tb-case garde-focus entree-valide${c.saisie.length > 3 ? ' long' : ''}${c.etat === 'juste' ? ' right' : c.etat ? ' wrong' : ''}${k === choisie && c.etat !== 'juste' ? ' choisie' : ''}`;
      b.disabled = c.etat === 'juste';
      b.setAttribute('aria-label', `${nom(c)} : ${c.saisie || 'vide'}${{ juste: ', juste', fausse: ', à corriger' }[c.etat] || ''}`);
      b.setAttribute('aria-pressed', k === choisie);
    });
    $('#check-btn').classList.toggle('ready', cases.every(c => c.etat !== 'fausse' && SAISIE.complet(c.saisie)) && cases.some(c => !c.etat));
  }
  // suivre : le focus du clavier passe à la case choisie, s'il était sur une autre
  function choisir(k, suivre = document.activeElement.matches('.tb-case')) {
    choisie = k;
    afficher();
    if (suivre) bouton(cases[k]).focus({ preventScroll: true });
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
    // dans une case rouge, une touche recommence ; ⌫ permet de corriger
    const suite = SAISIE.ajouter(c.etat && t !== '⌫' ? '' : c.saisie, t, MAX);
    if (suite === null) { Sound.nope(); return; }
    c.saisie = suite;
    c.etat = '';
    Sound.click();
    afficher();
  }

  SAISIE.clavier({
    $,
    actif: () => etat() && etat().q.type === 'tableau' && !$('#screen-game').hidden,
    geste(key) {
      const sens = { ArrowLeft: -1, ArrowRight: 1 }[key];
      if (sens) return () => deplacer(sens);
      const t = SAISIE.duClavier(key, normal(etat().q.touches || ''));
      return t && (() => taper(t));
    },
  });

  const complet = q => dessin.tableau(q.lignes, c => estVide(c) ? `<b class="tb-trouve">${dessin.long(normal(String(c).slice(1)))}</b>` : dessin.long(c));

  return {
    icone: '📋',
    label: () => '📋 Complète le tableau',
    build(zone, q) {
      cases = vides(q);
      choisie = 0;
      zone.innerHTML = `<div class="tb-gauche"><div class="choix-texte">${q.texte}</div>${dessin(q.dessin)}
        ${dessin.tableau(q.lignes, (c, i, j) => estVide(c) ? `<button class="tb-case" data-cle="${i},${j}"></button>` : dessin.long(c))}</div>
        ${SAISIE.pave(normal(q.touches || ''))}`;
      cases.forEach((c, k) => {
        bouton(c).addEventListener('click', () => toucher(k));
        // atteinte avec Tab, une case est choisie
        bouton(c).addEventListener('focus', () => { if (k !== choisie) toucher(k); });
      });
      $$('.touche', zone).forEach(b => b.addEventListener('click', () => taper(b.dataset.t)));
      afficher();
    },
    check() {
      const { q } = etat(), neutre = msg => ({ ok: false, neutre: true, msg });
      const vide = cases.findIndex(c => !c.saisie), coupe = cases.findIndex(c => !lire(c.saisie));
      if (vide >= 0) { choisir(vide); return neutre('Il reste une case à remplir.'); }
      if (coupe >= 0) { choisir(coupe); return neutre('Ton nombre n\'est pas fini : complète-le, puis touche <b>✓</b>.'); }
      // on ne juge que ce qui a changé : une case restée rouge a déjà compté
      const neuves = cases.filter(c => !c.etat);
      neuves.forEach(c => { c.etat = egal(lire(c.saisie), lire(c.rep)) ? 'juste' : 'fausse'; });
      const fausses = neuves.filter(c => c.etat === 'fausse'), rouge = cases.findIndex(c => c.etat === 'fausse');
      choisir(Math.max(0, rouge));
      if (rouge < 0) {
        $('#check-btn').classList.remove('ready');
        if (q.dessin) $('#exercice .dessin').classList.add('gagne');
        return { ok: true, msg: 'Oui, ton tableau est complet ! 🎉' };
      }
      if (!fausses.length) return neutre('Tu as déjà essayé ce nombre : change ta réponse.');
      fausses.forEach(c => shake(bouton(c)));
      return { ok: false, msg: fausses.map(c => SAISIE.piege((q.pieges || {})[c.cle], lire(c.saisie))).find(Boolean) || 'Regarde bien la case rouge : ce n\'est pas encore ça.' };
    },
    rappel: q => q.rappel,
    hint: step => { const { indices } = etat().q; return indices[Math.min(step, indices.length - 1)]; },
    winText: q => `Réponse : <span class="c">${trouves(q)}</span>`,
    winScene: q => `<div class="scene choix-scene">${q.dessin ? `${dessin(q.dessin, true)}<b>💎 ${trouves(q)}</b>` : complet(q)}</div>`,
    tuto: [
      ['#exercice .tb-gauche > .tableau', 'Les cases dorées sont <b>vides</b>. Touche celle que tu veux remplir.'],
      ['#exercice .nombre-pave', 'Tape le nombre ici, puis passe à la case suivante.'],
    ],
    verifie(q) {
      const erreur = dessin.verifieTableau(q.lignes);
      if (erreur) return erreur;
      const v = vides(q);
      if (!v.length || v.length > MAX_VIDES) return `il faut de 1 à ${MAX_VIDES} cases vides`;
      for (const { rep } of v) {
        const mauvaise = SAISIE.verifie(rep, q.touches, MAX);
        if (mauvaise) return mauvaise;
      }
      for (const [cle, pieges] of Object.entries(q.pieges || {})) {
        const c = v.find(x => x.cle === cle);
        if (!c) return `le piège « ${cle} » n'est pas sur une case vide`;
        const mauvais = SAISIE.verifiePieges(pieges, c.rep);
        if (mauvais) return `case ${cle} : ${mauvais}`;
      }
      if (dessin.erreur(q.dessin)) return dessin.erreur(q.dessin);
      if (!q.rappel || !q.indices || !q.indices.length) return 'il manque le rappel ou un indice';
      return null;
    },
  };
};
