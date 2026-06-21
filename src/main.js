import './style.css';

// Dimensions du plateau et nombre de mines à placer
const lignes = 6;
const colonnes = 6;
const nbMines = 6;

// Devient `true` dès que la partie est gagnée ou perdue (bloque les clics)
let partieTerminee = false;

// On crée le plateau, on y place les mines, puis on calcule
// le nombre de mines voisines pour chaque case (dans cet ordre précis,
// car compterMines() a besoin que les mines soient déjà placées)
let plateau = creerPlateau();
placerMines();
compterMines();

const plateauEl = document.getElementById('board');
const statutEl = document.getElementById('status');

// Crée la grille de départ : chaque case est un objet avec 3 infos :
// - estMine : est-ce que cette case cache une mine ?
// - revele : est-ce que le joueur a déjà cliqué dessus ?
// - nombre : combien de mines il y a dans les cases voisines (calculé plus tard)
function creerPlateau() {
  const plateau = [];
  for (let ligne = 0; ligne < lignes; ligne++) {
    const nouvelleLigne = [];
    for (let colonne = 0; colonne < colonnes; colonne++) {
      nouvelleLigne.push({ estMine: false, revele: false, nombre: 0 });
    }
    plateau.push(nouvelleLigne);
  }
  return plateau;
}

// Place aléatoirement `nbMines` mines sur le plateau.
// On tire une position (ligne, colonne) au hasard, et si une mine
// s'y trouve déjà, on retente (la boucle while continue tant qu'il
// manque des mines à placer).
function placerMines() {
  let minesPlacees = 0;

  while (minesPlacees < nbMines) {
    // Math.random() * lignes -> décimal entre 0 et lignes
    // Math.floor(...) -> arrondi vers le bas -> entier valide (index de ligne)
    const ligne = Math.floor(Math.random() * lignes);
    const colonne = Math.floor(Math.random() * colonnes);

    if (plateau[ligne][colonne].estMine) {
      // déjà une mine ici -> on ne fait rien, la boucle while va retenter
      // un autre tirage au prochain tour
    } else {
      plateau[ligne][colonne].estMine = true;
      minesPlacees++;
    }
  }
}

// Pour chaque case qui n'est PAS une mine, compte combien de mines
// se trouvent dans les 8 cases autour d'elle (haut, bas, gauche, droite,
// + les 4 diagonales).
function compterMines() {
  for (let ligne = 0; ligne < lignes; ligne++) {
    for (let colonne = 0; colonne < colonnes; colonne++) {
      // Pas besoin de compter les voisins d'une mine elle-même,
      // on passe directement à la case suivante
      if (plateau[ligne][colonne].estMine) continue;

      let nombre = 0;

      // dLigne et dColonne varient chacun de -1 à 1 :
      // ça donne les 9 combinaisons possibles autour de la case
      // (-1,-1) (-1,0) (-1,1)
      // ( 0,-1) ( 0,0) ( 0,1)
      // ( 1,-1) ( 1,0) ( 1,1)
      // (0,0) correspond à la case elle-même, donc on la saute avec continue
      for (let dLigne = -1; dLigne <= 1; dLigne++) {
        for (let dColonne = -1; dColonne <= 1; dColonne++) {
          if (dLigne === 0 && dColonne === 0) continue;

          const l = ligne + dLigne;
          const c = colonne + dColonne;

          // On vérifie qu'on reste bien à l'intérieur du plateau
          // avant d'aller lire plateau[l][c], sinon ça planterait
          // pour les cases sur les bords
          if (l >= 0 && l < lignes && c >= 0 && c < colonnes) {
            if (plateau[l][c].estMine) {
              nombre++;
            }
          }
        }
      }

      plateau[ligne][colonne].nombre = nombre;
    }
  }
}

// Affiche le plateau à l'écran à partir des données de `plateau`
// (même principe que pour Puissance 4 : le DOM reflète les données)
function afficher() {
  plateauEl.innerHTML = '';

  for (let ligne = 0; ligne < lignes; ligne++) {
    for (let colonne = 0; colonne < colonnes; colonne++) {
      const cellule = document.createElement('div');
      cellule.classList.add('cell');
      const data = plateau[ligne][colonne];

      // Si la case a été révélée par un clic, on affiche son contenu
      if (data.revele) {
        cellule.classList.add('revealed');
        if (data.estMine) {
          cellule.textContent = '💣';
        } else if (data.nombre > 0) {
          cellule.textContent = data.nombre;
        }
        // si data.nombre === 0, on n'affiche rien (case "vide")
      }
      // si la case n'est pas révélée, elle reste vide visuellement
      // (juste la couleur de fond grise par défaut, définie en CSS)

      cellule.addEventListener('click', () => gererClic(ligne, colonne));
      plateauEl.appendChild(cellule);
    }
  }
}

// Vérifie si la partie est gagnée : ça veut dire que TOUTES les cases
// qui ne sont pas des mines ont été révélées (peu importe les mines,
// elles n'ont pas besoin d'être révélées pour gagner)
function checkVictoire() {
  for (let ligne = 0; ligne < lignes; ligne++) {
    for (let colonne = 0; colonne < colonnes; colonne++) {
      const cellule = plateau[ligne][colonne];

      // Si on trouve UNE case sans mine qui n'est pas encore révélée,
      // ce n'est pas encore gagné
      if (!cellule.estMine && !cellule.revele) {
        return false;
      }
    }
  }
  return true;
}

// Gère un clic sur une case (ligne, colonne)
function gererClic(ligne, colonne) {
  if (partieTerminee) return; // partie déjà finie, on ignore les clics

  const cellule = plateau[ligne][colonne];
  if (cellule.revele) return; // déjà révélée, rien à faire

  cellule.revele = true; // on marque la case comme révélée

  if (cellule.estMine) {
    // Boom ! Le joueur a cliqué sur une mine -> défaite
    partieTerminee = true;
    statutEl.textContent = 'Boom ! Tu as perdu.';
  } else if (checkVictoire()) {
    // Toutes les cases sans mine sont révélées -> victoire
    partieTerminee = true;
    statutEl.textContent = 'Gagné !';
  }

  afficher(); // on met à jour l'affichage avec le nouvel état
}

// Premier affichage du plateau au chargement de la page
afficher();