/* La saisie d'un nombre, commune aux types « nombre » et « tableau » : le lire, le comparer, et le pavé de touches.
   clavier() sert aussi au type « balance ». */
window.SAISIE = (() => {
  /* ---------- lire et comparer : des fractions d'entiers, jamais de décimaux flottants ---------- */
  const TERME = '−?\\d+(?:,\\d+)?', DEBUT = '−?(?:\\d+(?:,\\d*)?)?';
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

  /* ---------- le pavé ---------- */
  const NOMS = { ',': 'virgule', '−': 'moins', '/': 'barre de fraction', '⌫': 'effacer' };
  const touche = t => `<button class="btn touche" data-t="${t}" aria-label="${NOMS[t] || t}">${t}</button>`;
  // signes : les touches en plus, déjà passées par normal()
  const pave = signes => `<div class="nombre-pave"><div class="nombre-chiffres">${[...'7894561230'].map(touche).join('')}</div>
          <div class="nombre-signes">${['⌫', ...signes].map(touche).join('')}</div></div>`;
  // une touche → la saisie qui suit, ou null si elle ne mène à aucun nombre
  function ajouter(saisie, t, max) {
    const suite = t === '⌫' ? saisie.slice(0, -1) : saisie + t;
    return suite.length > max || !EN_COURS.test(suite) ? null : suite;
  }
  // une touche du clavier → la touche du pavé, ou null si le pavé ne l'a pas
  function duClavier(key, signes) {
    const t = key === 'Backspace' ? '⌫' : normal(key);
    return t === '⌫' || (t.length === 1 && ('0123456789' + signes).includes(t)) ? t : null;
  }

  /* ---------- le clavier d'un ordinateur ----------
     Les écouteurs sont posés une fois pour toute la partie : ils n'agissent que si actif().
     geste(key) → ce que fait la touche, ou rien. Entrée valide.
     Un bouton « garde-focus » garde le focus quand on tape ; sur un bouton « entree-valide », Entrée valide aussi. */
  function clavier({ $, actif, geste }) {
    // un bouton touché à la souris ne garde pas le focus : Entrée recliquerait dessus au lieu de valider
    document.addEventListener('click', e => { if (e.detail && actif() && document.activeElement.matches('button') && !document.activeElement.closest('.modal')) document.activeElement.blur(); });
    document.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey || !actif()) return;
      // une bulle « free » laisse jouer : c'est un coach qui attend un geste
      if ($('.modal:not([hidden]), #tuto:not([hidden]):not(.free), #discover:not([hidden])')) return;
      const bouton = document.activeElement.closest('button');
      if (e.key === 'Enter') {
        if (bouton && !bouton.matches('.entree-valide') && !e.repeat) return;      // le navigateur clique déjà sur le bouton qui a le focus
        e.preventDefault();
        if (!e.repeat) $('#check-btn').click();
        return;
      }
      const agir = geste(e.key);
      if (!agir) return;
      e.preventDefault();
      if (bouton && !bouton.matches('.garde-focus')) bouton.blur();
      agir();
    });
  }

  /* ---------- contrôler une question ---------- */
  // → un message si la réponse ne peut pas être tapée avec ces touches, sinon null
  function verifie(reponse, touches, max) {
    const v = lire(reponse), rep = normal(reponse), s = normal(touches || '');
    if (!v || v.d === 0n) return `la réponse « ${reponse} » ne se lit pas`;
    if (!/^[,−/]*$/.test(s) || new Set(s).size < s.length) return `touches inconnues ou en double : « ${touches} »`;
    if (rep.length > max || [...rep].some(c => !/\d/.test(c) && !s.includes(c))) return `la réponse « ${reponse} » ne peut pas être tapée`;
    return null;
  }
  // pieges : { '<réponse fausse>': '<message>' }
  function verifiePieges(pieges, reponse) {
    for (const p of Object.keys(pieges || {})) {
      if (!lire(p)) return `le piège « ${p} » ne se lit pas`;
      if (egal(lire(p), lire(reponse))) return `le piège « ${p} » est égal à la bonne réponse`;
    }
    return null;
  }
  const piege = (pieges, v) => (Object.entries(pieges || {}).find(([p]) => egal(v, lire(p))) || [])[1];

  return { normal, lire, egal, complet: s => COMPLET.test(s), touche, pave, ajouter, duClavier, clavier, verifie, verifiePieges, piege };
})();
