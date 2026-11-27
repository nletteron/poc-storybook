import { checkBoolean, deprecate } from "@dsft/ft-utils";
import { Substep } from "./ft-stepper.model";
import { desktopTemplate, mobileTemplate } from "./templates/ft-stepper.template";
import { FTStepperProcessing } from "./modules/step-processing.module";
import { FTStepperCommun } from "./ft-stepper-commun";

/** Objet de configuration d'un webcomposant FTStepper */
export interface FTStepperConfig {
  /** Tableau des étapes et sous-étapes */
  steps: FTStepperStepModel[];
  /** Etape ou sous-étape en cours */
  currentPath?: string;
  /** Version du composant */
  version?: FTStepperVersion;
}

export interface FTStepperOrderedStepModel {
  /** Libellé affiché */
  label: string;
  /** Identifiant, doit correspondre à un id sur la page si le scroll automatique est activé. Peut servir de route. */
  path: string;
  /** Lien */
  href?: string;
}

export interface FTStepperSubstepModel extends FTStepperOrderedStepModel {}

export interface FTStepperEditionSubstepModel extends FTStepperSubstepModel {
  /** Tooltip à afficher au niveau de la sous-étape */
  note?: {
    /** Texte du tooltip */
    content: string;
  };
}

export interface FTStepperStepModel extends FTStepperOrderedStepModel {
  /** Indique que les sous-étapes de cette étape sont des pages et non des ancres */
  substepAsPages?: boolean;
  /** Liste des sous-étapes */
  subSteps?: FTStepperSubstepModel[] | FTStepperEditionSubstepModel[];
}

export interface FTStepperStepChangedEventModel {
  /** Identifiant de l'étape ou sous-étape sélectionnés */
  path: string;
  /** Numéro de l'étape sélectionnée */
  step: number;
  /** Numéro de la sous-étape sélectionnée */
  substep?: number;
}

/** Evènements envoyés par le webcomposant FTStepper */
export type FTStepperEvents = "ft-stepper-step-changed";

/** Valeurs possibles pour la propriété version de FTStepper */
export type FTStepperVersion = "desktop" | "mobile";

export class FTStepper extends FTStepperCommun {
  // ***** VARIABLES *****
  // Constantes
  static readonly DEFAULT_FOLLOW_SCROLL = false;

  // Variables internes
  /** Vrai si le scroll change la sous-étape en cours, faux sinon */
  #followScroll = FTStepper.DEFAULT_FOLLOW_SCROLL;
  /** Sous-étape en cours */
  #currentSubstep: Substep | null = null;

  // ***** INTERFACE HTMLElement *****
  override disconnectedCallback() {
    document.removeEventListener("scroll", this._onScroll);
    this.shadowRoot!.querySelectorAll("a").forEach((link) => {
      link.removeEventListener("click", this._onClickLink);
    });
  }

  // ***** PARAMETRES *****
  /** Vrai s'il y a gestion automatique des sous-étapes via le scroll dans la page, faux sinon */
  set followScroll(value: unknown) {
    this._propertyToAttribute("follow-scroll", value);
  }
  get followScroll(): boolean {
    return this.#followScroll;
  }

  // ***** FONCTIONS PRIVEES *****
  protected _desktopTemplate(): string {
    return desktopTemplate(this._processedSteps);
  }

  protected _mobileTemplate(): string {
    return mobileTemplate(this._currentStep!, this._processedSteps);
  }

  override _onScrollChange(newValue: string) {
    this.#followScroll = checkBoolean(newValue, FTStepper.NAME, "follow-scroll", FTStepper.DEFAULT_FOLLOW_SCROLL);
    if (this.#followScroll) document.addEventListener("scroll", this._onScroll);
    else document.removeEventListener("scroll", this._onScroll);
    deprecate(
      FTStepper.NAME,
      "Utilisation de l'attribut 'follow-scroll' pour utiliser des ancres à la place de pages individuelles",
      "Toutes les étapes et sous-étapes doivent être des pages individuelles",
      new Date(2025, 11, 19),
    );
  }

  /** Préparation des données des étapes pour plus facilement créer le HTML du webcomposant */
  _prepareStepData() {
    this._processedSteps = [];
    if (this._steps.length) {
      FTStepperProcessing.initStepData(this._steps, this._processedSteps);
      const activeSteps = FTStepperProcessing.checkActiveSteps(this._processedSteps, this._currentPath);
      this._currentStep = activeSteps.step;
      this.#currentSubstep = activeSteps.substep;
      FTStepperProcessing.checkLinks(this._processedSteps, this._currentStep, this.#currentSubstep);
    }
  }

  // ***** INTERACTIONS *****
  /**
   * Au click sur un lien, on envoie les informations de l'étape et de la sous-étape cliquée
   * @param event
   */
  readonly _onClickLink = (event: MouseEvent) => {
    const $clickedLink = (event.target as HTMLElement).closest("a");

    // Permet d'empêcher les actions intempestives pour les projets utilisant Angular et renseignant un href par défaut
    // javascript:; étant remonté par Sonar comme une faille de sécurité
    const clickedLinkHref = $clickedLink?.getAttribute("href");
    if (clickedLinkHref === "" || clickedLinkHref === "#") event.preventDefault();

    const clickedStepOrder = $clickedLink?.dataset["stepOrder"];
    const clickedSubStepOrder = $clickedLink?.dataset["substepOrder"];
    let eventDetail;
    if (clickedSubStepOrder) {
      const subStep = this._currentStep?.subSteps?.find((s) => s.order === Number.parseInt(clickedSubStepOrder))!;
      eventDetail = {
        path: subStep.path,
        step: subStep.parentOrder,
        substep: subStep.order,
      };
    } else if (clickedStepOrder) {
      const step = this._processedSteps.find((s) => s.order === Number.parseInt(clickedStepOrder))!;
      eventDetail = {
        path: step.path,
        step: step.order,
        substep: null,
      };
    }

    // Support de l'ancien nom
    this._emit("step-changed", { detail: eventDetail });
    this._emit("ft-stepper-step-changed", { detail: eventDetail });
  };

  /** Permet de sélectionner une ancre automatiquement au scroll vers son block. */
  private readonly _onScroll = () => {
    // On parcourt toutes les étapes car il est possible que toutes les étapes soient présentes dans la page
    this._steps.forEach((step) => {
      step.subSteps?.forEach((subStep) => {
        // On ne test pas pour l'ancre déjà en cours
        if (this.currentPath !== subStep.path) {
          const $stepAnchor = document.querySelector("#" + subStep.path);
          // L'élément doit être visible
          let rect = $stepAnchor?.getBoundingClientRect();
          if (
            rect &&
            rect.height > 0 &&
            rect.width > 0 &&
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (globalThis.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (globalThis.innerWidth || document.documentElement.clientWidth)
          ) {
            this.currentPath = subStep.path;
          }
        }
      });
    });
  };
}

if (!globalThis.customElements.get("ft-stepper")) globalThis.customElements.define("ft-stepper", FTStepper);
