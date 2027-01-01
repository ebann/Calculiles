/* Type « tri » : on range chaque carte dans la bonne boîte, puis ✓. On touche une carte, puis une boîte.
   { id, type: 'tri', name, texte, boites: ['Somme', 'Produit'], cartes: [['5 × n + 2', 0], ['5 × (n + 2)', 1], …],
     pieges: { '<numéro de la carte>': '<message>' }, indices: […], rappel: { t, x, h }, fact }
   Une carte : [son texte, le numéro de sa boîte]. Les numéros commencent à 0. */
window.TYPES.tri = ({ $, $$, Sound, shake, etat }) => {
  let place = [], prise = -1;                      // place[k] : la boîte de la carte k, ou -1 ; prise : la carte tenue, ou -1

  const cartes = () => $$('#exercice .tri-carte');
  const et = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} et ${l[l.length - 1]}` : l[0];

  function afficher() {
    cartes().forEach(c => {
      const k = +c.dataset.k, cible = place[k] < 0 ? $('#exercice .tri-pile') : $$('#exercice .tri-dedans')[place[k]];
      if (c.parentElement !== cible) cible.appendChild(c);
      c.setAttribute('aria-pressed', k === prise);
    });
    $('#exercice .tri-jeu').classList.toggle('tient', prise >= 0);
    $('#check-btn').classList.toggle('ready', place.every(b => b >= 0));
  }
  // une carte déjà rangée ressort de sa boîte
  function prendre(k) {
    if (etat().busy) return;
    Sound.init();
    Sound.click();
    cartes().find(c => +c.dataset.k === k).classList.remove('wrong');
    if (place[k] >= 0) { place[k] = -1; prise = k; }
    else prise = prise === k ? -1 : k;
    afficher();
  }
  function poser(b) {
    if (etat().busy || prise < 0) return;
    Sound.init();
    Sound.pop(3);
    place[prise] = b;
    prise = -1;
    afficher();
  }

  const boites = (q, dedans = () => '') => `<div class="tri-boites">${q.boites.map((nom, b) =>
    `<div class="tri-boite" data-b="${b}"><button class="tri-nom" aria-label="Ranger dans ${nom}">${nom}</button><div class="tri-dedans">${dedans(b)}</div></div>`).join('')}</div>`;

  return {
    icone: '🗂️',
    label: () => '🗂️ Range les cartes',
    build(zone, q) {
      place = q.cartes.map(() => -1);
      prise = -1;
      zone.innerHTML = `<div class="choix-texte">${q.texte}</div>
        <div class="tri-jeu"><div class="tri-pile">${q.cartes.map(([t], k) => `<button class="tri-carte" data-k="${k}" aria-pressed="false">${t}</button>`).join('')}</div>${boites(q)}</div>`;
      cartes().forEach(c => c.addEventListener('click', e => { e.stopPropagation(); prendre(+c.dataset.k); }));
      $$('.tri-boite', zone).forEach(b => b.addEventListener('click', () => poser(+b.dataset.b)));
      afficher();
    },
    check() {
      const { q } = etat();
      if (place.some(b => b < 0)) return { ok: false, neutre: true, msg: 'Range d\'abord <b>toutes</b> les cartes, puis touche <b>✓</b>.' };
      const fausses = q.cartes.map((_, k) => k).filter(k => place[k] !== q.cartes[k][1]);
      if (!fausses.length) {
        cartes().forEach(c => c.classList.add('right'));
        $('#check-btn').classList.remove('ready');
        return { ok: true, msg: 'Oui, tout est bien rangé\u00a0!\u00a0🎉' };
      }
      // les cartes mal rangées reviennent dans la pile
      fausses.forEach(k => { place[k] = -1; });
      afficher();
      fausses.forEach(k => { const c = cartes().find(x => +x.dataset.k === k); c.classList.add('wrong'); shake(c); });
      return { ok: false, msg: (q.pieges || {})[fausses[0]] || 'Une carte n\'était pas dans la bonne boîte.' };
    },
    rappel: q => q.rappel,
    hint: step => { const { indices } = etat().q; return indices[Math.min(step, indices.length - 1)]; },
    winText: q => q.boites.map((nom, b) => `${nom} : <span class="c">${et(q.cartes.filter(c => c[1] === b).map(c => c[0]))}</span>`).join('<br>'),
    winScene: q => `<div class="scene choix-scene tri-jeu">${boites(q, b => q.cartes.filter(c => c[1] === b).map(c => `<span class="tri-carte right">${c[0]}</span>`).join(''))}</div>`,
    tuto: [
      ['#exercice .tri-pile', 'Touche une <b>carte</b>…'],
      ['#exercice .tri-boites', '… puis la <b>boîte</b> où tu la ranges.'],
    ],
    verifie(q) {
      if (!Array.isArray(q.boites) || q.boites.length < 2 || q.boites.length > 3) return 'il faut 2 ou 3 boîtes';
      if (!Array.isArray(q.cartes) || q.cartes.length < 2 || q.cartes.length > 6) return 'il faut de 2 à 6 cartes';
      if (q.cartes.some(c => !Array.isArray(c) || !c[0] || !Number.isInteger(c[1]) || c[1] < 0 || c[1] >= q.boites.length)) return 'une carte est mal écrite';
      if (q.boites.some((_, b) => !q.cartes.some(c => c[1] === b))) return 'une boîte reste vide';
      if (Object.keys(q.pieges || {}).some(k => !q.cartes[k])) return 'un piège ne correspond à aucune carte';
      return q.rappel && q.indices?.length ? null : 'il manque le rappel ou un indice';
    },
  };
};
