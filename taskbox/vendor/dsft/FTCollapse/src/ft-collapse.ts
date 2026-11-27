/** Objet de configuration d'un webcomposant FTCollapse */
export interface FTCollapseConfig {
  /** Vrai si le collapse est ouvert, faux sinon */
  open?: boolean;
  /** Texte du bouton quand le contenu est dans l'état inverse de l'état initial */
  alternativeTxt?: string;
}

/** Noms des slots disponibles pour FTCollapse */
export type FTCollapseSlots = "up-content" | "bottom-content" | "trigger";

export class FTCollapse extends HTMLElement {
  // Références HTML
  /** Bouton qui affiche / cache le contenu */
  $trigger?: HTMLButtonElement | null;
  /** Span contenant le texte du bouton qui affiche / cache le contenu */
  $triggerContent?: HTMLSpanElement | null;
  /** Tableau des éléments cachés par le collapse */
  $hiddenElements: HTMLElement[] = [];

  // Variables internes
  #htmlConnected = false;
  /** Permet d'afficher / cacher le contenu */
  #open = false;
  /** Texte du bouton quand le contenu est dans l'état inverse de l'état initial */
  #alternativeTxt?: string;

  /** Durée de l'animation en ms */
  _animationDuration = 250;
  /** Vrai si l'animation est en cours, faux sinon */
  _toggleInProgress = false;
  /** Nom du slot pour du contenu en haut du bouton */
  _upContentSlotName = "up-content";
  /** Nom du slot pour du contenu en bas du bouton */
  _bottomContentSlotName = "bottom-content";
  /** Nom du slot contenant le bouton */
  _triggerSlotName = "trigger";
  /** Nom du slot utilisé pour le contenu */
  _currentContentSlotName?: string;
  /** Texte d'origine du bouton */
  _originalTxt?: string;
  /** Vrai s'il faut cacher le contenu, faux sinon */
  _hideContent = true;
  /** Identifiant du contenu à cacher */
  _id?: string;

  /** Configuration initiale */
  #initConfig = {};

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  /** Enregistre les attributs obervables = paramètres du composant */
  static get observedAttributes() {
    return ["data-alternative-text", "open"];
  }

  /** Initialisation des références HTML et des évènements + initialisation du HTML */
  connectedCallback() {
    this._generateId();
    this._initSlots = this._initSlots.bind(this);
    this._toggleOpen = this._toggleOpen.bind(this);
    this.shadowRoot!.addEventListener("slotchange", this._initSlots);

    // Si le composant est ouvert par défaut, on met à jour l'état interne en conséquence
    if (this.hasAttribute("open") && this.getAttribute("open") !== "false") this.#open = true;

    [...this.querySelectorAll("[slot]")]
      .filter((el) => el.getAttribute("slot") !== this._triggerSlotName)
      .forEach((slot) => {
        slot.setAttribute("style", `overflow: hidden; transition : height ${this._getAnimationDuration()}ms ease-out`);
      });

    // Permet l'initialisation du composant avec les valeurs renseignées avant l'instanciation du DOM (config initiale).
    this.#htmlConnected = true;
    for (const key in this.#initConfig) {
      // @ts-ignore
      this[key] = this.#initConfig[key];
    }
  }

  /** Suppression des évènements quand le composant est détruit, tous les évènements doivent être supprimés. */
  disconnectedCallback() {
    this.$trigger?.removeEventListener("click", this._toggleOpen);
    this.shadowRoot!.removeEventListener("slotchange", this._initSlots);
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
    if (oldValue === newValue) return;
    const nameToProperty = {
      open: "open",
      "data-alternative-text": "alternativeTxt",
    };
    // @ts-ignore
    const propertyName = nameToProperty[name];
    // @ts-ignore
    if (this.#htmlConnected) this[propertyName] = newValue;
    // @ts-ignore
    else this.#initConfig[propertyName] = newValue;
  }

  // ***** PARAMETRES *****
  /**
   * Permet d'afficher / cacher le contenu
   * @param {string} value - Valeur passée au paramètre du composant.
   */
  set open(value: string) {
    let newValue: boolean;

    if (value) {
      // Si une valeur est renseignée via la propriété, exemple ftCollapse.open = "true"
      newValue = value !== "false";
    } else {
      // Si l'attribut est présent et est à tout sauf "false", on considère que le composant doit être ouvert
      newValue = !!(this.hasAttribute("open") && this.getAttribute("open") !== "false");
    }

    // On n'effectue une action que si l'état interne diffère de la valeur renseignée
    if (newValue !== this.#open) this._toggleHide();
  }
  get open(): boolean {
    return this.#open;
  }

  /**
   * Texte du bouton quand le contenu est dans l'état inverse de l'état initial
   * @param {string} value - Valeur passée au paramètre du composant.
   */
  set alternativeTxt(value: string) {
    this.#alternativeTxt = value;
  }
  get alternativeTxt(): string {
    return this.#alternativeTxt || "";
  }

  // ***** FONCTIONS PRIVEES *****
  /**
   * Quand le contenu d'un slot change, initialise l'élément selon le nom du slot modifié
   * @param event Evènement de changement de contenu d'un slot
   */
  _initSlots(event: any) {
    switch (event.target.name) {
      case this._upContentSlotName:
        this._initContent(this._upContentSlotName);
        break;
      case this._bottomContentSlotName:
        this._initContent(this._bottomContentSlotName);
        break;
      case this._triggerSlotName:
        this._initTrigger();
        break;
    }
  }

  /**
   * Initialise le contenu avec un identifiant unique, et vérifie que deux slots de contenu n'ont pas été renseignés
   * @param slotName Nom du slot
   */
  _initContent(slotName: string) {
    const $slotContent = this._getSlotAssignedElement(slotName);

    if ($slotContent.length) {
      if (this._currentContentSlotName && this._currentContentSlotName !== slotName) {
        throw new Error("FTCollapse : Vous ne pouvez pas passer à la fois le slot up-content et bottom-content.");
      }

      this._currentContentSlotName = slotName;
      this._getHiddenElements($slotContent);
      this.$hiddenElements[0].hidden = !this.#open;

      // Quand c'est le slot du dessus qui est renseigné, on doit pouvoir mettre le focus dessus
      if (slotName === this._upContentSlotName) this.$hiddenElements[0].setAttribute("tabindex", "-1");

      if (!this.$hiddenElements[0].hasAttribute("id") && this._id) {
        this.$hiddenElements[0].setAttribute("id", this._id);
      }
    }
  }

  /** Initialise l'élément qui permet d'afficher / cacher le contenu avec les bons attributs d'accessibilité */
  _initTrigger() {
    const $trigger = this._getSlotAssignedElement(this._triggerSlotName);
    if ($trigger?.length && $trigger[0].querySelector("button")) {
      this.$trigger = $trigger[0].querySelector("button");
    }

    if (this.$trigger) {
      // Quand le texte change, on ne rajoute pas le pattern collapse
      if (this.#alternativeTxt) {
        this.$triggerContent = this.$trigger.querySelector(".btn-content");
        this._originalTxt = this.$triggerContent?.textContent || "";
      } else {
        if (this._id) this.$trigger.setAttribute("aria-controls", this._id);
        this.$trigger.setAttribute("aria-expanded", this.#open.toString());
      }

      this.$trigger.addEventListener("click", this._toggleOpen);
    }
  }

  /** Alterne entre l'ouverture et la fermeture du dropdown */
  _toggleHide() {
    // On verrouille le toggle tant que l'animation n'est pas terminée
    this._toggleInProgress = true;
    this.#open = !this.#open;
    this._hideContent = !this.#open;
    const $slotContent = this._getSlotAssignedElement(this._currentContentSlotName!)[0] as HTMLElement;

    // On calcule la hauteur actuelle
    const currentHeight = $slotContent.getBoundingClientRect().height;
    // On inverse l'état caché
    this.$hiddenElements.forEach((element) => {
      element.hidden = this._hideContent;
    });
    // On calcul la hauteur cible
    const newHeight = $slotContent.getBoundingClientRect().height;
    // On rétabli l'état caché actuel
    this.$hiddenElements.forEach((element) => {
      element.hidden = !this._hideContent;
    });
    // On applique la hauteur hauteur actuelle en style
    $slotContent.style.height = `${currentHeight}px`;

    let handledHiddenElements = false;
    // Pour que l'animation fonctionne, il faut ruser avec un faux settimeout
    // laissant le temps au navigateur de prendre en compte le changement de hauteur
    setTimeout(() => {
      // On applique la hauteur cible pour déclencher l'animation
      $slotContent.style.height = `${newHeight}px`;
      // Si on est en train de déplier le collapse, on inverse l'état des élément de suite
      if (!this._hideContent) {
        this.$hiddenElements.forEach((element) => {
          element.hidden = this._hideContent;
        });
        handledHiddenElements = true;
      }
    }, 0);

    // On attend la fin de l'animation
    // @NOTE:
    // Idéalement, on s'appuierait sur l'élément "transitionend" avec l'option "once"
    // Mais on ne sait pas comment écrire un test qui attend cet événement.
    // On sait pas contre comment manipuler les setTimeout dans les tests :)
    setTimeout(() => {
      // On passe le style à auto
      // pour que la prochaine mesure de la hauteur soit correcte
      $slotContent.style.removeProperty("height");

      if (this.#open) this.setAttribute("open", "");
      else this.removeAttribute("open");

      // Si on était sur une ouverture de collapse, on peut maintenant inverser l'état caché
      if (!handledHiddenElements) {
        this.$hiddenElements.forEach((element) => {
          element.hidden = this._hideContent;
        });
      }
      if (this.$trigger) {
        if (this.#alternativeTxt) {
          if (this.$triggerContent) this.$triggerContent.textContent = this._hideContent ? this._originalTxt! : this.#alternativeTxt!;
          this.$trigger.classList.toggle("displayed");
        } else {
          this.$trigger.setAttribute("aria-expanded", (!this._hideContent).toString());
        }
      }

      if (!this._hideContent && this._currentContentSlotName === this._upContentSlotName) {
        this.$hiddenElements[0].focus();
      }

      // L'animation est terminée, on déverrouille le toggle
      this._toggleInProgress = false;
    }, this._getAnimationDuration() + 10);
  }

  // ***** INTERACTIONS *****
  /** Au click sur le bouton, ouvre ou ferme le collapse */
  _toggleOpen() {
    // Si un toggle est en cours, on ne fait rien
    if (this._toggleInProgress) {
      return;
    }
    this._toggleHide();
  }

  // ***** UTILS *****
  /**
   * Récupère le contenu d'un slot via son nom
   * @param slotName Nom du slot
   * @returns Contenu du slot
   */
  _getSlotAssignedElement(slotName: string) {
    const $slot = this.shadowRoot!.querySelector(`slot[name=${slotName}]`) as HTMLSlotElement;
    return $slot?.assignedElements();
  }

  /** Génère un identifiant unique au composant */
  _generateId() {
    // La fonction connectedCallback peut être appelée plusieurs fois, mais on ne souhaite qu'un ID
    if (this._id) return;

    let timestamp = Date.now();
    let random = Math.random().toString(36).substring(2, 8);
    this._id = "ft-collapse-" + timestamp + random;
  }

  /**
   * Récupère tous les éléments cachés d'un contenu
   * @param $slotContent Contenu du slot
   */
  _getHiddenElements($slotContent: Element[]) {
    const $content = $slotContent[0].children[0] as HTMLElement;
    const hiddenElements = Array.from($content.querySelectorAll("[hidden]")) as HTMLElement[];
    this.$hiddenElements = hiddenElements.length ? hiddenElements : [$content];
  }

  /**
   * Calcul la durée de l'animation selon les préférences utilisateur
   * @returns Durée de l'animation
   */
  _getAnimationDuration() {
    // L'utilisateur veut-il une animation ?
    if (typeof globalThis.matchMedia === "function" ? globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches : true) {
      return 0;
    } else return this._animationDuration;
  }
}

if (!globalThis.customElements.get("ft-collapse")) globalThis.customElements.define("ft-collapse", FTCollapse);
