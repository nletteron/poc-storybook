import { FTElement } from "@dsft/ft-element";
import { checkJSON } from "@dsft/ft-utils";
import { htmlTemplate } from "./templates/ft-breadcrumb.html";
import { getDesktopHTML, getMobileHTML } from "./templates/ft-breadcrumb.template";
import { FTBreadcrumbMedia, FTBreadcrumbMode } from "./ft-breadcrumb.model";

/** Objet de configuration d'un webcomposant FTBreadcrumb */
export interface FTBreadcrumbConfig {
  /** Liens du fil d'ariane */
  links: FTBreadcrumbLinks[];
}

export interface FTBreadcrumbLinks {
  /** Texte affiché du lien */
  label: string;
  /** URL du lien */
  href?: string;
}

export class FTBreadcrumb extends FTElement {
  // ***** VARIABLES *****
  // Constantes
  /** Nom du webcomposant affiché dans les logs */
  static readonly NAME = "FTBreadcrumb";
  static readonly DEFAULT_LINKS: FTBreadcrumbLinks[] = [];
  static readonly MOBILE_QUERY = window.matchMedia("(max-width: 767px)");

  // Variables internes
  /** Liens du fil d'ariane */
  #links: FTBreadcrumbLinks[] = FTBreadcrumb.DEFAULT_LINKS;
  /** Taille de l'écran */
  _screenType: FTBreadcrumbMedia = "desktop";
  /** Variante de couleur */
  _colorScheme: FTBreadcrumbMode = "light";

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super(htmlTemplate);

    /* v8 ignore start */
    (window as any)["ftAutoloader"]?.registerDirective("ft-dropdown-directive.mjs").then((module: any) => {
      module.ftDropdownDirectiveManager.initAll(this.shadowRoot);
      module.ftDropdownDirectiveManager.observeNode(this.shadowRoot);
    });
    /* v8 ignore stop */

    // Récupère le type d'écran à l'initialisation
    if (FTBreadcrumb.MOBILE_QUERY.matches) this._screenType = "mobile";

    this._initHTMLRefs();
    this._initEvents();
  }

  protected override _initHTMLRefs(): void {}
  protected override _initEvents(): void {
    FTBreadcrumb.MOBILE_QUERY.addEventListener("change", this._onMediaChange);
  }
  protected override _init() {}

  override disconnectedCallback() {
    FTBreadcrumb.MOBILE_QUERY.removeEventListener("change", this._onMediaChange);
  }

  // ***** PARAMETRES *****
  static override get observedAttributes() {
    return ["links", "class"];
  }

  protected override _attributesActions(name: string, oldValue: string | null, newValue: string | null): void {
    switch (name) {
      case "links":
        // Suppression de l'attribut quand c'est un json pour éviter de voir les données dans le HTML, donc pas de prise en compte quand l'attribut est supprimé
        if (newValue !== null) {
          this.#links = checkJSON(newValue, FTBreadcrumb.NAME, "links", FTBreadcrumb.DEFAULT_LINKS);
          this.removeAttribute("links");
          this._generateHTML();
        }
        break;
      case "class":
        this._colorScheme = newValue?.includes("dark") ? "dark" : "light";
        this._changeColorScheme();
        break;
    }
  }

  /** Liens du fil d'Ariane */
  set links(value: unknown) {
    // Dans le cas d'une valeur en JSON, on ne peut pas utiliser setAttribute car cela mettrait la valeur dans le HTML
    // Comme on supprime l'attribut à la fin dans tous les cas, on passe directement par la propriété
    this.#links = checkJSON(value, FTBreadcrumb.NAME, "links", FTBreadcrumb.DEFAULT_LINKS);
    this._generateHTML();
  }
  get links(): any {
    return this.#links;
  }

  // ***** FONCTIONS PRIVEES *****
  get _cssLoaded(): boolean {
    return window.getComputedStyle(this.shadowRoot!.querySelector(".sr-only")!).getPropertyValue("position") === "absolute";
  }

  /** Génère le contenu des deux versions (desktop + mobile) */
  _generateHTML() {
    if (this.#links.length) {
      // Nettoyage du contenu précédent
      this.shadowRoot!.querySelector(".breadcrumb-desktop")?.remove();
      this.shadowRoot!.querySelector(".breadcrumb-dropdown")?.remove();

      if (this._screenType === "mobile") {
        this.shadowRoot!.querySelector("nav")?.insertAdjacentHTML("beforeend", getMobileHTML(this.#links, this._colorScheme));
      } else {
        this.shadowRoot!.querySelector("nav")?.insertAdjacentHTML("beforeend", getDesktopHTML(this.#links));
      }
    }
  }

  /** Les boutons en mode mobile et en aspect sombre n'ont pas la même classe */
  _changeColorScheme() {
    if (this._screenType === "mobile") {
      // Les boutons ne sont pas forcément présents au changement de classe si la génération se fait après la récupération de la classe
      let $mobileHomeLink = this.shadowRoot!.querySelector(`#mobile-home-link`);
      let $dropdownBtn = this.shadowRoot!.querySelector(`#dropdown-btn`);

      if (this.classList.contains("dark")) {
        $dropdownBtn?.classList.replace("light", "dark");
        $mobileHomeLink?.classList.replace("light", "dark");
      } else {
        $dropdownBtn?.classList.replace("dark", "light");
        $mobileHomeLink?.classList.replace("dark", "light");
      }
    }
  }

  // ***** INTERACTIONS *****
  /** Au changement de taille de l'écran */
  readonly _onMediaChange = (mql: MediaQueryListEvent) => {
    if (mql.matches) this._screenType = "mobile";
    else this._screenType = "desktop";
    this._generateHTML();
  };
}

if (!window.customElements.get("ft-breadcrumb")) window.customElements.define("ft-breadcrumb", FTBreadcrumb);
