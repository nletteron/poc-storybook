import { FTStepperStepModel } from "../ft-stepper";
import { Step, Substep } from "../ft-stepper.model";

// ***** FONCTIONS PUBLIQUES ******
/**
 * Initialisation de l'objet pour préparer les traitements des étapes actives ou cliquables
 * Rajoute l'ordre, l'ordre parent et d'autres informations importantes à la création du HTML
 * @param steps Etapes à traiter fournies par le projet
 * @param processedSteps Etapes traitées prêtes à être utilisées dans le HTML
 */
function initStepData(steps: FTStepperStepModel[], processedSteps: Step[]) {
  steps.forEach((step, i) => {
    let processedStep = new Step(step);
    processedStep.order = i + 1;

    if (step.subSteps?.length) {
      processedStep.subSteps = [];
      step.subSteps.forEach((substep, j) => {
        let processedSubstep = new Substep(substep);
        processedSubstep.order = j + 1;
        processedSubstep.parentOrder = processedStep.order;
        processedStep.subSteps!.push(processedSubstep);
      });
    }

    processedSteps.push(processedStep);
  });
}

/**
 * Calcul quelle étape et éventuellement quelle sous-étape est active
 * @param processedSteps Etapes traitées prêtes à être utilisées dans le HTML
 * @param currentPath Chemin de l'étape ou de la sous-étape active
 */
function checkActiveSteps(processedSteps: Step[], currentPath: string): { step: Step; substep: Substep | null } {
  for (let step of processedSteps) {
    // SI l'élément actif renseigné est une étape
    if (step.path === currentPath) {
      // Par défaut sa première sous-étape est active
      if (step.subSteps?.length) return _setActiveElements(step, step.subSteps[0]);
      // Sans sous-étape, seule l'étape est active
      else return _setActiveElements(step);
    }

    // SI l'élément actif renseigné est une sous-étape, son étape parente est aussi active
    const activeSubstep = step.subSteps?.find((substep) => substep.path === currentPath);
    if (activeSubstep) {
      return _setActiveElements(step, activeSubstep);
    }
  }

  // Par défaut si rien n'est renseigné, la 1ère étape est active et sa 1ère sous-étape
  const firstStep = processedSteps[0];
  if (firstStep.subSteps?.length) return _setActiveElements(firstStep, firstStep.subSteps[0]);
  else return _setActiveElements(firstStep);
}

/**
 * Calcul quelles étapes sont cliquables ou non.
 * @param processedSteps Etapes traitées prêtes à être utilisées dans le HTML
 * @param currentStep Etape active
 * @param currentSubstep Sous-étape active si présente
 */
function checkLinks(processedSteps: Step[], currentStep: Step, currentSubstep: Substep | null) {
  for (let step of processedSteps) {
    // Seules les étapes inférieurs à l'étape active sont des liens
    if (step.order < currentStep.order) step.isLink = true;
    if (step.active && currentSubstep && step.subSteps) _checkSubstepLinks(step.subSteps, step.substepAsPages || false, currentSubstep);
  }
}

// ***** FONCTIONS PRIVEES ******
/**
 * Définit les étapes et sous-étapes actives
 * @param step Étape à traiter
 * @param substep Sous-étape à traiter (facultatif)
 */
function _setActiveElements(step: Step, substep?: Substep): { step: Step; substep: Substep | null } {
  step.active = true;
  if (substep) substep.active = true;
  return { step: step, substep: substep || null };
}

/**
 * Calcul quelles sous-étapes sont cliquables ou non
 * @param step Étape à traiter
 * @param substepAsPages Indique si les sous-étapes sont des pages ou des ancres
 * @param currentSubstep Sous-étape active
 */
function _checkSubstepLinks(substeps: Substep[], substepAsPages: boolean, currentSubstep: Substep) {
  for (let substep of substeps) {
    // Quand les sous-étapes sont des pages, même comportement que les étapes
    if (substepAsPages) {
      // Seules les sous-étapes inférieurs à la sous-étape active sont des liens
      if (substep.order < currentSubstep.order) substep.isLink = true;
    } else {
      // Quand les sous-étapes sont des ancres, elles sont toutes cliquables
      substep.isLink = true;
    }
  }
}

export const FTStepperProcessing = {
  initStepData,
  checkActiveSteps,
  checkLinks,
};
