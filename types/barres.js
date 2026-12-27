/* Type « barres » : un diagramme en barres. On touche une barre, ou on règle la hauteur de chacune, puis ✓.
   { id, type: 'barres', mode: 'toucher' | 'regler', name, texte,
     categories: ['Roue', 'Dés'], noms: ['roue', 'dés'], couleurs: ['rouge', 'bleu'], max: 16, pas: 2, etiquettes: 4, unite: '%',
     valeurs: [10, 14], rep: 1, pieges: { 'Roue': '<message>' },      // toucher : rep est le rang de la bonne barre
     depart: [0, 0], rep: [6, 4],                                     // regler : rep est la liste des hauteurs
     dessin, decor: '<nom, dans DESSINS>', indices: […], rappel: { t, x, h }, fact }
   Le diagramme se trace dans dessins.js (window.barres), qui sert aussi de figure : dessin: { barres }. */
window.TYPES.barres = ({ $, $$, Sound, shake, etat }) => {
  const { barres, croisement, dessin, SAISIE } = window;
  // les hauteurs et les essais se comptent en graduations : 0 est l'axe. ici : la barre choisie ou réglée en dernier, −1 au départ
  let hauteurs, depart, essais, ici;

  const regle = q => q.mode === 'regler';
  const rangs = (q, liste) => liste.map(v => Math.round(v / q.pas));
  const essai = () => regle(etat().q) ? hauteurs.join(';') : String(ici);
  const debut = () => regle(etat().q) ? hauteurs.join(';') === depart.join(';') : ici < 0;
  const colonnes = () => $$('#exercice .ba-colonne');
  const somme = liste => +liste.reduce((a, b) => a + b, 0).toFixed(6);
  const ecrit = (q, k) => texteNom(q, k) + (regle(q) ? ' ' : '\u00a0: ') + `<span class="c">${barres.avecUnite(q, (regle(q) ? q.rep : q.valeurs)[k])}</span>`;
  const texteNom = (q, k) => dessin.texte(q.categories[k]);

  // la barre où on est ressort ; une nouvelle proposition efface les marques de la précédente
  function montrer() {
    const cadre = $('#exercice .ba-cadre'), neuf = !debut() && !essais.includes(essai());
    $$('.ba-piste', cadre).forEach((p, k) => p.classList.toggle('ici', k === ici));
    $$('.ba-barre', cadre).forEach((b, k) => { b.classList.remove('fausse'); b.classList.toggle('choisie', !regle(etat().q) && k === ici); });
    cadre.classList.toggle('faux', !debut() && !neuf);
    $('#check-btn').classList.toggle('ready', neuf);
  }

  /* ---------- mode « toucher » ---------- */
  function choisir(k) {
    if (etat().busy || k === ici) return;
    Sound.init();
    Sound.pop(2);
    ici = k;
    montrer();
    // sur la barre choisie, Entrée valide ; sur une autre, elle la choisit
    colonnes().forEach((b, i) => { b.setAttribute('aria-pressed', i === k); b.classList.toggle('entree-valide', i === k); });
  }

  /* ---------- mode « regler » ---------- */
  function regler(k, rang) {
    const { q } = etat(), r = barres.repere(q), n = Math.max(0, Math.min(r.graduations.length - 1, rang));
    if (n === hauteurs[k]) return;
    const v = r.graduations[n], cadre = $('#exercice .ba-cadre'), dit = barres.avecUnite(q, v);
    Sound.tone(300 + 45 * n, { dur: .07, type: 'triangle', vol: .12 });
    Sound.buzz(5);
    hauteurs[k] = n;
    cadre.classList.remove('neuf');
    $$(`.ba-suit[data-k="${k}"]`, cadre).forEach(g => { g.style.cssText = barres.descente(r, v); });
    $(`.ba-valeur text[data-k="${k}"]`, cadre).textContent = dit;
    const c = colonnes()[k];
    c.setAttribute('aria-valuenow', v);
    c.setAttribute('aria-valuetext', dit);
    montrer();
  }
  // toucher ou glisser : la barre saute à la graduation la plus proche, et le doigt garde la même barre jusqu'au bout
  function glisser(ev, k) {
    if (etat().busy || !ev.isPrimary) return;
    const c = ev.currentTarget, svg = $('#exercice .ba-cadre svg'), { xs, ys, h, sommet, bas } = barres.repere(etat().q), cadre = c.getBoundingClientRect();
    const suivre = e => { if (!etat().busy) regler(k, croisement(svg, e, xs, ys)[1]); }, fin = new AbortController();
    Sound.init();
    ici = k;
    montrer();
    c.setPointerCapture(ev.pointerId);
    c.addEventListener('pointermove', suivre, { signal: fin.signal });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => c.addEventListener(t, () => fin.abort(), { signal: fin.signal }));
    // toucher le nom, sous l'axe, ne remet pas la barre à 0
    if ((ev.clientY - cadre.top) / cadre.height * (h - sommet) + sommet < bas + 10) suivre(ev);
  }

  function fleche(dx, dy) {
    const { q, busy } = etat(), n = q.categories.length;
    if (busy) return;
    const k = dx ? ici < 0 ? (dx > 0 ? 0 : n - 1) : (ici + dx + n) % n : Math.max(0, ici);
    if (!regle(q)) { if (dx) { choisir(k); colonnes()[k].focus({ preventScroll: true }); } return; }
    colonnes()[k].focus({ preventScroll: true });
    if (dy) { Sound.init(); regler(k, hauteurs[k] + dy); }
  }
  SAISIE.clavier({
    $,
    actif: () => etat() && etat().q.type === 'barres' && !$('#screen-game').hidden,
    geste(key) {
      const sens = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[key];
      return sens && (() => fleche(...sens));
    },
  });

  function message(q, voulues) {
    if (!regle(q)) return (q.pieges || {})[q.categories[ici]] || 'Pas celle-là\u00a0! Suis la ligne jusqu\'à l\'axe.';
    const total = somme(hauteurs.map(n => n * q.pas)), voulu = somme(q.rep), k = hauteurs.findIndex((n, i) => n !== voulues[i]);
    if (total !== voulu) return q.unite
      ? `Tes barres font ${barres.avecUnite(q, total)}, et il faut ${barres.avecUnite(q, voulu)} en tout.`
      : `Tes barres font ${barres.avecUnite(q, total)} en tout, et il en faut ${barres.avecUnite(q, voulu)}.`;
    return `Le total est bon\u00a0! Mais la barre «\u00a0${texteNom(q, k)}\u00a0» est trop ${hauteurs[k] > voulues[k] ? 'haute' : 'basse'}.`;
  }

  return {
    icone: '📊',
    label: q => regle(q) ? '📊 Règle les barres' : '📊 Lis les barres',
    build(zone, q) {
      const r = barres.repere(q), { h, sommet, col, px } = r, valeurs = regle(q) ? q.depart || q.categories.map(() => 0) : q.valeurs;
      hauteurs = rangs(q, valeurs);
      depart = [...hauteurs];
      essais = [];
      ici = -1;
      const place = k => `style="left:${(px(k) - col / 2) / 3.2}%;width:${col / 3.2}%;top:${sommet / h * 100}%"`;
      zone.innerHTML = `<div class="choix-texte">${q.texte}</div>${dessin(q.dessin)}
        <div class="ba-cadre ba-${q.mode} neuf" style="--forme:${320 / h}" role="group" aria-label="${barres.lit(q)}">
          <svg viewBox="0 0 320 ${h}" aria-hidden="true">${barres(q, { hauteurs: valeurs, poignees: regle(q) })}</svg>
          ${valeurs.map((v, k) => regle(q)
    ? `<div class="ba-colonne" ${place(k)} role="slider" tabindex="0" aria-orientation="vertical" aria-label="${barres.nom(q, k)}" aria-valuemin="0" aria-valuemax="${q.max}" aria-valuenow="${v}" aria-valuetext="${barres.avecUnite(q, v)}"></div>`
    : `<button class="ba-colonne garde-focus" ${place(k)} aria-pressed="false" aria-label="${barres.nom(q, k)} : ${barres.avecUnite(q, v)}"></button>`).join('')}
        </div>`;
      colonnes().forEach((c, k) => {
        if (!regle(q)) { c.addEventListener('click', () => choisir(k)); return; }
        c.addEventListener('pointerdown', ev => glisser(ev, k));
        c.addEventListener('focus', () => { if (!etat().busy) { ici = k; montrer(); } });
      });
    },
    check() {
      const { q } = etat(), neutre = msg => ({ ok: false, neutre: true, msg }), cadre = $('#exercice .ba-cadre');
      if (debut()) return neutre(regle(q) ? 'Règle d\'abord les barres, puis touche <b>✓</b>.' : 'Touche d\'abord une barre, puis <b>✓</b>.');
      if (essais.includes(essai())) return neutre(regle(q) ? 'Tu as déjà essayé ça\u00a0: change une barre.' : 'Tu as déjà essayé celle-là\u00a0: touche une autre barre.');
      $('#check-btn').classList.remove('ready');
      const voulues = regle(q) ? rangs(q, q.rep) : null, juste = regle(q) ? hauteurs.every((n, k) => n === voulues[k]) : ici === q.rep;
      if (juste) {
        cadre.classList.add('gagne');
        if (q.dessin) $('#exercice .dessin').classList.add('gagne');
        return { ok: true, msg: 'Oui, c\'est ça\u00a0! 🎉' };
      }
      essais.push(essai());
      cadre.classList.add('faux');
      // on montre la barre fausse seulement si le total est bon : sinon, on ne sait pas laquelle c'est
      const totalBon = regle(q) && somme(hauteurs) === somme(voulues), k = regle(q) ? hauteurs.findIndex((n, i) => n !== voulues[i]) : ici;
      if (regle(q) && !totalBon) shake(cadre);
      else { const b = $$('.ba-barre', cadre)[k]; b.classList.add('fausse'); shake(b); }
      return { ok: false, msg: message(q, voulues) };
    },
    rappel: q => q.rappel,
    hint(step) {
      const { indices } = etat().q;
      $('#exercice .ba-cadre').classList.add('montre');      // l'indice écrit aussi le nombre de chaque barre
      return indices[Math.min(step, indices.length - 1)];
    },
    winText: q => regle(q) ? q.categories.map((_, k) => ecrit(q, k)).join(', ') : ecrit(q, q.rep),
    winScene: q => `<div class="scene choix-scene"><svg class="ba-mini gagne" style="--forme:${320 / barres.repere(q).h}" viewBox="0 0 320 ${barres.repere(q).h}" aria-hidden="true">${barres(q)}</svg></div>`,
    // chaque mode a sa bulle ; celle du réglage est un coach (game.js), qu'on revoit aussi avec 🎓
    tutos: { 'barres-toucher': [['#exercice .ba-cadre', 'Suis la ligne du haut d\'une barre jusqu\'à l\'<b>axe</b> pour lire son nombre. Puis <b>touche la barre</b>.']] },
    tutoKind: q => regle(q) ? 'coach-hasard-5e-03' : 'barres-toucher',
    verifie(q) {
      if (q.mode !== 'toucher' && q.mode !== 'regler') return 'mode inconnu';
      const erreur = barres.verifie(q);
      if (erreur) return erreur;
      const { categories, rep, pieges = {} } = q;
      if (regle(q)) {
        const mal = barres.verifieHauteurs(q, rep, 'rep') || (q.depart !== undefined && barres.verifieHauteurs(q, q.depart, 'depart'));
        if (mal) return mal;
        if (rep.every((v, k) => v === (q.depart ? q.depart[k] : 0))) return 'les barres sont déjà bien réglées au départ';
        if (q.unite === '%' && somme(rep) !== 100) return 'le total de la réponse n\'est pas 100 %';
        if (Object.keys(pieges).length) return 'les pièges ne servent qu\'en mode « toucher »';
      } else {
        const mal = barres.verifieHauteurs(q, q.valeurs, 'valeurs');
        if (mal) return mal;
        if (!Number.isInteger(rep) || rep < 0 || rep >= categories.length) return 'la réponse n\'est pas le rang d\'une barre';
        if (q.valeurs.some((v, k) => k !== rep && v === q.valeurs[rep])) return 'une autre barre a la même hauteur que la bonne';
        for (const p of Object.keys(pieges)) {
          if (!categories.includes(p)) return `le piège « ${p} » n'est pas une catégorie`;
          if (p === categories[rep]) return `le piège « ${p} » est la bonne réponse`;
        }
      }
      if (dessin.erreur(q.dessin)) return dessin.erreur(q.dessin);
      if (q.dessin && q.decor && barres.repere(q).sommet) return 'un dessin et un décor se partagent la place au-dessus des barres';
      if (!q.rappel || !q.indices || !q.indices.length) return 'il manque le rappel ou un indice';
      return null;
    },
  };
};
