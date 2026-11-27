import { FTElement } from "@dsft/ft-element";
import { checkInt } from "@dsft/ft-utils";
import { mainTemplate, insertedTemplate } from "./templates/ft-autocomplete.html";
import cssStylesheet from "./templates/ft-autocomplete.css";
import { FTAutocompleteDisplayState } from "./ft-autocomplete.model";
import { AutocompleteDomModule } from "./modules/dom.module";

// ***** TYPES EXPORTES *****
/** Objet de configuration d'un webcomposant FTAutocomplete */
export interface FTAutocompleteConfig {
  /** Identifiant du champ où positionner l'autocomplétion */
  inputId: string;
  /** Nom de la propriété qui contient le label à afficher */
  labelProperty: string;
  /**
   * Temps en ms pendant lequel la fonction de recherche ne doit pas être réappellée tant que l'utilisateur continue de saisir.
   * A utiliser en cas d'appel à une API après chaque saisie.
   */
  debounce?: number;
}

/** Evènements envoyés par le webcomposant FTAutocomplete */
export type FTAutocompleteEvents = "ft-autocomplete-change";

// ***** ATTRIBUTS OBSERVES *****
const Attributes = {
  LABEL_PROP: "label-property",
  INPUT_ID: "input-id",
  DEBOUNCE: "debounce",
} as const;
type Attributes = (typeof Attributes)[keyof typeof Attributes];

export class FTAutocomplete extends FTElement {
  // ***** VARIABLES *****
  // Constantes
  /** Nom du webcomposant affiché dans les logs */
  static readonly NAME = "FTAutocomplete";
  static readonly DEFAULT_INPUT_ID = "";
  static readonly DEFAULT_LABEL_PROP = "";
  static readonly DEFAULT_DEBOUNCE = 0;

  // Références HTML
  $input!: HTMLInputElement;
  $resultList!: HTMLUListElement;
  $alert!: HTMLDivElement;
  $formRoot!: HTMLElement;
  $resetBtn!: HTMLButtonElement;

  // Variables internes
  // Eléments
  /** Liste des éléments à afficher filtrés par le projet appelant */
  #items: any[] = [];
  /** Index de l'élément de la liste ayant le focus clavier, -1 si aucun élément n'a le focus */
  #highlightedIndex: number = -1;

  // Affichage
  readonly #displayState: FTAutocompleteDisplayState = {
    expanded: false,
    loading: false,
    position: "below",
    resetPosition: true,
  };

  // Configuration
  /**
   * Temps en ms pendant lequel la fonction de recherche ne doit pas être réappellée tant que l'utilisateur continue de saisir.
   * A utiliser en cas d'appel à une API après chaque saisie.
   */
  #debounce: number = FTAutocomplete.DEFAULT_DEBOUNCE;
  /** Identifiant du champ où positionner l'autocomplétion */
  #inputID: string = FTAutocomplete.DEFAULT_INPUT_ID;
  /** Nom de la propriété d'un item qui contient le label à afficher */
  #labelProperty: string = FTAutocomplete.DEFAULT_LABEL_PROP;
  /** Timeout en cours pour le debounce de la saisie utilisateur */
  #debounceInstance?: number;
  /** Vrai si l'update de la liste ne doit pas se faire car l'action vient du webcomposant et non de l'utilisateur */
  #noUpdate = false;

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super(mainTemplate);
    this._initHTMLRefs();
    this._initEvents();
    this.shadowRoot!.adoptedStyleSheets = [cssStylesheet];
  }

  protected override _initHTMLRefs(): void {
    this.$alert = this.shadowRoot!.querySelector("#alert")!;
  }

  protected override _initEvents(): void {
    // Les évènements sont initialisés après le chargement du DOM
  }

  protected override _init() {
    // Pas d'initialisation
  }

  override disconnectedCallback() {
    // Note : tous les éléments peuvent être détruits avant la déconnexion donc le "?" est plus sûr
    document.body?.removeEventListener("click", this._handleDocumentClick);
    this.$input?.removeEventListener("input", this._handleInput);
    this.$input?.removeEventListener("keydown", this._handleKeyDown);
    this.$input?.removeEventListener("focus", this._handleFocus);
    this.$input?.removeEventListener("blur", this._handleBlur);
    this.$resultList?.removeEventListener("mousedown", this._handleResultMouseDown);
    this.$resultList?.removeEventListener("click", this._handleResultClick);
    this.$resetBtn?.removeEventListener("click", this._handleResetBtn);
  }

  // ***** PARAMETRES *****
  static override get observedAttributes() {
    return Object.values(Attributes);
  }

  protected override _attributesActions(name: string, oldValue: string | null, newValue: string | null): void {
    switch (name) {
      case Attributes.LABEL_PROP:
        this.#labelProperty = String(newValue);
        break;

      case Attributes.INPUT_ID:
        if (newValue) this._setInput(newValue);
        break;

      case Attributes.DEBOUNCE:
        this.#debounce = checkInt(newValue, FTAutocomplete.NAME, Attributes.DEBOUNCE, FTAutocomplete.DEFAULT_DEBOUNCE);
    }
  }

  /** Identifiant du champ où positionner l'autocomplétion */
  set inputId(value: unknown) {
    this._propertyToAttribute(Attributes.INPUT_ID, value);
  }
  get inputId(): string {
    return this.#inputID;
  }

  /** Nom de la propriété qui contient le label à afficher */
  set labelProperty(value: unknown) {
    this._propertyToAttribute(Attributes.LABEL_PROP, value);
  }
  get labelProperty(): string {
    return this.#labelProperty;
  }

  /**
   * Temps en ms pendant lequel la fonction de recherche ne doit pas être réappellée tant que l'utilisateur continue de saisir.
   * A utiliser en cas d'appel à une API après chaque saisie.
   */
  set debounce(value: unknown) {
    this._propertyToAttribute(Attributes.DEBOUNCE, value);
  }
  get debounce(): number {
    return this.#debounce;
  }

  // ***** API *****
  /**
   * Fonction de filtre à surcharger par le projet.
   * Doit prendre en paramètre la saisie de l'utilisateur, et retourner un tableau des données à afficher ou une promesse.
   * @param input Donnée saisie par l'utilisateur
   * @returns Liste des données à afficher dans la liste de l'autocomplétion
   */
  public searchCallback(input: string): Promise<any[]> | any[] {
    return Promise.resolve([]);
  }

  /**
   * Fonction du rendu d'un élément à surcharger par le projet.
   * @param item Elément à afficher dans la liste
   * @param props Propriétés à ajouter obligatoirement à l'élément HTML
   * @returns Chaîne représentant le HTML de l'élément à afficher
   */
  public renderCallback(item: any, props: string): string {
    if (item == "error") {
      return `<li class="autocomplete-feedback invalid-feedback"><span aria-hidden="true" class="icon icon-error"></span>Une erreur s'est produite</li>`;
    }

    if (item == "empty") {
      return `<li class="autocomplete-feedback">Aucun résultat</li>`;
    }

    let group = "";
    if (item.group) {
      group = `<li class="autocomplete-group">${item.group}</li>`;
    }
    return `${group}<li ${props}>${item[this.#labelProperty]}</li>`;
  }

  /**
   * Fonction de filtre basique, qui pour un tableau de données retourne toutes les données dont la propriété de label commence par la saisie utilisateur.
   * @param input Donnée saisie par l'utilisateur
   * @param allItems Ensemble des données à trier
   * @returns Liste des données à afficher dans la liste de l'autocomplétion
   */
  public simpleFilter(input: string, allItems: any[]): string[] {
    return allItems.filter((data) => {
      return data[this.#labelProperty].toLowerCase().startsWith(input.toLowerCase());
    });
  }

  // ***** FONCTIONS PRIVEES *****
  get _cssLoaded(): boolean {
    if (this.$alert) return globalThis?.getComputedStyle(this.$alert).getPropertyValue("position") === "absolute";
    else return false;
  }

  /** Récupère les éléments HTML et ajoute les écouteurs d'évènements. */
  private _initialize() {
    document.body.addEventListener("click", this._handleDocumentClick);
    this.$input.addEventListener("input", this._handleInput);
    this.$input.addEventListener("keydown", this._handleKeyDown);
    this.$input.addEventListener("focus", this._handleFocus);
    this.$input.addEventListener("blur", this._handleBlur);
    this.$resultList.addEventListener("mousedown", this._handleResultMouseDown);
    this.$resultList.addEventListener("click", this._handleResultClick);
    this.$resetBtn.addEventListener("click", this._handleResetBtn);
    AutocompleteDomModule.updateStyle(this.$formRoot, this.$resultList, this.#displayState);
  }

  /**
   * Récupère le champ texte lié à l'autocomplétion
   * @param id Identifiant supposé du champ
   */
  private _setInput(id: string) {
    this.#inputID = String(id);
    this.$formRoot = this.closest(".autocomplete")!;
    const $input = this.$formRoot.querySelector("#" + this.#inputID) as HTMLInputElement;

    if ($input) this.$input = $input;
    else throw new Error("FTAutocomplete : Aucun élément trouvé avec l'identifiant " + id);

    if (!this.$resultList) this._createInsertedElements();
    AutocompleteDomModule.setInputAttributes(this.$input, this.$resultList);
    this._initialize();
    this._setResetBtnText();
  }

  /** Récupère le contenu du label associé au champ et met à jour le texte du bouton de réinitialisation avec le label */
  private _setResetBtnText() {
    this.$formRoot = this.closest(".autocomplete")!;
    const $label = this.$formRoot.querySelector("label[for='" + this.#inputID + "']") as HTMLLabelElement;
    if ($label) this.$resetBtn.querySelector(".sr-only")!.textContent = "Réinitialiser le champ " + $label.textContent;
  }

  /** Insert les éléments nécessaires à l'autocomplétion (liste, bouton de reset, texte à destination des TAs) à côté du champ */
  private _createInsertedElements() {
    const $template = insertedTemplate.content.cloneNode(true) as DocumentFragment;

    this.$resultList = $template.querySelector("ul")!;
    this.$resultList.id = "ft-autocomplete-list-" + this.#inputID;

    const $help = $template.querySelector("p.sr-only")!;
    $help.id = "ft-autocomplete-help-" + this.#inputID;

    const oldAriaDescribedby = this.$input.getAttribute("aria-describedby");
    const newAriaDescribedby = oldAriaDescribedby ? oldAriaDescribedby + " " + $help.id : $help.id;
    this.$input?.setAttribute("aria-describedby", newAriaDescribedby);

    this.$resetBtn = $template.querySelector("button")!;

    this.$formRoot.querySelector(".form-control-wrapper")!.appendChild($template);
  }

  /** Récupère l'élément en cours, l'affiche dans le champ et ferme la popup */
  private _selectItem() {
    const selectedResult = this.#items[this.#highlightedIndex];
    if (selectedResult) {
      this._setInputValue(selectedResult);
      this._emit("ft-autocomplete-change", { detail: selectedResult });
      AutocompleteDomModule.alertSRItemSelected(this.$alert, selectedResult[this.#labelProperty]);
    }
  }

  /**
   * Met l'autocomplétion en chargement, récupère les éléments correspondant à la recherche utilisateur.
   * Met ensuite à jour la liste et l'affiche.
   */
  private _updateItems() {
    this.#displayState.loading = true;
    AutocompleteDomModule.updateStyle(this.$formRoot, this.$resultList, this.#displayState);

    this._search(this.$input.value).then((results: string[]) => {
      this.#items = results;
      this.#displayState.loading = false;
      AutocompleteDomModule.updateStyle(this.$formRoot, this.$resultList, this.#displayState);
      AutocompleteDomModule.alertSRResultLength(this.$input.value, this.$alert, this.#items);

      if (this.#items.length === 0) {
        this._hide();
      } else {
        this.#highlightedIndex = -1;
        this._handleUpdate();
        this._show();
      }
    });
  }

  /** Affiche la liste des résultats */
  private _show() {
    this.$input.setAttribute("aria-expanded", "true");
    this.#displayState.expanded = true;
    AutocompleteDomModule.updateStyle(this.$formRoot, this.$resultList, this.#displayState);
  }

  /** Cache la liste des résultats */
  private _hide() {
    this.#highlightedIndex = -1;
    this.#items = [];
    this.$input.setAttribute("aria-expanded", "false");
    this.$input.removeAttribute("aria-activedescendant");
    this._handleUpdate();
    this.#displayState.expanded = false;
    this.#displayState.resetPosition = true;
    AutocompleteDomModule.updateStyle(this.$formRoot, this.$resultList, this.#displayState);
  }

  /** Fait en sorte que la fonction surchargée par le projet retourne toujours une promesse */
  private _search(input: string): Promise<any[]> {
    return Promise.resolve(this.searchCallback(input));
  }

  /**
   * S'il y a un item sélectionné, place son label dans le champ, sinon vide le champ (permet un reset)
   * @param selectedItem
   */
  private _setInputValue(selectedItem?: any) {
    this.$input.value = selectedItem ? selectedItem[this.#labelProperty] : "";
    this._hide();

    // Quand on change la valeur programmatiquement, les évènements ne sont pas envoyés au projet
    // On envoie l'évènement à la main MAIS on ne souhaite pas à nouveau trigger la boucle d'update
    this.#noUpdate = true;
    this.$input.dispatchEvent(new InputEvent("input"));
  }

  /** Ajoute chaque élément dans le HTML dans la liste selon le HTML renvoyé par le projet. */
  private _handleUpdate() {
    this.$resultList.innerHTML = "";

    this.#items.forEach((result, index) => {
      const props = AutocompleteDomModule.getListItemAttributes(index, this.#highlightedIndex);
      const resultHTML = this.renderCallback(result, props);
      this.$resultList.insertAdjacentHTML("beforeend", resultHTML);
    });

    if (this.#highlightedIndex > -1) this.$input.setAttribute("aria-activedescendant", `ft-autocomplete-item-${this.#highlightedIndex}`);
    else this.$input.removeAttribute("aria-activedescendant");

    if (this.#displayState.resetPosition) {
      this.#displayState.resetPosition = false;
      this.#displayState.position = AutocompleteDomModule.getRelativePosition(this.$input, this.$resultList);
      AutocompleteDomModule.updateStyle(this.$formRoot, this.$resultList, this.#displayState);
    }

    AutocompleteDomModule.scrollItemInView(this.$resultList, this.#highlightedIndex);
  }

  // ***** INTERACTIONS *****
  /** Met à jour la liste des résultats après une saisie utilisateur, ou après une pause de l'utilisateur si un debounce est renseigné */
  private readonly _handleInput = () => {
    if (this.#noUpdate) {
      // Quand l'évent est envoyé par le webcomposant lui-même, ne fait rien pour éviter les boucles de rendus
      this.#noUpdate = false;
    } else {
      clearTimeout(this.#debounceInstance);
      if (this.#debounce) {
        this.#debounceInstance = setTimeout(() => this._updateItems(), this.#debounce);
      } else {
        this._updateItems();
      }
    }
  };

  /**
   * Gère les comportements claviers pour l'accessibilité
   * @param event Evènement clavier
   */
  private readonly _handleKeyDown = (event: KeyboardEvent) => {
    const key = event.key;

    switch (key) {
      case "ArrowUp":
      case "ArrowDown":
        event.preventDefault();
        this._handleArrows(key);
        break;

      // Valide la sélection en cours s'il y en a une
      case "Tab":
        this._selectItem();
        break;

      case "Enter":
        this._handleEnter(event);
        break;

      // Supprime la saisie du champ et ferme la popup
      case "Escape":
        this._setInputValue();
        break;

      default:
        break;
    }
  };

  /** Au focus sur le champ, affiche la liste des résultats quand une recherche était déjà en cours */
  private readonly _handleFocus = () => {
    this._updateItems();
  };

  /** Quand le focus quitte le champ, ferme la popup */
  private readonly _handleBlur = () => {
    this._hide();
  };

  // The mousedown event fires before the blur event. Calling preventDefault() when
  // the results list is clicked will prevent it from taking focus, firing the
  // blur event on the input element, and closing the results list before click fires.
  private readonly _handleResultMouseDown = (event: Event) => {
    event.preventDefault();
  };

  /**
   * Au click sur un élément de la liste, sélectionne le résultat clické
   * @param event Evènement du click
   */
  private readonly _handleResultClick = (event: MouseEvent) => {
    const target = event.target as HTMLElement;
    const selectedItem = target.closest("[data-index]") as HTMLElement;
    if (selectedItem) {
      this.#highlightedIndex = Number.parseInt(selectedItem.dataset["index"]!, 10);
      this._selectItem();
    }
  };

  /**
   * Au click en-dehors du conteneur champ + liste + boutons + messages, ferme la liste.
   * @param event Evènement de click
   */
  private readonly _handleDocumentClick = (event: MouseEvent) => {
    if (event.target && !this.$formRoot.contains(event.target as Node)) {
      this._hide();
    }
  };

  /** Au click sur le bouton croix, réinitialise le champ */
  private readonly _handleResetBtn = () => {
    this.$input.value = "";
    this.$input.focus();
  };

  /**
   * Change l'élément sélectionné à l'appui sur une touche fléchée.
   * Permet de boucler entre les éléments.
   * @param direction Direction de la touche flèche utilisée
   */
  private _handleArrows(direction: "ArrowUp" | "ArrowDown") {
    const highlightedIndex = direction === "ArrowUp" ? this.#highlightedIndex - 1 : this.#highlightedIndex + 1;

    // Loop selectedIndex back to first or last result if out of bounds
    const itemsLength = this.#items.length;
    this.#highlightedIndex = ((highlightedIndex % itemsLength) + itemsLength) % itemsLength;

    // Update results and aria attributes
    this._handleUpdate();
  }

  /**
   * Sélectionne l'élément survolé.
   * @param event Evènement clavier à la touche entrée
   */
  private _handleEnter(event: KeyboardEvent) {
    this._selectItem();
    event.preventDefault();
  }
}

if (!globalThis.customElements.get("ft-autocomplete")) globalThis.customElements.define("ft-autocomplete", FTAutocomplete);
