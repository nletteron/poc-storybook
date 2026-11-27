import { checkEnum } from "@dsft/ft-utils";
import { htmlTemplate } from "./templates/ft-tablesort.html";
import cssStylesheet from "./templates/ft-tablesort.css";
import { FTElement } from "@dsft/ft-element";
import { DesignSystemFranceTravail as DSFT } from "@dsft/types";
import sanitizeHtml from "./modules/sanitizer.module";

/** Type de tri possible : par défaut, alphabétique ou chronologique */
export type FTTablesortType = "default" | "alpha" | "chrono";

/** Evènements envoyés par le webcomposant FTTablesort */
export type FTTablesortEvents = "ft-tablesort-sort-change";

/** Ordre possible pour le tri */
export type FTTablesortDirection = "none" | "ascending" | "descending";

/** Objet de configuration d'un webcomposant FTTablesort */
export interface FTTablesortConfig {
  /** Type du tri */
  type?: FTTablesortType;
  /** Label HTML du bouton de tri, nettoyé avant injection */
  label?: string;
  /** Ordre initial du tri */
  direction?: FTTablesortDirection;
}

// ***** ATTRIBUTS OBSERVES *****
const Attributes = {
  TYPE: "type",
  LABEL: "label",
  DIRECTION: "direction",
} as const;
type Attributes = (typeof Attributes)[keyof typeof Attributes];

/**
 * Webcomposant permettant d'ajouter une fonctionnalité de tri sur une colonne de tableau.
 * - Affiche un bouton de tri avec icône et tooltip accessible.
 * - Gère trois états de tri : aucun, croissant, décroissant.
 * - Émet un événement personnalisé "ft-tablesort-sort-change" à chaque changement d'état.
 * - Personnalisation possible via les attributs `type` ("default", "alpha", "chrono") et `label`.
 */
export class FTTablesort extends FTElement {
  // ***** VARIABLES *****
  // Constantes
  /** Nom du webcomposant affiché dans les logs */
  static readonly NAME = "FTTablesort";
  static readonly DEFAULT_TYPE: FTTablesortType = "default";
  static readonly DEFAULT_LABEL: string = "Tri";
  static readonly DEFAULT_DIRECTION: FTTablesortDirection = "none";

  // Références HTML
  /** Bouton de tri */
  $btn!: HTMLElement;
  /** Span contenant l'icône */
  $iconSpan!: HTMLElement;
  /** Élément <th> parent contenant le composant */
  $parentTH: HTMLTableCellElement | null = null;

  // Variables internes
  #type: FTTablesortType = FTTablesort.DEFAULT_TYPE;
  #label: string = FTTablesort.DEFAULT_LABEL;
  #direction: FTTablesortDirection = FTTablesort.DEFAULT_DIRECTION;
  #state = 0;

  /**
   * Map statique pour gérer les différents états du tri :
   * - direction : valeurs possibles pour l'attribut aria-sort du <th> (aucun tri, tri croissant, tri décroissant)
   * - icon : classes CSS à appliquer à l'icône selon l'état de tri
   * - tooltip : textes de tooltip affichés selon le type de tri (par défaut, alphabétique, chronologique) et l'état
   */
  static readonly stateMap = {
    direction: ["none", "ascending", "descending"] as const,
    icon: ["icon icon-chevron-up-down-full", "icon icon-chevron-u-full", "icon icon-chevron-d-full"] as const,
    tooltip: {
      default: ["Trier par ordre croissant", "Trier par ordre décroissant", "Annuler le tri"] as const,
      alpha: ["Trier de A à Z", "Trier de Z à A", "Annuler le tri"] as const,
      chrono: ["Trier du plus ancien au plus récent", "Trier du plus récent au plus ancien", "Annuler le tri"] as const,
    },
  };

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super(htmlTemplate);
    this._initHTMLRefs();
    this._initEvents();
    this.shadowRoot!.adoptedStyleSheets = [cssStylesheet];

    this._attrBuffer[Attributes.TYPE] = this.#type;
    this._attrBuffer[Attributes.LABEL] = this.#label;
    this._attrBuffer[Attributes.DIRECTION] = this.#direction;
  }

  protected override _initHTMLRefs(): void {
    this.$btn = this.shadowRoot!.querySelector(".btn-table")!;
    this.$iconSpan = this.shadowRoot!.querySelector(".icon")!;
  }

  protected override _initEvents(): void {
    this.$btn.addEventListener("click", this._toggleSort);
  }

  protected override _init(): void {
    this._initTH();
    (globalThis as any).ftAutoloader?.registerDirectiveInShadowRoot("ft-tooltip-directive", this.shadowRoot!);
  }

  override disconnectedCallback(): void {
    // Pas de suppression d'évènements globaux
  }

  // ***** PARAMETRES *****
  static override get observedAttributes() {
    return Object.values(Attributes);
  }

  protected override _attributesActions(name: string, oldValue: string | null, newValue: string | null): void {
    if (name === Attributes.TYPE) {
      this.#type = checkEnum(newValue, FTTablesort.NAME, Attributes.TYPE, ["default", "alpha", "chrono"], FTTablesort.DEFAULT_TYPE);
      this._setIconAndTooltip();
    }

    if (name === Attributes.LABEL) {
      this.#label = sanitizeHtml(String(newValue ?? FTTablesort.DEFAULT_LABEL));
      this._setLabel();
    }

    if (name === Attributes.DIRECTION) {
      this.#direction = checkEnum(
        newValue,
        FTTablesort.NAME,
        Attributes.DIRECTION,
        ["none", "ascending", "descending"],
        FTTablesort.DEFAULT_DIRECTION,
      );
      this.#state = FTTablesort.stateMap.direction.indexOf(this.#direction);
      this._updateSortDirection();
    }
  }

  get type(): FTTablesortType {
    return this.#type;
  }
  /** Met à jour le type du tri et met à jour le tooltip et l'icône */
  set type(value: unknown) {
    this._propertyToAttribute(Attributes.TYPE, value);
  }

  get label(): string {
    return this.#label;
  }
  /** Change le label HTML du bouton après nettoyage */
  set label(value: unknown) {
    this._propertyToAttribute(Attributes.LABEL, value);
  }

  get direction(): FTTablesortDirection {
    return this.#direction;
  }
  /** Change l'ordre de tri */
  set direction(value: unknown) {
    this._propertyToAttribute(Attributes.DIRECTION, value);
  }

  // ***** FONCTIONS PRIVEES *****
  get _cssLoaded(): boolean {
    const $elem = this.shadowRoot!.querySelector(".btn-table")!;
    return globalThis.getComputedStyle($elem).boxSizing === "border-box";
  }

  /** Initialise le <th> parent avec le bon attribut et la bonne classe */
  private _initTH() {
    this.$parentTH = this.closest("th");
    if (this.$parentTH) {
      this.$parentTH.setAttribute("scope", "col");
      this.$parentTH.classList.add("table-sort");
    }
  }

  /** Met à jour l'attribut aria-sort selon l'état (none, croissant, décroissant) */
  private _changeTHSort() {
    this.$parentTH?.setAttribute("aria-sort", FTTablesort.stateMap.direction[this.#state]);
  }

  /**
   * Met à jour l'icône, le texte du tooltip et le contenu accessible selon l'état de tri et le type de tri.
   * Si une directive tooltip est présente, elle est masquée puis réaffichée pour forcer la mise à jour.
   */
  private _setIconAndTooltip() {
    const tooltipDirective = (this.$btn as DSFT.HTMLElementExtended).ftTooltip;
    tooltipDirective?.hide();

    this.$iconSpan.className = FTTablesort.stateMap.icon[this.#state];
    const tooltipTxt = FTTablesort.stateMap.tooltip[this.#type][this.#state];
    this.$btn.dataset.ftTooltip = tooltipTxt;

    // Ouvre le tooltip à nouveau uniquement si le focus est dessus
    setTimeout(() => {
      if (this.$btn.matches(":focus")) tooltipDirective?.show();
    }, 200);
  }

  /** Met à jour le contenu HTML nettoyé du bouton de tri avec le label fourni.*/
  private _setLabel() {
    const btnContent = this.$btn.querySelector(".btn-content");
    if (btnContent) btnContent.innerHTML = this.#label;
  }

  /** Met à jour le composant après un changement de direction du tri */
  private _updateSortDirection() {
    this._setIconAndTooltip();
    this._changeTHSort();
  }

  // ***** INTERACTIONS *****
  /**
   * Change l'état du tri à chaque clic sur le bouton :
   * - Fait tourner en boucle l'état (0 -> 1 -> 2 -> 0)
   * - Émet un événement avec la nouvelle direction de tri
   * - Met à jour le tooltip, l'icône et les attributs du <th> parent
   */
  _toggleSort = () => {
    this.#state = (this.#state + 1) % 3;
    this._emit("ft-tablesort-sort-change", {
      detail: { direction: FTTablesort.stateMap.direction[this.#state] },
    });
    this._updateSortDirection();
  };
}

if (!globalThis.customElements.get("ft-tablesort")) globalThis.customElements.define("ft-tablesort", FTTablesort);
