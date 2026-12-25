/* Calculîles — les îles et leurs questions.
   L'identifiant d'une question ('nombres-5e-01') est PERMANENT : la progression des joueuses est
   rangée dessous. On peut déplacer une question ou en ajouter, mais jamais changer ni réutiliser
   un identifiant déjà publié (idem pour l'id d'une île, d'une étape ou d'une notion).
   La forme d'une question dépend de son type : voir le fichier du type dans types/. */
(() => {
  'use strict';

  /* ---------- Les notions : une pierre de l'écrin chacune ----------
     La pierre est gagnée quand toutes les questions de la notion sont réussies. */
  const NOTIONS = [
    { id: 'comparer-decimaux', ile: 'nombres', nom: 'Comparer des décimaux',
      fiche: 'On compare d\'abord les parties entières. Si elles sont égales, on compare les dixièmes, puis les centièmes. Un zéro ajouté à la fin des décimales ne change pas le nombre.',
      exemple: '3,5 et 3,48 : 3,5 = 3,50, et 50 centièmes, c\'est plus que 48. Donc 3,5 > 3,48.' },
    { id: 'double', ile: 'nombres', nom: 'Le double d\'un nombre',
      fiche: 'Le double d\'un nombre, c\'est deux fois ce nombre. On double les dizaines, puis les unités, et on ajoute.',
      exemple: 'Double de 26 : 40 + 12 = 52.' },
    { id: 'completer-100', ile: 'nombres', nom: 'Compléter jusqu\'à 100',
      fiche: 'On avance jusqu\'à la dizaine suivante, puis de dizaine en dizaine jusqu\'à 100. On ajoute les deux sauts.',
      exemple: 'De 37 à 100 : 37 → 40 → 100, donc 3 + 60 = 63.' },
  ];

  const QUESTIONS = [
    { id: 'nombres-5e-01', type: 'choix', notion: 'comparer-decimaux', name: 'Le coffre le plus lourd',
      texte: 'Un coffre pèse 4,7 kg, un autre 4,65 kg. Lequel est le plus lourd ?',
      choix: ['celui de 4,7 kg', 'celui de 4,65 kg', 'ils pèsent pareil'], ok: 0,
      rappel: { t: '🔎 Comparer deux nombres décimaux', x: '<b>2,3 = 2,30</b>', h: [
        'On compare d\'abord les parties entières, à gauche de la virgule.',
        'Si elles sont égales, on compare les dixièmes, puis les centièmes.',
        'Un zéro ajouté à la fin des décimales ne change pas le nombre.'] },
      indices: ['Écris les deux nombres avec deux chiffres après la virgule.', 'Les parties entières sont égales : compare les <b>dixièmes</b>.'],
      fact: 'En France, les décimaux s\'écrivent avec une virgule. Aux États-Unis, on met un point : 4.7 !' },
    { id: 'nombres-5e-02', type: 'choix', notion: 'double', name: 'Le double de rubis',
      texte: 'Tu as 35 rubis dans ton sac. Tu en trouves encore autant dans la crique. Combien en as-tu maintenant ?',
      choix: ['37', '60', '70', '75'], ok: 2,
      rappel: { t: '✌️ Le double d\'un nombre', x: '<b>double de 14 = 14 + 14 = 28</b>', h: [
        'Le double, c\'est deux fois le nombre : on multiplie par 2.',
        'Astuce : on double les dizaines, puis les unités, et on ajoute.'] },
      indices: ['« Autant » veut dire : encore 35.', 'Double 30, double 5, puis ajoute les deux résultats.'],
      fact: 'Doubler, ça va vite : en partant de 1, dix doublements de suite donnent déjà 1 024 !' },
    { id: 'nombres-5e-03', type: 'choix', notion: 'completer-100', name: 'Les morceaux manquants',
      texte: 'La carte au trésor compte 100 morceaux. Tu en as déjà 64. Combien en manque-t-il ?',
      choix: ['34', '36', '44', '46'], ok: 1,
      rappel: { t: '💯 Compléter jusqu\'à 100', x: '<b>82 → 90 → 100 : 8 + 10 = 18</b>', h: [
        'On avance jusqu\'à la dizaine suivante.',
        'Puis on avance de dizaine en dizaine jusqu\'à 100.',
        'On ajoute les deux sauts.'] },
      indices: ['Commence par aller de 64 à 70.', 'Va ensuite de 70 à 100, et ajoute les deux sauts.'],
      fact: 'Cent se dit « centum » en latin. On le retrouve dans centime, centimètre et pour cent.' },
  ];

  /* ---------- L'archipel : une île par domaine, une étape par classe ----------
     On range les questions par identifiant : déplacer une question ne change rien à la progression.
     Une île sans question reste sous les nuages. */
  const ISLANDS = [
    { id: 'nombres', name: 'La Crique des Nombres', short: 'Nombres', emoji: '💎', color: '#f0587a', land: '#a8dc7c', bossTime: 120,
      about: 'Relatifs, fractions et puissances, au bord de l\'eau et des rubis.',
      stages: { '5e': ['nombres-5e-01', 'nombres-5e-02', 'nombres-5e-03'] } },
    { id: 'lettres', name: 'La Jungle des Lettres', short: 'Lettres', emoji: '🌴', color: '#1f9d5a', land: '#7ccf6d', bossTime: 120, after: 'nombres-5e',
      about: 'Des lettres se cachent dans les calculs, sous les feuilles d\'émeraude.', stages: {} },
    { id: 'proportions', name: 'La Baie des Proportions', short: 'Proportions', emoji: '🌊', color: '#2f86e0', land: '#a5e0b8', bossTime: 120, after: 'nombres-5e',
      about: 'Pourcentages, vitesses et graphiques, entre les vagues et les saphirs.', stages: {} },
    { id: 'formes', name: 'Le Temple des Formes', short: 'Formes', emoji: '🏛️', color: '#8a7bd0', land: '#c9dba0', bossTime: 120, after: 'lettres-5e',
      about: 'Angles, triangles et volumes, autour d\'un temple en diamant.', stages: {} },
    { id: 'hasard', name: 'La Grotte du Hasard', short: 'Hasard', emoji: '🍀', color: '#a55fe0', land: '#8fd48a', bossTime: 120, after: 'proportions-5e',
      about: 'Moyennes et probabilités, parmi les trèfles et les améthystes.', stages: {} },
    { id: 'algo', name: 'Le Phare des Algorithmes', short: 'Algorithmes', emoji: '🗼', color: '#e8892b', land: '#cfe09a', bossTime: 120, after: 'hasard-5e',
      about: 'Des blocs à remettre dans l\'ordre pour rallumer le phare.', stages: {} },
  ];
  const STAGES = { '5e': ['🌱', 'Niveau 5e'], '4e': ['🌿', 'Niveau 4e'], '3e': ['🌳', 'Niveau 3e'] };

  const LEVELS = [];
  ISLANDS.forEach(isl => {
    isl.levels = [];
    Object.entries(STAGES).forEach(([classe, [icon, title]]) => {
      const questions = (isl.stages[classe] || []).map(id => QUESTIONS.find(q => q.id === id) || console.error('Question absente : ' + id)).filter(Boolean);
      if (!questions.length) return;
      isl.levels.push(LEVELS.length);
      // la dernière question de l'étape 3e est le boss de l'île
      LEVELS.push({ id: isl.id + '-' + classe, icon, title, island: isl, color: isl.color, questions, bossTime: classe === '3e' ? isl.bossTime : 0 });
    });
  });

  Object.assign(window, { NOTIONS, QUESTIONS, LEVELS, ISLANDS });
})();
