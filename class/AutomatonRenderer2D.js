// s'occupe seulement de dessiner l'automate sur le canvas
export default class AutomatonRenderer2D {

  constructor({ automaton, cellSize, colorFree = "#e8e8e8", colorWall = "#202020" }) {
    this.automaton = automaton;
    this.cellSize = cellSize;
    this.colorFree = colorFree;
    this.colorWall = colorWall;
  }

  // une case = un carre, le +1 et -1 laissent un petit trait entre les cases
  draw(ctx) {
    this.automaton.getMatrix2D().forEach((row, col) => {
      const x = col * this.cellSize;
      const y = row * this.cellSize;
      ctx.fillStyle = this.automaton.isAlive(row, col) ? this.colorFree : this.colorWall;
      ctx.fillRect(x + 1, y + 1, this.cellSize - 1, this.cellSize - 1);
    });
  }

}
