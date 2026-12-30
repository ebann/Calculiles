/* Type « corde » : on touche la marque où couper la corde, puis ✓.
   { id, type: 'corde', name, texte, longueur: 7, parts: 8, coupe: 4, dessin, indices: […], rappel: { t, x, h }, fact }
   La corde mesure longueur/parts de mètre ; il faut en couper coupe/parts, au bout de droite. */
window.TYPES.corde = ({ $, $$, Sound, shake, etat }) => {
  const { dessin } = window;
  let marque;                                      // la marque choisie, en parts depuis la gauche ; 0 : aucune

  const place = (q, k) => `${k * 100 / q.parts}%`;
  const nom = (q, k) => k === 0 ? '0' : k === q.parts ? '1 m' : `${k}/${q.parts}`;

  function choisir(k) {
    if (etat().busy) return;
    Sound.init();
    marque = k;
    Sound.click();
    $$('#exercice .corde-marque').forEach(b => b.setAttribute('aria-pressed', +b.dataset.k === k));
    $('#check-btn').classList.add('ready');
  }

  return {
    icone: '✂️',
    label: () => '✂️ Coupe la corde',
    build(zone, q) {
      marque = 0;
      const marques = Array.from({ length: q.parts + 1 }, (_, k) => {
        const peut = k > 0 && k < q.longueur;
        return `<button class="corde-marque" data-k="${k}" style="left:${place(q, k)};width:${place(q, 1)}" aria-pressed="false" aria-label="${peut ? `Couper à ${nom(q, k)}` : nom(q, k)}"${peut ? '' : ' disabled'}><i></i><span>${nom(q, k)}</span></button>`;
      }).join('');
      zone.innerHTML = `<div class="choix-texte">${q.texte}</div>
        <p class="corde-aide">Touche la marque où tu donnes le coup de ciseaux.</p>
        <div class="corde-jeu"><div class="corde-fil" style="width:${place(q, q.longueur)}"></div><div class="corde-bout"></div>${marques}</div>`;
      $$('.corde-marque', zone).forEach(b => b.addEventListener('click', () => choisir(+b.dataset.k)));
    },
    check() {
      const { q } = etat();
      if (!marque) return { ok: false, neutre: true, msg: 'Touche d\'abord une <b>marque</b>, puis <b>✓</b>.' };
      const coupe = q.longueur - marque;
      if (coupe !== q.coupe) {
        shake($('#exercice .corde-jeu'));
        return { ok: false, msg: `Le bout coupé mesure <b>${coupe}/${q.parts}\u00a0m</b>. Ce n'est pas la bonne longueur.` };
      }
      const fil = $('#exercice .corde-fil'), bout = $('#exercice .corde-bout');
      bout.style.cssText = `left:${place(q, marque)};width:${place(q, coupe)}`;
      fil.style.width = place(q, marque);
      $('#exercice .corde-jeu').classList.add('coupee');
      $('#check-btn').classList.remove('ready');
      return { ok: true, msg: `Oui, il reste ${marque}/${q.parts}\u00a0m\u00a0!\u00a0🎉` };
    },
    rappel: q => q.rappel,
    hint: step => { const { indices } = etat().q; return indices[Math.min(step, indices.length - 1)]; },
    winText: q => `Il reste <span class="c">${q.longueur - q.coupe}/${q.parts}\u00a0m</span>`,
    winScene: q => `<div class="scene choix-scene">${dessin(q.dessin, true)}</div>`,
    tuto: [
      ['#exercice .corde-jeu', 'Touche une <b>marque</b> sous la corde, puis <b>✓</b> pour couper.'],
    ],
    verifie(q) {
      if (![q.longueur, q.parts, q.coupe].every(Number.isInteger) || q.parts > 12 || q.longueur > q.parts || q.coupe < 1 || q.coupe >= q.longueur) return 'la corde ou la coupe est impossible';
      if (dessin.erreur(q.dessin)) return dessin.erreur(q.dessin);
      return q.rappel && q.indices?.length ? null : 'il manque le rappel ou un indice';
    },
  };
};
