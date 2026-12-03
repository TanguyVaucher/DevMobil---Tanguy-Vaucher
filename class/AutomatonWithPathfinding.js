import Automaton from "./Automaton.js";

// meme automate (grille, regles) + la recherche de chemin
export default class AutomatonWithPathfinding extends Automaton {

  // flowMap vide des le depart, comme ca on peut la lire avant le premier clic
  constructor(options) {
    super(options);
    this.initFlowMap();
  }

  // on peut marcher sur une case si elle est dans la grille et libre (vivante)
  isWalkable(row, col) {
    return this.matrix.isValidIndex(row, col) && this.isAlive(row, col);
  }

  // les 8 voisins ou on peut aller depuis cette case
  getWalkableNeighbors({ row, col }) {
    const neighbors = [];
    for (let dRow = -1; dRow <= 1; dRow++) {
      for (let dCol = -1; dCol <= 1; dCol++) {
        if (dRow === 0 && dCol === 0) continue;
        if (!this.isWalkable(row + dRow, col + dCol)) continue;

        // diagonale ok seulement si les 2 cases a cote sont libres
        // sinon le cercle couperait le coin d'un mur
        const isDiagonal = dRow !== 0 && dCol !== 0;
        if (isDiagonal && !(this.isWalkable(row + dRow, col) && this.isWalkable(row, col + dCol))) continue;

        neighbors.push({ row: row + dRow, col: col + dCol });
      }
    }
    return neighbors;
  }

  // flowMap : meme taille que la grille, false partout au debut
  initFlowMap() {
    this.flowMap = [];
    for (let row = 0; row < this.rows; row++) {
      this.flowMap[row] = [];
      for (let col = 0; col < this.cols; col++) {
        this.flowMap[row][col] = false;
      }
    }
  }

  // BFS donne par le prof : on part de la destination et on avance couche par couche
  // pour chaque case trouvee on garde la case d'ou on vient = son prochain pas vers la destination
  flowFieldTo(row, col) {
    this.initFlowMap();
    const frontier = [];
    frontier.push({ row, col });
    // la destination pointe sur elle meme pour etre marquee comme visitee
    this.flowMap[row][col] = { row, col };

    while (frontier.length > 0) {
      // shift = on prend la plus ancienne case decouverte (file d'attente)
      const cell = frontier.shift();

      this.getWalkableNeighbors(cell).forEach(next => {
        // false = pas encore visitee
        if (this.flowMap[next.row][next.col] === false) {
          frontier.push(next);
          this.flowMap[next.row][next.col] = cell;
        }
      });
    }
    // a la destination il n'y a plus de prochain pas
    this.flowMap[row][col] = false;
  }

  // prochaine case a rejoindre depuis cette case, ou false
  getNextCell({ row, col }) {
    return this.flowMap[row][col];
  }

}
