import { checkInt } from "@dsft/ft-utils";
import html from "./templates/ft-progressbar.html";
import { FTElement } from "@dsft/ft-element";

/** Objet de configuration d'un webcomposant FTTablesort */
export interface FTProgressbarConfig {
  /** Pourcentage de complétion de la progressbar */
  percent?: number;
}

/**
 * Web composant FTProgressbar
 * Permet d'afficher une barre de progression personnalisable avec un label, un titre et un pourcentage.
 * - Affiche le label avant le titre.
 * - Affiche le titre dans un <strong> avec un attribut title.
 * - Affiche le pourcentage de progression et ajuste dynamiquement la largeur de la barre.
 * - Les valeurs sont bornées entre 0 et 100 pour éviter tout dépassement visuel.
 */
export class FTProgressbar extends FTElement {
  // ***** VARIABLES *****
  /** Élément affichant le pourcentage */
  $percentProgressbar!: HTMLElement;
  /** Élément représentant la barre de progression */
  $progressBar!: HTMLElement;

  // Variables internes
  #percent: number = 0;

  /** Nom du webcomposant affiché dans les logs */
  static NAME = "FTProgressbar";
  protected _initConfig: FTProgressbarConfig = {
    percent: 0,
  };

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super(html);
  }
  static override get observedAttributes() {
    return ["percent"];
  }

  protected _init(): void {
    this.$percentProgressbar = this.shadowRoot!.querySelector(".progress-percent")!;
    this.$progressBar = this.shadowRoot!.querySelector(".progress-bar")!;
  }

  get cssLoaded(): boolean {
    return true;
  }

  // ***** PARAMETRES *****
  get percent() {
    return this.#percent;
  }
  /** Pourcentage de complétion de la progressbar */
  set percent(value: unknown) {
    const valueToInt = checkInt(value, FTProgressbar.NAME, "percent", 0);
    this.#percent = Math.max(0, Math.min(100, valueToInt));
    this._setPercent();
  }

  // ***** FONCTIONS PRIVEES *****
  /** Met à jour la largeur de la barre de progression et le pourcentage affiché. */
  private _setPercent() {
    this.$progressBar.style.width = this.#percent + "%";
    this.$progressBar.setAttribute("aria-valuenow", String(this.#percent));
    this.$percentProgressbar.textContent = this.#percent + "%";
  }
}
if (!window.customElements.get("ft-progressbar")) window.customElements.define("ft-progressbar", FTProgressbar);
