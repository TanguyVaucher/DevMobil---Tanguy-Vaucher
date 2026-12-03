import Matrix2D from "./Matrix2D.js";

// automate cellulaire : 1 = case vivante, 0 = case morte
// dans ce projet : vivante = case libre, morte = mur
export default class Automaton {

  // birth = nb de voisins vivants pour qu'une case morte devienne vivante
  // survival = nb de voisins vivants pour qu'une case vivante le reste
  constructor({ rows, cols, birth = [3], survival = [2, 3] }) {
    this.rows = rows;
    this.cols = cols;
    this.birth = new Set(birth);
    this.survival = new Set(survival);
    this.matrix = new Matrix2D(rows, cols);
  }

  getMatrix2D() {
    return this.matrix;
  }

  isAlive(row, col) {
    return this.matrix.get(row, col) === 1;
  }

  // vivante devient morte et inversement (case libre <-> mur)
  switchState(row, col) {
    this.matrix.set(row, col, this.isAlive(row, col) ? 0 : 1);
  }

  // chaque case a une chance aliveProb d'etre vivante
  randomize(aliveProb) {
    this.matrix.forEach((row, col) => {
      const isAlive = Math.random() < aliveProb;
      this.matrix.set(row, col, isAlive ? 1 : 0);
    });
  }

  // une case vivante au hasard { row, col }, ou null s'il n'y en a aucune
  getRandomAliveCell() {
    const aliveCells = [];
    this.matrix.forEach((row, col) => {
      if (this.isAlive(row, col)) aliveCells.push({ row, col });
    });
    if (aliveCells.length === 0) return null;
    return aliveCells[Math.floor(Math.random() * aliveCells.length)];
  }

  // une generation : on calcule d'abord toutes les cases a changer
  // puis on les change, sinon les premieres cases changees faussent le calcul des suivantes
  applyRule() {
    const toSwitch = [];
    this.matrix.forEach((row, col) => {
      const neighbors = this.matrix.getNeighborhoodIndexes(row, col);
      const nbAlive = neighbors.filter(([nRow, nCol]) => this.isAlive(nRow, nCol)).length;
      const isAlive = this.isAlive(row, col);
      if (isAlive && !this.survival.has(nbAlive)) toSwitch.push([row, col]);
      if (!isAlive && this.birth.has(nbAlive)) toSwitch.push([row, col]);
    });
    for (const [row, col] of toSwitch) {
      this.switchState(row, col);
    }
  }

}
