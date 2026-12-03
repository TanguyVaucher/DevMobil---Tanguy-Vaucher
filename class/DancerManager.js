import Dancer from "./Dancer.js";
import CircleMover from "./CircleMover.js";

// personnalisation : gere toute la foule de danseurs
// apparition au depart, deplacement vers l'arrivee, disparition a l'arrivee
export default class DancerManager {

  // spawnDelay = temps entre 2 danseurs en ms
  constructor({ automaton, automatonRenderer, tweens, images, radius, spawnDelay = 600 }) {
    this.automaton = automaton;
    this.automatonRenderer = automatonRenderer;
    this.tweens = tweens;
    this.images = images;
    this.radius = radius;
    this.spawnDelay = spawnDelay;
    this.spawnTimer = 0;
    this.spawnCell = null;
    this.destination = null;
    // un mover par danseur, chaque mover a sa propre tween
    this.movers = new Set();
  }

  setSpawnCell(cell) {
    this.spawnCell = cell;
  }

  // nouvelle arrivee : on recalcule le flot, tous les danseurs suivront la nouvelle flowMap
  setDestination(cell) {
    this.destination = cell;
    this.automaton.flowFieldTo(cell.row, cell.col);
  }

  // apres un changement de mur : meme arrivee mais le flot doit etre recalcule
  refreshFlow() {
    if (this.destination !== null) this.automaton.flowFieldTo(this.destination.row, this.destination.col);
  }

  // vrai si la case est le depart ou l'arrivee (on n'y met pas de mur)
  isSpawnOrDestination({ row, col }) {
    const isSpawn = row === this.spawnCell.row && col === this.spawnCell.col;
    const isDestination = this.destination !== null && row === this.destination.row && col === this.destination.col;
    return isSpawn || isDestination;
  }

  // vrai si le depart a une prochaine case, donc un chemin vers l'arrivee
  hasPath() {
    return this.spawnCell !== null && this.automaton.getNextCell(this.spawnCell) !== false;
  }

  // nouveau danseur au depart avec une des 4 images au hasard
  spawn() {
    const image = this.images[Math.floor(Math.random() * this.images.length)];
    const dancer = new Dancer({
      position: this.automatonRenderer.cellToPosition(this.spawnCell),
      cell: this.spawnCell,
      radius: this.radius,
      image,
    });
    this.movers.add(new CircleMover({
      circle: dancer,
      automaton: this.automaton,
      automatonRenderer: this.automatonRenderer,
      tweens: this.tweens,
    }));
  }

  update(dt) {
    // un danseur toutes les spawnDelay ms, seulement s'il y a un chemin
    this.spawnTimer += dt;
    if (this.spawnTimer >= this.spawnDelay) {
      this.spawnTimer = 0;
      if (this.hasPath()) this.spawn();
    }

    // on regarde seulement les danseurs arretes (ceux qui bougent sont geres par leur tween)
    for (const mover of this.movers) {
      if (mover.isMoving()) continue;
      const { row, col } = mover.circle.cell;
      const isOnDestination = row === this.destination.row && col === this.destination.col;

      // arrive, ou sur une case devenue un mur : il disparait
      if (isOnDestination || !this.automaton.isWalkable(row, col)) {
        this.movers.delete(mover);
        continue;
      }
      // sinon on essaie de le relancer (utile si un chemin est apparu entre temps)
      mover.moveToNextCell();
    }
  }

  draw(ctx) {
    for (const mover of this.movers) {
      mover.circle.draw(ctx);
    }
  }

}
