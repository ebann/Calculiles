/* Type « partage » : on dépose de l'or dans un panier (un lingot qu'on coupe, ou des pièces), et ✓.
   { id, type: 'partage', mode: 'montrer' | 'egale' | 'collection', name, texte, cible: '3/4', parts,
     indices: […], rappel: { t, x, h }, fact }
   montrer : mettre cible du lingot dans le panier (peu importe la découpe) ; egale : le lingot arrive coupé en
   parts morceaux égaux, il faut en mettre la même quantité que cible ; collection : mettre cible de parts pièces dans le panier.
   payer : { prix, pieges, dessin } ; on pose sur le comptoir des pièces de 1, 5 et 10, autant qu'on veut. */
window.TYPES.partage = ({ $, $$, Sound, shake, etat }) => {
  // la règle du lingot a 12 traits : moitiés, tiers, quarts, sixièmes et douzièmes tombent juste
  const REGLE = 12, MAX_PIECES = 24, VALEURS = [1, 5, 10], MAX_POSEES = 20;
  const { dessin } = window;
  let marques, morceaux, panier, montre;          // marques : traits choisis ; morceaux : [début, fin], après la coupe ; panier : leurs numéros

  const lire = f => { const m = /^(\d+)\/(\d+)$/.exec(f); return m && m.slice(1).map(Number); };
  const pgcd = (a, b) => b ? pgcd(b, a % b) : a;
  const reduire = ([a, b]) => { const g = pgcd(a, b); return [a / g, b / g]; };
  const frac = ([a, b]) => `<span class="pt-frac"><b>${a}</b><b>${b}</b></span>`;
  const pluriel = (k, mot) => `${k} ${mot}${k > 1 ? 's' : ''}`;
  const repete = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join('');

  /* ---------- le lingot : un bloc d'or aux bouts en biseau, vu un peu de dessus ----------
     On dessine le morceau qui va de de à a, en douzièmes. 30 unités par douzième, 14 de profondeur. */
  const L = 30, P = 14, TOUT = REGLE * L, BIAIS = 12;
  const poly = (points, fill) => `<polygon points="${points}" fill="${fill}" stroke="#8a5409" stroke-width="2" stroke-linejoin="round"/>`;
  const morceau = (de, a) => {
    const x = de * L, y = a * L, g = x + (de ? 0 : BIAIS), d = y - (a === REGLE ? BIAIS : 0);
    return `<svg class="pt-or-dessin" viewBox="${x - 2} 0 ${y - x + P + 4} 84" preserveAspectRatio="none" aria-hidden="true">
      ${poly(`${g},22 ${g + P},6 ${d + P},6 ${d},22`, '#ffe9a0')}
      ${poly(`${d},22 ${d + P},6 ${y + P},62 ${y},80`, '#b9740f')}
      ${poly(`${x},80 ${g},22 ${d},22 ${y},80`, '#f7bd2e')}
      <polygon points="${g + 3},26 ${d - 3},26 ${d - 2},38 ${g + 1},38" fill="#ffdc66"/>
      <polygon points="${x + 3},70 ${y - 3},70 ${y - 2},78 ${x + 2},78" fill="#dd9a17"/>
      <svg x="${x}" y="40" width="${y - x}" height="28" viewBox="${x} 40 ${y - x} 28">
        <rect x="120" y="42" width="120" height="24" rx="12" fill="none" stroke="#c4830f" stroke-width="2"/>
        <text x="180" y="59" text-anchor="middle" font-size="14" font-weight="700" letter-spacing="2" fill="#9a5f06">★ OR FIN ★</text>
      </svg>
      <path d="M${g + 8} 12 H${g + 22}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>
    </svg>`;
  };
  // en CSS : la place du morceau, à la même échelle sur la table et dans le panier
  const taille = ([de, a]) => `--n:${a - de}`;

  const pieces = q => q.mode === 'collection';
  const decoupe = q => q.mode === 'montrer';       // le joueur marque et coupe lui-même
  const paie = q => q.mode === 'payer';
  const total = () => panier.reduce((s, v) => s + v, 0);
  const monnaie = (v, i, ou) => `<button class="pt-part pt-monnaie" data-i="${i}" data-v="${v}" aria-label="${ou} une pièce de ${v}">${v}</button>`;
  const egaux = k => Array.from({ length: k }, (_, i) => [i * REGLE / k, (i + 1) * REGLE / k]);
  const or = () => panier.reduce((s, i) => s + morceaux[i][1] - morceaux[i][0], 0);
  // ce qu'il y a dans le panier, en fraction : en parts si la coupe est égale
  const prise = () => {
    if (pieces(etat().q)) return [panier.length, etat().q.parts];
    const egales = morceaux.length > 1 && morceaux.every(([de, a]) => a - de === morceaux[0][1] - morceaux[0][0]);
    return egales ? [panier.length, morceaux.length] : reduire([or(), REGLE]);
  };

  const bouton = i => {
    const q = etat().q;
    return pieces(q) ? `<button class="pt-part pt-piece" data-i="${i}" aria-label="Pièce ${i + 1}"></button>`
      : `<button class="pt-part pt-bloc" data-i="${i}" style="${taille(morceaux[i])}" aria-label="Morceau ${i + 1} sur ${morceaux.length}">${morceau(...morceaux[i])}</button>`;
  };

  function dessine() {
    const q = etat().q, table = $('#exercice .pt-table');
    if (paie(q)) {
      table.innerHTML = `<div class="pt-tresor">${VALEURS.map(v => monnaie(v, v, 'Poser')).join('')}</div>`;
      $('#exercice .pt-contenu').innerHTML = panier.map((v, i) => monnaie(v, i, 'Reprendre')).join('');
      $('#exercice .pt-valeur').innerHTML = panier.length ? `Sur le comptoir : <b>${pluriel(total(), 'pièce')}</b>` : '';
      $('#check-btn').classList.toggle('ready', panier.length > 0);
      return;
    }
    if (!pieces(q) && !morceaux.length) {
      // avant la coupe : le lingot entier, sa règle et les marques
      table.innerHTML = `<div class="pt-entier">${morceau(0, REGLE)}
          <div class="pt-regle">${repete(REGLE - 1, k => `<button class="pt-trait" data-k="${k + 1}" style="--k:${k + 1}" aria-pressed="${marques.has(k + 1)}" aria-label="Marque au trait ${k + 1} sur ${REGLE - 1}"><i></i></button>`)}</div>
        </div>`;
    } else {
      // après : les morceaux ; celui qui est dans le panier laisse sa place vide
      table.innerHTML = `<div class="${pieces(q) ? 'pt-tresor' : 'pt-coupes'}">${morceaux.map((m, i) => panier.includes(i) ? `<span class="pt-vide" style="${pieces(q) ? '' : taille(m)}"></span>` : bouton(i)).join('')}</div>`;
    }
    $('#exercice .pt-contenu').innerHTML = panier.map(bouton).join('');
    const couper = $('#exercice .pt-couper');
    if (couper) {
      couper.textContent = morceaux.length ? '↩️ Refaire les marques' : '✂️ Couper';
      couper.disabled = !morceaux.length && !marques.size;
      $('#exercice .pt-aide').textContent = morceaux.length ? 'Mets l\'or demandé dans le panier.' : 'Touche les traits pour marquer, puis coupe.';
    }
    $('#exercice .pt-valeur').innerHTML = montre && panier.length ? `Dans ton panier : ${frac(prise())}` : '';
    $('#check-btn').classList.toggle('ready', panier.length > 0);
  }

  // dedans : le morceau touché était dans le panier
  function deplacer(i, dedans) {
    if (dedans) { panier.splice(paie(etat().q) ? i : panier.indexOf(i), 1); Sound.unpop(); }
    else if (paie(etat().q) && panier.length >= MAX_POSEES) { Sound.nope(); return; }
    else { panier.push(i); Sound.pop(3); }
    dessine();
    $(`#exercice .pt-part[data-i="${i}"]`)?.focus({ preventScroll: true });
  }

  function toucher(e) {
    const btn = e.target.closest('button');
    if (!btn || etat().busy) return;
    Sound.init();
    if (btn.matches('.pt-trait')) {
      const k = +btn.dataset.k;
      if (marques.has(k)) marques.delete(k); else marques.add(k);
      Sound.click();
      dessine();
      $(`#exercice .pt-trait[data-k="${k}"]`).focus({ preventScroll: true });
    } else if (btn.matches('.pt-couper')) {
      Sound.click();
      if (morceaux.length) morceaux = [];
      else {
        const bords = [0, ...[...marques].sort((a, b) => a - b), REGLE];
        morceaux = bords.slice(1).map((a, i) => [bords[i], a]);
        Sound.pop(5);
      }
      panier = [];
      dessine();
    } else if (btn.matches('.pt-part') && e.detail === 0) deplacer(+btn.dataset.i, !!btn.closest('.pt-panier')); // au clavier ; au doigt, voir saisir
  }

  // au doigt ou à la souris : toucher un morceau le fait changer de place, ou bien on le glisse dans le panier
  function saisir(e) {
    const btn = e.target.closest('.pt-part');
    if (!btn || etat().busy || !e.isPrimary || e.button) return;
    Sound.init();
    const i = +btn.dataset.i, dans = !!btn.closest('.pt-panier'), x0 = e.clientX, y0 = e.clientY;
    let glisse = false;
    const bouger = ev => {
      const dx = ev.clientX - x0, dy = ev.clientY - y0;
      glisse ||= Math.hypot(dx, dy) > 8;
      if (glisse) { btn.classList.add('pt-glisse'); btn.style.translate = `${dx}px ${dy}px`; }
    };
    const lacher = ev => {
      removeEventListener('pointermove', bouger);
      removeEventListener('pointerup', lacher);
      removeEventListener('pointercancel', lacher);
      btn.classList.remove('pt-glisse');
      btn.style.translate = '';
      if (ev.type === 'pointercancel' || !btn.isConnected) return;
      if (glisse) {
        const r = $('#exercice .pt-panier').getBoundingClientRect();
        const dedans = ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top - 20 && ev.clientY <= r.bottom;
        if (dedans === dans) return;
      }
      deplacer(i, dans);
    };
    addEventListener('pointermove', bouger);
    addEventListener('pointerup', lacher);
    addEventListener('pointercancel', lacher);
  }

  // le lingot de la fin : b parts égales, les a premières en rose
  const bilan = ([a, b], modele) => {
    const x = k => BIAIS / 2 + k * (TOUT - BIAIS) / b;
    const traits = (n, cls) => repete(n - 1, i => `<path class="${cls}" d="M${(i + 1) * TOUT / n + P} 6 L${(i + 1) * TOUT / n} 22 V80"/>`);
    return `<div class="pt-bilan">${morceau(0, REGLE)}
      <svg viewBox="-2 0 ${TOUT + P + 4} 84" preserveAspectRatio="none" aria-hidden="true">
        <rect x="${x(0)}" y="23" width="${x(a) - x(0)}" height="56" fill="#ff6fa8" opacity=".38"/>
        ${traits(b, 'pt-fente')}${modele ? `<g class="pt-modele">${traits(modele, '')}</g>` : ''}
      </svg></div>`;
  };

  return {
    icone: '💰',
    label: q => `<i class="piece"></i> ${paie(q) ? 'Paie le marchand' : 'Partage le trésor'}`,
    build(zone, q) {
      marques = new Set();
      morceaux = paie(q) ? [] : pieces(q) ? Array.from({ length: q.parts }, (_, i) => [i, i + 1]) : decoupe(q) ? [] : egaux(q.parts);
      panier = [];
      montre = false;
      zone.innerHTML = `<div class="choix-texte partage-texte">${q.texte}</div>
        ${paie(q) ? dessin(q.dessin) : ''}
        <div class="partage">
          ${decoupe(q) ? '<p class="pt-aide"></p>' : ''}
          <div class="pt-table"></div>
          ${decoupe(q) ? '<button class="btn pt-couper"></button>' : ''}
          <div class="pt-panier"><div class="pt-contenu ${pieces(q) || paie(q) ? 'pt-tresor' : 'pt-coupes'}"></div><span class="pt-osier" aria-hidden="true">${paie(q) ? '⚖️ Comptoir' : '🧺 Panier'}</span></div>
          <div class="pt-valeur"></div>
        </div>`;
      const boite = $('.partage', zone);
      boite.addEventListener('click', toucher);
      boite.addEventListener('pointerdown', saisir);
      dessine();
    },
    check() {
      const { q } = etat();
      if (paie(q)) {
        if (!panier.length) return { ok: false, neutre: true, msg: 'Pose d\'abord des pièces sur le <b>comptoir</b>, puis <b>✓</b>.' };
        if (total() === q.prix) return { ok: true, msg: 'Oui, le compte y est\u00a0!\u00a0🎉' };
        shake($('#exercice .pt-panier'));
        return { ok: false, msg: q.pieges?.[total()] || (total() > q.prix ? 'Pas tout à fait ! Tu donnes <b>trop</b>.' : 'Pas tout à fait ! Tu ne donnes <b>pas assez</b>.') };
      }
      const [a, b] = lire(q.cible);
      if (!panier.length) {
        return { ok: false, neutre: true, msg: pieces(q) ? 'Mets d\'abord des pièces dans le <b>panier</b>, puis <b>✓</b>.'
          : morceaux.length ? 'Mets d\'abord de l\'or dans le <b>panier</b>, puis <b>✓</b>.' : 'Marque le lingot, <b>coupe</b>-le, puis remplis le <b>panier</b>.' };
      }
      const ecart = pieces(q) ? panier.length * b - a * q.parts : or() * b - a * REGLE;
      if (!ecart) return { ok: true, msg: 'Oui, le partage est juste\u00a0!\u00a0🎉' };
      shake($('#exercice .pt-panier'));
      return { ok: false, msg: ecart > 0 ? 'Pas tout à fait ! Il y en a <b>trop</b> dans le panier.' : 'Pas tout à fait ! Il n\'y en a <b>pas assez</b> dans le panier.' };
    },
    rappel: q => q.rappel,
    hint(step) {
      const { indices } = etat().q;
      montre = true;
      dessine();
      return indices[Math.min(step, indices.length - 1)] + (paie(etat().q) ? '' : ' Je t\'affiche aussi ce que contient ton panier.');
    },
    winText(q) {
      if (paie(q)) return `Tu as payé <span class="c">${pluriel(q.prix, 'pièce')}</span>`;
      const cible = lire(q.cible), pris = prise();
      if (q.mode === 'collection') return `${frac(cible)} de ${pluriel(q.parts, 'pièce')} = <span class="c">${pluriel(pris[0], 'pièce')}</span>`;
      return frac(cible) + (String(pris) === String(cible) ? '' : ` = <span class="c">${frac(pris)}</span>`);
    },
    winScene(q) {
      if (paie(q)) return `<div class="scene choix-scene">${dessin(q.dessin, true)}</div>`;
      const cible = lire(q.cible), pris = prise();
      let image = bilan(pris, q.mode === 'egale' && cible[1]);
      if (q.mode === 'collection') {              // un tas par part : 3/4 de 12 = 3 tas sur 4
        const n = q.parts, [a, b] = n % cible[1] ? reduire(cible) : cible;
        image = `<div class="pt-tas">${repete(b, i => `<div class="${i < a ? 'pris' : ''}">${'<i></i>'.repeat(n / b)}</div>`)}</div>`;
      }
      return `<div class="scene partage-scene">${image}</div>`;
    },
    tuto: [
      ['#exercice .pt-table', 'Touche les <b>traits</b> du lingot pour le marquer, puis <b>✂️ Couper</b>.'],
      ['#exercice .pt-panier', 'Mets les morceaux dans le <b>panier</b> : touche-les ou fais-les glisser.'],
    ],
    verifie(q) {
      if (paie(q)) {
        if (!Number.isInteger(q.prix) || q.prix < 1 || q.prix > MAX_POSEES * 10) return 'le prix doit être un nombre entier de pièces';
        if (dessin.erreur(q.dessin)) return dessin.erreur(q.dessin);
        return q.rappel && q.indices?.length ? null : 'il manque le rappel ou un indice';
      }
      const cible = lire(q.cible);
      if (!['montrer', 'egale', 'collection'].includes(q.mode)) return 'mode inconnu';
      if (!cible || !cible[0] || cible[0] > cible[1]) return 'la cible doit être une fraction plus grande que 0, et de 1 au plus';
      if (q.mode === 'montrer' && REGLE % reduire(cible)[1]) return `impossible avec une règle en ${REGLE}`;
      if (q.mode !== 'montrer') {
        if (!Number.isInteger(q.parts) || q.parts < 1) return 'il manque le nombre de parts';
        if (q.mode === 'egale' && (REGLE % q.parts || REGLE % reduire(cible)[1])) return `impossible avec une règle en ${REGLE}`;
        if (q.mode === 'collection' && q.parts > MAX_PIECES) return `pas plus de ${MAX_PIECES} pièces`;
        if (cible[0] * q.parts % cible[1]) return 'la réponse n\'est pas un nombre entier de parts ou de pièces';
      }
      if (!q.rappel || !q.indices || !q.indices.length) return 'il manque le rappel ou un indice';
      return null;
    },
  };
};
