/* Type « partage » : on découpe un lingot en parts égales et on en prend, puis ✓.
   { id, type: 'partage', mode: 'montrer' | 'egale' | 'collection', name, texte, cible: '3/4', parts,
     indices: […], rappel: { t, x, h }, fact }
   montrer : représenter cible (toute fraction égale convient) ; egale : la même quantité que cible, avec parts parts ;
   collection : prendre cible de parts pièces. */
window.TYPES.partage = ({ $, $$, Sound, shake, etat }) => {
  const MAX = 12, MAX_PIECES = 24;
  let n, montre;                                  // n : nombre de parts ; montre : l'indice payant affiche la fraction

  const lire = f => { const m = /^(\d+)\/(\d+)$/.exec(f); return m && m.slice(1).map(Number); };
  const pgcd = (a, b) => b ? pgcd(b, a % b) : a;
  const reduire = ([a, b]) => { const g = pgcd(a, b); return [a / g, b / g]; };
  const frac = ([a, b]) => `<span class="pt-frac"><b>${a}</b><b>${b}</b></span>`;
  const pluriel = (k, mot) => `${k} ${mot}${k > 1 ? 's' : ''}`;
  const repete = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join('');
  const prises = () => $$('#exercice .pt-part[aria-pressed="true"]').length;

  const lingot = ([a, b], cls = '') => `<div class="pt-lingot ${cls}">${repete(b, i => `<i class="${i < a ? 'pris' : ''}"></i>`)}</div>`;

  function decouper(k) {
    n = k;
    const mot = etat().q.mode === 'collection' ? 'Pièce' : 'Part';
    $('#exercice .pt-parts').innerHTML = repete(n, i => `<button class="pt-part" data-i="${i}" aria-pressed="false" aria-label="${mot} ${i + 1} sur ${n}"></button>`);
    if ($('#exercice .pt-coupe')) {
      $('#exercice .pt-nombre').textContent = pluriel(n, 'part');
      $('#exercice .pt-moins').disabled = n === 1;
      $('#exercice .pt-plus').disabled = n === MAX;
    }
    afficher();
  }
  function afficher() {
    $('#exercice .pt-valeur').innerHTML = montre ? `Tu as pris ${frac([prises(), n])}` : '';
    $('#check-btn').classList.toggle('ready', prises() > 0);
  }

  function toucher(e) {
    const btn = e.target.closest('button');
    if (!btn || etat().busy) return;
    Sound.init();
    if (btn.matches('.pt-part')) {
      const pris = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', pris);
      if (pris) Sound.pop(3); else Sound.unpop();
      afficher();
    } else {
      Sound.click();
      decouper(n + (btn.matches('.pt-plus') ? 1 : -1));
    }
  }

  return {
    icone: '🪙',
    label: () => '🪙 Partage le trésor',
    build(zone, q) {
      const pieces = q.mode === 'collection';
      montre = false;
      zone.innerHTML = `<div class="choix-texte partage-texte">${q.texte}</div>
        <div class="partage">
          ${q.mode === 'egale' ? `<small>Le modèle</small>${lingot(lire(q.cible), 'pt-modele')}<small>Ton lingot</small>` : ''}
          <div class="pt-parts ${pieces ? 'pt-pieces' : 'pt-lingot'}"></div>
          ${pieces ? '' : `<div class="pt-coupe"><button class="btn pt-moins" aria-label="Une part de moins">−</button>
            <output class="pt-nombre"></output><button class="btn pt-plus" aria-label="Une part de plus">+</button></div>`}
          <div class="pt-valeur"></div>
        </div>`;
      $('.partage', zone).addEventListener('click', toucher);
      decouper(pieces ? q.parts : 1);
    },
    check() {
      const { q } = etat(), [a, b] = lire(q.cible), k = prises(), ecart = k * b - a * n;
      const mot = q.mode === 'collection' ? 'pièces' : 'parts';
      if (!k) return { ok: false, neutre: true, msg: `Touche d'abord des ${mot} pour les prendre, puis <b>✓</b>.` };
      if (!ecart && q.mode === 'egale' && n !== q.parts) {
        return { ok: false, neutre: true, msg: `C'est bien la même quantité ! Mais il faut découper ton lingot en <b>${pluriel(q.parts, 'part')}</b>.` };
      }
      if (!ecart) return { ok: true, msg: 'Oui, le partage est juste ! 🎉' };
      shake($('#exercice .pt-parts'));
      return { ok: false, msg: ecart > 0 ? 'Pas tout à fait ! Tu en as pris <b>trop</b>.' : 'Pas tout à fait ! Tu n\'en as <b>pas assez</b>.' };
    },
    rappel: q => q.rappel,
    hint(step) {
      const { indices } = etat().q;
      montre = true;
      afficher();
      return indices[Math.min(step, indices.length - 1)] + ' Je t\'affiche aussi ce que tu as pris.';
    },
    winText(q) {
      const cible = lire(q.cible), pris = [prises(), n];
      if (q.mode === 'collection') return `${frac(cible)} de ${pluriel(n, 'pièce')} = <span class="c">${pluriel(pris[0], 'pièce')}</span>`;
      return frac(cible) + (String(pris) === String(cible) ? '' : ` = <span class="c">${frac(pris)}</span>`);
    },
    winScene(q) {
      const cible = lire(q.cible), pris = [prises(), n];
      let dessin = lingot(pris);
      if (q.mode === 'egale') dessin = `<div class="pt-pile">${dessin}${lingot(cible, 'pt-modele')}</div>`;
      if (q.mode === 'collection') {              // un tas par part : 3/4 de 12 = 3 tas sur 4
        const [a, b] = n % cible[1] ? reduire(cible) : cible;
        dessin = `<div class="pt-tas">${repete(b, i => `<div class="${i < a ? 'pris' : ''}">${'<i></i>'.repeat(n / b)}</div>`)}</div>`;
      }
      return `<div class="scene partage-scene">${dessin}</div>`;
    },
    tuto: [
      ['#exercice .pt-coupe', '<b>−</b> et <b>+</b> découpent le lingot en <b>parts égales</b>.'],
      ['#exercice .pt-parts', '<b>Touche</b> ce que tu veux prendre. Touche encore pour reposer.'],
    ],
    verifie(q) {
      const cible = lire(q.cible);
      if (!['montrer', 'egale', 'collection'].includes(q.mode)) return 'mode inconnu';
      if (!cible || !cible[0] || cible[0] > cible[1]) return 'la cible doit être une fraction plus grande que 0, et de 1 au plus';
      if (q.mode === 'montrer' && reduire(cible)[1] > MAX) return `impossible avec ${MAX} parts au plus`;
      if (q.mode !== 'montrer') {
        if (!Number.isInteger(q.parts) || q.parts < 1) return 'il manque le nombre de parts';
        if (q.mode === 'egale' && Math.max(q.parts, cible[1]) > MAX) return `impossible avec ${MAX} parts au plus`;
        if (q.mode === 'collection' && q.parts > MAX_PIECES) return `pas plus de ${MAX_PIECES} pièces`;
        if (cible[0] * q.parts % cible[1]) return 'la réponse n\'est pas un nombre entier de parts ou de pièces';
      }
      if (!q.rappel || !q.indices || !q.indices.length) return 'il manque le rappel ou un indice';
      return null;
    },
  };
};
