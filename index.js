import Tweens from "./class/Tweens.js";

// on recupere le canvas et son contexte 2d
// width et height = taille reelle en pixels, sinon le dessin est flou
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
ctx.canvas.width = ctx.canvas.clientWidth;
ctx.canvas.height = ctx.canvas.clientHeight;

// gestionnaire des tweens (servira pour animer le cercle plus tard)
const tweens = new Tweens();

// update : fait avancer la simulation, dt = temps ecoule en ms
function tickUpdate(dt) {
  tweens.update(dt);
}

// draw : dessine juste l'etat actuel, ne modifie rien
function tickRender() {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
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
