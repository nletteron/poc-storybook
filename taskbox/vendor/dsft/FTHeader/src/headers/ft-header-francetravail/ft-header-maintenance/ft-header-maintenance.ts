import { FTElement } from "@dsft/ft-element";
import { checkBoolean, checkEnum } from "@dsft/ft-utils";
import htmlTemplate, { ftHeaderMaintenanceTemplate } from "./templates/ft-header-maintenance.html";
import cssStylesheet from "./templates/ft-header-maintenance.css";

// ***** TYPES EXPORTES *****
// Penser à exporter les types importants qui peuvent servir aux utilisateurs ci-dessous
/** Objet de configuration d'un webcomposant FTHeaderMaintenance */
export interface FTHeaderMaintenanceConfig {
  /** Affiche le mode connecté ou déconnecté */
  connecte?: boolean;
  /** Espace de la page affichée */
  espace?: FTHeaderMaintenanceEspace;
  /** **Mode connecté** - Nom de l'utilisateur connecté */
  utilisateur?: string;
}

/** Evènements envoyés par le webcomposant FTHeaderMaintenance */
export type FTHeaderMaintenanceEvents = "ft-header-deconnect" | "ft-header-skiplink";

/** Espaces possible pour l'affichage */
const FTHeaderMaintenanceEspace = {
  CANDIDAT: "candidat",
  PRO: "pro",
} as const;
/** Valeurs possibles pour la propriété espace de FTHeaderMaintenance */
export type FTHeaderMaintenanceEspace = (typeof FTHeaderMaintenanceEspace)[keyof typeof FTHeaderMaintenanceEspace];

// ***** ATTRIBUTS OBSERVES *****
const Attributes = {
  CONNECTE: "connecte",
  ESPACE: "espace",
  UTILISATEUR: "utilisateur",
} as const;
type Attributes = (typeof Attributes)[keyof typeof Attributes];

export class FTHeaderMaintenance extends FTElement {
  // ***** VARIABLES *****
  // Constantes
  /** Nom du webcomposant affiché dans les logs */
  static readonly NAME = "FTHeader Maintenance";
  static readonly DEFAULT_CONNECTE = false;
  static readonly DEFAULT_ESPACE = FTHeaderMaintenanceEspace.CANDIDAT;
  static readonly DEFAULT_UTILISATEUR = "";

  // Variables internes
  /** Affiche le mode connecté ou déconnecté */
  #connecte: boolean = FTHeaderMaintenance.DEFAULT_CONNECTE;
  /** Espace de la page affichée */
  #espace: FTHeaderMaintenanceEspace = FTHeaderMaintenance.DEFAULT_ESPACE;
  /** **Mode connecté** - Nom de l'utilisateur connecté */
  #utilisateur: string = FTHeaderMaintenance.DEFAULT_UTILISATEUR;
  /** Identifiant du rendu différé quand plusieurs attributs changent en rafale */
  #renderAnimationFrame: number | null = null;

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super(htmlTemplate);
    this._initHTMLRefs();
    this._initEvents();
    this.shadowRoot!.adoptedStyleSheets = [cssStylesheet];

    (globalThis as any)["ftAutoloader"]?.registerDirectiveInShadowRoot("ft-tooltip-directive", this.shadowRoot);
    (globalThis as any)["ftAutoloader"]?.registerDirectiveInShadowRoot("ft-dropdown-directive", this.shadowRoot);
    (globalThis as any)["ftHeaderMaintenance"] = this;
  }

  protected override _initHTMLRefs(): void {
    // Pas d'initialisations au chargement
  }

  protected override _initEvents(): void {
    // Quand la modale de déconnexion est acceptée,
    // envoie un évènement personnalisé pour notifier l'utilisateur parent
    // et intercepte l'enfant pour uniformiser le nom
    this.shadowRoot!.addEventListener("ft-modal-accepted", (event) => {
      event.stopImmediatePropagation();
      event.stopPropagation();
      this._emit("ft-header-deconnect", { detail: true });
    });

    // Quand la modale a fini de se fermer en cas d'annulation
    // place le focus sur le bouton utilisateur pour éviter de perdre le focus
    this.shadowRoot!.addEventListener("ft-modal-hidden", (event) => {
      (this.shadowRoot!.querySelector("#btn-user") as HTMLButtonElement)?.focus();
    });
  }

  protected override _init() {
    // Pas d'actions dépendantes du DOM parent
  }

  override disconnectedCallback() {
    if (this.#renderAnimationFrame !== null) {
      globalThis.cancelAnimationFrame(this.#renderAnimationFrame);
      this.#renderAnimationFrame = null;
    }
  }

  // ***** PARAMETRES *****
  static override get observedAttributes() {
    return Object.values(Attributes);
  }

  protected override _attributesActions(name: string, oldValue: string | null, newValue: string | null): void {
    switch (name) {
      case Attributes.CONNECTE:
        this.#connecte = checkBoolean(newValue, FTHeaderMaintenance.NAME, Attributes.CONNECTE, FTHeaderMaintenance.DEFAULT_CONNECTE);
        this._requestHTMLChange();
        break;

      case Attributes.ESPACE:
        this.#espace = checkEnum(
          newValue,
          FTHeaderMaintenance.NAME,
          Attributes.ESPACE,
          Object.values(FTHeaderMaintenanceEspace),
          FTHeaderMaintenance.DEFAULT_ESPACE,
        );
        this._requestHTMLChange();
        break;

      case Attributes.UTILISATEUR:
        this.#utilisateur = newValue ?? FTHeaderMaintenance.DEFAULT_UTILISATEUR;
        this._requestHTMLChange();
        break;
    }
  }

  /** Affiche le mode connecté ou déconnecté */
  set connecte(value: unknown) {
    this._propertyToAttribute(Attributes.CONNECTE, value);
  }
  get connecte(): boolean {
    return this.#connecte;
  }

  /** Espace de la page affichée. */
  set espace(value: unknown) {
    this._propertyToAttribute(Attributes.ESPACE, value);
  }
  get espace(): FTHeaderMaintenanceEspace {
    return this.#espace;
  }

  /** Nom de l'utilisateur connecté. */
  set utilisateur(value: unknown) {
    this._propertyToAttribute(Attributes.UTILISATEUR, value);
  }
  get utilisateur(): string {
    return this.#utilisateur;
  }

  // ***** FONCTIONS PRIVEES *****
  get _cssLoaded(): boolean {
    return globalThis.getComputedStyle(this.shadowRoot!.querySelector("header")!).position !== "static";
  }

  /** Regroupe les changements d'attributs dans un seul rendu au prochain frame */
  private _requestHTMLChange() {
    if (this.#renderAnimationFrame !== null) return;

    this.#renderAnimationFrame = globalThis.requestAnimationFrame(() => {
      this.#renderAnimationFrame = null;
      this._generateHTML();
    });
  }

  /** Génère le HTML du composant */
  private _generateHTML() {
    this.shadowRoot!.querySelector("header")?.remove();

    const htmlTemplate = document.createElement("template");
    htmlTemplate.innerHTML = ftHeaderMaintenanceTemplate.getMaintenanceHTML(this.#espace, this.#connecte, this.#utilisateur);
    this.shadowRoot!.appendChild(htmlTemplate.content.cloneNode(true));

    const $deconnexionBtns = this.shadowRoot!.querySelectorAll("[aria-controls='modal-deconnexion']");
    $deconnexionBtns.forEach(($btn) => $btn.addEventListener("click", this._onClickDeconnect));
  }

  // ***** EVENEMENTS *****
  /** Affiche la modale de déconnexion au click sur le bouton de déconnexion */
  private readonly _onClickDeconnect = () => {
    // La modale n'appartenant pas au webco, elle peut arriver après le chargement du webco
    // Il faut donc la rechercher à chaque fois
    const $modalDeconnect = this.shadowRoot!.querySelector("#modal-deconnexion") as any;
    $modalDeconnect?.show();

    // Ferme le dropdown du menu utilisateur quand la modale s'affiche
    const parentDropdown = this.shadowRoot!.querySelector("#btn-user") as any;
    if (parentDropdown?.ftDropdown) parentDropdown.ftDropdown.close();
  };
}

(globalThis as any).ftAutoloader?.registerFile("ft-modal");
if (!globalThis.customElements.get("ft-header-maintenance")) globalThis.customElements.define("ft-header-maintenance", FTHeaderMaintenance);
