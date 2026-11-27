import { FTStepperProcessing } from "./modules/step-processing.module";
import { desktopTemplate, mobileTemplate } from "./templates/ft-stepper-edition.template";
import { FTStepperCommun } from "./ft-stepper-commun";

export class FTStepperEdition extends FTStepperCommun {
  // ***** VARIABLES *****
  // Aucunes

  // ***** INTERFACE HTMLElement *****
  protected override _init() {
    this.$nav.classList.add("stepper-edition");
  }

  // ***** PARAMETRES *****
  // Aucun paramètre supplémentaire à initialiser

  // ***** FONCTIONS PRIVEES *****
  protected _desktopTemplate(): string {
    return desktopTemplate(this._processedSteps);
  }

  protected _mobileTemplate(): string {
    return mobileTemplate(this._currentStep!, this._processedSteps);
  }

  /** Préparation des données des étapes pour plus facilement créer le HTML du webcomposant */
  protected _prepareStepData() {
    this._processedSteps = [];
    if (this._steps.length) {
      FTStepperProcessing.initStepData(this._steps, this._processedSteps);
      const activeSteps = FTStepperProcessing.checkActiveSteps(this._processedSteps, this._currentPath);
      this._currentStep = activeSteps.step;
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
    if (clickedSubStepOrder && clickedStepOrder) {
      const step = this._processedSteps.find((s) => s.order === Number.parseInt(clickedStepOrder))!;
      const subStep = step.subSteps?.find((s) => s.order === Number.parseInt(clickedSubStepOrder))!;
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

    this._emit("ft-stepper-step-changed", { detail: eventDetail });
  };
}

if (!globalThis.customElements.get("ft-stepper-edition")) globalThis.customElements.define("ft-stepper-edition", FTStepperEdition);
