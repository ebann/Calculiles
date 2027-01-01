/* Type « choix » : une question, plusieurs réponses. On en touche une, puis ✓.
   { id, type: 'choix', name, texte, choix: […], ok: <indice>, indices: […], rappel: { t, x, h },
     multi: true et ok: [<indices>] : on touche toutes les bonnes réponses,
     pieges: { '<choix faux>': '<message>' }, dessin: '<nom, dans dessins.js>' ou { tableau: […] } ou { graphe: {…} }, fact } */
window.TYPES.choix = ({ $, $$, Sound, shake, etat, phone, fitScreen }) => {
  const { dessin } = window;
  const boutons = () => $$('#exercice .achoice');
  const choisi = () => $('#exercice .achoice.picked');

  function choisir(btn) {
    if (etat().busy) return;
    Sound.init();
    if (etat().q.multi) {
      btn.classList.remove('wrong');
      btn.classList.toggle('picked');
      btn.setAttribute('aria-pressed', btn.classList.contains('picked'));
    } else {
      if (choisi()) choisi().classList.remove('picked');
      btn.classList.add('picked');
    }
    Sound.pop(3);
    $('#check-btn').classList.toggle('ready', !!choisi());
  }

  /* Quatre réponses : sur une ligne si elles y tiennent sur ordinateur, sinon en 2 × 2 avec des boutons de même largeur,
     et en une seule colonne si l'une d'elles ne tient pas dans la moitié. Jamais un bouton seul sur sa ligne. */
  function ranger() {
    const liste = $('#exercice .choix-liste');
    if (!liste || boutons().length !== 4) return false;
    const avant = liste.className;
    liste.className = 'choix-liste mesure';
    const larges = boutons().map(b => b.offsetWidth), dispo = liste.clientWidth, ecart = parseFloat(getComputedStyle(liste).columnGap) || 0;
    let rang = '';
    if (dispo && (phone.matches || larges.reduce((a, b) => a + b, 3 * ecart) > dispo))
      rang = Math.max(...larges) <= (Math.min(dispo, 640) - ecart) / 2 ? ' deux' : ' une';
    liste.className = 'choix-liste' + rang;
    return liste.className !== avant;
  }
  let recalage = false;

  const et = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} et ${l[l.length - 1]}` : l[0];
  const reponse = q => q.multi ? et(q.ok.map(i => q.choix[i])) : q.choix[q.ok];

  // plusieurs bonnes réponses : une réponse fausse est refusée, puis on dit s'il en manque
  function checkMulti(q) {
    const pris = boutons().filter(b => b.classList.contains('picked'));
    if (!pris.length) return { ok: false, neutre: true, msg: 'Touche d\'abord une réponse, puis <b>✓</b>.' };
    const faux = pris.filter(b => !q.ok.includes(boutons().indexOf(b)));
    if (faux.length) {
      faux.forEach(b => { b.classList.remove('picked'); b.classList.add('wrong'); b.setAttribute('aria-pressed', false); shake(b); });
      $('#check-btn').classList.toggle('ready', !!choisi());
      return { ok: false, msg: (q.pieges || {})[q.choix[boutons().indexOf(faux[0])]] || 'Une de tes réponses est fausse.' };
    }
    if (pris.length < q.ok.length) return { ok: false, msg: 'Oui, mais il en <b>manque</b>.' };
    pris.forEach(b => { b.classList.remove('picked'); b.classList.add('right'); });
    $('#check-btn').classList.remove('ready');
    if (q.dessin) $('#exercice .dessin').classList.add('gagne');
    return { ok: true, msg: 'Oui, tu les as toutes\u00a0!\u00a0🎉' };
  }

  return {
    icone: '💎',
    label: q => q && q.multi ? '💎 Choisis les réponses' : '💎 Choisis la réponse',
    build(zone, q) {
      zone.innerHTML = `<div class="choix-texte">${q.texte}</div>${dessin(q.dessin)}
        <div class="choix-liste">${q.choix.map(c => `<button class="btn achoice"${q.multi ? ' aria-pressed="false"' : ''}>${c}</button>`).join('')}</div>`;
      boutons().forEach(b => b.addEventListener('click', () => choisir(b)));
      ranger();
    },
    // la police ou la fenêtre a pu changer : on range à nouveau, puis on réajuste une seule fois
    refit() {
      if (recalage || !ranger()) return;
      recalage = true; fitScreen(); recalage = false;
    },
    check() {
      const btn = choisi(), { q } = etat();
      if (q.multi) return checkMulti(q);
      if (!btn) return { ok: false, neutre: true, msg: 'Choisis d\'abord une réponse, puis touche <b>✓</b>.' };
      const ok = boutons().indexOf(btn) === q.ok;
      btn.classList.remove('picked');
      btn.classList.add(ok ? 'right' : 'wrong');
      $('#check-btn').classList.remove('ready');
      if (!ok) { btn.disabled = true; shake(btn); }
      else if (q.dessin) $('#exercice .dessin').classList.add('gagne');
      return { ok, msg: ok ? 'Oui, c\'est la bonne réponse\u00a0!\u00a0🎉' : (q.pieges || {})[q.choix[boutons().indexOf(btn)]] || 'Pas tout à fait\u00a0! Essaie une autre réponse.' };
    },
    rappel: q => q.rappel,
    hint: step => { const { indices } = etat().q; return indices[Math.min(step, indices.length - 1)]; },
    winText: q => `Réponse : <span class="c">${reponse(q)}</span>`,
    // la réponse est déjà en haut de la fenêtre : un dessin prend tout le cadre, l'énoncé seul la reprend
    winScene: q => `<div class="scene choix-scene">${dessin(q.dessin, true) || `<span>${q.texte}</span><b>💎 ${reponse(q)}</b>`}</div>`,
    tuto: [['#exercice', 'Lis la question, puis touche la <b>bonne réponse</b>.']],
    verifie(q) {
      if (!Array.isArray(q.choix) || q.choix.length < 2) return 'il faut au moins deux choix';
      if (new Set(q.choix.map(String)).size < q.choix.length) return 'choix en double';
      const bons = q.multi ? q.ok : [q.ok];
      if (!Array.isArray(bons) || !bons.length || bons.length >= q.choix.length || bons.some(i => !Number.isInteger(i) || i < 0 || i >= q.choix.length)) return 'la bonne réponse est hors des choix';
      const piege = Object.keys(q.pieges || {}).find(p => q.choix.indexOf(p) < 0 || bons.includes(q.choix.indexOf(p)));
      if (piege) return `le piège « ${piege} » n'est pas un choix faux`;
      if (dessin.erreur(q.dessin)) return dessin.erreur(q.dessin);
      if (!q.rappel || !q.indices || !q.indices.length) return 'il manque le rappel ou un indice';
      return null;
    },
  };
};
