import { isInContainer } from "@dsft/ft-utils";

/** Objet de configuration d'un webcomposant FTDropdown */
export interface FTDropdownConfig {
  /** Label visible du bouton */
  label: string;
  /** Permet d'ajouter des classes au bouton en remplacant les précédentes s'il y en avait */
  btnclass?: string;
}

export class FTDropdown extends HTMLElement {
  // Références HTML
  /** Elément HTML du bouton permettant d'afficher / cacher le dropdown */
  $dropdownButton: HTMLButtonElement | null = null;
  /** Elément HTML du contenu du dropdown */
  $dropdownContent: HTMLDivElement | null = null;

  // Variables internes
  #opened = false;
  #htmlConnected = false;
  #label: string = "";
  #btnClass: string = "";

  // Configuration initiale
  #initConfig: FTDropdownConfig = {
    label: "",
    btnclass: "btn-secondary",
  };

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  /** Enregistre les attributs obervables = paramètres du composant */
  static get observedAttributes() {
    return ["label", "btnclass"];
  }

  /** Initialisation des références HTML et des évènements et initialisation du HTML */
  connectedCallback() {
    this._loadCSS();
    this.$dropdownButton = this.shadowRoot!.querySelector(`#dropdown-button`)!;
    this.$dropdownContent = this.shadowRoot!.querySelector(`#dropdown-menu`)!;

    this.$dropdownButton.addEventListener("click", this._onClickBtn);

    // Permet l'initialisation du composant avec les valeurs renseignées avant l'instanciation du DOM (config initiale).
    this.#htmlConnected = true;
    for (const key in this.#initConfig) {
      // @ts-ignore
      this[key] = this.#initConfig[key];
    }
  }

  /** Suppression des évènements quand le composant est détruit, tous les évènements doivent être supprimés. */
  disconnectedCallback() {
    this.$dropdownButton?.removeEventListener("click", this._onClickBtn);
    this.removeEventListener("focusout", this._onFocusout);
    document.removeEventListener("click", this._onClickout);
    document.removeEventListener("keydown", this._onEscape);
  }

  /**
   * Observation des modifications d'attributs.
   *  - Quand la nouvelle valeur est identique à l'ancienne ou vide, ne fait rien
   *  - Quand le composant n'est pas encore connecté au HTML, stock la valeur de l'attribut dans la configuration initiale.
   *  - Quand le composant est connecté au HTML, change le paramètre du même nom que l'attribut.
   * @param {string} name - Nom de l'attribut modifié
   * @param {string} oldValue - Ancienne valeur de l'attribut
   * @param {string} newValue - Nouvelle valeur de l'attribut
   */
  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (oldValue === newValue || !newValue) return;
    // @ts-ignore
    if (this.#htmlConnected) this[name] = newValue;
    // @ts-ignore
    else this.#initConfig[name] = newValue;
  }

  // ***** PARAMETRES *****
  /**
   * Permet d'ajouter des classes au bouton en remplacant les précédentes s'il y en avait.
   * @param {string} value - Nouvelle classe ou ensembles de classes
   */
  set btnclass(value: string) {
    if (this.#btnClass) {
      const oldClass = this.#btnClass.split(" ");
      this.$dropdownButton?.classList.remove(...oldClass);
    }

    this.#btnClass = value;
    const newClass = this.#btnClass.split(" ");
    this.$dropdownButton?.classList.add(...newClass);
  }
  get btnclass(): string {
    return this.#btnClass;
  }

  /**
   * Label visible du bouton.
   * @param {string} value - Nouveau texte visible du bouton
   */
  set label(value: string) {
    this.#label = value;
    if (this.$dropdownButton) this.$dropdownButton.querySelector(".btn-content")!.innerHTML = this.#label;
  }
  get label(): string {
    return this.#label;
  }

  /** Vrai si le dropdown est ouvert, faux sinon */
  get opened(): boolean {
    return this.#opened;
  }

  // ***** FONCTIONS PRIVEES *****
  /**
   * Au focus en-dehors du composant, si le prochain élément n'est pas contenu dans le dropdown : ferme le dropdown.
   * @param event - Evènement de focus
   */
  _onFocusout = (event: FocusEvent) => {
    if (event.relatedTarget) {
      const slot = this.$dropdownContent?.querySelector("slot");
      const focusInSlot = slot?.assignedElements()?.some((el) => el.contains(event.relatedTarget as Node));
      const focusInDropdown = this.$dropdownContent?.parentElement?.contains(event.relatedTarget as Node);

      if (!focusInDropdown && !focusInSlot) this.close();
    }
  };

  /**
   * Au click en dehors du composant, ferme le dropdown.
   * @param event - Evènement de click
   */
  _onClickout = (event: MouseEvent | PointerEvent) => {
    if (this.$dropdownContent) {
      const $element = event.composedPath()[0];
      const $slot = this.$dropdownContent.querySelector("slot")!;
      const clickInSlot = $slot?.assignedElements()?.some((el) => isInContainer(<Element>$element, el));
      const clickInDropdown = isInContainer(<Element>$element, this.$dropdownContent.parentElement || this.$dropdownContent);

      if (!clickInDropdown && !clickInSlot) this.close();
    }
  };

  /**
   * Au click sur le bouton du composant, alterne entre ouvrir et fermer le dropdown.
   * @param event - Evènement de click
   */
  _onClickBtn = (event: MouseEvent | PointerEvent) => {
    if (this.#opened) this.close();
    else this.show();
  };

  /**
   * A la touche "échappe" ferme le dropdown et positionne le focus sur le bouton
   * @param event Evènement clavier
   */
  _onEscape = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      this.close();
      this.$dropdownButton?.focus();
    }
  };

  // ***** API *****
  /** Ferme le dropdown */
  close() {
    document.removeEventListener("click", this._onClickout);
    document.removeEventListener("keydown", this._onEscape);
    this.removeEventListener("focusout", this._onFocusout);
    this.#opened = false;
    this.$dropdownContent?.classList.remove("show");
    this.$dropdownButton?.setAttribute("aria-expanded", this.#opened.toString());

    const event = new CustomEvent("ft-dropdown-close", { bubbles: true, composed: true, cancelable: true });
    this.dispatchEvent(event);
  }

  /** Ouvre le dropdown */
  show() {
    this.#opened = true;
    this.$dropdownContent?.classList.add("show");
    this.$dropdownButton?.setAttribute("aria-expanded", this.#opened.toString());
    this.addEventListener("focusout", this._onFocusout);
    document.addEventListener("click", this._onClickout);
    document.addEventListener("keydown", this._onEscape);

    const event = new CustomEvent("ft-dropdown-show", { bubbles: true, composed: true, cancelable: true });
    this.dispatchEvent(event);
  }

  // ***** UTILS *****
  /** Ajoute les thèmes CSS du CDN Studio */
  /* istanbul ignore next */
  _loadCSS() {
    this.hidden = true; // Prevents FOUC
    this.classList.add("loading");

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `%CDN_URL%/studio/design-system/css/styles.css`;
    link.onload = (() => {
      this.hidden = false;
      this.classList.remove("loading");
    }).bind(this);

    this.shadowRoot!.prepend(link);
  }
}

if (!window.customElements.get("ft-dropdown")) window.customElements.define("ft-dropdown", FTDropdown);
