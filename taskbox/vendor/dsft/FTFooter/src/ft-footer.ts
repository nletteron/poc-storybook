import { FTElement } from "@dsft/ft-element";
import { checkEnum } from "@dsft/ft-utils";
import { htmlTemplate } from "./templates/ft-footer.html";
import cssStylesheet from "./templates/ft-footer.css";
import { FOOTER_APPS, FOOTER_CATEGORIES, FOOTER_MENTIONS, FOOTER_SOCIALS } from "./data/data.env";
import { ftFooterTemplate } from "./templates/ft-footer.template";

// ***** TYPES EXPORTES *****
/** Configuration du webcomposant FTFooter */
export interface FTFooterConfig {
  /** Espace de la page affichée */
  espace?: FTFooterEspace;
}

const FTFooterEspace = {
  CANDIDAT: "candidat",
  PRO: "pro",
} as const;
/** Espace d'affichage du footer : candidat ou pro. */
export type FTFooterEspace = (typeof FTFooterEspace)[keyof typeof FTFooterEspace];

// ***** ATTRIBUTS OBSERVES *****
const Attributes = {
  ESPACE: "espace",
} as const;
type Attributes = (typeof Attributes)[keyof typeof Attributes];

export class FTFooter extends FTElement {
  // ***** VARIABLES *****
  // Constantes
  /** Nom du webcomposant affiché dans les logs */
  static readonly NAME = "FTFooter";
  static readonly DEFAULT_ESPACE: FTFooterEspace = FTFooterEspace.CANDIDAT;

  // Références HTML
  /** Elément HTML contenant les catégories */
  $categoriesContainer!: HTMLDivElement;
  /** Elément HTML contenant les liens vers les réseaux sociaux */
  $appsSocialsContainer!: HTMLDivElement;
  /** Elément HTML contenant les liens obligatoires */
  $mentionsContainer!: HTMLUListElement;

  // Variables internes
  #espace: FTFooterEspace = FTFooter.DEFAULT_ESPACE;

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super(htmlTemplate);
    this._initHTMLRefs();
    this._initEvents();
    this.shadowRoot!.adoptedStyleSheets = [cssStylesheet];

    this._attrBuffer[Attributes.ESPACE] = this.#espace;
  }

  protected override _initHTMLRefs(): void {
    this.$categoriesContainer = this.shadowRoot!.querySelector("#ftfooter-categories")!;
    this.$appsSocialsContainer = this.shadowRoot!.querySelector("#ftfooter-apps-socials")!;
    this.$mentionsContainer = this.shadowRoot!.querySelector("#ftfooter-mentions")!;
  }

  protected override _initEvents(): void {
    // Aucun évènements à gérer mais obligatoire pour hériter de FTElement
  }

  protected override _init() {
    (globalThis as any).ftAutoloader?.registerDirectiveInShadowRoot("ft-collapse-directive", this.shadowRoot);
    (globalThis as any).ftAutoloader?.registerDirectiveInShadowRoot("ft-tooltip-directive", this.shadowRoot);

    // Ajoute l'id sur l'élément englobant, sinon les skiplinks ne peuvent pas atteindre l'identifiant
    this.id = "footer";
  }

  override disconnectedCallback() {
    // Aucun évènements à déconnecter mais obligatoire pour hériter de HTMLElement
  }

  // ***** PARAMETRES *****
  static override get observedAttributes() {
    return Object.values(Attributes);
  }

  protected override _attributesActions(name: string, oldValue: string | null, newValue: string | null): void {
    if (name === Attributes.ESPACE) {
      this.#espace = checkEnum(newValue, FTFooter.NAME, Attributes.ESPACE, Object.values(FTFooterEspace), FTFooter.DEFAULT_ESPACE);
      this._createFooter();
    }
  }

  /** Espace d'affichage : `"candidat"` (défaut) ou `"pro"`. */
  set espace(value: unknown) {
    this._propertyToAttribute(Attributes.ESPACE, value);
  }
  get espace(): FTFooterEspace {
    return this.#espace;
  }

  // ***** FONCTIONS PRIVEES *****
  get _cssLoaded(): boolean {
    const $elem = this.shadowRoot!.querySelector(".section-title")!;
    return globalThis.getComputedStyle($elem).getPropertyValue("display") === "flex";
  }

  /** Récupère le HTML des différentes parties du footer et les insère dans le shadowRoot */
  private _createFooter() {
    this.$categoriesContainer.parentElement!.removeAttribute("hidden");
    this.$categoriesContainer.innerHTML = ftFooterTemplate.createCategoriesHTML(FOOTER_CATEGORIES[this.#espace]);

    this.$appsSocialsContainer.innerHTML =
      ftFooterTemplate.createAppsHTML(FOOTER_APPS[this.#espace]) + ftFooterTemplate.createSocialsHTML(FOOTER_SOCIALS[this.#espace]);
    this.$mentionsContainer.innerHTML = ftFooterTemplate.createMentionsHTML(FOOTER_MENTIONS);
  }
}

if (!globalThis.customElements.get("ft-footer")) globalThis.customElements.define("ft-footer", FTFooter);
