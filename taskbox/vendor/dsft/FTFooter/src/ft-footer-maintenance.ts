import { FTElement } from "@dsft/ft-element";
import { checkEnum } from "@dsft/ft-utils";
import { htmlMaintenanceTemplate } from "./templates/ft-footer-maintenance.html";
import cssStylesheet from "./templates/ft-footer-maintenance.css";
import { FOOTER_APPS, FOOTER_MENTIONS, FOOTER_SOCIALS } from "./data/data.env";
import { ftFooterTemplate } from "./templates/ft-footer.template";

// ***** TYPES EXPORTES *****
/** Configuration du webcomposant FTFooterMaintenance. */
export interface FTFooterMaintenanceConfig {
  /** Espace de la page affichée */
  espace?: FTFooterMaintenanceEspace;
}

const FTFooterMaintenanceEspace = {
  CANDIDAT: "candidat",
  PRO: "pro",
} as const;
/** Espace d'affichage du footer de maintenance : candidat ou pro. */
export type FTFooterMaintenanceEspace = (typeof FTFooterMaintenanceEspace)[keyof typeof FTFooterMaintenanceEspace];

// ***** ATTRIBUTS OBSERVES *****
const Attributes = {
  ESPACE: "espace",
} as const;
type Attributes = (typeof Attributes)[keyof typeof Attributes];

/**
 * Webcomposant footer en mode maintenance.
 * Affiche uniquement les applications, réseaux sociaux et mentions légales, sans les catégories de liens.
 */
export class FTFooterMaintenance extends FTElement {
  // ***** VARIABLES *****
  static readonly NAME = "FTFooter Maintenance";
  static readonly DEFAULT_ESPACE: FTFooterMaintenanceEspace = FTFooterMaintenanceEspace.CANDIDAT;

  /** Conteneur des blocs applications et réseaux sociaux. */
  $appsSocialsContainer!: HTMLDivElement;
  /** Conteneur des mentions légales et liens obligatoires. */
  $mentionsContainer!: HTMLUListElement;

  #espace: FTFooterMaintenanceEspace = FTFooterMaintenance.DEFAULT_ESPACE;

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super(htmlMaintenanceTemplate);
    this._initHTMLRefs();
    this._initEvents();
    this.shadowRoot!.adoptedStyleSheets = [cssStylesheet];
    this._attrBuffer[Attributes.ESPACE] = this.#espace;
  }

  protected override _initHTMLRefs(): void {
    this.$appsSocialsContainer = this.shadowRoot!.querySelector("#ftfooter-apps-socials")!;
    this.$mentionsContainer = this.shadowRoot!.querySelector("#ftfooter-mentions")!;
  }

  protected override _initEvents(): void {
    // Aucun évènement à gérer mais obligatoire pour hériter de FTElement
  }

  protected override _init(): void {
    (globalThis as any).ftAutoloader?.registerDirectiveInShadowRoot("ft-tooltip-directive", this.shadowRoot);

    // Ajoute l'id sur l'élément englobant, sinon les skiplinks ne peuvent pas atteindre l'identifiant
    this.id = "footer";
  }

  override disconnectedCallback(): void {
    // Aucun évènement à déconnecter mais obligatoire pour hériter de HTMLElement
  }

  // ***** PARAMETRES *****
  static override get observedAttributes() {
    return Object.values(Attributes);
  }

  protected override _attributesActions(name: string, oldValue: string | null, newValue: string | null): void {
    if (name === Attributes.ESPACE) {
      this.#espace = checkEnum(
        newValue,
        FTFooterMaintenance.NAME,
        Attributes.ESPACE,
        Object.values(FTFooterMaintenanceEspace),
        FTFooterMaintenance.DEFAULT_ESPACE,
      );
      this._createFooter();
    }
  }

  /** Espace d'affichage : `"candidat"` (défaut) ou `"pro"`. */
  set espace(value: unknown) {
    this._propertyToAttribute(Attributes.ESPACE, value);
  }
  get espace(): FTFooterMaintenanceEspace {
    return this.#espace;
  }

  // ***** FONCTIONS PRIVEES *****
  get _cssLoaded(): boolean {
    const $elem = this.shadowRoot!.querySelector(".section-title")!;
    return globalThis.getComputedStyle($elem).getPropertyValue("display") === "flex";
  }

  private _createFooter(): void {
    this.$appsSocialsContainer.innerHTML =
      ftFooterTemplate.createAppsHTML(FOOTER_APPS[this.#espace]) + ftFooterTemplate.createSocialsHTML(FOOTER_SOCIALS[this.#espace]);
    this.$mentionsContainer.innerHTML = ftFooterTemplate.createMentionsHTML(FOOTER_MENTIONS);
  }
}

if (!globalThis.customElements.get("ft-footer-maintenance")) {
  globalThis.customElements.define("ft-footer-maintenance", FTFooterMaintenance);
}
