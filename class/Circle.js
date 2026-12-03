import Vector2D from "./Vector2D.js";

// le cercle qui va se deplacer sur le terrain
// pas de velocity ici : seules les tweens le feront bouger
export default class Circle {

  // position = centre du cercle en pixels (Vector2D)
  // cell = la case ou il se trouve dans la grille { row, col }
  constructor({ position, cell, radius, color = "tomato" }) {
    if (!Vector2D.isVector2D(position)) throw new TypeError("position doit etre un Vector2D");
    this.position = position;
    this.cell = cell;
    this.radius = radius;
    this.color = color;
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.fillStyle = this.color;
    ctx.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.closePath();
  }

}
