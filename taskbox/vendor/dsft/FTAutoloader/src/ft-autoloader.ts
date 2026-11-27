import { toCamelCase } from "@dsft/ft-utils";
import { DirectiveLoader } from "./modules/directives.module";
import { HostnameModule } from "./modules/hostnames.module";
import { UtilsLoader } from "./modules/utils.module";
import { WebcomponentLoader } from "./modules/webcomponent.module";
import TrackedMutationObserver from "./TrackedMutationObserver";

export class FTAutoloader {
  trackedMutationObserver!: TrackedMutationObserver;

  constructor() {
    HostnameModule.calculateHostname();
    UtilsLoader.loadStyle("design-system/css/fonts");
    this._initObservation();
  }

  // ***** API *****
  /**
   * Charge le fichier d'une directive par son nom (exemple: "ft-dropdown-directive") et retourne une promesse quand le chargement est effectué
   * @param directiveName Nom de la directive
   * @returns Promesse qui est résolue quand la directive est chargée contenant le module
   */
  registerDirective(directiveName: string): Promise<any> {
    return DirectiveLoader.load(directiveName);
  }

  /**
   * Charge le fichier d'une directive par son nom (exemple: "ft-dropdown-directive") et l'initiatise dans le shadowRoot quand le chargement est effectué
   * @param directiveName Nom de la directive
   * @param shadowRoot Référence vers le ShadowRoot englobant les directives à initialiser
   * @returns Promesse qui est résolue quand la directive est chargée contenant le module
   */
  registerDirectiveInShadowRoot(directiveName: string, shadowRoot: ShadowRoot): Promise<any> {
    return DirectiveLoader.load(directiveName + ".mjs").then((module: any) => {
      const managerName = toCamelCase(directiveName) + "Manager";
      module[managerName].initAll(shadowRoot);
      module[managerName].observeNode(shadowRoot);
    });
  }

  /**
   * Enregistre un webcomposant via son conteneur HTML (exemple: un élément `ft-header`)
   * @param element Référence HTML vers le webcomposant
   */
  registerWebcomponent(element: HTMLElement) {
    WebcomponentLoader.load(element, element.tagName.toLowerCase());
  }

  /**
   * Charge un fichier disponible sur l'environnement des webcomposants (exemple: "ft-utils")
   * @param name Nom du fichier sans extension
   * @returns Promesse qui est résolue quand le fichier est chargé contenant le module
   */
  registerFile(name: string): Promise<any> {
    return UtilsLoader.load(name);
  }

  /**
   * Observe les ajouts et suppressions d'éléments depuis un noeud
   * @param root Noeud à observer
   */
  observe(root: Node) {
    // Initialisation de l'observer de Mutation
    this.trackedMutationObserver = new TrackedMutationObserver((mutations: MutationRecord[]) => {
      mutations.forEach((mutation) => {
        if (mutation.type === "attributes") {
          const target = mutation.target;
          if (target instanceof HTMLElement) DirectiveLoader.discover(target);
        }

        if (mutation.type === "childList") {
          mutation.addedNodes.forEach((addedNode: Node) => {
            if (addedNode.nodeType === Node.ELEMENT_NODE) {
              this._discover(addedNode);
            }
          });
        }
      });
    });
    this.trackedMutationObserver.observe(root, {
      subtree: true,
      childList: true,
      attributeFilter: DirectiveLoader.directiveAttributes,
    });
  }

  // ***** Fonctions internes *****
  /**
   * Démarre l'observation des ajouts de noeuds, et lance une découverte initiale
   */
  _initObservation() {
    // On lance la découverte initiale si le script arrive après le chargement de la page
    if (document.body) this._discover(document.body);
    // On surveille l'ajout de nouveaux webco dans la page
    this.observe(document.documentElement);
  }

  /**
   * Récupère tous les tags non-définis dans le DOM depuis un noeud
   * @param node Noeud depuis lequel on veut récupérer les tags non-définis
   */
  _discover(node: Node) {
    const element = node instanceof HTMLElement ? (node as HTMLElement) : null;
    if (element) {
      const elementRoot = element.shadowRoot || element;
      let $elements = [element, ...Array.from(elementRoot.querySelectorAll("*")).filter((el) => el instanceof HTMLElement)] as HTMLElement[];
      $elements.forEach(($elem) => {
        WebcomponentLoader.discover($elem);
        DirectiveLoader.discover($elem);
      });
    }
  }

  get knownComponents() {
    return WebcomponentLoader.knownComponents;
  }
}

const w = globalThis as any;
if (!w["ftAutoloader"]) {
  w["ftAutoloader"] = new FTAutoloader();
}
