/* Type « nombre » : une question, on tape la réponse sur un pavé dessiné dans le jeu, puis ✓.
   { id, type: 'nombre', name, texte, rep: '12' | '-3,5' | '3/4', unite, irreductible, touches: ',-/',
     indices: […], rappel: { t, x, h }, pieges: { '<réponse fausse>': '<message>' }, fact } */
window.TYPES.nombre = ({ $, $$, Sound, shake, etat }) => {
  /* ---------- lire et comparer : des fractions d'entiers, jamais de décimaux flottants ---------- */
  const TERME = '−?\\d+(?:,\\d+)?', DEBUT = '−?(?:\\d+(?:,\\d*)?)?', MAX = 12;
  const COMPLET = new RegExp(`^${TERME}(?:/${TERME})?$`), EN_COURS = new RegExp(`^(?:${TERME}/)?${DEBUT}$`);
  const normal = s => String(s).replace(/-/g, '−').replace(/\./g, ',');
  function terme(s) {
    const [ent, dec = ''] = s.replace('−', '').split(',');
    return { n: BigInt(ent + dec) * (s[0] === '−' ? -1n : 1n), d: 10n ** BigInt(dec.length) };
  }
  // → { n, d } (d vaut 0 pour une division par zéro), ou null si l'écriture est incomplète
  function lire(s) {
    s = normal(s);
    if (!COMPLET.test(s)) return null;
    const [a, b = { n: 1n, d: 1n }] = s.split('/').map(terme);
    return { n: a.n * b.d, d: a.d * b.n };
  }
  const egal = (a, b) => a.d !== 0n && b.d !== 0n && a.n * b.d === b.n * a.d;
  const pgcd = (a, b) => b ? pgcd(b, a % b) : a < 0n ? -a : a;
  function estIrreductible(s) {
    s = normal(s);
    if (s.includes(',')) return false;
    if (!s.includes('/')) return true;
    const { n, d } = lire(s);
    return pgcd(n, d) === 1n && d !== 1n && d !== -1n && !(n < 0n && d < 0n);
  }

  /* ---------- la saisie ---------- */
  let saisie = '', jugee = '';      // jugee : '' tant qu'on tape, puis 'fausse' ou 'juste' (mais à simplifier)
  const reponse = q => normal(q.rep) + (q.unite ? ` ${q.unite}` : '');
  const signes = q => normal(q.touches || '');

  function afficher() {
    const el = $('#exercice .nombre-saisie');
    $('b', el).textContent = saisie || '?';
    el.classList.toggle('vide', !saisie);
    el.classList.toggle('wrong', jugee === 'fausse');
    $('#check-btn').classList.toggle('ready', !jugee && COMPLET.test(saisie));
  }
  function taper(t) {
    if (etat().busy) return;
    Sound.init();
    // après un essai jugé, une touche recommence ; ⌫ permet de corriger
    const suite = t === '⌫' ? saisie.slice(0, -1) : (jugee ? '' : saisie) + t;
    if (suite.length > MAX || !EN_COURS.test(suite)) { Sound.nope(); return; }
    saisie = suite;
    jugee = '';
    Sound.click();
    afficher();
  }

  // les écouteurs sont posés une fois pour toute la partie : ils n'agissent que pendant un exercice « nombre »
  const actif = () => etat() && etat().q.type === 'nombre' && !$('#screen-game').hidden;
  // un bouton touché à la souris ne garde pas le focus : Entrée recliquerait dessus au lieu de valider
  document.addEventListener('click', e => { if (e.detail && actif() && document.activeElement.matches('button')) document.activeElement.blur(); });
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || !actif()) return;
    const bouton = document.activeElement.closest('button'), dessus = $('.modal:not([hidden]), #tuto:not([hidden]), #discover:not([hidden])');
    if (dessus) {
      if (e.key === 'Enter' && bouton && !dessus.contains(bouton)) e.preventDefault();      // pas d'indice payant derrière le rappel
      return;
    }
    if (e.key === 'Enter') {
      if (bouton && !e.repeat) return;      // le navigateur clique déjà sur le bouton qui a le focus
      e.preventDefault();
      if (!e.repeat) $('#check-btn').click();
      return;
    }
    const t = e.key === 'Backspace' ? '⌫' : normal(e.key);
    if (t !== '⌫' && !(t.length === 1 && ('0123456789' + signes(etat().q)).includes(t))) return;
    e.preventDefault();
    if (bouton) bouton.blur();
    taper(t);
  });

  const NOMS = { ',': 'virgule', '−': 'moins', '/': 'barre de fraction', '⌫': 'effacer' };
  const touche = t => `<button class="btn touche" data-t="${t}" aria-label="${NOMS[t] || t}">${t}</button>`;

  return {
    icone: '🔢',
    label: () => '🔢 Trouve le nombre',
    build(zone, q) {
      saisie = jugee = '';
      zone.innerHTML = `<div class="choix-texte">${q.texte}</div>
        <div class="nombre-saisie" aria-live="polite"><b></b>${q.unite ? `<span>${q.unite}</span>` : ''}</div>
        <div class="nombre-pave"><div class="nombre-chiffres">${[...'7894561230'].map(touche).join('')}</div>
          <div class="nombre-signes">${['⌫', ...signes(q)].map(touche).join('')}</div></div>`;
      $$('.touche', zone).forEach(b => b.addEventListener('click', () => taper(b.dataset.t)));
      afficher();
    },
    check() {
      const { q } = etat(), v = lire(saisie), neutre = msg => ({ ok: false, neutre: true, msg });
      if (!saisie) return neutre('Tape d\'abord ta réponse, puis touche <b>✓</b>.');
      if (!v) return neutre('Ton nombre n\'est pas fini : complète-le, puis touche <b>✓</b>.');
      if (jugee === 'fausse') return neutre('Tu as déjà essayé ce nombre : change ta réponse.');
      const juste = egal(v, lire(q.rep));
      if (juste && q.irreductible && !estIrreductible(saisie)) {
        jugee = 'juste';
        afficher();
        return neutre(saisie.includes(',') ? 'C\'est juste, mais ça se simplifie ! Écris-le <b>sans virgule</b>.' : 'C\'est juste, mais ça se simplifie !');
      }
      if (juste) {
        $('#check-btn').classList.remove('ready');
        $('#exercice .nombre-saisie').classList.add('right');
        return { ok: true, msg: 'Oui, c\'est le bon nombre ! 🎉' };
      }
      jugee = 'fausse';
      afficher();
      shake($('#exercice .nombre-saisie'));
      if (v.d === 0n) return { ok: false, msg: 'On ne peut jamais diviser par <b>zéro</b> !' };
      const piege = Object.entries(q.pieges || {}).find(([p]) => egal(v, lire(p)));
      return { ok: false, msg: piege ? piege[1] : 'Pas tout à fait ! Essaie un autre nombre.' };
    },
    rappel: q => q.rappel,
    hint: step => { const { indices } = etat().q; return indices[Math.min(step, indices.length - 1)]; },
    winText: q => `Réponse : <span class="c">${reponse(q)}</span>`,
    winScene: q => `<div class="scene choix-scene"><span>${q.texte}</span><b>💎 ${reponse(q)}</b></div>`,
    tuto: [['.nombre-pave', 'Tape ta réponse avec ces <b>touches</b>. ⌫ efface.']],
    verifie(q) {
      const v = lire(q.rep), rep = normal(q.rep), s = signes(q);
      if (!v || v.d === 0n) return `la réponse « ${q.rep} » ne se lit pas`;
      if (!/^[,−/]*$/.test(s) || new Set(s).size < s.length) return `touches inconnues ou en double : « ${q.touches} »`;
      if (rep.length > MAX || [...rep].some(c => !/\d/.test(c) && !s.includes(c))) return `la réponse « ${q.rep} » ne peut pas être tapée`;
      if (q.irreductible && !estIrreductible(rep)) return `la réponse « ${q.rep} » n'est pas irréductible`;
      for (const p of Object.keys(q.pieges || {})) {
        if (!lire(p)) return `le piège « ${p} » ne se lit pas`;
        if (egal(lire(p), v)) return `le piège « ${p} » est égal à la bonne réponse`;
      }
      if (!q.rappel || !q.indices || !q.indices.length) return 'il manque le rappel ou un indice';
      return null;
    },
  };
};
