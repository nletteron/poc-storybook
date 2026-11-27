import { toCamelCase } from "@dsft/ft-utils";

/** Étend l'interface HTMLElement pour qu'un élément puisse avoir une directive associée */
export interface HTMLElementWithDirective extends HTMLElement {
  [key: string]: unknown;
}

export abstract class FTDirective {
  // ***** VARIABLES *****
  // Références HTML
  /** Elément HTML sur lequel est positionné la directive */
  $trigger!: HTMLElement;
  /** Racine où se trouve cet élément (shadowRoot ou document) */
  $root!: Document | ShadowRoot;

  constructor($trigger: HTMLElement) {
    this.$trigger = $trigger;
    this.$root = this.$trigger.getRootNode() as Document | ShadowRoot;
  }

  // ***** FONCTIONS PRIVÉES *****
  /** Initialise le bon fonctionnement de la directive */
  protected abstract _init(): void;
}

/** Permet de gérer le chargement de la directive dans le DOM et de repérer de nouvelles instances à initialiser */
export abstract class FTDirectiveManager {
  // ***** VARIABLES *****
  /** Nom de l'attribut de la directive */
  directiveAttribute: string;
  /** Nom de la propriété où est initialisée la directive sur un élément HTML */
  directiveProperty: string;

  /**
   * Crée un nouveau directive manager
   * @param attr Nom de l'attribut de la directive
   */
  constructor(attr: string) {
    this.directiveAttribute = "data-" + attr;
    this.directiveProperty = toCamelCase(attr);

    this.initAll(document);
    this.observeNode(document.documentElement);
  }

  // ***** API *****
  /**
   * Permet d'initialiser la directive sur un élément
   * @param $elem Elément à initialiser
   */
  public abstract init($elem: HTMLElementWithDirective): void;

  /**
   * A partir d'un élément, récupère tous ses enfants et vérifie si l'élément ou ses enfants ont l'attribut de la directive
   * Si c'est le cas et qu'il n'y a pas déjà une initialisation de la directive, initialise la directive sur l'élément.
   * @param $root Elément à partir duquel on vérifie les éléments qui ont l'attribut de la directive
   */
  public initAll($root: Element | Document | ShadowRoot) {
    // @ts-ignore
    let $elements = [...$root.querySelectorAll("*")] as HTMLElementWithDirective[];
    // L'élément lui-même peut avoir l'attribut, surtout si l'attribut a été ajouté après l'initialisation du document
    if ($root instanceof Element) $elements.push($root as HTMLElementWithDirective);

    $elements.forEach(($elem) => {
      // Si $elem doit être initialisé avec la directive
      if (this._shouldBeInit($elem)) this.init($elem);

      // Si $elem possède un shadowRoot, on rentre dans le shadowRoot pour analyser à nouveau ses enfants
      if ($elem.shadowRoot) this.initAll($elem.shadowRoot);
    });
  }

  /**
   * Observe toutes les modifications du DOM à partir d'un noeud
   * @param $root Noeud à observer
   */
  public observeNode($root: Node) {
    new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        // S'il s'agit d'un ajout ou d'une modification de l'attribut de la directive
        if (mutation.type === "attributes") {
          const $elem = mutation.target as HTMLElementWithDirective;
          // Si $elem doit être initialisé avec la directive
          if ($elem instanceof HTMLElement && this._shouldBeInit($elem)) this.init($elem);
        }

        // Si c'est un ajout d'enfants
        if (mutation.type === "childList") {
          mutation.addedNodes.forEach((addedNode: Node) => {
            if (addedNode.nodeType === Node.ELEMENT_NODE) {
              if (addedNode.hasChildNodes()) {
                // Pour chaque enfant de type élément HTML, on va explorer tous ses enfants et lui-même
                this.initAll(addedNode as Element);
              } else {
                const $elem = addedNode as HTMLElementWithDirective;
                if ($elem instanceof HTMLElement && this._shouldBeInit($elem)) this.init($elem);
              }
            }
          });
        }
      });
    }).observe($root, {
      subtree: true,
      childList: true,
      attributeFilter: [this.directiveAttribute],
    });
  }

  /**
   * Vérifie tous les éléments présents dans un ShadowRoot puis observe les modifications du ShadowRoot pour vérifier les nouveaux éléments
   * @param $shadowRoot ShadowRoot à partir duquel on vérifie les éléments qui ont l'attribut de la directive
   */
  public initInShadowRoot($shadowRoot: ShadowRoot) {
    this.initAll($shadowRoot);
    this.observeNode($shadowRoot);
  }

  // ***** FONCTIONS PRIVEES *****
  /**
   * Vérifie si un élément HTML possède l'attribut de la directive et n'a pas déjà la propriété initialisée
   * @param $elem Elément à analyser
   * @returns Vrai s'il faut l'initialiser, false sinon
   */
  private _shouldBeInit($elem: HTMLElementWithDirective): boolean {
    return $elem.hasAttribute(this.directiveAttribute) && !$elem[this.directiveProperty];
  }
}
