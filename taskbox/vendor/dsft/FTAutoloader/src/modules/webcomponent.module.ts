import { UtilsLoader } from "./utils.module";

// ***** VARIABLES *****
/** Liste de tous les composants qui peuvent être enregistrés */
const knownComponents = new Set([
  // FT Elements
  "ft-accessibility-center",
  "ft-autocomplete",
  "ft-alert",
  "ft-badge",
  "ft-booking",
  "ft-breadcrumb",
  "ft-carderror",
  "ft-captcha",
  "ft-captcha-distant",
  "ft-collapse",
  "ft-connect",
  "ft-datepicker",
  "ft-dialog",
  "ft-dropdown",
  "ft-footer",
  "ft-footer-maintenance",
  "ft-footer-conseiller",
  "ft-header",
  "ft-header-web",
  "ft-header-agent",
  "ft-header-maintenance",
  "ft-modal",
  "ft-modalside",
  "ft-pagination",
  "ft-progressbar",
  "ft-spinner",
  "ft-stepper",
  "ft-stepper-edition",
  "ft-tablesort",
  "ft-webreader",

  // PE Elements
  "pe-breadcrumb",
  "pe-cookies",
  "pe-datepicker",
  "pe-header",
  "pe-footer",
  "pe-subnav",
]);

/** Webcomposants déjà enregistrées */
let loadedTags: string[] = [];

// ***** API *****
/**
 * Sur un élément donné, vérifie s'il est un webcomposant et charge le fichier du webcomposant si ce n'est pas déjà le cas.
 * @param element Elément à vérifier
 */
function discover(element: HTMLElement) {
  // Si tous nos webcomposants sont déjà chargés
  if (WebcomponentLoader.loadedTags.length === knownComponents.size) return;
  // Sinon regarde le tag de l'élément pour repérer un tag non chargé
  const tagName = element.tagName.toLowerCase();
  if (_isFTElement(tagName) && !customElements.get(tagName) && !WebcomponentLoader.loadedTags.includes(tagName)) {
    WebcomponentLoader.load(element, tagName);
  }
}

/**
 * Enregistre un élément via le nom du tag
 * @param element Elément pas encore valorisé comme webcomposant
 * @param tagName Nom de l'élément à charger
 * @returns Promesse de résolution du chargement
 */
function load(element: HTMLElement, tagName: string): Promise<void> {
  WebcomponentLoader.loadedTags.push(tagName);
  return new Promise<void>((resolve, reject) => {
    UtilsLoader.load(tagName)
      .then((module) => {
        resolve(module);
      })
      .catch((e) => {
        reject(e);
      });
  });
}

// ***** FONCTIONS PRIVEES *****
/**
 * Vérifie si un élément est un élément FT ou PE
 * @param tagName Nom du tag à tester
 * @returns bool - Est-ce que l'élément est géré
 */
function _isFTElement(tagName: string): boolean {
  return knownComponents.has(tagName);
}

export const WebcomponentLoader = {
  discover: discover,
  load: load,
  loadedTags: loadedTags,
  knownComponents: knownComponents,
};
