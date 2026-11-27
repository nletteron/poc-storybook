// Types internes au composant qui ne seront pas exposés dans le paquet de types
import { deprecate } from "@dsft/ft-utils";

export interface FTStepperCommunOrderedStepModel {
  /** Libellé affiché */
  label: string;
  /** Identifiant, doit correspondre à un id sur la page si le scroll automatique est activé. Peut servir de route. */
  path: string;
  /** Lien */
  href?: string;
}
export interface FTStepperCommunSubstepModel extends FTStepperCommunOrderedStepModel {
  /** Tooltip à afficher au niveau de la sous-étape */
  note?: {
    /** Texte du tooltip */
    content: string;
  };
}
export interface FTStepperCommunStepModel extends FTStepperCommunOrderedStepModel {
  /** Indique que les sous-étapes de cette étape sont des pages et non des ancres */
  substepAsPages?: boolean;
  /** Liste des sous-étapes */
  subSteps?: FTStepperCommunSubstepModel[];
}

export abstract class OrderedStep {
  /** Libellé affiché */
  label: string = "";
  /** Identifiant, doit correspondre à un id sur la page si le scroll automatique est activé. Peut servir de route. */
  path: string = "";
  /** Ordre de l'élément dans le parcours */
  order: number = 0;
  /** Vrai si élément en cours, faux sinon */
  active: boolean = false;
  /** Vrai si l'élément est un lien, faux sinon */
  isLink: boolean = false;
  /** Lien */
  href?: string;
}

export class Substep extends OrderedStep {
  /** Ordre de l'étape parente */
  parentOrder: number = 0;
  /** Note à afficher */
  note?: { content: string };

  constructor(originalSubstep: FTStepperCommunSubstepModel) {
    super();
    this.label = originalSubstep.label;
    this.path = originalSubstep.path;
    this.note = originalSubstep.note;

    if (originalSubstep.href) this.href = originalSubstep.href;
  }
}

export class Step extends OrderedStep {
  /** Indique que les sous-étapes de cette étape sont des pages et non des ancres */
  substepAsPages?: boolean = false;
  /** Liste des sous-étapes */
  subSteps?: Substep[];

  constructor(originalStep: FTStepperCommunStepModel) {
    super();
    this.label = originalStep.label;
    this.path = originalStep.path;

    if (originalStep.href) this.href = originalStep.href;
    if (originalStep.substepAsPages) {
      this.substepAsPages = originalStep.substepAsPages;
    } else {
      deprecate(
        "FTStepper",
        "Utilisation de l'option 'substepAsPages='false'' pour avoir des ancres à la place de pages individuelles",
        "Toutes les étapes et sous-étapes doivent être des pages individuelles",
        new Date(2025, 11, 19),
      );
    }
  }
}
