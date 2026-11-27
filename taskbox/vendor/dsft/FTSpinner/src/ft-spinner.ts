import { checkBoolean, checkEnum } from "@dsft/ft-utils";
import { htmlTemplate } from "./templates/ft-spinner.html";
import { FTElement } from "@dsft/ft-element";

export type FTSpinnerSize = "xs" | "sm" | "default" | "lg";

/** Objet de configuration d'un webcomposant FTSpinner */
export interface FTSpinnerConfig {
  /** Taille du spinner */
  size?: FTSpinnerSize;
  /** Vrai quand le chargement est terminé, faux sinon */
  done?: boolean;
  /** Texte d'explication lisible uniquement par les technologies d'assistance */
  label?: string;
}

export class FTSpinner extends FTElement {
  // ***** VARIABLES *****
  // Constantes
  /** Nom du webcomposant affiché dans les logs */
  public static readonly NAME = "FTSpinner";
  static readonly DEFAULT_SIZE: FTSpinnerSize = "default";
  static readonly DEFAULT_DONE: boolean = false;
  static readonly DEFAULT_LABEL: string = "Contenu en cours de chargement";

  // Références HTML
  $alertContainer!: HTMLDivElement;
  $svg!: SVGElement;

  // Variables internes
  #size: FTSpinnerSize = FTSpinner.DEFAULT_SIZE;
  #done: boolean = FTSpinner.DEFAULT_DONE;
  #label: string = FTSpinner.DEFAULT_LABEL;

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super(htmlTemplate);
    this._initHTMLRefs();
    this._initEvents();

    this._attrBuffer["label"] = this.#label;
  }

  protected override _initHTMLRefs(): void {
    this.$alertContainer = this.shadowRoot!.querySelector(".sr-only")!;
    this.$svg = this.shadowRoot!.querySelector("svg")!;
  }

  protected override _initEvents(): void {}
  protected _init(): void {}

  // ***** PARAMETRES *****
  static override get observedAttributes() {
    return ["size", "done", "label"];
  }

  protected override _attributesActions(name: string, oldValue: string | null, newValue: string | null): void {
    switch (name) {
      case "size":
        const oldSize = this.size;
        this.#size = checkEnum(newValue, FTSpinner.NAME, "size", ["sm", "xs", "lg", "default"], FTSpinner.DEFAULT_SIZE);
        this._setSize(oldSize);
        break;

      case "done":
        this.#done = checkBoolean(newValue, FTSpinner.NAME, "done", FTSpinner.DEFAULT_DONE);
        this._setSpinnerStatus();
        break;

      case "label":
        this.#label = String(newValue);
        this._setLabel(this.label);
        break;
    }
  }

  get size(): FTSpinnerSize {
    return this.#size;
  }
  /** Taille du spinner */
  set size(value: unknown) {
    this._propertyToAttribute("size", value);
  }

  get done(): boolean {
    return this.#done;
  }
  /** Vrai quand le chargement est terminé, faux sinon */
  set done(value: unknown) {
    this._propertyToAttribute("done", value);
  }

  get label() {
    return this.#label;
  }
  /** Texte d'explication lisible uniquement par les technologies d'assistance */
  set label(value: string) {
    this._propertyToAttribute("label", value);
  }

  // ***** FONCTIONS PRIVEES *****
  get _cssLoaded(): boolean {
    return window.getComputedStyle(this.$alertContainer).getPropertyValue("position") === "absolute";
  }

  /**
   * Remplace l'ancienne classe de taille par la nouvelle classe de taille.
   * @param oldSize Ancienne taille à remplacer
   */
  private _setSize(oldSize: FTSpinnerSize) {
    this.$svg.classList.replace(`spinner-${oldSize}`, `spinner-${this.size}`);
  }

  /**
   * Met à jour le contenu HTML du conteneur d'alerte avec la valeur de l'étiquette définie.
   * L'étiquette est destinée à être lue par les technologies d'assistance (comme les lecteurs d'écran)
   * et est cachée visuellement via la classe `sr-only`, assurant ainsi une meilleure accessibilité.
   * Pour des soucis de compatibilité, un texte dans une alerte doit être mis dans un paragraphe et inséré dans un élément div.
   * @param label Label à mettre dans l'alerte
   */
  private _setLabel(label: string) {
    this.$alertContainer.innerHTML = `<p>${label}</p>`;
  }

  /**
   * Quand le chargement est fini, cache le spinner et ajoute un message dans l'alerte pour notifier les technologies d'assistance.
   * Sinon, affiche le spinner et remet le label renseigné par le projet.
   */
  private _setSpinnerStatus() {
    if (this.#done) {
      this.$svg.setAttribute("hidden", "true");
      this._setLabel("Chargement terminé");
    } else {
      this.$svg.removeAttribute("hidden");
      this._setLabel(this.label);
    }
  }
}

if (!window.customElements.get("ft-spinner")) window.customElements.define("ft-spinner", FTSpinner);
