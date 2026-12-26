/* Calculîles — les îles et leurs questions.
   L'identifiant d'une question ('nombres-5e-01') est PERMANENT : la progression des joueuses est
   rangée dessous. On peut déplacer une question ou en ajouter, mais jamais changer ni réutiliser
   un identifiant déjà publié (idem pour l'id d'une île, d'une étape ou d'une notion).
   Le code ('N09') s'affiche dans le jeu pour nommer la question. Il est permanent lui aussi.
   La forme d'une question dépend de son type : voir le fichier du type dans types/. */
(() => {
  'use strict';

  // une fraction, et un calcul qui ne se coupe pas en fin de ligne (sauf devant un = s'il y en a plusieurs)
  const fr = (a, b) => `<span class="pt-frac"><b>${a}</b><b>${b}</b></span>`;
  const calcul = s => {
    const t = s.replace(/ (?![^<]*>)/g, '\u00a0');
    return `<b>${t.replace(/<[^>]*>/g, '').split('=').length > 2 ? t.replace(/\u00a0=/g, ' =') : t}</b>`;
  };

  /* ---------- Les notions : une pierre de l'écrin chacune ----------
     La pierre est gagnée quand toutes les questions de la notion sont réussies.
     coupe : sa forme, différente dans toute l'île (COUPES, DESSINS et BRUTES, dans game.js). teinte : sa couleur, #rrggbb. */
  const NOTIONS = [
    { id: 'comparer-decimaux', ile: 'nombres', nom: 'Comparer des décimaux', coupe: 'ronde', teinte: '#e11d48',
      fiche: 'On compare d\'abord les parties entières. Si elles sont égales, on compare les dixièmes, puis les centièmes. Un zéro ajouté à la fin des décimales ne change pas le nombre.',
      exemple: `3,5 et 3,48 : ${calcul('3,5 = 3,50')}, et 50 centièmes, c'est plus que 48. Donc ${calcul('3,5 &gt; 3,48')}.` },
    { id: 'double', ile: 'nombres', nom: 'Le double d\'un nombre', coupe: 'coeur', teinte: '#ff4f8b',
      fiche: 'Le double d\'un nombre, c\'est deux fois ce nombre. On double les dizaines, puis les unités, et on ajoute.',
      exemple: `Double de 26 : ${calcul('40 + 12 = 52')}.` },
    { id: 'completer-100', ile: 'nombres', nom: 'Compléter jusqu\'à 100', coupe: 'emeraude', teinte: '#b3123f',
      fiche: 'On avance jusqu\'à la dizaine suivante, puis de dizaine en dizaine jusqu\'à 100. On ajoute les deux sauts.',
      exemple: `De 37 à 100 : ${calcul('37 → 40 → 100')}, donc ${calcul('3 + 60 = 63')}.` },
    { id: 'placer-relatifs', ile: 'nombres', nom: 'Placer un nombre relatif', coupe: 'goutte', teinte: '#ff3355',
      fiche: 'Un nombre relatif a un signe : + ou −. Les positifs sont au-dessus de 0, les négatifs en dessous. Le nombre sans son signe dit à quelle distance de 0 on se trouve.',
      exemple: '−3 est à 3 crans de 0, en dessous.' },
    { id: 'oppose', ile: 'nombres', nom: 'L\'opposé d\'un nombre', coupe: 'etoile', teinte: '#ff7a9c',
      fiche: 'Deux nombres opposés sont à la même distance de 0, mais de chaque côté. On change seulement le signe. Leur somme fait 0.',
      exemple: 'L\'opposé de 5 est −5, et l\'opposé de −2 est 2.' },
    { id: 'comparer-relatifs', ile: 'nombres', nom: 'Comparer des relatifs', coupe: 'hexagone', teinte: '#c2185b',
      fiche: 'Un négatif est toujours plus petit qu\'un positif. Entre deux négatifs, le plus petit est le plus loin de 0.',
      exemple: `${calcul('−9 &lt; −4 &lt; 1')} : −9 est le plus bas.` },
    { id: 'additionner-relatifs', ile: 'nombres', nom: 'Additionner des relatifs', coupe: 'brillant', teinte: '#ff5c7a',
      fiche: 'Ajouter un positif, c\'est monter. Ajouter un négatif, c\'est descendre.',
      exemple: `${calcul('2 + (−6) = −4')} : on part de 2 et on descend de 6.` },
    { id: 'soustraire-relatifs', ile: 'nombres', nom: 'Soustraire un relatif', coupe: 'triangle', teinte: '#a30f2d',
      fiche: 'Soustraire un nombre, c\'est ajouter son opposé. Soustraire un négatif fait donc monter.',
      exemple: calcul('1 − (−3) = 1 + 3 = 4') },
    { id: 'enchainer-relatifs', ile: 'nombres', nom: 'Enchaîner + et −', coupe: 'fleur', teinte: '#ff6fb1',
      fiche: 'Avec seulement des + et des −, on calcule de gauche à droite. On peut aussi regrouper ce qui monte et ce qui descend.',
      exemple: `${calcul('−2 + 7 − 6')} : ${calcul('−2 + 7 = 5')}, puis ${calcul('5 − 6 = −1')}.` },
    { id: 'fractions-egales', ile: 'nombres', nom: 'Les fractions égales', coupe: 'ovale', teinte: '#f0284f',
      fiche: 'On ne change pas une fraction quand on multiplie, ou divise, le haut et le bas par le même nombre. Ce nombre ne doit pas être 0.',
      exemple: `${calcul(`${fr(2, 3)} = ${fr(8, 12)}`)} : on a multiplié en haut et en bas par 4.` },
    { id: 'fraction-quantite', ile: 'nombres', nom: 'La fraction d\'une quantité', coupe: 'bouclier', teinte: '#d6246f',
      fiche: 'On partage la quantité en autant de parts égales que le nombre du bas. Puis on prend autant de parts que le nombre du haut.',
      exemple: `${fr(3, 5)} de 20 : ${calcul('20 ÷ 5 = 4')}, puis ${calcul('3 × 4 = 12')}.` },
    { id: 'comparer-fractions', ile: 'nombres', nom: 'Comparer des fractions', coupe: 'navette', teinte: '#ff4d4d',
      fiche: 'On écrit les fractions avec le même nombre en bas : leurs parts ont alors la même taille. La plus grande est celle qui a le plus de parts.',
      exemple: `${fr(1, 2)} et ${fr(2, 6)} : ${calcul(`${fr(1, 2)} = ${fr(3, 6)}`)}, donc ${fr(1, 2)} est la plus grande.` },
    { id: 'additionner-fractions', ile: 'nombres', nom: 'Additionner et soustraire des fractions', coupe: 'carree', teinte: '#e8447f',
      fiche: 'On écrit d\'abord les fractions avec le même nombre en bas. Puis on ajoute ou on soustrait les nombres du haut. Le nombre du bas ne change plus.',
      exemple: calcul(`${fr(1, 5)} + ${fr(3, 10)} = ${fr(2, 10)} + ${fr(3, 10)} = ${fr(5, 10)}`) },
    { id: 'priorites', ile: 'nombres', nom: 'Les priorités de calcul', coupe: 'eventail', teinte: '#c8102e',
      fiche: 'On calcule d\'abord entre parenthèses. Ensuite viennent les × et les ÷, puis les + et les −.',
      exemple: calcul('20 − 2 × 6 = 20 − 12 = 8') },
    { id: 'multiples-diviseurs', ile: 'nombres', nom: 'Multiples et diviseurs', coupe: 'losange', teinte: '#ff85a8',
      fiche: 'Un nombre est un diviseur d\'un autre quand la division tombe juste, sans reste. Le grand est alors un multiple du petit.',
      exemple: `${calcul('28 = 4 × 7')} : 4 et 7 sont des diviseurs de 28, et 28 est un multiple de 4 et de 7.` },
    { id: 'criteres-3-9', ile: 'nombres', nom: 'Divisible par 3 ou par 9 ?', coupe: 'baguette', teinte: '#8f1238',
      fiche: 'On ajoute les chiffres du nombre. Si la somme est divisible par 3, le nombre l\'est aussi. C\'est pareil avec 9.',
      exemple: `375 : ${calcul('3 + 7 + 5 = 15')}. 15 est divisible par 3 mais pas par 9, donc 375 aussi.` },
    { id: 'carres-cubes', ile: 'nombres', nom: 'Carrés et cubes', coupe: 'pentagone', teinte: '#f43f5e',
      fiche: 'Le carré d\'un nombre, c\'est ce nombre multiplié par lui-même. Le cube, c\'est ce nombre écrit trois fois dans une multiplication. Dans un calcul, les carrés et les cubes passent avant les × et les ÷.',
      exemple: `${calcul('6² = 6 × 6 = 36')} et ${calcul('2³ = 2 × 2 × 2 = 8')}.` },
  ];

  const QUESTIONS = [
    { id: 'nombres-5e-01', code: 'N01', type: 'choix', notion: 'comparer-decimaux', name: 'Le coffre le plus lourd', dessin: 'deux-coffres',
      texte: 'Un coffre pèse 4,7 kg, un autre 4,65 kg. Lequel est le plus lourd ?',
      choix: ['celui de 4,7 kg', 'celui de 4,65 kg', 'ils pèsent pareil'], ok: 0,
      rappel: { t: '🔎 Comparer deux nombres décimaux', x: '<b>2,3 = 2,30</b>', h: [
        'On compare d\'abord les parties entières, à gauche de la virgule.',
        'Si elles sont égales, on compare les dixièmes, puis les centièmes.',
        'Un zéro ajouté à la fin des décimales ne change pas le nombre.'] },
      indices: ['Écris les deux nombres avec deux chiffres après la virgule.', 'Les parties entières sont égales : compare les <b>dixièmes</b>.'],
      fact: 'En France, les décimaux s\'écrivent avec une virgule. Aux États-Unis, on met un point : 4.7 !' },
    { id: 'nombres-5e-02', code: 'N02', type: 'choix', notion: 'double', name: 'Le double de rubis', dessin: 'deux-sacs',
      texte: 'Tu as 35 rubis dans ton sac. Tu en trouves encore autant dans la crique. Combien en as-tu maintenant ?',
      choix: ['37', '60', '70', '75'], ok: 2,
      rappel: { t: '✌️ Le double d\'un nombre', x: '<b>double de 14 = 14 + 14 = 28</b>', h: [
        'Le double, c\'est deux fois le nombre : on multiplie par 2.',
        'Astuce : on double les dizaines, puis les unités, et on ajoute.'] },
      indices: ['« Autant » veut dire : encore 35.', 'Double 30, double 5, puis ajoute les deux résultats.'],
      fact: 'Doubler, ça va vite : en partant de 1, dix doublements de suite donnent déjà 1 024 !' },
    { id: 'nombres-5e-03', code: 'N03', type: 'choix', notion: 'completer-100', name: 'Les morceaux manquants', dessin: 'carte-dechiree',
      texte: 'La carte au trésor compte 100 morceaux. Tu en as déjà 64. Combien en manque-t-il ?',
      choix: ['34', '36', '44', '46'], ok: 1,
      rappel: { t: '💯 Compléter jusqu\'à 100', x: '<b>82 → 90 → 100 : 8 + 10 = 18</b>', h: [
        'On avance jusqu\'à la dizaine suivante.',
        'Puis on avance de dizaine en dizaine jusqu\'à 100.',
        'On ajoute les deux sauts.'] },
      indices: ['Commence par aller de 64 à 70.', 'Va ensuite de 70 à 100, et ajoute les deux sauts.'],
      fact: 'Cent se dit « centum » en latin. On le retrouve dans centime, centimètre et pour cent.' },

    // nombres relatifs
    { id: 'nombres-5e-04', code: 'N04', type: 'sentier', notion: 'placer-relatifs', name: 'Sous la crique', mode: 'placer', rep: -4,
      texte: 'Un coffre est caché au niveau <b>−4</b>. Amène l\'exploratrice jusqu\'à lui.',
      rappel: { t: '🧗 Au-dessus et en dessous de 0', x: '<b>2 : deux crans au-dessus de 0</b><b>−2 : deux crans en dessous de 0</b>', h: [
        'Le signe − veut dire : en dessous de 0.',
        'Le nombre sans son signe dit combien de crans compter depuis 0.'] },
      indices: ['Le signe − t\'envoie sous l\'entrée, dans la grotte.', 'Pars de 0 et compte les crans en descendant.'],
      fact: 'La grotte la plus profonde qu\'on connaisse, dans le Caucase, descend à plus de 2 200 m sous son entrée.' },
    { id: 'nombres-5e-05', code: 'N05', type: 'sentier', notion: 'oppose', name: 'De l\'autre côté', mode: 'placer', rep: -7,
      texte: 'Le trésor est à l\'<b>opposé de 7</b>. Amène l\'exploratrice au bon niveau.',
      rappel: { t: '🪞 L\'opposé d\'un nombre', x: '<b>3 et −3 sont opposés</b>', h: [
        'Deux nombres opposés sont à la même distance de 0, mais de chaque côté.',
        'Pour trouver l\'opposé, on change le signe.'] },
      indices: ['Repère 7 sur le sentier. Le trésor est de l\'autre côté de 0.', 'Compte autant de crans que de 0 à 7, dans l\'autre sens.'],
      fact: 'Un seul nombre est égal à son opposé : c\'est 0.' },
    { id: 'nombres-5e-06', code: 'N06', type: 'sentier', notion: 'comparer-relatifs', name: 'Le plus petit niveau', mode: 'placer', rep: -8,
      texte: 'Trois coffres sont aux niveaux −3, 2 et −8. Va au niveau <b>le plus petit</b>.',
      rappel: { t: '🔎 Comparer des nombres relatifs', x: calcul('−6 &lt; −1 &lt; 4'), h: [
        'Plus on descend sur le sentier, plus le nombre est petit.',
        'Un négatif est toujours plus petit qu\'un positif.'] },
      indices: ['Repère les trois niveaux sur le sentier.', 'Le plus petit des trois est le plus bas.'],
      fact: 'Le bord de la mer Morte est à plus de 400 m sous le niveau des mers. C\'est le rivage le plus bas du monde !' },
    { id: 'nombres-5e-07', code: 'N07', type: 'sentier', notion: 'additionner-relatifs', name: 'La descente', mode: 'calcul', depart: 3, pas: -5, rep: -2,
      texte: `Tu es au niveau 3 et tu <b>descends de 5</b>. Où arrives-tu : ${calcul('3 + (−5) = ?')}`,
      rappel: { t: '➕ Ajouter un nombre relatif', x: calcul('1 + (−4) = −3'), h: [
        'Ajouter un positif, c\'est monter.',
        'Ajouter un négatif, c\'est descendre.'] },
      indices: ['Pars du drapeau 🚩 et compte 5 crans vers le bas.', 'Après 3 crans, tu es à 0. Continue à descendre.'],
      fact: 'En Chine ancienne, on calculait avec des baguettes : rouges pour les nombres positifs, noires pour les négatifs.' },
    { id: 'nombres-5e-08', code: 'N08', type: 'nombre', notion: 'additionner-relatifs', name: 'La plongée', dessin: 'plongee', rep: '-6,5', unite: 'm', touches: ',-',
      texte: `Tu nages à −2,5 m, puis tu descends encore de 4 m. Calcule ${calcul('−2,5 + (−4)')}.`,
      rappel: { t: '➕ Ajouter deux négatifs', x: calcul('−1,5 + (−3) = −4,5'), h: [
        'Ajouter un négatif, c\'est descendre.',
        'Deux descentes à la suite : on ajoute les distances, et on reste en dessous de 0.'] },
      indices: ['Tu descends deux fois : à la fin, tu es plus loin de 0 qu\'au départ.', 'Ajoute les deux distances, puis choisis le signe.'],
      pieges: { '6,5': 'La distance est bonne. Mais es-tu au-dessus ou en dessous de 0 ?', '-1,5': 'Tu <b>descends encore</b> : tu t\'éloignes de 0.', '1,5': 'Tu <b>descends encore</b> : tu t\'éloignes de 0.', '-2,9': '4, c\'est 4 mètres entiers, pas 4 dixièmes.' },
      fact: '−40 °C et −40 °F, c\'est la même température ! C\'est la seule valeur commune aux deux échelles.' },
    { id: 'nombres-5e-09', code: 'N09', type: 'sentier', notion: 'soustraire-relatifs', name: 'La remontée', mode: 'calcul', depart: 2, pas: 4, rep: 6,
      texte: `Calcule ${calcul('2 − (−4)')}, puis place l'exploratrice sur le résultat.`,
      rappel: { t: '➖ Soustraire un nombre relatif', x: calcul('3 − (−2) = 3 + 2 = 5'), h: [
        'Soustraire un nombre, c\'est ajouter son opposé.',
        'L\'opposé d\'un négatif est positif : on monte.'] },
      indices: ['Pars du drapeau 🚩, au niveau 2. Quel est l\'opposé de −4 ?', 'L\'opposé de −4 est 4 : compte 4 crans vers le haut.'],
      fact: 'Au 7e siècle, le mathématicien indien Brahmagupta voyait les nombres positifs comme des biens, et les négatifs comme des dettes.' },
    { id: 'nombres-5e-10', code: 'N10', type: 'sentier', notion: 'soustraire-relatifs', name: 'Moins un négatif', mode: 'calcul', depart: -2, pas: 6, rep: 4,
      texte: `Calcule ${calcul('−2 − (−6)')}, puis place l'exploratrice sur le résultat.`,
      rappel: { t: '➖ Soustraire un nombre relatif', x: calcul('−1 − (−3) = −1 + 3 = 2'), h: [
        'Soustraire un nombre, c\'est ajouter son opposé.',
        'On remplace « − (−3) » par « + 3 ».'] },
      indices: ['Tu pars de −2. Soustraire −6, est-ce monter ou descendre ?', 'Cherche l\'opposé de −6, puis ajoute-le à −2.'],
      fact: 'Les signes + et − apparaissent en 1489 dans un livre imprimé en Allemagne, écrit par Johannes Widmann.' },
    { id: 'nombres-5e-11', code: 'N11', type: 'nombre', notion: 'enchainer-relatifs', name: 'L\'ascenseur de la mine', dessin: 'ascenseur', rep: '-5', touches: '-',
      texte: `L'ascenseur part du niveau −3, monte de 8, puis descend de 10. Calcule ${calcul('−3 + 8 − 10')}.`,
      rappel: { t: '🛗 Enchaîner + et −', x: calcul('−4 + 6 − 5 = 2 − 5 = −3'), h: [
        'Avec seulement des + et des −, on calcule de gauche à droite.',
        'On garde bien le signe du premier nombre.'] },
      indices: ['Calcule d\'abord à quel niveau il est après la montée.', 'Il descend ensuite de 10 : il repasse sous 0.'],
      pieges: { '5': 'Après la montée, il descend de 10. Est-il encore au-dessus de 0 ?', '1': 'L\'ascenseur part de <b>−3</b>, pas de 3.', '15': 'À la fin, il <b>descend</b> de 10.', '-21': 'Au début, il <b>monte</b> de 8.' },
      fact: 'La température la plus basse mesurée au sol sur Terre est de −89,2 °C, en Antarctique, en 1983.' },

    // fractions
    { id: 'nombres-5e-12', code: 'N12', type: 'partage', notion: 'fractions-egales', name: 'La moitié du lingot', mode: 'montrer', cible: '2/4',
      texte: `Prends ${fr(2, 4)} de ce lingot. C'est autant que ${fr(1, 2)} !`,
      rappel: { t: '🟰 Les fractions égales', x: calcul(`${fr(1, 3)} = ${fr(2, 6)}`), h: [
        'Le nombre du bas dit en combien de parts égales on découpe.',
        'Le nombre du haut dit combien de parts on prend.',
        'Si on multiplie le haut et le bas par le même nombre, la fraction ne change pas.'] },
      indices: ['Regarde le nombre du bas pour savoir en combien de parts découper.', 'Regarde le nombre du haut pour savoir combien de parts prendre.'],
      fact: 'Les Égyptiens de l\'Antiquité écrivaient presque toutes leurs fractions avec un 1 en haut.' },
    { id: 'nombres-5e-13', code: 'N13', type: 'partage', notion: 'fraction-quantite', name: 'Ta part du trésor', mode: 'collection', cible: '2/3', parts: 12,
      texte: `Voici 12 pièces d'or. Prends les ${fr(2, 3)} de ces pièces.`,
      rappel: { t: '🪙 La fraction d\'une quantité', x: `<span>${fr(3, 4)} de 8 : ${calcul('8 ÷ 4 = 2')}, puis ${calcul('3 × 2 = 6')}</span>`, h: [
        'On partage en autant de tas égaux que le nombre du bas.',
        'On prend autant de tas que le nombre du haut.'] },
      indices: ['Imagine 3 tas égaux. Combien de pièces y a-t-il dans un tas ?', 'Prends 2 de ces 3 tas.'],
      fact: 'L\'or pur fait 24 carats. Un bijou en or 18 carats contient donc 18 parts d\'or sur 24, soit les trois quarts.' },
    { id: 'nombres-5e-14', code: 'N14', type: 'partage', notion: 'comparer-fractions', name: 'Des parts pareilles', mode: 'egale', cible: '2/3', parts: 6,
      texte: `Découpe le lingot en <b>sixièmes</b>, puis prends-en les ${fr(2, 3)}.`,
      rappel: { t: '⚖️ Des parts de la même taille', x: calcul(`${fr(1, 2)} = ${fr(4, 8)}`), h: [
        'On compare facilement deux fractions qui ont le même nombre en bas.',
        'Pour changer le nombre du bas, on multiplie le haut et le bas par le même nombre.'] },
      indices: ['Des sixièmes, ce sont des parts égales. Combien en faut-il pour faire un lingot entier ?', `Découpe en 6. ${calcul(`${fr(1, 3)} = ${fr(2, 6)}`)} : combien de sixièmes pour ${fr(2, 3)} ?`],
      fact: 'Avec des parts pareilles, on compare facilement 2/3 et 5/6 : 4 parts sur 6, c\'est moins que 5 parts sur 6. Donc 2/3 est plus petit que 5/6.' },
    { id: 'nombres-5e-15', code: 'N15', type: 'choix', notion: 'comparer-fractions', name: 'La pesée de l\'or', dessin: 'pesee',
      texte: `Zoé a ${fr(3, 4)}\u00a0kg d'or et Léo ${fr(5, 8)}\u00a0kg. Qui en a le plus ?`,
      choix: ['Léo', 'Zoé', 'ils en ont autant'], ok: 1,
      rappel: { t: '⚖️ Comparer deux fractions', x: `<span>${calcul(`${fr(1, 3)} = ${fr(3, 9)}`)}, donc ${calcul(`${fr(1, 3)} &lt; ${fr(4, 9)}`)}</span>`, h: [
        'On écrit les deux fractions avec le même nombre en bas.',
        'Puis on compare les nombres du haut.'] },
      indices: ['Des quarts et des huitièmes : les parts n\'ont pas la même taille.', `Écris ${fr(3, 4)} avec 8 en bas, puis compare.`],
      fact: 'Le mot « fraction » vient du latin « frangere », qui veut dire briser.' },
    { id: 'nombres-5e-16', code: 'N16', type: 'partage', notion: 'additionner-fractions', name: 'Deux morceaux d\'or', mode: 'montrer', cible: '3/4',
      texte: `Tu gagnes ${fr(1, 2)} de ce lingot, puis encore ${fr(1, 4)} du même lingot. Montre tout ce que tu as gagné.`,
      rappel: { t: '➕ Additionner des fractions', x: calcul(`${fr(1, 2)} + ${fr(1, 6)} = ${fr(3, 6)} + ${fr(1, 6)} = ${fr(4, 6)}`), h: [
        'Pour ajouter des parts, il faut qu\'elles aient la même taille.',
        'On écrit les fractions avec le même nombre en bas, puis on ajoute les nombres du haut.'] },
      indices: ['Découpe le lingot pour pouvoir montrer des quarts.', `Combien de quarts y a-t-il dans ${fr(1, 2)} ? Ajoute ensuite ${fr(1, 4)}.`],
      fact: 'En musique aussi on ajoute des fractions : une blanche dure la moitié d\'une ronde, et une noire en dure le quart.' },
    { id: 'nombres-5e-17', code: 'N17', type: 'nombre', notion: 'additionner-fractions', name: 'Le chemin du phare', dessin: 'phare', rep: '5/6', unite: 'km', touches: '/',
      texte: `Tu marches ${fr(2, 3)}\u00a0km, puis encore ${fr(1, 6)}\u00a0km. Quelle distance as-tu parcourue ?`,
      rappel: { t: '➕ Additionner des fractions', x: calcul(`${fr(1, 2)} + ${fr(3, 8)} = ${fr(4, 8)} + ${fr(3, 8)} = ${fr(7, 8)}`), h: [
        'On écrit d\'abord les fractions avec le même nombre en bas.',
        'On ajoute les nombres du haut. Le nombre du bas ne change pas.'] },
      indices: ['Des tiers et des sixièmes : change les tiers en sixièmes.', `Trouve combien de sixièmes valent ${fr(2, 3)}, puis ajoute ${fr(1, 6)}.`],
      pieges: { '3/9': 'On n\'ajoute pas les nombres du bas : il faut d\'abord des parts de la même taille.', '3/6': `${fr(2, 3)}, ce n'est pas ${fr(2, 6)} : change aussi le nombre du haut.` },
      fact: 'Ajoute une moitié, puis un quart, puis un huitième, et ainsi de suite : tu t\'approches de 1 sans jamais l\'atteindre !' },
    { id: 'nombres-5e-18', code: 'N18', type: 'nombre', notion: 'additionner-fractions', name: 'La corde coupée', dessin: 'corde', rep: '3/8', unite: 'm', touches: '/',
      texte: `Ta corde mesure ${fr(7, 8)}\u00a0m. Tu coupes ${fr(1, 2)}\u00a0m : quelle longueur reste-t-il ?`,
      rappel: { t: '➖ Soustraire des fractions', x: calcul(`${fr(5, 6)} − ${fr(1, 3)} = ${fr(5, 6)} − ${fr(2, 6)} = ${fr(3, 6)}`), h: [
        'Comme pour l\'addition, il faut le même nombre en bas.',
        'On soustrait les nombres du haut. Le nombre du bas ne change pas.'] },
      indices: ['Quel nombre faut-il avoir en bas des deux fractions ?', `Écris ${fr(1, 2)} avec 8 en bas, puis soustrais.`],
      pieges: { '6/6': 'On ne soustrait pas les nombres du bas : il faut d\'abord des parts de la même taille.', '6/8': `${fr(1, 2)}, ce n'est pas ${fr(1, 8)} : change aussi le nombre du haut.` },
      fact: 'En 1791, on a choisi la longueur du mètre ainsi : un dix-millionième du chemin entre le pôle Nord et l\'équateur.' },

    // opérations
    { id: 'nombres-5e-19', code: 'N19', type: 'nombre', notion: 'priorites', name: 'Les achats du départ', dessin: 'achats', rep: '23', unite: 'pièces',
      texte: `Une carte coûte 3 pièces, une torche 5 pièces. Tu achètes une carte et 4 torches : calcule ${calcul('3 + 4 × 5')}.`,
      rappel: { t: '🥇 Les priorités', x: calcul('2 + 3 × 4 = 2 + 12 = 14'), h: [
        'Les × et les ÷ passent avant les + et les −.',
        'On commence donc par la multiplication, même si elle est écrite après.'] },
      indices: ['Quelle opération passe en premier : + ou × ?', 'Calcule d\'abord le prix des 4 torches.'],
      pieges: { '35': 'Tu as commencé par l\'addition. La <b>multiplication</b> passe avant !', '12': 'Entre 4 et 5, c\'est une <b>multiplication</b>.' },
      fact: 'La croix × pour multiplier apparaît en 1631 dans un livre du mathématicien anglais William Oughtred.' },
    { id: 'nombres-5e-20', code: 'N20', type: 'nombre', notion: 'priorites', name: 'Le code du cadenas', coffre: true, rep: '10',
      texte: `Le code du cadenas est le résultat de ${calcul('(18 − 6) ÷ 2 + 4')}. Trouve-le.`,
      rappel: { t: '🥇 Avec des parenthèses', x: calcul('(9 − 3) × 2 + 1 = 6 × 2 + 1 = 13'), h: [
        'On calcule d\'abord entre parenthèses.',
        'Ensuite les × et les ÷, puis les + et les −.'] },
      indices: ['Commence par les parenthèses.', 'Il reste une division et une addition : laquelle passe avant ?'],
      pieges: { '2': 'La <b>division</b> passe avant l\'addition.', '19': 'Commence par ce qui est entre <b>parenthèses</b>.' },
      fact: 'Le signe = date de 1557. Robert Recorde l\'a choisi car, pour lui, rien n\'est plus égal que deux traits parallèles.' },
    { id: 'nombres-5e-21', code: 'N21', type: 'choix', notion: 'multiples-diviseurs', name: 'Le bon nombre de sacs', dessin: 'rubis-sacs',
      texte: 'Tu ranges 36 rubis dans des sacs, avec autant de rubis dans chaque sac et sans reste. Combien de sacs prends-tu ?',
      choix: ['5 sacs', '8 sacs', '9 sacs', '10 sacs'], ok: 2,
      pieges: { '5 sacs': '5 × 7 = 35 : il <b>reste</b> 1 rubis.', '8 sacs': '8 × 4 = 32 : il <b>reste</b> 4 rubis.', '10 sacs': '10 × 3 = 30 : il <b>reste</b> 6 rubis.' },
      rappel: { t: '🧩 Multiples et diviseurs', x: `<span>${calcul('20 = 4 × 5')} : 4 et 5 sont des diviseurs de 20</span>`, h: [
        'Un diviseur partage le nombre sans reste.',
        'Pour le trouver, on cherche dans les tables de multiplication.'] },
      indices: ['Cherche 36 dans la table de chaque nombre.', '36 est dans une seule de ces quatre tables.'],
      fact: '60 a 12 diviseurs. C\'est pratique : une heure se partage en 2, 3, 4, 5 ou 6 parts égales, sans couper une minute.' },
    { id: 'nombres-5e-22', code: 'N22', type: 'choix', notion: 'criteres-3-9', name: 'Le bon coffre', dessin: 'quatre-coffres',
      texte: 'Le numéro du bon coffre est divisible par <b>9</b>. Lequel est-ce ?',
      choix: ['412', '528', '734', '621'], ok: 3,
      pieges: { '528': '5 + 2 + 8 = 15. C\'est divisible par 3, mais il faut <b>9</b>.' },
      rappel: { t: '🔍 Divisible par 3 ou par 9 ?', x: `<span>471 : ${calcul('4 + 7 + 1 = 12')}</span><span>12 est divisible par 3, donc 471 aussi</span>`, h: [
        'On ajoute les chiffres du nombre.',
        'Si la somme est divisible par 3, le nombre est divisible par 3.',
        'Si la somme est divisible par 9, le nombre est divisible par 9.'] },
      indices: ['Ajoute les chiffres de chaque numéro.', 'Une seule de ces sommes est dans la table de 9.'],
      fact: 'Un nombre divisible par 9 l\'est toujours par 3. L\'inverse est faux : 12 est divisible par 3, mais pas par 9.' },

    // carrés et cubes
    { id: 'nombres-5e-23', code: 'N23', type: 'choix', notion: 'carres-cubes', name: 'Le cube d\'or', dessin: 'cube-or',
      texte: 'Un grand cube est fait de <b>4³</b> petits cubes en or. Comment calcule-t-on 4³ ?',
      choix: ['4 × 3', '4 + 4 + 4', '4 × 4 × 4', '3 × 3 × 3 × 3'], ok: 2,
      rappel: { t: '🧊 Carrés et cubes', x: `${calcul('7² = 7 × 7')}<span>7² se lit « 7 au carré »</span>`, h: [
        'Le petit chiffre dit combien de fois on écrit le nombre dans la multiplication.',
        'Avec un petit 3, on lit « au cube ».'] },
      indices: ['4³ se lit « 4 au cube ».', 'Le petit 3 dit combien de fois écrire 4. Avec quelle opération ?'],
      fact: 'Un Rubik\'s Cube semble fait de 3³ = 27 petits cubes. On n\'en voit que 26 : au centre se cache le mécanisme.' },
    { id: 'nombres-5e-24', code: 'N24', type: 'nombre', notion: 'carres-cubes', name: 'Le dernier code', coffre: true, rep: '19',
      texte: `Le dernier coffre de la crique s'ouvre avec le résultat de ${calcul('2 × 3² + 1')}. Trouve-le.`,
      rappel: { t: '🧊 Un carré dans un calcul', x: calcul('3 × 2² + 5 = 3 × 4 + 5 = 17'), h: [
        'On calcule d\'abord les carrés et les cubes.',
        'Ensuite les × et les ÷, puis les + et les −.'] },
      indices: ['Commence par 3², c\'est-à-dire 3 × 3.', 'Puis fais la multiplication, et finis par l\'addition.'],
      pieges: { '37': 'Le petit 2 ne concerne que le <b>3</b>, pas le résultat de 2 × 3.', '13': '3², c\'est 3 × <b>3</b>, pas 3 × 2.', '20': 'La <b>multiplication</b> passe avant l\'addition.' },
      fact: 'Ajoute les nombres impairs à la suite : 1 + 3 + 5 + 7 = 16, soit 4². On tombe toujours sur un carré !' },
  ];

  /* ---------- L'archipel : une île par domaine, une étape par classe ----------
     On range les questions par identifiant : déplacer une question ne change rien à la progression.
     Une île sans question reste sous les nuages. */
  const ISLANDS = [
    { id: 'nombres', name: 'La Crique des Nombres', short: 'Nombres', emoji: '💎', color: '#f0587a', land: '#a8dc7c', bossTime: 120,
      about: 'Relatifs, fractions et puissances, dans une crique de pirates.',
      stages: { '5e': [
        'nombres-5e-01', 'nombres-5e-02', 'nombres-5e-03',
        'nombres-5e-04', 'nombres-5e-05', 'nombres-5e-06', 'nombres-5e-07', 'nombres-5e-08', 'nombres-5e-09', 'nombres-5e-10', 'nombres-5e-11',
        'nombres-5e-12', 'nombres-5e-13', 'nombres-5e-14', 'nombres-5e-15', 'nombres-5e-16', 'nombres-5e-17', 'nombres-5e-18',
        'nombres-5e-19', 'nombres-5e-20', 'nombres-5e-21', 'nombres-5e-22',
        'nombres-5e-23', 'nombres-5e-24',
      ] } },
    { id: 'lettres', name: 'Les Ruines des Lettres', short: 'Lettres', emoji: '🗿', color: '#1f9d5a', land: '#7ccf6d', bossTime: 120, after: 'nombres-5e',
      about: 'Des lettres gravées dans la pierre cachent des nombres.', stages: {} },
    { id: 'proportions', name: 'Le Marché des Proportions', short: 'Proportions', emoji: '⚖️', color: '#2f86e0', land: '#a5e0b8', bossTime: 120, after: 'nombres-5e',
      about: 'Prix, pourcentages et graphiques, entre les étals.', stages: {} },
    { id: 'formes', name: 'Les Pyramides des Formes', short: 'Formes', emoji: '📐', color: '#8a7bd0', land: '#efd592', bossTime: 120, after: 'lettres-5e',
      about: 'Angles, triangles et volumes, au pied des pyramides.', stages: {} },
    { id: 'hasard', name: 'La Fête du Hasard', short: 'Hasard', emoji: '🎡', color: '#a55fe0', land: '#8fd48a', bossTime: 120, after: 'proportions-5e',
      about: 'Moyennes et probabilités, entre la grande roue et les dés.', stages: {} },
    { id: 'algo', name: 'Le Phare des Algorithmes', short: 'Algorithmes', emoji: '🗼', color: '#e8892b', land: '#cfe09a', bossTime: 120, after: 'hasard-5e',
      about: 'Des blocs à remettre dans l\'ordre pour rallumer le phare.', stages: {} },
  ];
  const STAGES = { '5e': ['🌱', 'Niveau 5e'], '4e': ['🌿', 'Niveau 4e'], '3e': ['🌳', 'Niveau 3e'] };

  const LEVELS = [];
  ISLANDS.forEach(isl => {
    isl.levels = [];
    // d'où part la route de l'île, même quand l'étape « after » n'est pas encore écrite
    if (isl.after) isl.from = isl.after.split('-')[0];
    Object.entries(STAGES).forEach(([classe, [icon, title]]) => {
      const questions = (isl.stages[classe] || []).map(id => QUESTIONS.find(q => q.id === id) || console.error('Question absente : ' + id)).filter(Boolean);
      if (!questions.length) return;
      isl.levels.push(LEVELS.length);
      // la dernière question de l'étape 3e est le boss de l'île
      LEVELS.push({ id: isl.id + '-' + classe, icon, title, island: isl, color: isl.color, questions, bossTime: classe === '3e' ? isl.bossTime : 0 });
    });
  });

  Object.assign(window, { NOTIONS, QUESTIONS, LEVELS, ISLANDS, ECRITURE: { fr, calcul } });
})();
