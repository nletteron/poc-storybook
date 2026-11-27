import { UtilsLoader } from "./utils.module";

// ***** VARIABLES *****
/** Liste de toute les directives qui peuvent être enregistrées */
const directives = {
  "data-ft-collapse": "ft-collapse-directive.mjs",
  "data-ft-dropdown": "ft-dropdown-directive.mjs",
  "data-ft-charcounter": "ft-charcounter-directive.mjs",
  "data-ft-tooltip": "ft-tooltip-directive.mjs",
  "data-ft-mask": "ft-mask-directive.mjs",
};

/** Liste de tous les attributs de directives à observer */
const directiveAttributes: string[] = Object.keys(directives);

/** Directives qui n'ont pas encore été découvertes dans le DOM */
let directivesToDiscover = directiveAttributes;

// ***** API *****
/**
 * Sur un élément donné, vérifie s'il possède un attribut de directive et charge la directive si ce n'est pas déjà le cas.
 * @param element Elément à vérifier
 */
function discover(element: HTMLElement) {
  // Si il ne reste aucune directive à découvrir
  if (directivesToDiscover.length === 0) return;

  let futureDirectivesToDiscover: string[] = [];
  for (let dir of directivesToDiscover) {
    if (element.hasAttribute(dir)) {
      DirectiveLoader.load(directives[dir as keyof typeof directives]);
    } else futureDirectivesToDiscover.push(dir);
  }
  directivesToDiscover = futureDirectivesToDiscover;
}

/**
 * Charge le script d'une directive.
 * @param directiveSrc Nom de la directive à charger
 * @returns Promesse de résolution du chargement
 */
function load(directiveSrc: string): Promise<void> {
  return UtilsLoader.load(directiveSrc);
}

export const DirectiveLoader = {
  discover: discover,
  load: load,
  directivesToDiscover: directivesToDiscover,
  directiveAttributes: directiveAttributes,
};
