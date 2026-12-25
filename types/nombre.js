/* Type « nombre » : une question, on tape la réponse sur un pavé dessiné dans le jeu, puis ✓.
   { id, type: 'nombre', name, texte, rep: '12' | '-3,5' | '3/4', unite, irreductible, touches: ',-/',
     indices: […], rappel: { t, x, h }, pieges: { '<réponse fausse>': '<message>' }, fact }
   Boss de l'île : la même question, avec un entier positif pour réponse. La saisie devient le cadenas d'un coffre. */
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
  const boss = () => !!(etat() && etat().boss);

  /* ---------- le coffre du boss : la classe « ouvert » lance toute l'animation (style.css) ----------
     Aucun minuteur : si la joueuse s'en va, le coffre disparaît et tout s'arrête avec lui. */
  const PIERRE = '<svg viewBox="0 0 40 40"><path d="M9 7H31L38 16 20 36 2 16Z" fill="var(--ic)" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><path d="M9 7 14 16H2Z M20 7 26 16H14Z" fill="#fff" opacity=".55"/><path d="M14 16H26L20 36Z" fill="#fff" opacity=".25"/></svg>';
  // où retombe chaque pierre : [x, y] en pourcentage du coffre
  const CHUTES = [[-62, 34], [58, 38], [-34, -58], [32, -62], [-88, -14], [84, -10], [0, -84], [-14, 58], [18, 60]];
  const coffre = cadenas => `<div class="coffre" style="--ic:${etat().level.color}">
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
  const cadenas = q => `<div class="nombre-saisie cadenas" aria-live="polite" aria-label="Combinaison">${'<b class="molette"></b>'.repeat(normal(q.rep).length)}</div>${q.unite ? `<small class="cf-unite">en ${q.unite}</small>` : ''}`;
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
    if (boss()) $$('.molette', el).forEach((m, i) => {
      const c = saisie[i] || '?';
      if (m.textContent === c) return;
      m.textContent = c;
      m.classList.toggle('mise', c !== '?');
    });
    else $('b', el).textContent = saisie || '?';
    el.classList.toggle('vide', !saisie);
    el.classList.toggle('wrong', jugee === 'fausse');
    $('#check-btn').classList.toggle('ready', !jugee && (boss() ? saisie.length === normal(etat().q.rep).length : COMPLET.test(saisie)));
  }
  function taper(t) {
    if (etat().busy) return;
    Sound.init();
    // après un essai jugé, une touche recommence ; ⌫ permet de corriger
    const suite = t === '⌫' ? saisie.slice(0, -1) : (jugee ? '' : saisie) + t;
    if (suite.length > (boss() ? normal(etat().q.rep).length : MAX) || !EN_COURS.test(suite)) { Sound.nope(); return; }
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
    if (t !== '⌫' && !(t.length === 1 && ('0123456789' + (boss() ? '' : signes(etat().q))).includes(t))) return;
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
      const s = boss() ? '' : signes(q);
      zone.innerHTML = `<div class="choix-texte">${q.texte}</div>
        ${boss() ? coffre(cadenas(q)) : `<div class="nombre-saisie" aria-live="polite"><b></b>${q.unite ? `<span>${q.unite}</span>` : ''}</div>`}
        <div class="nombre-pave"><div class="nombre-chiffres">${[...'7894561230'].map(touche).join('')}</div>
          <div class="nombre-signes">${['⌫', ...s].map(touche).join('')}</div></div>`;
      $$('.touche', zone).forEach(b => b.addEventListener('click', () => taper(b.dataset.t)));
      afficher();
    },
    check() {
      const { q } = etat(), v = lire(saisie), neutre = msg => ({ ok: false, neutre: true, msg });
      if (boss() && saisie.length < normal(q.rep).length) return neutre('Remplis toutes les molettes du cadenas, puis touche <b>✓</b>.');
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
        if (boss()) { ouvrir(); return { ok: true, msg: 'Clic ! C\'est le bon code, le coffre s\'ouvre ! 🎉' }; }
        return { ok: true, msg: 'Oui, c\'est le bon nombre ! 🎉' };
      }
      jugee = 'fausse';
      afficher();
      shake($('#exercice .nombre-saisie'));
      if (v.d === 0n) return { ok: false, msg: 'On ne peut jamais diviser par <b>zéro</b> !' };
      const piege = Object.entries(q.pieges || {}).find(([p]) => egal(v, lire(p)));
      return { ok: false, msg: piege ? piege[1] : boss() ? 'Le cadenas résiste ! Essaie un autre code.' : 'Pas tout à fait ! Essaie un autre nombre.' };
    },
    rappel: q => q.rappel,
    hint: step => { const { indices } = etat().q; return indices[Math.min(step, indices.length - 1)]; },
    winText: q => `Réponse : <span class="c">${reponse(q)}</span>`,
    winScene: q => boss() ? `<div class="scene coffre-scene">${coffre('').replace('"coffre"', '"coffre ouvert"')}<b>${reponse(q)}</b></div>` : `<div class="scene choix-scene"><span>${q.texte}</span><b>💎 ${reponse(q)}</b></div>`,
    tuto: [['.nombre-pave', 'Tape ta réponse avec ces <b>touches</b>. ⌫ efface.']],
    // le boss de l'île : ses molettes n'acceptent que des chiffres
    verifieBoss: q => /^[1-9]\d*$/.test(q.rep) ? null : `la réponse du boss « ${q.rep} » n'est pas un entier positif`,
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
