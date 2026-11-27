import { FTElement } from "@dsft/ft-element";
import { checkEnum, checkJSON } from "@dsft/ft-utils";
import { baseTemplate } from "./templates/ft-stepper.html";
import { FTStepperCommunStepModel, Step } from "./ft-stepper.model";

/** Valeurs possibles pour la propriété version de FTStepper */
export type FTStepperCommunVersion = "desktop" | "mobile";

export abstract class FTStepperCommun extends FTElement {
  // ***** VARIABLES *****
  // Constantes
  /** Nom du webcomposant affiché dans les logs */
  static readonly NAME = "FTStepper";
  static readonly DEFAULT_STEPS: FTStepperCommunStepModel[] = [];
  static readonly DEFAULT_CURRENT_PATH = "";
  static readonly DEFAULT_VERSION: FTStepperCommunVersion = "desktop";

  // Références HTML
  /** Elément HTML contenant la navigation */
  $nav!: HTMLElement;
  /** Bouton HTML qui permet d'afficher / cacher le composant en mobile */
  $buttonCollapseMobile?: HTMLButtonElement;

  // Variables internes
  /** Tableau des étapes et sous-étapes */
  protected _steps: FTStepperCommunStepModel[] = FTStepperCommun.DEFAULT_STEPS;
  /** Etape ou sous-étape en cours */
  protected _currentPath: string = FTStepperCommun.DEFAULT_CURRENT_PATH;
  /** Version du composant */
  #version = FTStepperCommun.DEFAULT_VERSION;

  /** Buffer permettant d'éviter de créer le contenu HTML plusieurs fois */
  #stepperBuffer: number | null = null;
  /** Vrai si la première initialisation du Stepper a eu lieu, faux sinon */
  #initialised = false;

  /** Tableau des étapes et sous-étapes traitées */
  protected _processedSteps: Step[] = [];
  /** Etape en cours */
  protected _currentStep: Step | null = null;

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super(baseTemplate);
    this._initHTMLRefs();
    this._initEvents();

    (globalThis as any).ftAutoloader?.registerDirective("ft-dropdown-directive.mjs").then((module: any) => {
      module.ftDropdownDirectiveManager.initAll(this.shadowRoot);
      module.ftDropdownDirectiveManager.observeNode(this.shadowRoot);
    });
    (globalThis as any).ftAutoloader?.registerDirective("ft-tooltip-directive.mjs").then((module: any) => {
      module.ftTooltipDirectiveManager.initAll(this.shadowRoot);
      module.ftTooltipDirectiveManager.observeNode(this.shadowRoot);
    });
    this._attrBuffer["steps"] = this._steps;
  }

  protected override _initHTMLRefs(): void {
    this.$nav = this.shadowRoot!.querySelector(".stepper-nav")!;
  }

  protected override _initEvents(): void {
    // Aucun évènement à initier
  }
  protected override _init() {
    // Aucune action sur le DOM à réaliser à l'initialisation
  }

  override disconnectedCallback() {
    this.shadowRoot!.querySelectorAll("a").forEach((link) => {
      link.removeEventListener("click", this._onClickLink);
    });
  }

  // ***** PARAMETRES *****
  static override get observedAttributes() {
    return ["steps", "current-path", "follow-scroll", "version"];
  }

  protected override _attributesActions(name: string, oldValue: string | null, newValue: string | null): void {
    switch (name) {
      case "version":
        this.#version = checkEnum(newValue, FTStepperCommun.NAME, "version", ["desktop", "mobile"], FTStepperCommun.DEFAULT_VERSION);
        this._stepperCreationBuffer();
        break;

      case "current-path":
        this._currentPath = String(newValue);
        this._stepperCreationBuffer();
        break;

      case "steps":
        // Suppression de l'attribut quand c'est un json pour éviter de voir les données dans le HTML
        // donc pas de prise en compte quand l'attribut est supprimé
        if (newValue !== null) {
          this._steps = checkJSON(newValue, FTStepperCommun.NAME, "steps", FTStepperCommun.DEFAULT_STEPS);
          this.removeAttribute("steps");
          this._stepperCreationBuffer();
        }
        break;

      case "follow-scroll":
        this._onScrollChange(newValue);
    }
  }

  /** Liste des étapes */
  set steps(value: unknown) {
    // Dans le cas d'une valeur en JSON, on ne peut pas utiliser setAttribute car cela mettrait la valeur dans le HTML
    this._steps = checkJSON(value, FTStepperCommun.NAME, "json", FTStepperCommun.DEFAULT_STEPS);
    this._prepareStepData();
    this._createStepper();
  }
  get steps(): any {
    return this._steps;
  }

  /**
   * Il faut utiliser un webcomposant différent pour le mobile et le desktop.
   * Chaque version ne s'affiche que quand la bonne taille d'écran est atteinte
   */
  set version(value: unknown) {
    this._propertyToAttribute("version", value);
  }
  get version(): FTStepperCommunVersion {
    return this.#version;
  }

  /**
   * Valeur du `path` de l'étape ou de la sous-étape en cours.
   * Par défaut c'est la 1ère étape et sa 1ère sous-étape si présente
   */
  set currentPath(value: unknown) {
    this._propertyToAttribute("current-path", value);
  }
  get currentPath(): string {
    return this._currentPath;
  }

  // ***** FONCTIONS PRIVEES *****
  get _cssLoaded(): boolean {
    const $elemToCheck = this.shadowRoot!.querySelector(".stepper-item-bullet");
    if ($elemToCheck) return globalThis.getComputedStyle($elemToCheck).getPropertyValue("display") === "flex";
    else return false;
  }

  /** Création du HTML du stepper */
  _createStepper() {
    if (this._steps.length) {
      this._prepareStepData();
      if (this.#version === "desktop") this.$nav.innerHTML = this._desktopTemplate();
      else this.$nav.innerHTML = this._mobileTemplate();

      this.shadowRoot!.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", this._onClickLink);
      });
    }
  }

  protected abstract _desktopTemplate(): string;
  protected abstract _mobileTemplate(): string;
  /** Préparation des données des étapes pour plus facilement créer le HTML du webcomposant */
  protected abstract _prepareStepData(): void;
  protected _onScrollChange(newValue: string | null) {
    // Implémenté dans la classe fille
  }

  /** Afin d'éviter les appels trop fréquents à la création du stepper à l'initialisation de chaque paramètre impactant, utilise un debounce */
  _stepperCreationBuffer() {
    if (this.#stepperBuffer) clearTimeout(this.#stepperBuffer);
    if (this.#initialised) {
      this._createStepper();
    } else {
      this.#stepperBuffer = globalThis.setTimeout(() => {
        this.#initialised = true;
        this._createStepper();
      }, 300);
    }
  }

  // ***** INTERACTIONS *****
  /**
   * Au click sur un lien, on envoie les informations de l'étape et de la sous-étape cliquée
   * @param event
   */
  protected abstract _onClickLink(event: MouseEvent): void;
}
