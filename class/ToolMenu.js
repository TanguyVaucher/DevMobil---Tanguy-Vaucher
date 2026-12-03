// gere le petit menu en haut de l'ecran
// l'outil choisi (arrivee, depart, mur) + les boutons fleches et pause
export default class ToolMenu {

  constructor() {
    this.tool = "destination";
    this.showArrows = true;
    this.paused = false;

    // boutons d'outils : un seul actif a la fois
    this.toolButtons = document.querySelectorAll("[data-tool]");
    this.toolButtons.forEach(button => {
      button.addEventListener("click", () => this.selectTool(button.dataset.tool));
    });

    // fleches et pause : on inverse juste un booleen a chaque clic
    const arrowsButton = document.querySelector("#arrows");
    arrowsButton.addEventListener("click", () => {
      this.showArrows = !this.showArrows;
      arrowsButton.classList.toggle("active", this.showArrows);
    });

    const pauseButton = document.querySelector("#pause");
    pauseButton.addEventListener("click", () => {
      this.paused = !this.paused;
      pauseButton.classList.toggle("active", this.paused);
    });
  }

  // garde l'outil et met en noir seulement son bouton
  selectTool(tool) {
    this.tool = tool;
    this.toolButtons.forEach(button => {
      button.classList.toggle("active", button.dataset.tool === tool);
    });
  }

}
