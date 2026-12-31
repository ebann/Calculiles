/* Type « ecrins » : on touche chaque lot d'écrins qui a pile une place par rubis, puis ✓.
   { id, type: 'ecrins', name, texte, rubis: 36, lots: [[écrins, places, colonnes], …], dessin, indices: […], rappel: { t, x, h }, fact }
   Les rubis ne remplissent les lots touchés qu'après ✓ : on voit ce qui reste dehors ou vide. */
window.TYPES.ecrins = ({ $, $$, Sound, shake, etat }) => {
  const { dessin } = window;
  let choisis;                                     // les numéros des lots touchés

  const juste = (q, i) => q.lots[i][0] * q.lots[i][1] === q.rubis;
  const bilan = (q, i) => {
    const reste = q.rubis - q.lots[i][0] * q.lots[i][1];
    return reste > 0 ? `${reste} rubis dehors` : reste < 0 ? `${-reste} places vides` : `Pile ${q.rubis} places`;
  };

  // les lots reviennent vides dès qu'on change son choix
  function vider() {
    $$('#exercice .ecrin-lot').forEach(b => {
      b.classList.remove('rempli', 'juste', 'faux');
      b.querySelector('.ecrin-bilan').textContent = '';
    });
  }

  function toucher(i) {
    if (etat().busy) return;
    Sound.init();
    Sound.click();
    vider();
    if (!choisis.delete(i)) choisis.add(i);
    $$('#exercice .ecrin-lot').forEach((b, k) => b.setAttribute('aria-pressed', choisis.has(k)));
    $('#check-btn').classList.toggle('ready', choisis.size > 0);
  }

  return {
    icone: '💎',
    label: () => '💎 Choisis les écrins',
    build(zone, q) {
      choisis = new Set();
      const lots = q.lots.map(([n, places, colonnes], i) => {
        let k = 0;
        const boites = Array.from({ length: n }, () => `<span class="ecrin" style="grid-template-columns:repeat(${colonnes},1fr)">${Array.from({ length: places }, () => {
          const rang = k++;
          return `<i${rang < q.rubis ? ` class="plein" style="--k:${rang}"` : ''}></i>`;
        }).join('')}</span>`).join('');
        return `<button class="ecrin-lot" data-i="${i}" aria-pressed="false"><span class="ecrin-nom">${n} écrins de ${places}</span><span class="ecrin-boites" aria-hidden="true">${boites}</span><span class="ecrin-bilan" aria-live="polite"></span></button>`;
      }).join('');
      zone.innerHTML = `<div class="choix-texte">${q.texte}</div><div class="ecrin-lots">${lots}</div>`;
      $$('.ecrin-lot', zone).forEach(b => b.addEventListener('click', () => toucher(+b.dataset.i)));
    },
    check() {
      const { q } = etat();
      if (!choisis.size) return { ok: false, neutre: true, msg: 'Touche d\'abord un <b>lot</b>, puis <b>✓</b>.' };
      const boutons = $$('#exercice .ecrin-lot');
      choisis.forEach(i => {
        boutons[i].classList.add('rempli', juste(q, i) ? 'juste' : 'faux');
        boutons[i].querySelector('.ecrin-bilan').textContent = bilan(q, i);
      });
      const faux = [...choisis].find(i => !juste(q, i));
      if (faux !== undefined) {
        shake(boutons[faux]);
        const [n, places] = q.lots[faux];
        return { ok: false, msg: `${n} écrins de ${places}\u00a0: <b>${bilan(q, faux)}</b>.` };
      }
      if (q.lots.some((_, i) => juste(q, i) && !choisis.has(i))) return { ok: false, msg: 'Oui, mais un <b>autre lot</b> marche aussi.' };
      $('#check-btn').classList.remove('ready');
      return { ok: true, msg: `Oui, pile ${q.rubis} places\u00a0!\u00a0🎉` };
    },
    rappel: q => q.rappel,
    hint: step => { const { indices } = etat().q; return indices[Math.min(step, indices.length - 1)]; },
    winText: q => q.lots.filter((_, i) => juste(q, i)).map(([n, places]) => `<span class="c">${n}\u00a0×\u00a0${places}</span>`).join(' et ') + ` font ${q.rubis}`,
    winScene: q => `<div class="scene choix-scene">${dessin(q.dessin, true)}</div>`,
    tuto: [
      ['#exercice .ecrin-lots', 'Touche <b>tous les lots</b> qui conviennent, puis <b>✓</b>.'],
    ],
    verifie(q) {
      if (!Number.isInteger(q.rubis) || !q.lots?.every(l => l.length === 3 && l.every(x => Number.isInteger(x) && x > 0))) return 'les lots d\'écrins sont mal écrits';
      const bons = q.lots.filter((_, i) => juste(q, i)).length;
      if (!bons || bons === q.lots.length) return 'il faut au moins un bon lot et un mauvais';
      if (dessin.erreur(q.dessin)) return dessin.erreur(q.dessin);
      return q.rappel && q.indices?.length ? null : 'il manque le rappel ou un indice';
    },
  };
};
