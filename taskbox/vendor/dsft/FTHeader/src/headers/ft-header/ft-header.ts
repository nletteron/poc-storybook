import { FTElement } from "@dsft/ft-element";
import { checkJSON } from "@dsft/ft-utils";
import ftHeaderStylesheet from "./ft-header.css";
import { getActionsDesktopHTML, getHeaderHTML, getLogoHTML, getMenuDesktopHTML, getActionsMobileHTML } from "./ft-header.html";
import { FTHeaderConfigModel, FTHeaderType } from "./ft-header.model";
import FTHeaderMobileMenu from "../../webcos/ft-header-mobile-menu/ft-header-mobile-menu";

const ftHeaderTemplate = document.createElement("template");
ftHeaderTemplate.innerHTML = "";

// ***** TYPES EXPORTES *****
/** Interface représentant un logo pour le composant FTHeader */
export interface FTHeaderGenericLogo {
  /** Vrai pour afficher le logo Marianne, faux sinon */
  marianne: boolean;
  /** Lien de la page d'accueil de l'application */
  href: string;
  /** Nom de l'application */
  title: string;
  /** Lien de la source du logo */
  src: string;
  /** Largeur du logo */
  width: string;
  /** Hauteur du logo */
  height: string;
}

/** Interface représentant un logo pour le composant FTHeader dans une application agent */
export interface FTHeaderGenericLogoAgent extends FTHeaderGenericLogo {
  /** Agent uniquement : Affiche le nom de l'application et une description*/
  isApplication?: boolean;
  /** Agent uniquement : Description du logo */
  description?: string;
}

export interface FTHeaderGenericMenuLink {
  content: string;
  current?: boolean;
  href: string;
}

export interface FTHeaderGenericMenuSubnav {
  content: string;
  current?: boolean;
  items: FTHeaderGenericMenuLink[];
}

export interface FTHeaderGenericMenuCustom {
  content: string;
}

/** Objet de configuration d'un composant FTHeader */
export interface FTHeaderGenericConfig {
  logo: FTHeaderGenericLogo | FTHeaderGenericLogoAgent;
  menu?: (FTHeaderGenericMenuLink | FTHeaderGenericMenuSubnav | FTHeaderGenericMenuCustom)[];
}

/** Evènements envoyés par le webcomposant FTHeader */
export type FTHeaderGenericEvents = "ft-header-skiplink";

/** Noms des slots disponibles pour FTHeaderWeb */
export type FTHeaderGenericSlots = "left" | "center" | "right" | "actions" | "menu_mobile_before" | "menu_mobile_after";

// ***** ATTRIBUTS OBSERVES *****
const Attributes = {
  CONFIG: "config",
} as const;
type Attributes = (typeof Attributes)[keyof typeof Attributes];

export class FTHeaderGeneric extends FTElement {
  // ***** VARIABLES *****
  // Constantes
  /** Nom du webcomposant affiché dans les logs */
  static readonly NAME = "FTHeader";
  static readonly DEFAULT_CONFIG: FTHeaderGenericConfig | null = null;
  static readonly MOBILE_QUERY = globalThis.matchMedia("(min-width: 1024px)");

  // Variables internes
  readonly #type: FTHeaderType = "web";
  #config = FTHeaderGeneric.DEFAULT_CONFIG;
  #configModel: FTHeaderConfigModel | null = null;

  // ***** INTERFACE HTMLElement *****
  constructor(type: FTHeaderType = "web") {
    super(ftHeaderTemplate);
    this.shadowRoot!.adoptedStyleSheets = [ftHeaderStylesheet];
    this._initHTMLRefs();
    this._initEvents();

    (globalThis as any)["ftAutoloader"]?.registerDirectiveInShadowRoot("ft-dropdown-directive", this.shadowRoot);
    (globalThis as any)["ftAutoloader"]?.registerDirectiveInShadowRoot("ft-collapse-directive", this.shadowRoot);
    (globalThis as any)["ftAutoloader"]?.registerDirectiveInShadowRoot("ft-tooltip-directive", this.shadowRoot);
    this.#type = type;
  }

  protected override _initHTMLRefs(): void {
    // Pas de références HTML
  }

  protected override _initEvents(): void {
    // Pas d'évènements internes
  }

  protected override _init() {
    FTHeaderGeneric.MOBILE_QUERY.addEventListener("change", this._onMediaChange);
  }

  override disconnectedCallback() {
    FTHeaderGeneric.MOBILE_QUERY.removeEventListener("change", this._onMediaChange);
  }

  // ***** PARAMETRES *****
  static override get observedAttributes() {
    return Object.values(Attributes);
  }

  protected override _attributesActions(name: string, oldValue: string | null, newValue: string | null): void {
    if (name === Attributes.CONFIG) {
      // Suppression de l'attribut quand c'est un json pour éviter de voir les données dans le HTML, donc pas de prise en compte quand l'attribut est supprimé
      if (newValue !== null) {
        this.#config = checkJSON(newValue, FTHeaderGeneric.NAME, Attributes.CONFIG, FTHeaderGeneric.DEFAULT_CONFIG);
        this._checkConfig();
        this._generateHTML();
        this.removeAttribute(Attributes.CONFIG);
      }
    }
  }

  /** Configuration d'un webcomposant FTHeader */
  set config(value: unknown) {
    // Dans le cas d'une valeur en JSON, on ne peut pas utiliser setAttribute car cela mettrait la valeur dans le HTML
    // Comme on supprime l'attribut à la fin dans tous les cas, on passe directement par la propriété
    this.#config = checkJSON(value, FTHeaderGeneric.NAME, Attributes.CONFIG, FTHeaderGeneric.DEFAULT_CONFIG);
    this._checkConfig();
    this._generateHTML();
  }
  get config(): FTHeaderGenericConfig | null {
    return this.#config;
  }

  // ***** FONCTIONS PRIVEES *****
  get _cssLoaded(): boolean {
    const $firstElement = this.shadowRoot!.querySelector("header");
    if ($firstElement) return globalThis.getComputedStyle($firstElement).getPropertyValue("box-sizing") === "border-box";
    else return false;
  }

  /** Transforme la configuration donnée par le projet en modèle interne */
  private _checkConfig() {
    if (this.#config) this.#configModel = new FTHeaderConfigModel(this.#config, this.#type);
  }

  /** Génère le contenu du header avec chaque section */
  private _generateHTML() {
    if (this.#configModel === null) return;

    this.shadowRoot!.querySelector("header")?.remove();
    const leftSlot = getLogoHTML(this.#configModel.logo);
    const centerSlot = FTHeaderGeneric.MOBILE_QUERY.matches ? getMenuDesktopHTML(this.#configModel.menu) : "";
    const rightSlot = FTHeaderGeneric.MOBILE_QUERY.matches ? getActionsDesktopHTML() : getActionsMobileHTML(this.#configModel.menu);

    const headerTemplate = getHeaderHTML(this.#type, leftSlot, centerSlot, rightSlot);

    const $firstElementChild = this.shadowRoot!.firstElementChild;
    if ($firstElementChild) {
      $firstElementChild.insertAdjacentHTML("afterend", headerTemplate);
    } else {
      // Cas pour les tests où aucune balise style n'est insérée
      this.shadowRoot!.innerHTML = headerTemplate;
    }

    this._initMobileMenu();
  }

  /** Passe le contenu du menu au menu mobile */
  private _initMobileMenu() {
    if (this.#configModel === null) return;

    const mobileMenu = this.shadowRoot!.querySelector("ft-header-mobile-menu") as FTHeaderMobileMenu | null;
    if (mobileMenu) mobileMenu.menu = this.#configModel.menu;
  }

  // ***** INTERACTIONS *****
  /** Au changement de taille de l'écran */
  private readonly _onMediaChange = (mql: MediaQueryListEvent) => {
    this._generateHTML();
  };
}
