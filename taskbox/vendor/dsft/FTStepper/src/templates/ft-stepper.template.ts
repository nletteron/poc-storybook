import { Step, Substep } from "../ft-stepper.model";

export const desktopTemplate = (steps: Step[]) => /*html*/ `<p id="label-nav" class="sr-only">Étapes du formulaire</p>
<ol class="stepper-list list-unstyled stepper-desktop">${createAllSteps(steps)}</ol>`;

export const mobileTemplate = (currentStep: Step, steps: Step[]) => /*html*/ `<p id="label-nav" class="sr-only">Étapes du formulaire</p>
<div class="dropdown stepper-dropdown">
  <button
    type="button"
    class="btn btn-secondary dropdown-toggle btn-block btn-secondary btn-stepper-mobile"
    data-ft-dropdown="stepper-dropdown-menu"
  >
    <span class="btn-content d-inline-flex flex-column">
      <span>Étape ${currentStep.order} / ${steps.length} (en cours)</span>
      <span class="text-primary emphasis text-truncate">${currentStep.label}</span>
    </span>
    <svg class="icon icon-chevron-sm-d" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false" fill="currentColor">
      <path
        fill-rule="evenodd"
        clip-rule="evenodd"
        d="M3.146 5.146a.5.5 0 0 1 .708 0L8 9.293l4.146-4.147a.5.5 0 0 1 .708.708l-4.5 4.5a.5.5 0 0 1-.708 0l-4.5-4.5a.5.5 0 0 1 0-.708Z"
      ></path>
    </svg>
  </button>
  <div id="stepper-dropdown-menu" class="stepper-dropdown-menu dropdown-menu">
    <ol class="stepper-list list-unstyled stepper-mobile">${createAllSteps(steps)}</ol>
  </div>
</div>`;

// ***** STEPS *****
function createAllSteps(steps: Step[]): string {
  return steps.map((step) => createStepLIElement(step)).join("");
}

function createStepLIElement(step: Step): string {
  if (step.active) {
    const subSteps = step.subSteps ? /*html*/ `<ol class="list-unstyled stepper-list">${createAllSubsteps(step.subSteps)}</ol>` : "";
    return /*html*/ `<li class="stepper-item active" aria-current="step">${createStepContent(step)}${subSteps}</li>`;
  } else {
    // On ne crée pas les sous-étapes quand l'étape n'est pas active
    return /*html*/ `<li class="stepper-item">${createStepContent(step)}</li>`;
  }
}

function createStepContent(step: Step) {
  if (step.isLink) {
    const href = step.href || "#";
    return /*html*/ `<a class="stepper-item-inner stepper-link" data-step-order="${step.order}" href="${href}">${createStepText(step)}</a>`;
  } else {
    return /*html*/ `<div class="stepper-item-inner">${createStepText(step)}</div>`;
  }
}

function createStepText(step: Step): string {
  return /*html*/ `<span class="stepper-item-bullet" aria-hidden="true"></span>
  <span class="sr-only">étape ${step.order} :&nbsp;</span>
  <span class="stepper-item-label">${step.label}</span>`;
}

// ***** SUBSTEPS *****
function createAllSubsteps(substeps: Substep[]): string {
  return substeps.map((substep) => createSubstepLIElement(substep)).join("");
}

function createSubstepLIElement(substep: Substep): string {
  if (substep.active) {
    return /*html*/ `<li class="stepper-item active" aria-current="step">${createSubstepContent(substep)}</li>`;
  } else {
    return /*html*/ `<li class="stepper-item">${createSubstepContent(substep)}</li>`;
  }
}

function createSubstepContent(substep: Substep) {
  if (substep.isLink) {
    const href = substep.href || "#";
    return /*html*/ `<a class="stepper-item-inner stepper-link" data-substep-order="${substep.order}" href="${href}">${createSubstepText(substep)}</a>`;
  } else {
    return /*html*/ `<div class="stepper-item-inner">${createSubstepText(substep)}</div>`;
  }
}

function createSubstepText(substep: Substep): string {
  return /*html*/ `<span class="stepper-item-bullet" aria-hidden="true"></span>
  <span class="sr-only">sous-étape ${substep.order} :&nbsp;</span>
  <span class="stepper-item-label">${substep.label}</span>`;
}
