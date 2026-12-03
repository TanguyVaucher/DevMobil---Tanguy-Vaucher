// grille de nombres en 2 dimensions (lignes et colonnes)
export default class Matrix2D {

  // on remplit toute la grille avec des 0 au depart
  constructor(rows, cols) {
    this.rows = rows;
    this.cols = cols;
    this.matrix = [];
    for (let row = 0; row < this.rows; row++) {
      this.matrix[row] = [];
      for (let col = 0; col < this.cols; col++) {
        this.matrix[row][col] = 0;
      }
    }
  }

  get(row, col) {
    return this.matrix[row][col];
  }

  set(row, col, value) {
    this.matrix[row][col] = value;
  }

  // vrai si la case existe dans la grille
  isValidIndex(row, col) {
    return row >= 0 && row < this.rows && col >= 0 && col < this.cols;
  }

  // les 8 cases autour (voisinage de Moore), sans la case elle meme
  // on garde seulement celles qui sont dans la grille, pas de tore
  getNeighborhoodIndexes(row, col) {
    const indexes = [];
    for (let dRow = -1; dRow <= 1; dRow++) {
      for (let dCol = -1; dCol <= 1; dCol++) {
        if (dRow === 0 && dCol === 0) continue;
        indexes.push([row + dRow, col + dCol]);
      }
    }
    return indexes.filter(([row, col]) => this.isValidIndex(row, col));
  }

  // appelle la fonction pour chaque case de la grille
  forEach(callback) {
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        callback(row, col, this.get(row, col));
      }
    }
  }

}
