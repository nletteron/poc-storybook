import { FTElement } from "@dsft/ft-element";
import { checkBoolean, checkEnum, checkJSON, deprecate } from "@dsft/ft-utils";
import { htmlTemplate } from "./templates/ft-modal.html";
import { FTModalSizeClass, FTModalSizeClassKey } from "./ft-modal.model";

let w = globalThis as any;
if (w["ftModal"] === undefined) {
  w["ftModal"] = {
    handleModalToggle: (event: MouseEvent) => {
      // Avec le composedPath on récupère l'élément même dans un ShadowRoot
      const target = event.composedPath()[0] as HTMLElement;

      let modalID;
      let $trigger: HTMLElement | null;

      // Support de l'ancien nom d'attribut pour l'instant
      $trigger = target.closest("[data-toggle-modal]");
      if ($trigger) {
        modalID = $trigger.dataset["toggleModal"];
        deprecate(
          FTModal.NAME,
          "Utilisation de l'attribut 'data-toggle-modal' pour lier un bouton et une modale",
          "Utiliser l'attribut 'data-ft-modal-toggle'",
          new Date(2025, 5, 20),
        );
      } else {
        $trigger = target.closest("[data-ft-modal-toggle]");
        modalID = $trigger?.dataset["ftModalToggle"];
      }

      if ($trigger && modalID) {
        const $root = $trigger.getRootNode() as Document | ShadowRoot;
        let linkedModal = $root.querySelector(`#${modalID}`) as FTModal;
        if (!linkedModal) linkedModal = document.getElementById(modalID) as FTModal;
        if (linkedModal) linkedModal.show();
        else {
          console.warn(
            `FTModal - Aucun élément avec l'id ${modalID} spécifié par l'attribut "data-ft-modal-toggle" n'existe dans la page ou le ShadowRoot.`,
          );
        }
      }
    },
  };

  // On ajoute l'écouteur d'événements au document
  // pour ouvrir les modales liées aux boutons dans la page
  document.addEventListener("click", w["ftModal"].handleModalToggle);
  /** Note : on le fait ici pour être sûr qu'il ne sera ajouté qu'une seule fois même si FTModal et FTModalSide sont chargés dans la même page. */
}

/** Objet de configuration d'un webcomposant FTModal */
export interface FTModalConfig {
  /** Identifiant de la modale */
  id?: string;
  /** Configuration des boutons de la modale */
  configuration?: FTModalButtonConfig;
  /** Taille de la modale */
  size?: FTModalSize;
  /** Si vrai, la modale ne se ferme pas quand l'utilisateur click sur le fond grisé */
  staticBackdrop?: boolean;
}

/** Objet de configuration des boutons de la modale */
export interface FTModalButtonConfig {
  /** Texte du bouton pour valider la modale */
  acceptBtnTxt?: string;
  /** Texte du bouton pour fermer la modale */
  closeBtnTxt?: string;
  /** Cache le bouton de fermeture si true */
  hideCloseBtn?: boolean;
  /** Cache le bouton de validation si true */
  hideAcceptBtn?: boolean;
}

/** Tailles disponibles pour la modale */
export type FTModalSize = "sm" | "lg" | "xl" | "default";

/** Evènements envoyés par le webcomposant FTModal */
export type FTModalEvents =
  | "ft-modal-show"
  | "ft-modal-shown"
  | "ft-modal-hide"
  | "ft-modal-hide-prevented"
  | "ft-modal-hidden"
  | "ft-modal-dismissed"
  | "ft-modal-dismissed-prevented"
  | "ft-modal-accepted"
  | "ft-modal-accepted-prevented";

export class FTModal extends FTElement {
  // Variables internes
  /** Nom du webcomposant affiché dans les logs */
  static readonly NAME = "FTModal";
  static readonly DEFAULT_SIZE: FTModalSize = "default";
  static readonly DEFAULT_STATIC_BACKDROP = true;
  static readonly DEFAULT_CONFIG: FTModalButtonConfig = {
    hideAcceptBtn: false,
    hideCloseBtn: false,
  };

  // Références HTML
  /** Elément HTML contenant la dialog */
  $dialog!: HTMLDialogElement;
  /** Elément HTML représentant l'entièreté du contenu visuel de la modale */
  $modalElement!: HTMLElement;
  /** Elément HTML du bouton de fermeture */
  $closeButton!: HTMLButtonElement;
  /** Elément HTML du bouton d'acceptation */
  $acceptButton!: HTMLButtonElement;
  /** Bouton croix de fermeture */
  $crossButton!: HTMLButtonElement;

  // Variables internes
  /** Configuration des boutons de la modale */
  #configuration: FTModalButtonConfig = FTModal.DEFAULT_CONFIG;
  /** Taille de la modale */
  #size: FTModalSize = FTModal.DEFAULT_SIZE;
  /** Si vrai, la modale ne se ferme pas quand l'utilisateur click sur le fond grisé */
  #staticBackdrop = FTModal.DEFAULT_STATIC_BACKDROP;

  /** Ensemble des classes de tailles possibles pour la modale */
  _widths: FTModalSizeClass = {
    sm: "modal-sm",
    lg: "modal-lg",
    xl: "modal-xl",
  };
  /** Valeur de la propriété de style overflow sur l'élément body à l'ouverture de la modale */
  _overflowOnClose: string | null = null;

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super(htmlTemplate);
    this._initHTMLRefs();
    this._initEvents();
  }

  protected override _initHTMLRefs(): void {
    this.$dialog = this.shadowRoot!.querySelector("dialog")!;
    this.$modalElement = this.shadowRoot!.querySelector("#ftmodal")!;
    this.$closeButton = this.shadowRoot!.querySelector("#ftmodal-close")!;
    this.$acceptButton = this.shadowRoot!.querySelector("#ftmodal-accept")!;
    this.$crossButton = this.shadowRoot!.querySelector("#ftmodal-cross")!;
  }

  protected override _initEvents(): void {
    // Aucun évènement à initialiser au démarrage
  }
  protected override _init() {
    // Aucune manipulation du DOM à effectuer au démarrage
  }

  override disconnectedCallback() {
    // @ts-ignore
    this.shadowRoot!.removeEventListener("click", this._onClickModal);
    this.$dialog.removeEventListener("mousedown", this._backdropClickHandler);
    document.removeEventListener("keydown", this._escHandler);
  }

  // ***** PARAMETRES *****
  static override get observedAttributes() {
    return ["configuration", "size", "static-backdrop"];
  }

  protected override _attributesActions(name: string, oldValue: string | null, newValue: string | null): void {
    switch (name) {
      case "size":
        this.#size = checkEnum(newValue, FTModal.NAME, "size", ["sm", "lg", "xl", "default"], "default");
        this._sizeChanged();
        break;

      case "static-backdrop":
        this.#staticBackdrop = checkBoolean(newValue, FTModal.NAME, "static-backdrop", true);
        if (this.#staticBackdrop) this.$dialog.removeEventListener("mousedown", this._backdropClickHandler);
        else this.$dialog.addEventListener("mousedown", this._backdropClickHandler);
        break;

      case "configuration":
        // Suppression de l'attribut quand c'est un json pour éviter de voir les données dans le HTML, donc pas de prise en compte quand l'attribut est supprimé
        if (newValue !== null) {
          this.#configuration = checkJSON(newValue, FTModal.NAME, "configuration", FTModal.DEFAULT_CONFIG);
          this.removeAttribute("configuration");
          this._configChanged();
        }
        break;
    }
  }

  get configuration(): FTModalButtonConfig {
    return this.#configuration;
  }
  /** Objet de configuration des boutons la modale */
  set configuration(value: unknown) {
    // Dans le cas d'une valeur en JSON, on ne peut pas utiliser setAttribute car cela mettrait la valeur dans le HTML
    // Comme on supprime l'attribut à la fin dans tous les cas, on passe directement par la propriété
    this.#configuration = checkJSON(value, FTModal.NAME, "configuration", FTModal.DEFAULT_CONFIG);
    this._configChanged();
  }

  get size(): FTModalSize {
    return this.#size;
  }
  /** Taille de la modale */
  set size(value: unknown) {
    this._propertyToAttribute("size", value);
  }

  get staticBackdrop(): boolean {
    return this.#staticBackdrop;
  }
  /** Si vrai, la modale ne se ferme pas quand l'utilisateur click sur le fond grisé */
  set staticBackdrop(value: unknown) {
    this._propertyToAttribute("static-backdrop", value);
  }

  // ***** FONCTIONS PRIVEES *****
  get _cssLoaded(): boolean {
    // La modale est cachée par défaut mais certains projets l'ouvre dès l'arrivée sur la page
    if (this.$dialog) return globalThis.getComputedStyle(this.$dialog).boxSizing === "border-box";
    else return false;
  }

  /** Applique les différents paramètres de l'objets de configuration : textes et affichage des boutons d'action */
  _configChanged() {
    if (this.#configuration.closeBtnTxt) {
      const $btnCtnt = this.$closeButton.querySelector(".btn-content");
      if ($btnCtnt) $btnCtnt.innerHTML = this.#configuration.closeBtnTxt;
    }
    if (this.#configuration.acceptBtnTxt) {
      const $btnCtnt = this.$acceptButton.querySelector(".btn-content");
      if ($btnCtnt) $btnCtnt.innerHTML = this.#configuration.acceptBtnTxt;
    }

    if (this.#configuration.hideCloseBtn) {
      this.$closeButton.hidden = true;
    } else {
      this.$closeButton.removeAttribute("hidden");
    }

    if (this.#configuration.hideAcceptBtn) {
      this.$acceptButton.hidden = true;
    } else {
      this.$acceptButton.removeAttribute("hidden");
    }

    if (this.#configuration.hideCloseBtn && this.#configuration.hideAcceptBtn) this.$closeButton.parentElement!.hidden = true;
    if (!this.#configuration.hideCloseBtn || !this.#configuration.hideAcceptBtn) this.$closeButton.parentElement!.removeAttribute("hidden");
  }

  /** Modifie la classe de taille de la modale */
  _sizeChanged() {
    this._resetSize();
    if (this.#size && this.#size !== "default") {
      this.$modalElement.classList.add(this._widths[this.#size]);
    }
  }

  /** Supprime les classes de taille de la modale */
  _resetSize() {
    Object.keys(this._widths).forEach((size) => {
      this.$modalElement.classList.remove(this._widths[size as FTModalSizeClassKey]);
    });
  }

  /** Empêche le scroll sur le corps de page quand la modale est ouverte */
  _freezeBody() {
    // On ajoute overflow hidden
    if (document.body.style.overflow) {
      // On fait un backup de l'overflow actuel
      this._overflowOnClose = document.body.style.overflow;
    }
    document.body.style.overflow = "hidden";
  }

  /** Remet le scroll sur le corps de page quand la modale est fermée */
  _unfreezeBody() {
    // On rétabli la valeur précédente si nécessaire
    if (this._overflowOnClose) {
      // On fait un backup de l'overflow actuel
      document.body.style.overflow = this._overflowOnClose;
      this._overflowOnClose = null;
    }
    // Sinon on retire la clé
    else {
      document.body.style.removeProperty("overflow");
    }
  }

  /**
   * Emet l'évènement correspondant (ouverture, fermeture, ...)
   * @param  name Nom de l'évènement à transmettre
   * @emits Evènement du nom renseigné
   */
  _emitModalEvent(name: FTModalEvents): CustomEvent {
    const e = new CustomEvent(name, { bubbles: true, composed: true, cancelable: true, detail: { id: this.id } });
    this.dispatchEvent(e);
    return e;
  }

  /**
   * Lors de la demande de refus de la modale, envoie un évènement annulable.
   * Si l'évènement n'est pas annulé, ferme la modale.
   * @param event Evènement reçu (clavier ou souris)
   */
  private _dismissModal(event: Event): void {
    const e = this._emitModalEvent("ft-modal-dismissed");
    if (e.defaultPrevented) {
      this._emitModalEvent("ft-modal-dismissed-prevented");
    } else {
      this.hide();
      event.stopPropagation();
    }
  }

  /**
   * Lors de la demande d'acceptation de la modale, envoie un évènement annulable.
   * Si l'évènement n'est pas annulé, ferme la modale.
   * @param event Evènement reçu (clavier ou souris)
   */
  private _acceptModal(event: Event): void {
    const e = this._emitModalEvent("ft-modal-accepted");
    if (e.defaultPrevented) {
      this._emitModalEvent("ft-modal-accepted-prevented");
    } else {
      this.hide();
      event.stopPropagation();
    }
  }

  // ***** INTERACTIONS *****
  /**
   * Au click sur la modale, récupère quel élément a été cliqué et cache la modale selon le bouton.
   * @param {MouseEvent} event Evènement du click
   */
  _onClickModal = (event: MouseEvent) => {
    const target = event.target as HTMLElement;
    const dismissed = target.closest('[data-dismiss="modal"]'); // Recherche l'élément avec data-dismiss="modal"
    const accepted = target.closest('[data-accept="modal"]'); // Recherche l'élément avec data-dismiss="modal"

    if (dismissed) this._dismissModal(event);
    else if (accepted) this._acceptModal(event);
  };

  /**
   * À l'appui sur la touche escape, envoie l'ordre de refuser la modale
   * @param {KeyboardEvent} event
   */
  _escHandler = (event: KeyboardEvent) => {
    if (event.key === "Escape") this._dismissModal(event);
  };

  /**
   * Gestion de l'événement 'cancel' déclenché par le <dialog> lorsque la touche Esc est appuyée
   * @param {Event} event
   */
  _cancelHandler = (event: Event) => {
    event.preventDefault(); // Empêche la fermeture automatique du dialog sur "Escape"
  };

  /**
   * Au clic sur le backdrop, ferme la modale
   * @param {MouseEvent} event
   */
  _backdropClickHandler = (event: MouseEvent) => {
    if (event.target === this.$dialog) {
      const dialogSize = this.$dialog.getBoundingClientRect();
      // Vérifie si le clic a eu lieu en dehors du contenu du dialog (donc sur le backdrop)
      if (
        event.clientX < dialogSize.left ||
        event.clientX > dialogSize.right ||
        event.clientY > dialogSize.top ||
        event.clientY < dialogSize.bottom
      ) {
        this.hide();
      }
    }
  };

  // ***** API *****
  /** Affiche la modale, fige le scroll et ajoute l'écoute du click */
  show(): CustomEvent {
    const ftModalShowEvent = this._emitModalEvent("ft-modal-show");
    if (ftModalShowEvent.defaultPrevented) {
      return ftModalShowEvent;
    }
    this.$dialog.inert = false;
    this.$dialog.showModal();
    this._freezeBody();
    this.$crossButton.focus();

    // @ts-ignore
    this.shadowRoot!.addEventListener("click", this._onClickModal);

    // Ajout de l'écouteur pour l'événement cancel
    this.$dialog.addEventListener("cancel", this._cancelHandler);

    // @ts-ignore
    document.addEventListener("keydown", this._escHandler);
    return this._emitModalEvent("ft-modal-shown");
  }

  /** Cache la modale avec une animation, réactive le scroll et supprime l'écoute du click */
  hide(): CustomEvent | void {
    const ftModalHideEvent = this._emitModalEvent("ft-modal-hide");
    // Si la fermeture est annulée
    if (ftModalHideEvent.defaultPrevented) {
      this._emitModalEvent("ft-modal-hide-prevented");
      return;
    }

    this._unfreezeBody();

    // Si l'utilisateur ne veut pas d'animation, on désactive le setTimeout permettant l'animation
    const animationTiming =
      typeof globalThis.matchMedia === "function" && globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 400;
    this.$dialog.classList.add("closing");

    // @ts-ignore
    this.shadowRoot!.removeEventListener("click", this._onClickModal);

    setTimeout(() => {
      this.$dialog.close();
      this.$dialog.classList.remove("closing");
      this.$dialog.inert = true;

      // @ts-ignore
      // Suppression de l'écouteur pour la touche "Esc"
      document.removeEventListener("keydown", this._escHandler);
      this.$dialog.removeEventListener("cancel", this._cancelHandler);
      this._emitModalEvent("ft-modal-hidden");
    }, animationTiming);
  }
}

if (!globalThis.customElements.get("ft-modal")) globalThis.customElements.define("ft-modal", FTModal);
