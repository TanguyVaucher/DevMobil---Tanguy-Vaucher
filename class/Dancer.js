import Circle from "./Circle.js";

// personnalisation : un danseur annees 80 a la place du rond
// herite de Circle donc garde position, cell et radius, on change juste le dessin
export default class Dancer extends Circle {

  constructor({ image, ...options }) {
    super(options);
    this.image = image;
  }

  // l'image est centree sur la position du cercle
  // un peu plus grande que le cercle sinon le perso est trop petit pour etre vu
  draw(ctx) {
    const size = this.radius * 3;
    ctx.drawImage(this.image, this.position.x - size / 2, this.position.y - size / 2, size, size);
  }

}
