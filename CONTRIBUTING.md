# Contribuer

À lire avant de changer quoi que ce soit. Le thème, les îles et les règles du jeu sont dans [PROJET.md](PROJET.md). Le contrat du moteur est dans [moteur/MOTEUR.md](moteur/MOTEUR.md).

Il faut : Git, Python 3 (serveur local), et GitHub CLI (`gh`) connecté avec un accès en écriture.

## Règles

- Une issue GitHub par changement. Le travail à faire vit dans les issues, jamais dans un fichier.
- Jamais de push direct sur `main` : `main` est publié tel quel sur GitHub Pages.
- Pas de `git stash`, de push forcé ni de reset dur.
- **Le dépôt est public.** Pas de donnée personnelle dans les issues, PR, commits et docs : ni chemin local, ni nom, ni adresse e-mail.
- Tout est en français : textes du jeu, commentaires, issues, PR. Seuls les noms de labels restent en anglais.
- Une découverte sans rapport avec l'issue en cours devient une nouvelle issue.

## 1. Issue

- Chercher d'abord parmi les issues ouvertes. Pas de doublon.
- Mettre un label de type et un label d'état.

| Label | Usage |
| --- | --- |
| `bug` | Quelque chose est cassé ou faux. |
| `feature` | Une nouvelle capacité. |
| `enhancement` | Améliorer l'existant : code, outils, dessins, docs. |
| `ready-for-agent` | Le périmètre est réglé. On peut commencer. |
| `human-required` | Un humain doit d'abord décider, valider ou agir. |

```powershell
gh issue list --state open
gh issue create --title 'Résultat en quelques mots' --label 'feature,ready-for-agent' --body-file <fichier>
gh issue view 12 --comments
```

### Écrire une issue complète

Une issue se suffit à elle-même : avec l'issue et le dépôt, et rien d'autre, on peut faire la tâche.

- **Contexte.** Ce qu'est le jeu et où se place la tâche.
- **Résultat.** Ce qu'on observe à la fin.
- **Dépend de.** Les autres issues par numéro, et ce que chacune apporte.
- **Décisions.** Tous les choix déjà faits : approche, noms, emplacements, valeurs de départ.
- **Périmètre.** Ce qu'il faut faire, et ce qui est exclu.
- **Référence.** Le code à réutiliser ou à lire.
- **Tests et docs.** Les vérifications à écrire et la doc à mettre à jour.
- **Terminé quand.** Des contrôles qu'on peut faire soi-même. Lister à part ce que seul un humain peut juger en jouant.

À respecter :

- Ne jamais écrire « comme convenu » ni renvoyer à une conversation. Écrire le contenu.
- Ne laisser ouvert aucun choix qui change le jeu ou le code partagé.
- Quand une décision change, modifier le corps de l'issue, pas seulement un commentaire.

Issue incomplète : ne pas deviner, ne pas commencer. Poser la question en commentaire, remplacer `ready-for-agent` par `human-required`, et prendre une autre issue.

## 2. Prendre une issue

- Lire l'issue, ses commentaires et ses assignations.
- Passer son tour si elle est assignée, `human-required`, ou si une issue dont elle dépend est encore ouverte.

```powershell
gh issue edit 12 --add-assignee '@me'
```

## 3. Worktree

Depuis le dossier principal :

```powershell
git fetch origin
git worktree add -b issue-12-nom-court ../Calculiles.worktrees/issue-12-nom-court origin/main
```

- Une tâche, un worktree, une seule personne qui écrit.
- Ne pas toucher aux autres worktrees ni aux autres branches.

## 4. Changer

### Code

- Code propre et court. Chercher avant d'écrire, réutiliser ou étendre l'existant.
- Ne rien dupliquer. Supprimer le code mort, ne jamais le laisser en commentaire.
- Ne changer que ce que l'issue demande.
- Commenter seulement une raison que le code ne montre pas.
- Pas de dépendance ni d'étape de build : le jeu est servi tel quel.

### Règles propres au jeu

- Un identifiant de question ou d'étape publié est **permanent** : ne jamais le changer ni le réutiliser.
- Une mise à jour n'efface et ne reverrouille jamais la progression.
- La clé de sauvegarde reste `calculiles.v1` et le nom du cache commence par `calculiles-` : ArchiPerles partage la même origine.
- Changer `CACHE` dans `sw.js` à chaque publication.
- Tout fichier du jeu ajouté ou supprimé l'est aussi dans `FILES` de `sw.js`. Un seul fichier manquant empêche l'installation hors ligne.

### Le moteur

- `moteur/` est une copie du dépôt [ebann/Archipel](https://github.com/ebann/Archipel), partagée avec les autres jeux. `game.js` et `style.css` ne gardent que ce qui est propre à Calculîles.
- Ne pas modifier `moteur/` ici. Un défaut ou un manque du moteur se règle dans Archipel, puis on met la copie à jour. Sinon, la prochaine mise à jour écrase le changement ou crée un conflit.
- Mettre la copie à jour :

```powershell
git remote add moteur https://github.com/ebann/Archipel.git   # une seule fois par clone
git subtree pull --prefix=moteur moteur main --squash
```

- Changer ensuite `CACHE` dans `sw.js`, ajouter à `FILES` tout nouveau fichier du moteur dont le jeu se sert, et rejouer le jeu.
- Une PR qui ajoute ou met à jour `moteur/` se fusionne avec un commit de fusion, jamais en squash : sinon `git subtree pull` perd son repère.

### Vérifier

```powershell
python -m http.server 8643
```

- Jouer l'exercice ou l'écran touché sur http://localhost:8643, en grand et en 360 × 640. `?all` ouvre tout.
- La console ne montre aucune erreur : `selfTest` y signale les questions fausses.

### Docs

- Phrases courtes, au présent, une idée par puce.
- Dire comment ça marche ou comment s'en servir. Ni historique, ni planning, ni liste de tâches.
- Quand un comportement change, mettre à jour sa doc dans la même PR.

## 5. Pull request

```powershell
git fetch origin
git merge origin/main
git push -u origin HEAD
gh pr create --base main --title 'Décrire le résultat' --body-file <fichier>
```

- Mettre `Closes #12` seul sur sa ligne, une fois par issue réalisée.
- Dire le résultat, ce qui a été vérifié et ce qui ne l'a pas été.
- En cas de conflit, garder les deux comportements et revérifier.

## 6. Fusionner

```powershell
gh pr merge 34 --squash
gh pr merge 34 --merge    # si la PR ajoute ou met à jour moteur/
```

- Seulement quand tout le « Terminé quand » est vérifié. S'il reste un point que seul un humain peut juger, attendre sa réponse.
- La fusion publie le jeu : vérifier ensuite https://ebann.github.io/Calculiles/.

## 7. Nettoyer

Depuis le dossier principal, après la fusion et une fois le serveur local arrêté :

```powershell
git worktree remove ../Calculiles.worktrees/issue-12-nom-court
git branch -D issue-12-nom-court
git push origin --delete issue-12-nom-court
git pull --ff-only --prune
```

- Vérifier `git status --short` dans le worktree avant de le supprimer. Jamais de `--force`.
- Ne supprimer que ce qu'on a créé.
- Supprimer le profil Chrome (`--user-data-dir`) à la fin de chaque essai, même en échec, et les clones du dossier de travail dès qu'ils ne servent plus.

## Tâche abandonnée

- Pousser ou noter le travail non fusionné avant de supprimer quoi que ce soit.
- Fermer la PR, dire pourquoi sur l'issue, et retirer son assignation.
- Puis nettoyer comme à l'étape 7.
