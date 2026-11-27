import { FTElement } from "@dsft/ft-element";
import { checkBoolean, warn } from "@dsft/ft-utils";
import htmlBaseTemplate from "./templates/ft-datepicker.html";
import cssStylesheet from "./templates/ft-datepicker.css";

import DateUtilsModule from "./modules/date-utils.module";
import MaskModule from "./modules/input-mask.module";

// Oblige l'import du module avec ESBuild car l'utilisation en type ne suffit pas
// Au niveau JS faire un new xxx() peut créer des soucis car on risque de créer le customElement avant sa définition (interdit)
import "./webcos/ft-datepicker-dialog/ft-datepicker-dialog";
import { FTDatepickerDialog } from "./webcos/ft-datepicker-dialog/ft-datepicker-dialog";

// ***** TYPES EXPORTES *****
// Penser à exporter les types importants qui peuvent servir aux utilisateurs ci-dessous
/** Objet de configuration d'un webcomposant FTDatepicker */
export interface FTDatepickerConfig {
  /** Valeur du champ de texte au format JJ/MM/AAAA */
  value?: string;
  /** Date de focus initial dans la dialog (JJ/MM/AAAA) */
  firstAvailableDate?: string;
  /** Valeur de l'attribut autocomplete pour le champ date */
  autocomplete?: string;
  /** Indique que le champ est obligatoire */
  required?: boolean;
  /** Empêche la modification et la lecture de la date */
  disabled?: boolean;
  /** Empêche la modification de la date quand une valeur est déjà renseignée */
  readonly?: boolean;
  /** Vrai si le champ doit être affiché comme valide, faux sinon */
  valid?: boolean;
}

/** Evènements envoyés par le webcomposant FTDatepicker */
export type FTDatepickerEvents = "ft-datepicker-input-change" | "ft-datepicker-input-complete";
export interface FTDatepickerChangeDetail {
  value: string;
  date: Date | null;
  valid: boolean;
}

/** Noms des slots disponibles pour FTDatepicker */
export type FTDatepickerSlots = "label" | "error" | "label-append";

// ***** ATTRIBUTS OBSERVES *****
const Attributes = {
  VALUE: "value",
  FIRST_AVAILABLE_DATE: "first-available-date",
  AUTOCOMPLETE: "autocomplete",
  REQUIRED: "required",
  DISABLED: "disabled",
  READONLY: "readonly",
  VALID: "valid",
  NOLABEL: "invisible-label", // Cet attribut ne doit pas être renseigné dans l'API (utilisé dans apps internes)
} as const;
type Attributes = (typeof Attributes)[keyof typeof Attributes];

export class FTDatepicker extends FTElement {
  // ***** VARIABLES *****
  // Constantes
  /** Nom du webcomposant affiché dans les logs */
  static readonly NAME = "FTDatepicker";
  static readonly DEFAULT_VALUE = "";
  static readonly DEFAULT_FIRST_AVAILABLE_DATE = "";
  static readonly DEFAULT_AUTOCOMPLETE = "";
  static readonly DEFAULT_REQUIRED = false;
  static readonly DEFAULT_DISABLED = false;
  static readonly DEFAULT_READONLY = false;
  static readonly DEFAULT_VALID = true;
  static readonly DEFAULT_NOLABEL = false;

  // Références HTML
  $input!: HTMLInputElement;
  $openBtn!: HTMLButtonElement;
  $errorSlot!: HTMLSlotElement;
  $dialog?: FTDatepickerDialog;

  // Variables internes
  /** Vrai si les évènements sont activés pour ouvrir la dialog */
  #handlersInitialized = false;
  /** Module de gestion du masque de saisie */
  #mask?: MaskModule;
  /** Date sélectionnée au format date si valide */
  #date: Date | null = null;

  #value: string = FTDatepicker.DEFAULT_VALUE;
  #firstAvailableDate: string = FTDatepicker.DEFAULT_FIRST_AVAILABLE_DATE;
  #autocomplete: string = FTDatepicker.DEFAULT_AUTOCOMPLETE;
  #required: boolean = FTDatepicker.DEFAULT_REQUIRED;
  #disabled: boolean = FTDatepicker.DEFAULT_DISABLED;
  #readonly: boolean = FTDatepicker.DEFAULT_READONLY;
  #valid: boolean = FTDatepicker.DEFAULT_VALID;
  // L'attribut nolabel n'est pas exposé et n'a donc pas de variable interne correspondante

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super(htmlBaseTemplate);
    this._initHTMLRefs();
    this._initEvents();
    this.shadowRoot!.adoptedStyleSheets = [cssStylesheet];

    (globalThis as any).ftAutoloader?.registerDirective("ft-tooltip-directive.mjs").then((module: any) => {
      module.ftTooltipDirectiveManager.initAll(this.shadowRoot);
      module.ftTooltipDirectiveManager.observeNode(this.shadowRoot);
    });
  }

  protected override _initHTMLRefs(): void {
    this.$input = this.shadowRoot!.getElementById(`input`) as HTMLInputElement;
    this.$openBtn = this.shadowRoot!.getElementById(`dialog-toggle-button`) as HTMLButtonElement;
    this.$errorSlot = this.shadowRoot!.querySelector(`slot[name="error"]`) as HTMLSlotElement;
  }

  protected override _initEvents(): void {
    // Pas d'évènements à initialiser au chargement du composant
    // On attend d'avoir accès aux attributs pour activer les évènements si besoin
  }

  protected override _init() {
    // Initialisation selon les attributs présents sur le composant
    if (!this.#disabled && !this.#readonly) this._activateDialog();
  }

  override disconnectedCallback() {
    this._removeHandlers();
  }

  // ***** PARAMETRES *****
  /** Enregistre les attributs obervables = paramètres du composant */
  static get observedAttributes() {
    return Object.values(Attributes);
  }

  protected override _attributesActions(name: string, oldValue: string | null, newValue: string | null): void {
    let parsedValue: any;
    switch (name) {
      // Cas pour une chaîne de caractères
      case Attributes.VALUE:
        // Si l'attribut est supprimé, on remet à la valeur par défaut (vide)
        parsedValue = newValue === null ? FTDatepicker.DEFAULT_VALUE : String(newValue);
        this._valueChange(parsedValue);
        break;

      // Cas pour une chaîne de caractères
      case Attributes.FIRST_AVAILABLE_DATE:
        parsedValue = newValue === null ? FTDatepicker.DEFAULT_FIRST_AVAILABLE_DATE : String(newValue);
        this._firstAvailableDateChange(parsedValue);
        break;

      // Cas pour une chaîne de caractères
      case Attributes.AUTOCOMPLETE:
        parsedValue = String(newValue);
        this._autocompleteChange(parsedValue);
        break;

      // Cas pour un attribut dont la présence ou l'absence donne la valeur
      case Attributes.REQUIRED:
        // Tant qu'une valeur est passée, un attribut ternaire est considéré true
        parsedValue = newValue !== null;
        this._requiredChange(parsedValue);
        break;

      // Cas pour un attribut dont la présence ou l'absence donne la valeur
      case Attributes.READONLY:
        // Tant qu'une valeur est passée, un attribut ternaire est considéré true
        parsedValue = newValue !== null;
        this._readonlyChange(parsedValue);
        break;

      // Cas pour un attribut dont la présence ou l'absence donne la valeur
      case Attributes.DISABLED:
        // Tant qu'une valeur est passée, un attribut ternaire est considéré true
        parsedValue = newValue !== null;
        this._disabledChange(parsedValue);
        break;

      // Cas pour un entier, un booléen, un enum
      case Attributes.VALID:
        parsedValue = checkBoolean(newValue, FTDatepicker.NAME, Attributes.VALID, FTDatepicker.DEFAULT_VALID);
        this._validChange(parsedValue);
        break;

      // Cas pour un entier, un booléen, un enum
      case Attributes.NOLABEL:
        parsedValue = checkBoolean(newValue, FTDatepicker.NAME, Attributes.NOLABEL, FTDatepicker.DEFAULT_NOLABEL);
        this._nolabelChange(parsedValue);
        break;
    }
  }

  /** Valeur du champ de texte au format JJ/MM/AAAA */
  get value(): string {
    return this.#value;
  }
  set value(value: string) {
    // Comme pour la vraie spec HTML
    // La value d'un champ ne doit surtout pas être reflétée dans les attributs
    // L'utilisateur modifie en permanence la valeur, entraînant un déphasage avec les attributs
    // Si le projet souhaite passer une valeur en dur, elle ne doit pas modifier la valeur d'initialisation qui avait été mise au départ
    // Cela permet aussi quand ils souhaitent remettre la même valeur que l'init, de ne pas se faire jeter dans le attributeChangeCallback
    this._valueChange(value);
  }

  /** Valeur de l'attribut autocomplete pour le champ date */
  get firstAvailableDate(): string {
    return this.#firstAvailableDate;
  }
  set firstAvailableDate(value: unknown) {
    this._propertyToAttribute(Attributes.FIRST_AVAILABLE_DATE, value);
  }

  /** Valeur de l'attribut autocomplete pour le champ date */
  get autocomplete(): string {
    return this.#autocomplete;
  }
  set autocomplete(value: unknown) {
    this._propertyToAttribute(Attributes.AUTOCOMPLETE, value);
  }

  /** Indique que le champ est obligatoire */
  get required(): boolean {
    return this.#required;
  }
  set required(value: unknown) {
    this._propertyToAttribute(Attributes.REQUIRED, value, true);
  }

  /** Empêche la modification et la lecture de la date */
  get disabled(): boolean {
    return this.#disabled;
  }
  set disabled(value: unknown) {
    this._propertyToAttribute(Attributes.DISABLED, value, true);
  }

  /** Empêche la modification de la date quand une valeur est déjà renseignée */
  get readonly(): boolean {
    return this.#readonly;
  }
  set readonly(value: unknown) {
    this._propertyToAttribute(Attributes.READONLY, value, true);
  }

  // Alias qui utilise la syntaxe camel-case pour coller aux specs W3C pour cet attribut
  // https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/readOnly
  /** Empêche la modification de la date quand une valeur est déjà renseignée */
  get readOnly(): boolean {
    return this.#readonly;
  }
  set readOnly(value: unknown) {
    this._propertyToAttribute(Attributes.READONLY, value, true);
  }

  /** Empêche la modification et la lecture de la date */
  get valid(): boolean {
    return this.#valid;
  }
  set valid(value: unknown) {
    this._propertyToAttribute(Attributes.VALID, value);
  }

  /** Date renseignée dans le champ au format Date si c'est une date valide */
  get date(): Date | null {
    return this.#date;
  }

  // La propriété invisible-label n'est pas exportée
  // La fonctionnalité ne doit servir qu'en interne sur des applications spécifiques pour des raisons d'accessibilité

  // ***** API *****
  /**
   * Indique si la valeur actuelle du champ:
   * - est au format dd/mm/yyyy
   * - correspond à une date réelle du calendrier (29/02/2024 est valide, 30/02/2024 est invalide)
   * @returns {boolean} Vrai si la date est valide, faux sinon.
   */
  public dateIsValid(): boolean {
    return DateUtilsModule.isValid(this.#value);
  }

  /**
   * Indique si la valeur actuelle du champ:
   * - n'est pas au format dd/mm/yyyy
   * - ou ne correspond pas à une date réelle du calendrier (29/02/2024 est valide, 30/02/2024 est invalide)
   * @returns {boolean} Vrai si la date est invalide, faux sinon.
   */
  public dateIsInvalid(): boolean {
    return !this.dateIsValid();
  }

  /** Remet à vide la valeur du champ de texte. */
  public reset(): void {
    this._valueChange("");
  }

  /** Par défaut aucune date n'est exclue, fonction surchargeable par le projet pour choisir les dates exclues */
  public excludeCallback(date: Date): boolean {
    return false;
  }

  // ***** FONCTIONS PRIVEES *****
  get _cssLoaded(): boolean {
    const $indicator = this.shadowRoot!.querySelector(".input-group")!;
    return globalThis.getComputedStyle($indicator).position !== "static";
  }

  // *** CHANGEMENTS D'ETAT *****
  /** Quand la valeur est modifiée depuis le projet utilisant le webco, rempli le champ et envoie les évènements correspondants. */
  private _valueChange(value: string) {
    this.#value = value;
    this.$input.value = this.#value;
    this._handleInputChange();
  }

  /** Quand la première date disponible est modifiée depuis le projet, met à jour la valeur correspondante. */
  private _firstAvailableDateChange(value: string) {
    this.#firstAvailableDate = value;
  }

  /** Quand l'autocomplete est renseigné, on ajoute l'attribut avec la valeur. Sinon retire l'attribut. */
  private _autocompleteChange(value: string) {
    this.#autocomplete = value;
    if (this.#autocomplete === "null" || this.#autocomplete === "") this.$input.removeAttribute("autocomplete");
    else this.$input.setAttribute("autocomplete", this.#autocomplete);
  }

  /** L'attribut required est propagé sur le champ */
  private _requiredChange(value: boolean) {
    this.#required = value;
    this.$input.required = this.#required;
  }

  /** L'attribut disabled est propagé sur le champ, et entraîne la désactivation de l'ouverture de la dialog */
  private _disabledChange(value: boolean) {
    this.#disabled = value;
    this.$input.disabled = this.#disabled;

    if (this.#disabled) this._removeDialog();
    else this._activateDialog();
  }

  /** L'attribut readonly est propagé sur le champ, et entraîne la désactivation de l'ouverture de la dialog */
  private _readonlyChange(value: boolean) {
    this.#readonly = value;
    this.$input.readOnly = this.#readonly;

    if (this.#readonly) this._removeDialog();
    else this._activateDialog();
  }

  /** Le champ en état invalide possède une classe spécifique, et doit indiquer l'état aux TAs ainsi que l'erreur associée */
  private _validChange(value: boolean) {
    this.#valid = value;
    if (this.#valid) {
      this.$input.removeAttribute("aria-invalid");
      this.$input.classList.remove("is-invalid");
      this.$input.setAttribute("aria-describedby", this.$input.getAttribute("aria-describedby")!.replaceAll("error-message", "").trim());
    } else {
      this.$input.setAttribute("aria-invalid", "true");
      this.$input.classList.add("is-invalid");
      this.$input.setAttribute("aria-describedby", this.$input.getAttribute("aria-describedby") + " error-message");
    }
  }

  /** Le champ peut avoir une version sans label visible mais avec un tooltip */
  private _nolabelChange(value: boolean) {
    const $label = this.shadowRoot!.querySelector("label");
    $label?.classList.toggle("sr-only", value);

    if (value) {
      const $labelContent = this.querySelector("[slot='label']")?.textContent;
      const tooltipTxt = $labelContent || "Sélectionner une date";
      this.$input.dataset["ftTooltip"] = tooltipTxt;
    } else {
      delete this.$input.dataset["ftTooltip"];
    }
  }

  // *** GESTION DE LA DIALOG ***
  /** Désactive le bouton d'ouverture de la dialog et supprime la dialog */
  private _removeDialog() {
    if (this.#readonly && this.#disabled) warn(FTDatepicker.NAME, "Ne pas utiliser 'disabled' et 'readonly' en même temps.");

    // Un champ ne peut pas être invalide quand il est en readonly ou disabled
    this._validChange(true);

    // Désactivation du bouton d'ouverture
    this.$openBtn.disabled = true;
    this.$openBtn.tabIndex = -1;
    this._removeHandlers();
    this.$dialog?.remove();
    this.$dialog = undefined;
  }

  /** Active le bouton d'ouverture de la dialog et ajoute une nouvelle dialog */
  private _activateDialog() {
    if (!this.#readonly && !this.#disabled) {
      this.$openBtn.disabled = false;
      this.$openBtn.removeAttribute("tabindex");
      this._addHandlers();

      this.$dialog = document.createElement("ft-datepicker-dialog") as FTDatepickerDialog;
      this.$input.insertAdjacentElement("afterend", this.$dialog);
    }
  }

  /**
   * Ajoute toutes les intéractions possibles avec le champ et son bouton.
   * Ces interactions sont désactivées si le composant est en readonly ou disabled.
   */
  private _addHandlers() {
    if (!this.#handlersInitialized) {
      this.#mask = new MaskModule(this.$input);
      this.$openBtn.dataset["ftTooltip"] = "Sélectionner&nbsp;une&nbsp;date";

      this.$openBtn.addEventListener("click", this._handleOpenBtnClick);
      this.$errorSlot.addEventListener("slotchange", this._handleErrorSlotChange);

      this.$input.addEventListener("input", this._handleInputChange);
      this.$input.addEventListener("paste", this._handleInputChange);

      this.#handlersInitialized = true;
    }
  }

  /**
   * Supprime toutes les intéractions sur le champ et le bouton,
   * en particulier lors de la suppression du webcomposant ou lors d'un passage à l'état readonly ou disabled
   */
  private _removeHandlers() {
    if (this.#handlersInitialized) {
      this.#mask?.remove();
      delete this.$openBtn.dataset["ftTooltip"];

      this.$openBtn.removeEventListener("click", this._handleOpenBtnClick);
      this.$errorSlot.removeEventListener("slotchange", this._handleErrorSlotChange);

      this.$input.removeEventListener("input", this._handleInputChange);
      this.$input.removeEventListener("paste", this._handleInputChange);

      this.#handlersInitialized = false;
    }
  }

  /** Le bouton pour changer la date contient la date sélectionnée en français pour les TAs */
  private _setSROnlyButtonText() {
    let srText = "Sélectionner une date";

    // Si une date valide est dans le champ, elle est ajoutée au label du bouton
    if (this.#date) {
      const frenchDate = this.#date.toLocaleDateString("fr-FR", { dateStyle: "long" });
      srText = "Changer la date " + frenchDate;
    }

    const $srOnlySpan = this.$openBtn.querySelector(".sr-only") as HTMLSpanElement;
    $srOnlySpan.textContent = srText;
  }

  // ***** INTERACTIONS *****
  /** Au click sur le bouton d'ouverture, ouvre ou ferme la dialog */
  private readonly _handleOpenBtnClick = (event: Event) => {
    this.$dialog?.toggle();

    event.stopPropagation();
    event.preventDefault();
  };

  /**
   * Quand le contenu du champ change:
   * - notifie le projet parent avec la valeur et la validité de la date
   * - change le texte du bouton d'ouverture
   * - si la date est complète (10 caractères), envoie un évènement spécifique
   */
  private readonly _handleInputChange = () => {
    this.#value = this.$input.value;
    this.#date = DateUtilsModule.stringToDate(this.#value);
    this._setSROnlyButtonText();

    const eventDetail: FTDatepickerChangeDetail = {
      value: this.#value,
      valid: this.dateIsValid(),
      date: this.#date,
    };
    // L'évènement doit être envoyé après chaque changement, pour que le projet appelant puisse remettre en erreur en cas de règle métier
    this._emit("ft-datepicker-input-change", { detail: eventDetail });
    if (this.#value.length === 10) this._emit("ft-datepicker-input-complete", { detail: eventDetail });
  };

  /** Quand un message est affiché dans le slot d'erreur, passe le champ en invalide. Quand le message est supprimé, passe en valide. */
  private readonly _handleErrorSlotChange = () => {
    const isValid = this.$errorSlot.assignedNodes().length === 0;
    this._validChange(isValid);
  };
}

if (!globalThis.customElements.get("ft-datepicker")) globalThis.customElements.define("ft-datepicker", FTDatepicker);
