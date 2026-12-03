import AutomatonRenderer2D from "./AutomatonRenderer2D.js";

// personnalisation : les cases libres deviennent une piste de danse disco
// meme dessin que le parent, on change juste la couleur des cases
export default class DiscoRenderer2D extends AutomatonRenderer2D {

  constructor(options) {
    super(options);
    // teinte de base (0 a 360), animee par une tween dans index.js
    this.hue = 0;
  }

  setHue(hue) {
    this.hue = hue;
  }

  // les murs restent pareils
  // cases libres : chaque diagonale (row + col) a un decalage de teinte different
  // donc ca fait des bandes arc en ciel qui defilent quand hue change
  getCellColor(row, col) {
    if (!this.automaton.isAlive(row, col)) return this.colorWall;
    const cellHue = (this.hue + (row + col) * 40) % 360;
    return `oklch(75% 0.2 ${cellHue})`;
  }

}
