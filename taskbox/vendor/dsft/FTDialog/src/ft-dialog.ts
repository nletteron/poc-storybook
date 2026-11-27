import { FTElement } from "@dsft/ft-element";
import { checkBoolean, checkEnum } from "@dsft/ft-utils";
import { htmlTemplate } from "./templates/ft-dialog.html";
import { centeredStyleSheet, sharedStyleSheet, sideStyleSheet } from "./templates/ft-dialog.css";

/** Objet de configuration d'un webcomposant FTDialog */
export interface FTDialogConfig {
  /** Type de la modale : au centre ou sur le côté comme un volet */
  type?: FTDialogType;
  /** Vrai pour afficher la modale, faux sinon */
  opened?: boolean;
  /** Si vrai, la modale ne se ferme pas quand l'utilisateur click sur le fond grisé */
  staticBackdrop?: boolean;
}

/** Evènements envoyés par le webcomposant FTDialog */
export type FTDialogEvents =
  | "ft-dialog-show"
  | "ft-dialog-shown"
  | "ft-dialog-hide"
  | "ft-dialog-hidden"
  | "ft-dialog-dismissed"
  | "ft-dialog-accepted";

/** Valeurs possibles pour la propriété type de FTDialog */
export type FTDialogType = "center" | "side";

/** Noms des slots disponibles pour FTDialog */
export type FTDialogSlots = "header" | "footer";

export class FTDialog extends FTElement {
  // ***** VARIABLES *****
  // Constantes
  /** Nom du webcomposant affiché dans les logs */
  static readonly NAME = "FTDialog";
  static readonly DEFAULT_OPEN = false;
  static readonly DEFAULT_STATIC_BACKDROP = true;
  static readonly DEFAULT_TYPE: FTDialogType = "center";

  // Références HTML
  /** Elément HTML contenant la dialog */
  $dialog!: HTMLDialogElement;
  /** Elément HTML contenant le bouton croix de fermeture */
  $crossButton!: HTMLButtonElement;
  /** Elément HTML représentant l'entièreté du contenu visuel de la modale */
  $dialogDocument!: HTMLElement;
  /** Slot du footer */
  $footerSlot!: HTMLSlotElement;
  /** Elément footer */
  $footer!: HTMLElement;

  // Variables internes
  /** Vrai pour afficher la modale, faux sinon */
  #opened: boolean = FTDialog.DEFAULT_OPEN;
  /** Si vrai, la modale ne se ferme pas quand l'utilisateur click sur le fond grisé */
  #staticBackdrop = FTDialog.DEFAULT_STATIC_BACKDROP;
  /** Type de la modale : au centre ou sur le côté comme un volet */
  #type = FTDialog.DEFAULT_TYPE;

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super(htmlTemplate);
    this._initHTMLRefs();
    this._initEvents();
    this.shadowRoot!.adoptedStyleSheets = [sharedStyleSheet, centeredStyleSheet];

    (globalThis as any)["dynatrace"]?.sendEvent({
      duration: 50,
      "event_properties.webcomponent": FTDialog.NAME,
      "event_properties.url": globalThis.location.href,
      "event_properties.type": "usage",
    });
  }

  protected override _initHTMLRefs(): void {
    this.$dialog = this.shadowRoot!.querySelector("dialog")!;
    this.$dialogDocument = this.shadowRoot!.querySelector(".modal-dialog")!;
    this.$footerSlot = this.shadowRoot!.querySelector('slot[name="footer"]')!;
    this.$footer = this.shadowRoot!.querySelector("footer")!;
    this.$crossButton = this.shadowRoot!.querySelector("#ftmodal-cross")!;
  }

  protected override _initEvents(): void {
    // Aucun évènement à initialiser au démarrage
  }

  protected override _init() {
    this._manageFooterVisibility();
  }

  override disconnectedCallback() {
    this.$footerSlot.removeEventListener("slotchange", this._onSlotFooterChange);
    this.$dialog.removeEventListener("cancel", this._cancelHandler);
    this.$dialog.removeEventListener("mousedown", this._backdropClickHandler);
    this.removeEventListener("click", this._dismissHandler);
    document.removeEventListener("keydown", this._escHandler);

    // En cas de "suppression sauvage" de la modale, permet de rétablir le scroll et supprimer aux lecteurs d'écrans
    this._removeDialogLayer();
    this.$dialog.inert = true;
  }

  // ***** PARAMETRES *****
  static override get observedAttributes() {
    return ["open", "static-backdrop", "type"];
  }

  protected override _attributesActions(name: string, oldValue: string | null, newValue: string | null): void {
    switch (name) {
      case "type":
        this.#type = checkEnum(newValue, FTDialog.NAME, "type", ["center", "side"], "center");
        this._typeChanged();
        break;

      case "static-backdrop":
        this.#staticBackdrop = checkBoolean(newValue, FTDialog.NAME, "static-backdrop", true);
        if (this.#staticBackdrop) this.$dialog.removeEventListener("mousedown", this._backdropClickHandler);
        else this.$dialog.addEventListener("mousedown", this._backdropClickHandler);
        break;

      // Cas pour un attribut dont la présence ou l'absence donne la valeur
      case "open":
        // Tant qu'une valeur est passée, un attribut ternaire est considéré true
        if (newValue === null) this.#opened = false;
        else this.#opened = true;

        if (this.opened) this._open();
        else this._close();
        break;
    }
  }

  /** Vrai pour afficher la modale, faux sinon */
  set opened(value: unknown) {
    this._propertyToAttribute("open", value, true);
  }
  get opened(): boolean {
    return this.#opened;
  }

  get type(): FTDialogType {
    return this.#type;
  }
  /** Type de la modale : au centre ou sur le côté comme un volet */
  set type(value: unknown) {
    this._propertyToAttribute("type", value);
  }

  get staticBackdrop(): boolean {
    return this.#staticBackdrop;
  }
  /** Si vrai, la modale ne se ferme pas quand l'utilisateur click sur le fond grisé */
  set staticBackdrop(value: unknown) {
    this._propertyToAttribute("static-backdrop", value);
  }

  // ***** API *****
  /** Affiche la modale */
  public open() {
    const event = this._emitDialogEvent("ft-dialog-show");
    if (!event.defaultPrevented) this.opened = true;
  }

  /** Ferme la modale */
  public close() {
    const event = this._emitDialogEvent("ft-dialog-hide");
    if (!event.defaultPrevented) this.opened = false;
  }

  // ***** FONCTIONS PRIVEES *****
  get _cssLoaded(): boolean {
    return globalThis.getComputedStyle(this.shadowRoot!.querySelector(".modal-content")!).getPropertyValue("background-color").includes("255");
  }

  /** Quand aucun élément n'est assigné au slot du footer, cache l'élément footer */
  private _manageFooterVisibility() {
    if (this.$footerSlot.assignedElements().length === 0) this.$footer.hidden = true;
    else this.$footer.removeAttribute("hidden");
    this.$footerSlot.addEventListener("slotchange", this._onSlotFooterChange);
  }

  /** Gère l'ouverture de la modale */
  _open() {
    const showEvent = this._emitDialogEvent("ft-dialog-show");

    if (!showEvent.defaultPrevented) {
      this.$dialog.inert = false;
      this.$dialog.showModal();
      this.$crossButton.focus();

      this.addEventListener("click", this._dismissHandler);
      this.$dialog.addEventListener("cancel", this._cancelHandler);
      document.addEventListener("keydown", this._escHandler);

      this._addDialogLayer();
      this._emitDialogEvent("ft-dialog-shown");
    }
  }

  /** Gère la fermeture de la modale */
  _close() {
    const closeEvent = this._emitDialogEvent("ft-dialog-hide");

    if (!closeEvent.defaultPrevented) {
      this._removeDialogLayer();

      this.removeEventListener("click", this._dismissHandler);
      this.$dialog.removeEventListener("cancel", this._cancelHandler);
      document.removeEventListener("keydown", this._escHandler);

      // Si l'utilisateur ne veut pas d'animation, on désactive le setTimeout permettant l'animation
      const animationTiming =
        typeof globalThis.matchMedia === "function" && globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 500;
      this.$dialog.classList.add("closing");
      setTimeout(() => {
        this.$dialog.close();
        this.$dialog.classList.remove("closing");
        this.$dialog.inert = true;

        this._emitDialogEvent("ft-dialog-hidden");
      }, animationTiming);
    }
  }

  /** Quand la type de la modale change, son CSS est modifié en conséquence */
  _typeChanged() {
    if (this.#type === "center") {
      this.shadowRoot!.adoptedStyleSheets = [sharedStyleSheet, centeredStyleSheet];
      this.$dialog.classList.remove("modal-side");
      this.$dialogDocument.classList.remove("modal-dialog-scrollable");
    } else {
      this.shadowRoot!.adoptedStyleSheets = [sideStyleSheet];
      this.$dialog.classList.add("modal-side");
      this.$dialogDocument.classList.add("modal-dialog-scrollable");
    }
  }

  /** Ajoute une modale sur l'écran et empêche le scroll */
  _addDialogLayer() {
    let w = globalThis as any;
    w["ftDialog"].openedDialogs++;
    document.body.classList.add("overflow-hidden");
  }

  /** Enlève une modale de l'écran et rétablit le scroll si c'était la dernière */
  _removeDialogLayer() {
    let w = globalThis as any;
    // Empêche d'avoir un compteur négatif en cas de suppression sauvage
    // Attention : ne pas essayer de refactoriser w["ftDialog"].openedDialogs dans une variable locale sinon la variable globale n'est pas modifiée
    if (w["ftDialog"].openedDialogs > 0) w["ftDialog"].openedDialogs--;
    if (w["ftDialog"].openedDialogs === 0) document.body?.classList.remove("overflow-hidden");
  }

  /**
   * Emet l'évènement correspondant (ouverture, fermeture, ...)
   * @param  name Nom de l'évènement à transmettre
   * @emits Evènement du nom renseigné
   */
  _emitDialogEvent(name: FTDialogEvents): CustomEvent {
    const e = new CustomEvent(name, { bubbles: true, composed: true, cancelable: true, detail: { id: this.id } });
    this.dispatchEvent(e);
    return e;
  }

  /**
   * Lors de la demande de refus de la dialog, envoie un évènement annulable.
   * Si l'évènement n'est pas annulé, ferme la dialog.
   * @param event Evènement reçu (clavier ou souris)
   */
  private _dismissDialog(event: Event): void {
    const e = this._emitDialogEvent("ft-dialog-dismissed");
    if (!e.defaultPrevented) {
      this.close();
      event.stopPropagation();
    }
  }

  /**
   * Lors de la demande d'acceptation de la dialog, envoie un évènement annulable.
   * Si l'évènement n'est pas annulé, ferme la dialog.
   * @param event Evènement reçu (clavier ou souris)
   */
  private _acceptDialog(event: Event): void {
    const e = this._emitDialogEvent("ft-dialog-accepted");
    if (!e.defaultPrevented) {
      this.close();
      event.stopPropagation();
    }
  }

  // ***** INTERACTIONS *****
  /**
   * Au click sur la modale, récupère quel élément a été cliqué et cache la modale selon le bouton.
   * @param {MouseEvent} event Evènement du click
   */
  _dismissHandler = (event: MouseEvent) => {
    // Permet de récupérer à travers les slots et shadowRoot
    const $target = event.composedPath()[0] as HTMLElement;
    const dismissed = $target.dataset["dismiss"] || $target.closest("[data-dismiss]") !== null; // Recherche l'élément avec data-dismiss
    const accepted = $target.dataset["accept"] || $target.closest("[data-accept]") !== null; // Recherche l'élément avec data-dismiss

    if (dismissed) this._dismissDialog(event);
    else if (accepted) this._acceptDialog(event);
  };

  /** Quand le slot du footer est renseigné, calcul la visibilité du footer */
  private readonly _onSlotFooterChange = () => {
    if (this.$footerSlot.assignedElements().length === 0) this.$footer.hidden = true;
    else this.$footer.removeAttribute("hidden");
  };

  /**
   * À l'appui sur la touche escape, envoie l'ordre de refuser la modale
   * @param {KeyboardEvent} event
   */
  _escHandler = (event: KeyboardEvent) => {
    if (event.key === "Escape") this._dismissDialog(event);
  };

  /**
   * Gestion de l'événement 'cancel' déclenché par le <dialog> lorsque la touche Esc est appuyée ou un bouton "annulé" est cliqué
   * @param {Event} event
   */
  private readonly _cancelHandler = (event: Event) => {
    event.preventDefault(); // Empêche la fermeture automatique du dialog sur "Escape"
  };

  /**
   * Au clic sur le backdrop, ferme la modale
   * @param {MouseEvent} event
   */
  private readonly _backdropClickHandler = (event: MouseEvent) => {
    if (event.target === this.$dialog) {
      const dialogSize = this.$dialog.getBoundingClientRect();
      // Vérifie si le clic a eu lieu en dehors du contenu du dialog (donc sur le backdrop)
      if (
        event.clientX < dialogSize.left ||
        event.clientX > dialogSize.right ||
        event.clientY > dialogSize.top ||
        event.clientY < dialogSize.bottom
      ) {
        this.close();
      }
    }
  };

  static readonly onDocumentClick = (event: MouseEvent) => {
    // Avec le composedPath on récupère l'élément même dans un ShadowRoot
    const target = event.composedPath()[0] as HTMLElement;

    let modalID;
    let $trigger: HTMLElement | null;

    $trigger = target.closest("[data-ft-dialog]");
    modalID = $trigger?.dataset["ftDialog"];

    if ($trigger && modalID) {
      const $root = $trigger.getRootNode() as Document | ShadowRoot;
      let linkedModal = $root.querySelector(`#${modalID}`) as FTDialog;
      if (!linkedModal) linkedModal = document.getElementById(modalID) as FTDialog;
      if (linkedModal) linkedModal.open();
      else {
        console.warn(
          `FTDialog - Aucun élément avec l'id ${modalID} spécifié par l'attribut "data-ft-dialog" n'existe dans la page ou le ShadowRoot.`,
        );
      }
    }
  };
}

if (!globalThis.customElements.get("ft-dialog")) globalThis.customElements.define("ft-dialog", FTDialog);

let w = globalThis as any;
if (w["ftDialog"] === undefined) {
  w["ftDialog"] = {
    handleDialogOpener: FTDialog.onDocumentClick,
    openedDialogs: 0,
  };

  // On ajoute l'écouteur d'événements au document
  // pour ouvrir les modales liées aux boutons dans la page
  document.addEventListener("click", w["ftDialog"].handleDialogOpener);
  /** Note : on le fait ici pour être sûr qu'il ne sera ajouté qu'une seule fois. */
}
