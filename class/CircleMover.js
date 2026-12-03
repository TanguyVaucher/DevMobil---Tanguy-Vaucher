// fait avancer le cercle case par case en suivant la flowMap, avec des tweens
export default class CircleMover {

  // speed en pixels par milliseconde
  constructor({ circle, automaton, automatonRenderer, tweens, speed = 0.2 }) {
    this.circle = circle;
    this.automaton = automaton;
    this.automatonRenderer = automatonRenderer;
    this.tweens = tweens;
    this.speed = speed;
    // la tween du segment en cours, null quand le cercle est arrete
    this.tween = null;
  }

  isMoving() {
    return this.tween !== null;
  }

  // lit la prochaine case dans la flowMap et anime le cercle jusqu'a son centre
  moveToNextCell() {
    const nextCell = this.automaton.getNextCell(this.circle.cell);

    // false = plus de prochaine case, on est arrive
    if (nextCell === false) {
      this.tween = null;
      return;
    }

    // start ne doit pas changer pendant la tween, d'ou le clone
    const start = this.circle.position.clone();
    const end = this.automatonRenderer.cellToPosition(nextCell);

    // duree = distance / vitesse, une diagonale est plus longue donc dure plus longtemps
    const distance = Math.hypot(end.x - start.x, end.y - start.y);

    // la tween va de 0 a 1, lerp s'en sert comme progression entre start et end
    this.tween = this.tweens.create({
      from: 0,
      to: 1,
      dur: distance / this.speed,
      ease: "linear",
      animate: progress => {
        this.circle.position = start.clone().lerp(end, progress);
      },
      // fin du segment : le cercle est sur la nouvelle case, on enchaine le suivant
      onComplete: () => {
        this.circle.cell = nextCell;
        this.moveToNextCell();
      },
    });
  }

}
