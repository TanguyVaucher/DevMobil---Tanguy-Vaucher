import Tweens from "./class/Tweens.js";
import AutomatonWithPathfinding from "./class/AutomatonWithPathfinding.js";
import DiscoRenderer2D from "./class/DiscoRenderer2D.js";
import DancerManager from "./class/DancerManager.js";
import Vector2D from "./class/Vector2D.js";
import ToolMenu from "./class/ToolMenu.js";

// on recupere le canvas et son contexte 2d
// width et height = taille reelle en pixels, sinon le dessin est flou
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
ctx.canvas.width = ctx.canvas.clientWidth;
ctx.canvas.height = ctx.canvas.clientHeight;

// taille d'une case en pixels, le nb de lignes et colonnes depend de la taille du canvas
// 40 et pas 30 sinon les danseurs sont trop petits
const cellSize = 40;
const rows = Math.floor(ctx.canvas.height / cellSize);
const cols = Math.floor(ctx.canvas.width / cellSize);

// terrain type caverne : regle B678/S345678
const automaton = new AutomatonWithPathfinding({ rows, cols, birth: [6, 7, 8], survival: [3, 4, 5, 6, 7, 8] });
// renderer disco (personnalisation), il herite du renderer normal
const automatonRenderer = new DiscoRenderer2D({ automaton, cellSize });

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

// les 4 images de danseurs, chargees une seule fois
const dancerImages = ["img/danseur1.png", "img/danseur2.png", "img/danseur3.png", "img/danseur4.png"].map(src => {
  const image = new Image();
  image.src = src;
  return image;
});

// gestionnaire des tweens, c'est lui qui fait bouger les danseurs
const tweens = new Tweens();

// la foule de danseurs, le depart est la case libre tiree au hasard
// rayon un peu plus petit que la moitie d'une case pour qu'il tienne dedans
const dancerManager = new DancerManager({
  automaton,
  automatonRenderer,
  tweens,
  images: dancerImages,
  radius: cellSize * 0.35,
});
dancerManager.setSpawnCell(startCell);

// disco : la teinte fait le tour de 0 a 360 en 3 secondes, en boucle
tweens.create({
  from: 0,
  to: 360,
  dur: 3000,
  loop: true,
  animate: hue => automatonRenderer.setHue(hue),
});

// menu d'outils (arrivee, depart, mur, fleches, pause)
const toolMenu = new ToolMenu();

// clic ou toucher : l'action depend de l'outil choisi dans le menu
canvas.addEventListener("pointerdown", event => {
  const clickPosition = new Vector2D({ x: event.offsetX, y: event.offsetY });
  const cell = automatonRenderer.positionToCell(clickPosition);

  // hors de la grille : on ignore
  if (!automaton.getMatrix2D().isValidIndex(cell.row, cell.col)) return;

  // outil mur : on pose ou on enleve un mur, puis on recalcule le flot
  // pas de mur sur le depart ou l'arrivee
  if (toolMenu.tool === "wall") {
    if (dancerManager.isSpawnOrDestination(cell)) return;
    automaton.switchState(cell.row, cell.col);
    dancerManager.refreshFlow();
    return;
  }

  // depart et arrivee seulement sur une case libre
  if (!automaton.isWalkable(cell.row, cell.col)) return;
  if (toolMenu.tool === "spawn") dancerManager.setSpawnCell(cell);
  if (toolMenu.tool === "destination") dancerManager.setDestination(cell);
});

// update : fait avancer la simulation, dt = temps ecoule en ms
// en pause on ne fait rien avancer, mais le dessin continue
function tickUpdate(dt) {
  if (toolMenu.paused) return;
  tweens.update(dt);
  dancerManager.update(dt);
}

// draw : dessine juste l'etat actuel, ne modifie rien
// depart en vert, arrivee en blanc (rouge si le depart ne peut pas l'atteindre)
function tickRender() {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  automatonRenderer.draw(ctx);
  if (toolMenu.showArrows) automatonRenderer.drawFlow(ctx);
  automatonRenderer.drawCellMarker(ctx, dancerManager.spawnCell, "lime");
  if (dancerManager.destination !== null) {
    const destinationColor = dancerManager.hasPath() ? "white" : "red";
    automatonRenderer.drawCellMarker(ctx, dancerManager.destination, destinationColor);
  }
  dancerManager.draw(ctx);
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
