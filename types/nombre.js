/* Type « nombre » : une question, on tape la réponse sur un pavé dessiné dans le jeu, puis ✓.
   { id, type: 'nombre', name, texte, rep: '12' | '-3,5' | '3/4', unite, irreductible, touches: ',-/',
     indices: […], rappel: { t, x, h }, pieges: { '<réponse fausse>': '<message>' },
     dessin: '<nom, dans dessins.js>', coffre: true, fact }
   Boss de l'île, ou question « coffre: true » : la réponse, un entier positif, est le code d'un coffre à digicode. */
window.TYPES.nombre = ({ $, $$, Sound, shake, etat }) => {
  const { dessin } = window;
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
  // la réponse est le code d'un coffre
  const code = () => !!(etat() && (etat().boss || etat().q.coffre));

  /* ---------- le coffre : la classe « ouvert » lance toute l'animation (style.css) ----------
     Aucun minuteur : si la joueuse s'en va, le coffre disparaît et tout s'arrête avec lui. */
  // le coffre ne libère que des pierres brutes
  const PIERRE = '<svg viewBox="0 0 40 40"><path d="M8 29 4 19 11 9 22 4 34 11 37 24 29 35 15 36Z" fill="#8d8794" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><path d="M11 9 22 4 34 11 23 14Z" fill="#fff" opacity=".35"/><path d="M12 19 23 13 31 20 25 30 14 28Z" fill="var(--ic)"/><path d="M12 19 23 13 20 23Z" fill="#fff" opacity=".45"/><path d="M25 30 31 20 20 23Z" fill="#1a0a3a" opacity=".25"/></svg>';
  // où retombe chaque pierre : [x, y] en pourcentage du coffre
  const CHUTES = [[-62, 34], [58, 38], [-34, -58], [32, -62], [-88, -14], [84, -10], [0, -84], [-14, 58], [18, 60]];
  const coffre = (cadenas = '') => `<div class="coffre" style="--ic:${etat().level.color}">
    <svg class="cf-bas" viewBox="84 128 344 300" aria-hidden="true">
      <ellipse cx="256" cy="420" rx="170" ry="14" fill="#7a5520" opacity=".25"/>
      <path d="M112 200H400V300H112Z" fill="#5a2f14"/><ellipse class="cf-lueur" cx="256" cy="282" rx="138" ry="60" fill="#ffe98a"/>
      <g class="cf-couvercle"><path d="M100 280V238Q100 136 202 136H310Q412 136 412 238V280Z" fill="#c9803f"/><path d="M118 212Q128 156 204 154H308Q384 156 394 212Z" fill="#e3a05c"/>
        <path d="M146 142H184V274H146Z M328 142H366V274H328Z M106 256H406V280H106Z" fill="#ffd23f"/><path d="M100 280V238Q100 136 202 136H310Q412 136 412 238V280Z" fill="none" stroke="#6b3d1c" stroke-width="12" stroke-linejoin="round"/></g>
    </svg>
    <div class="cf-pierres" aria-hidden="true">${CHUTES.map(([x, y], k) => `<i style="--x:${x}%;--y:${y}%;--k:${k}">${PIERRE}</i>`).join('')}</div>
    <svg class="cf-caisse" viewBox="84 128 344 300" aria-hidden="true">
      <rect x="100" y="274" width="312" height="146" rx="26" fill="#c9803f"/><path d="M106 300Q106 280 126 280H386Q406 280 406 300V312H106Z M146 280H184V414H146Z M328 280H366V414H328Z" fill="#ffd23f"/>
      <rect x="100" y="274" width="312" height="146" rx="26" fill="none" stroke="#6b3d1c" stroke-width="12"/></svg>
    ${cadenas}</div>`;
  const CADENAS = '<i class="cadenas" aria-hidden="true"></i>';
  // l'écran du digicode : une case par chiffre, et un voyant
  const ecran = q => `<div class="dg-ecran"><div class="nombre-saisie" aria-live="polite" aria-label="Code">${'<b></b>'.repeat(normal(q.rep).length)}${q.unite ? `<span>${q.unite}</span>` : ''}</div><i class="dg-voyant"></i></div>`;
  function ouvrir() {
    const c = $('#exercice .coffre');
    c.addEventListener('animationstart', e => {
      if (e.animationName === 'cfCouvercle') Sound.whoosh();
      if (e.animationName === 'cfPierre') Sound.pop(3 + $$('i', c).indexOf(e.target) % 5);
    });
    c.classList.add('ouvert');
  }

  function afficher() {
    const el = $('#exercice .nombre-saisie');
    if (code()) $$('b', el).forEach((b, i) => { b.textContent = saisie[i] || '–'; });
    else $('b', el).textContent = saisie || '?';
    el.classList.toggle('vide', !saisie);
    el.classList.toggle('wrong', jugee === 'fausse');
    $('#check-btn').classList.toggle('ready', !jugee && (code() ? saisie.length === normal(etat().q.rep).length : COMPLET.test(saisie)));
  }
  function taper(t) {
    if (etat().busy) return;
    Sound.init();
    // après un essai jugé, une touche recommence ; ⌫ permet de corriger
    const suite = t === '⌫' ? saisie.slice(0, -1) : (jugee ? '' : saisie) + t;
    if (suite.length > (code() ? normal(etat().q.rep).length : MAX) || !EN_COURS.test(suite)) { Sound.nope(); return; }
    saisie = suite;
    jugee = '';
    Sound.click();
    afficher();
  }

  // les écouteurs sont posés une fois pour toute la partie : ils n'agissent que pendant un exercice « nombre »
  const actif = () => etat() && etat().q.type === 'nombre' && !$('#screen-game').hidden;
  // un bouton touché à la souris ne garde pas le focus : Entrée recliquerait dessus au lieu de valider
  document.addEventListener('click', e => { if (e.detail && actif() && document.activeElement.matches('button') && !document.activeElement.closest('.modal')) document.activeElement.blur(); });
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || !actif()) return;
    if ($('.modal:not([hidden]), #tuto:not([hidden]), #discover:not([hidden])')) return;
    const bouton = document.activeElement.closest('button');
    if (e.key === 'Enter') {
      if (bouton && !e.repeat) return;      // le navigateur clique déjà sur le bouton qui a le focus
      e.preventDefault();
      if (!e.repeat) $('#check-btn').click();
      return;
    }
    const t = e.key === 'Backspace' ? '⌫' : normal(e.key);
    if (t !== '⌫' && !(t.length === 1 && ('0123456789' + (code() ? '' : signes(etat().q))).includes(t))) return;
    e.preventDefault();
    if (bouton) bouton.blur();
    taper(t);
  });

  const NOMS = { ',': 'virgule', '−': 'moins', '/': 'barre de fraction', '⌫': 'effacer' };
  const touche = t => `<button class="btn touche" data-t="${t}" aria-label="${NOMS[t] || t}">${t}</button>`;

  return {
    icone: '🔢',
    label: q => q.coffre ? '🔐 Trouve le code' : '🔢 Trouve le nombre',
    build(zone, q) {
      saisie = jugee = '';
      zone.innerHTML = `<div class="choix-texte">${q.texte}</div>` + (code()
        ? `${coffre(CADENAS)}<div class="nombre-pave digicode">${ecran(q)}<div class="nombre-chiffres">${[...'1234567890⌫'].map(touche).join('')}</div></div>`
        : `${dessin(q.dessin)}<div class="nombre-saisie" aria-live="polite"><b></b>${q.unite ? `<span>${q.unite}</span>` : ''}</div>
        <div class="nombre-pave"><div class="nombre-chiffres">${[...'7894561230'].map(touche).join('')}</div>
          <div class="nombre-signes">${['⌫', ...signes(q)].map(touche).join('')}</div></div>`);
      $$('.touche', zone).forEach(b => b.addEventListener('click', () => taper(b.dataset.t)));
      afficher();
    },
    check() {
      const { q } = etat(), v = lire(saisie), neutre = msg => ({ ok: false, neutre: true, msg });
      if (code() && saisie.length < normal(q.rep).length) return neutre('Tape tous les chiffres du code, puis touche <b>✓</b>.');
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
        if (code()) { ouvrir(); return { ok: true, msg: 'Clic ! C\'est le bon code, le coffre s\'ouvre ! 🎉' }; }
        if (q.dessin) $('#exercice .dessin').classList.add('gagne');
        return { ok: true, msg: 'Oui, c\'est le bon nombre ! 🎉' };
      }
      jugee = 'fausse';
      afficher();
      $$(code() ? '#exercice .digicode, #exercice .cadenas' : '#exercice .nombre-saisie').forEach(shake);
      if (v.d === 0n) return { ok: false, msg: 'On ne peut jamais diviser par <b>zéro</b> !' };
      const piege = Object.entries(q.pieges || {}).find(([p]) => egal(v, lire(p)));
      return { ok: false, msg: piege ? piege[1] : code() ? 'Le cadenas résiste ! Essaie un autre code.' : 'Pas tout à fait ! Essaie un autre nombre.' };
    },
    rappel: q => q.rappel,
    hint: step => { const { indices } = etat().q; return indices[Math.min(step, indices.length - 1)]; },
    winText: q => `Réponse : <span class="c">${reponse(q)}</span>`,
    winScene: q => code() ? `<div class="scene coffre-scene">${coffre().replace('"coffre"', '"coffre ouvert"')}<b>${reponse(q)}</b></div>` : `<div class="scene choix-scene">${dessin(q.dessin, true) || `<span>${q.texte}</span>`}<b>💎 ${reponse(q)}</b></div>`,
    tuto: [['.nombre-pave', 'Tape ta réponse avec ces <b>touches</b>. ⌫ efface.']],
    // le code d'un coffre, boss ou non : son digicode n'a que des chiffres
    verifieBoss: q => /^[1-9]\d*$/.test(q.rep) ? null : `le code « ${q.rep} » n'est pas un entier positif`,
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
      if (q.coffre && this.verifieBoss(q)) return this.verifieBoss(q);
      if (q.dessin && !dessin.existe(q.dessin)) return `dessin inconnu « ${q.dessin} »`;
      if (!q.rappel || !q.indices || !q.indices.length) return 'il manque le rappel ou un indice';
      return null;
    },
  };
};
