import Tweens from "./class/Tweens.js";
import AutomatonWithPathfinding from "./class/AutomatonWithPathfinding.js";
import AutomatonRenderer2D from "./class/AutomatonRenderer2D.js";
import Circle from "./class/Circle.js";
import Vector2D from "./class/Vector2D.js";
import CircleMover from "./class/CircleMover.js";

// on recupere le canvas et son contexte 2d
// width et height = taille reelle en pixels, sinon le dessin est flou
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
ctx.canvas.width = ctx.canvas.clientWidth;
ctx.canvas.height = ctx.canvas.clientHeight;

// taille d'une case en pixels, le nb de lignes et colonnes depend de la taille du canvas
const cellSize = 30;
const rows = Math.floor(ctx.canvas.height / cellSize);
const cols = Math.floor(ctx.canvas.width / cellSize);

// terrain type caverne : regle B678/S345678
const automaton = new AutomatonWithPathfinding({ rows, cols, birth: [6, 7, 8], survival: [3, 4, 5, 6, 7, 8] });
const automatonRenderer = new AutomatonRenderer2D({ automaton, cellSize });

// 55% de cases libres au hasard, puis 8 generations pour lisser le bruit
// on le fait une seule fois ici, apres le terrain ne bouge plus
// si aucune case libre a la fin, on recommence un nouveau terrain
let startCell = null;
while (startCell === null) {
  automaton.randomize(0.55);
  for (let i = 0; i < 8; i++) {
    automaton.applyRule();
  }
  startCell = automaton.getRandomAliveCell();
}

// le cercle part du centre d'une case libre au hasard
// rayon un peu plus petit que la moitie d'une case pour qu'il tienne dedans
const circle = new Circle({
  position: automatonRenderer.cellToPosition(startCell),
  cell: startCell,
  radius: cellSize * 0.35,
});

// gestionnaire des tweens, c'est lui qui fait bouger le cercle
const tweens = new Tweens();
const circleMover = new CircleMover({ circle, automaton, automatonRenderer, tweens });

// destination choisie (null au debut), verte si on peut l'atteindre, rouge sinon
let destination = null;
let destinationColor = "limegreen";

// clic ou toucher : on choisit la destination
canvas.addEventListener("pointerdown", event => {
  // pendant le trajet on ignore les nouvelles destinations
  if (circleMover.isMoving()) return;

  const clickPosition = new Vector2D({ x: event.offsetX, y: event.offsetY });
  const cell = automatonRenderer.positionToCell(clickPosition);

  // hors de la grille ou sur un mur : on ignore
  if (!automaton.isWalkable(cell.row, cell.col)) return;

  destination = cell;
  automaton.flowFieldTo(cell.row, cell.col);

  // si le cercle est deja dessus il n'a pas besoin de bouger
  // sinon s'il n'a pas de prochaine case dans la flowMap, la destination est inaccessible
  const isOnDestination = circle.cell.row === cell.row && circle.cell.col === cell.col;
  const hasPath = isOnDestination || automaton.getNextCell(circle.cell) !== false;
  destinationColor = hasPath ? "limegreen" : "red";

  // il y a un chemin et on n'y est pas encore : on part
  if (hasPath && !isOnDestination) circleMover.moveToNextCell();
});

// update : fait avancer la simulation, dt = temps ecoule en ms
function tickUpdate(dt) {
  tweens.update(dt);
}

// draw : dessine juste l'etat actuel, ne modifie rien
function tickRender() {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  automatonRenderer.draw(ctx);
  if (destination !== null) automatonRenderer.drawCellMarker(ctx, destination, destinationColor);
  circle.draw(ctx);
}

// boucle principale, pas de temps par defaut de MainLoop (60 fois par seconde)
MainLoop
  .setUpdate(tickUpdate)
  .setDraw(tickRender)
  .start();

// on met en pause quand l'onglet est cache, et on relance quand il revient
document.addEventListener("visibilitychange", () => {
  document.hidden ? MainLoop.stop() : MainLoop.start();
});
