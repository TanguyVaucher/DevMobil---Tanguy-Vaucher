import Vector2D from "./Vector2D.js";

// s'occupe seulement de dessiner l'automate sur le canvas
export default class AutomatonRenderer2D {

  constructor({ automaton, cellSize, colorFree = "#e8e8e8", colorWall = "#202020" }) {
    this.automaton = automaton;
    this.cellSize = cellSize;
    this.colorFree = colorFree;
    this.colorWall = colorWall;
  }

  // case -> position du centre de la case en pixels
  cellToPosition({ row, col }) {
    return new Vector2D({
      x: col * this.cellSize + this.cellSize / 2,
      y: row * this.cellSize + this.cellSize / 2,
    });
  }

  // position en pixels -> case qui contient ce point
  positionToCell(position) {
    return {
      row: Math.floor(position.y / this.cellSize),
      col: Math.floor(position.x / this.cellSize),
    };
  }

  // cadre de couleur dans une case (pour montrer la destination)
  drawCellMarker(ctx, { row, col }, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.strokeRect(col * this.cellSize + 4, row * this.cellSize + 4, this.cellSize - 7, this.cellSize - 7);
  }

  // couleur d'une case, separee de draw pour pouvoir la changer dans une classe fille
  getCellColor(row, col) {
    return this.automaton.isAlive(row, col) ? this.colorFree : this.colorWall;
  }

  // une case = un carre, le +1 et -1 laissent un petit trait entre les cases
  draw(ctx) {
    this.automaton.getMatrix2D().forEach((row, col) => {
      const x = col * this.cellSize;
      const y = row * this.cellSize;
      ctx.fillStyle = this.getCellColor(row, col);
      ctx.fillRect(x + 1, y + 1, this.cellSize - 1, this.cellSize - 1);
    });
  }

}
