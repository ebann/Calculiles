/* Type « balance » : on garde une seule pierre x en faisant pareil des deux côtés, puis on donne sa masse et ✓.
   { id, type: 'balance', name, texte, lettre: 'x', gauche: { x: 1, n: 5 }, droite: { n: 12 }, unite: 'kg',
     indices: […], rappel: { t, x, h }, fact }
   gauche.x : le nombre de pierres. gauche.n et droite.n : les poids de 1. La réponse se calcule : (droite.n − gauche.n) ÷ gauche.x. */
window.TYPES.balance = ({ $, $$, say, Sound, shake, etat, fitScreen }) => {
  const { SAISIE } = window, MAX_COMPTE = 12, MAX_MASSE = 20;
  let x, g, d, calcul, valeur, essai, taille;      // x pierres et g poids à gauche, d poids à droite ; valeur : le compteur ; essai : la dernière masse fausse

  const solution = q => (q.droite.n - q.gauche.n) / q.gauche.x;
  const seule = () => x === 1 && !g;
  const lettre = q => `<i>${q.lettre}</i>`;

  /* ---------- la scène : deux plateaux posés sur un fléau, 320 × 150 ---------- */
  const E = '#6b3d1c', L = 24, H = 14, SOL = 103, CENTRES = [84, 236], LARGE = 140;
  const repete = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const cote = pierres => pierres === 1 ? 44 : 30;
  // les pierres d'un plateau font deux colonnes au plus ; les poids se rangent derrière, par paquets de 5
  const colonnes = pierres => Math.min(2, pierres);
  const debutPoids = pierres => pierres ? colonnes(pierres) * cote(pierres) + 4 : 0;
  const largeur = (pierres, poids) => debutPoids(pierres) + Math.ceil(poids / 5) * (L + 3) - (poids ? 3 : 4);
  function pierre(i, pierres, nom, masse) {
    const t = cote(pierres), rang = i >> 1, seuleEnHaut = i === pierres - 1 && !(i % 2) && pierres > 1;
    const cx = seuleEnHaut ? t : (i % 2 + .5) * t, k = t / 44;
    return `<g transform="translate(${cx} ${-rang * t * .9}) scale(${k})">${masse
      ? `<g class="bl-emeraude"><path d="M-11 0 L-21 -10 V-32 L-11 -42 H11 L21 -32 V-10 L11 0Z" fill="#12b76a" stroke="#0b7a47" stroke-width="2"/><path d="M-11 -42 H11 L21 -32 L12 -29 H-12 L-21 -32Z" fill="#a6f4c5"/><path d="M-21 -32 L-12 -29 V-13 L-21 -10Z" fill="#5fdc9b"/><path d="M21 -32 L12 -29 V-13 L21 -10Z M-11 0 L-21 -10 L-12 -13 H12 L21 -10 L11 0Z" fill="#0b8f52"/><text y="-15" class="bl-nom" fill="#fff" stroke="#0b5c36" stroke-width="3" paint-order="stroke" font-size="17">${masse}</text></g>`
      : `<path d="M-20 0 L-21 -24 Q-19 -40 -4 -42 L10 -41 Q21 -36 21 -22 L20 0Z" fill="#dfe4d8" stroke="#7f897f" stroke-width="2.5" stroke-linejoin="round"/><path d="M12 -39 L7 -31 L12 -26 M-19 -9 L-12 -6" stroke="#7f897f" stroke-width="1.5" fill="none"/><text y="-12" class="bl-nom" fill="#33413a" font-size="28" font-style="italic">${nom}</text>`}</g>`;
  }
  const poids = (i, pierres) => `<g transform="translate(${debutPoids(pierres) + Math.floor(i / 5) * (L + 3)} ${-(i % 5) * H})"><path d="M1.5 -1 L4 ${1 - H} H${L - 4} L${L - 1.5} -1Z" fill="#ffd23f" stroke="${E}" stroke-width="1.5" stroke-linejoin="round"/><path d="M6 ${3.5 - H} H${L - 9}" stroke="#fff3a8" stroke-width="2" stroke-linecap="round"/></g>`;
  const contenu = (pierres, n, nom, masse) => repete(pierres, i => pierre(i, pierres, nom, masse)) + repete(n, i => poids(i, pierres));
  const pose = (gauche, s, dedans, cl = '', style = '') => `<g transform="translate(${gauche.toFixed(1)} ${SOL}) scale(${s})"><g class="${cl}" style="${style}">${dedans}</g></g>`;

  /* un plateau et ce qu'il porte. avant : ce qu'il portait avant le geste, pour le montrer partir :
     { enleve: k } ses poids s'envolent ; { parts: k } il se sépare en k parts, et une seule reste */
  function plateau(cote, pierres, n, nom, { s = 1, masse = '', enleve = 0, parts = 0 } = {}) {
    const cx = CENTRES[cote], gauche = cx - largeur(pierres, n) * s / 2;
    let dedans = pose(gauche, s, contenu(pierres, n, nom, masse), parts ? 'bl-arrive' : enleve ? 'bl-glisse' : '', enleve ? `--de:${((largeur(pierres, n) - largeur(pierres, n + enleve)) / 2).toFixed(1)}px` : '');
    if (enleve) dedans += pose(cx - largeur(pierres, n + enleve) * s / 2, s, repete(enleve, i => `<g class="bl-vole" style="--k:${i}">${poids(n + i, pierres)}</g>`));
    if (parts) {
      const l = largeur(pierres, n), pas = l + 10, tout = pas * parts - 10, z = Math.min(s, (LARGE + 8) / tout);
      dedans += pose(cx - tout * z / 2, z, repete(parts, i => `<g transform="translate(${i * pas} 0)"><g class="${i ? 'bl-part' : 'bl-reste'}">${contenu(pierres, n, nom)}</g></g>`), 'bl-parts');
    }
    return `<g class="bl-plateau"><path d="M${cx} ${SOL + 5} V126" stroke="${E}" stroke-width="7"/><path d="M${cx} ${SOL + 5} V126" stroke="#ffd23f" stroke-width="3"/>
      <path d="M${cx - 72} ${SOL} H${cx + 72} Q${cx + 66} ${SOL + 9} ${cx + 52} ${SOL + 9} H${cx - 52} Q${cx - 66} ${SOL + 9} ${cx - 72} ${SOL}Z" fill="#ffd23f" stroke="${E}" stroke-width="2" stroke-linejoin="round"/>${dedans}</g>`;
  }
  const scene = (gauche, droite) => `<svg class="balance" viewBox="0 0 320 150" aria-hidden="true">
      <path d="M124 148 Q128 138 148 137 L155 124 H165 L172 137 Q192 138 196 148Z" fill="#c98a12" stroke="${E}" stroke-width="2" stroke-linejoin="round"/>
      <g class="bl-fleau"><rect x="78" y="122" width="164" height="8" rx="4" fill="#ffd23f" stroke="${E}" stroke-width="2"/></g>
      ${gauche}${droite}<circle cx="160" cy="126" r="7" fill="#c23b2e" stroke="${E}" stroke-width="2"/></svg>`;

  /* ---------- l'affichage ---------- */
  const membreGauche = (q, nom = lettre(q)) => `${x > 1 ? x : ''}${nom}${g ? ` + ${g}` : ''}`;
  function dessiner(options = {}) {
    const { q } = etat(), o = { s: taille, ...options };
    $('#exercice .bl-scene').innerHTML = scene(plateau(0, x, g, q.lettre, o), plateau(1, 0, d, q.lettre, o));
  }
  function egalite(fin = '') {
    const el = $('#exercice .bl-egalite');
    el.innerHTML = `${membreGauche(etat().q)} = ${calcul}${fin}`;
    // une longue suite de petits gestes s'écrit plus petit
    el.classList.toggle('long', el.textContent.length > 20);
    el.classList.toggle('tres-long', el.textContent.length > 40);
  }
  const pas = (n, nom, signe) => `<button class="btn bl-pas" data-pas="${n}" aria-label="${nom}">${signe}</button>`;
  const compteur = `${pas(-1, 'Un de moins', '−')}<output tabindex="-1"></output>${pas(1, 'Un de plus', '+')}`;
  // les commandes : agir sur les deux plateaux, puis donner la masse
  function commandes() {
    const { q } = etat(), el = $('#exercice .bl-commandes'), focus = el.contains(document.activeElement);
    el.innerHTML = seule() ? `<div class="bl-compteur bl-masse"><span>${lettre(q)} pèse</span>${compteur}<span>${q.unite}</span></div>`
      : `<div class="bl-compteur">${compteur}</div><div class="bl-gestes"><button class="btn bl-geste bl-enlever garde-focus"></button><button class="btn bl-geste bl-partager garde-focus"></button></div>`;
    // au clavier, le focus reste ici sans se poser sur un bouton : Entrée valide
    if (focus && seule()) $('output', el).focus({ preventScroll: true });
    regler(1);
  }
  function regler(n) {
    const max = seule() ? MAX_MASSE : MAX_COMPTE;
    valeur = n;
    $('#exercice output').textContent = n;
    $$('#exercice .bl-pas').forEach(b => b.setAttribute('aria-disabled', n + +b.dataset.pas < 1 || n + +b.dataset.pas > max));
    if (!seule()) {
      $('#exercice .bl-enlever').textContent = `Enlever ${n} de chaque côté`;
      $('#exercice .bl-partager').textContent = `Partager en ${n}`;
      $('#exercice .bl-partager').disabled = n === 1;
    }
    $('#check-btn').classList.toggle('ready', seule() && n !== (essai || 1));
  }
  // → false au bout du compteur
  function changer(sens) {
    const n = valeur + sens;
    if (etat().busy) return false;
    Sound.init();
    if (n < 1 || n > (seule() ? MAX_MASSE : MAX_COMPTE)) { Sound.nope(); return false; }
    regler(n);
    Sound.click();
    return true;
  }

  /* ---------- les gestes ---------- */
  function geste(partage) {
    const k = valeur;
    if (etat().busy) return;
    Sound.init();
    const non = msg => { Sound.nope(); shake($('#exercice .bl-scene')); say(msg, 'oh'); };
    if (!partage && Math.min(g, d) < k) return non(`Il n'y a pas ${k} poids à enlever de chaque côté.`);
    if (partage && x % k) return non(`On ne peut pas partager les pierres ${etat().q.lettre} en ${k} parts égales.`);
    if (partage && (g % k || d % k)) return non(`Ces poids ne se partagent pas en ${k} parts égales.`);
    if (partage) { x /= k; g /= k; d /= k; } else { g -= k; d -= k; }
    calcul = `${/ /.test(calcul) ? `(${calcul})` : calcul} ${partage ? '÷' : '−'} ${k}`;
    Sound.whoosh();
    dessiner(partage ? { parts: k } : { enleve: k });
    egalite();
    commandes();
    say(seule() ? `Bravo, ${etat().q.lettre} est seule ! Quelle est sa masse ?` : 'La balance reste droite. Continue !', 'happy');
    fitScreen();
  }
  // la balance penche une seconde ; si la joueuse s'en va, elle disparait avec sa classe
  function pencher(cl) {
    const svg = $('#exercice .balance');
    svg.classList.add(cl);
    setTimeout(() => svg.classList.remove(cl), 1000);
  }

  /* ---------- l'appui long sur − et + fait défiler ---------- */
  let minuteur = 0, defile = false;
  const lacher = () => clearTimeout(minuteur);
  document.addEventListener('pointerup', lacher);
  document.addEventListener('pointercancel', lacher);
  window.addEventListener('blur', lacher);
  function appuyer(e) {
    const b = e.target.closest('.bl-pas');
    defile = false;
    lacher();
    if (!b || e.button) return;
    const suite = () => {
      if (!b.isConnected || $('#screen-game').hidden || $('.modal:not([hidden])')) return;
      defile = true;
      if (changer(+b.dataset.pas)) minuteur = setTimeout(suite, 120);
    };
    minuteur = setTimeout(suite, 450);
  }
  function toucher(e) {
    const b = e.target.closest('button');
    if (!b) return;
    if (!b.matches('.bl-pas')) geste(b.matches('.bl-partager'));
    // après un appui long, le relâchement ne compte pas
    else if (!defile || !e.detail) changer(+b.dataset.pas);
    defile = false;
  }

  SAISIE.clavier({
    $,
    actif: () => etat() && etat().q.type === 'balance' && !$('#screen-game').hidden,
    geste(key) { const sens = { ArrowLeft: -1, ArrowRight: 1 }[key]; return sens && (() => changer(sens)); },
  });

  return {
    icone: '⚖️',
    label: () => '⚖️ Trouve la masse cachée',
    build(zone, q) {
      ({ x, n: g } = q.gauche);
      d = q.droite.n;
      calcul = String(d);
      essai = 0;
      taille = Math.min(1, LARGE / Math.max(largeur(x, g), largeur(0, d)));
      zone.innerHTML = `<div class="choix-texte balance-texte">${q.texte}</div><div class="bl-egalite" aria-live="polite"></div>
        <div class="bl-scene"></div><div class="bl-commandes"></div>`;
      const el = $('.bl-commandes', zone);
      el.addEventListener('pointerdown', appuyer);
      el.addEventListener('click', toucher);
      el.addEventListener('contextmenu', e => e.preventDefault());
      dessiner();
      egalite();
      commandes();
    },
    check() {
      const { q } = etat(), neutre = msg => ({ ok: false, neutre: true, msg }), masse = solution(q), dit = `Avec ${valeur} ${q.unite}, la pierre serait plus`;
      if (!seule()) return neutre(`Garde d'abord une seule pierre ${q.lettre} à gauche.`);
      if (valeur === essai) return neutre('Tu as déjà essayé ce nombre : change ta réponse.');
      $('#check-btn').classList.remove('ready');
      if (valeur === masse) {
        dessiner({ masse: `${masse} ${q.unite}` });
        egalite(` = <span class="c">${masse}</span>`);
        return { ok: true, msg: 'Oui, les deux plateaux sont à égalité\u00a0!\u00a0🎉' };
      }
      essai = valeur;
      pencher(valeur > masse ? 'penche-gauche' : 'penche-droite');
      return { ok: false, msg: `${dit} ${valeur > masse ? 'lourde' : 'légère'} que l'autre plateau.` };
    },
    rappel: q => q.rappel,
    hint: step => { const { indices } = etat().q; return indices[Math.min(step, indices.length - 1)]; },
    winText: q => `${lettre(q)} = <span class="c">${solution(q)} ${q.unite}</span>`,
    // la balance à la fin, puis la vérification avec les nombres du départ
    winScene(q) {
      const masse = solution(q), { x: a, n: b } = q.gauche;
      return `<div class="scene choix-scene balance-scene">${scene(plateau(0, 1, 0, q.lettre, { masse: `${masse} ${q.unite}` }), plateau(1, 0, masse, q.lettre))}
        <b>${a > 1 ? `${a} × ` : ''}${masse}${b ? ` + ${b}` : ''} = ${q.droite.n}</b></div>`;
    },
    tuto: [
      ['#exercice .bl-commandes', 'Fais la même chose <b>des deux côtés</b> : la balance reste droite.'],
      ['#exercice .bl-scene', 'Quand x est seule, donne sa masse.'],
    ],
    verifie(q) {
      const { x: a, n: b, ...plus } = q.gauche || {}, { n: c, ...reste } = q.droite || {}, entier = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
      if (!entier(a, 1, 4)) return 'gauche.x doit être un entier de 1 à 4';
      if (!entier(b, 0, 20) || !entier(c, 0, 20)) return 'gauche.n et droite.n doivent être des entiers de 0 à 20';
      if (Object.keys({ ...plus, ...reste }).length) return 'gauche n\'a que x et n, droite n\'a que n';
      if (a === 1 && !b) return 'la question est déjà résolue';
      if ((c - b) % a) return 'le partage final est impossible : droite.n − gauche.n n\'est pas un multiple de gauche.x';
      if (!entier((c - b) / a, 1, 20)) return 'la solution doit être un entier de 1 à 20';
      if (!/^[a-z]$/.test(q.lettre)) return 'lettre doit être une seule lettre minuscule';
      if (!q.unite) return 'il manque l\'unité';
      if (!q.rappel || !q.indices || !q.indices.length) return 'il manque le rappel ou un indice';
      return null;
    },
  };
};
