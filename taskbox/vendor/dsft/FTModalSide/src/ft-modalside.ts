import { FTElement } from "@dsft/ft-element";
import { deprecate } from "@dsft/ft-utils";
import { htmlTemplate } from "./templates/ft-modalside.html";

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
          FTModalSide.NAME,
          "Utilisation de l'attribut 'data-toggle-modal' pour lier un bouton et une modale",
          "Utiliser l'attribut 'data-ft-modal-toggle'",
          new Date(2025, 5, 20),
        );
      } else {
        $trigger = target.closest("[data-ft-modal-toggle]");
        if ($trigger) modalID = $trigger.dataset["ftModalToggle"];
      }

      if ($trigger && modalID) {
        const $root = $trigger.getRootNode() as Document | ShadowRoot;
        let linkedModal = $root.querySelector(`#${modalID}`) as FTModalSide;
        if (!linkedModal) linkedModal = document.getElementById(modalID) as FTModalSide;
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

// Penser à exporter les types importants qui peuvent servir aux utilisateurs ci-dessous
/** Objet de configuration d'un webcomposant FTModalSide */
export interface FTModalSideConfig {
  /** Vrai pour afficher la modale, faux sinon */
  open?: boolean;
  /** Titre de la modale, il est affiché dans le header et en rappel dans le label caché du bouton de fermeture */
  label: string;
}

/** Evènements envoyés par le webcomposant FTModalSide */
export type FTModalSideEvents =
  | "ft-modal-show"
  | "ft-modal-shown"
  | "ft-modal-hide"
  | "ft-modal-hide-prevented"
  | "ft-modal-hidden"
  | "ft-modal-dismissed"
  | "ft-modal-dismissed-prevented"
  | "ft-modal-accepted"
  | "ft-modal-accepted-prevented";

/** Noms des slots disponibles pour FTModalSide */
export type FTModalSideSlots = "header-left" | "header-right" | "footer";

export class FTModalSide extends FTElement {
  // ***** VARIABLES *****
  // Constantes
  /** Nom du webcomposant affiché dans les logs */
  static readonly NAME = "FTModalSide";
  static readonly DEFAULT_OPEN = false;
  static readonly DEFAULT_LABEL = "Titre de la modale";

  // Références HTML
  /** Elément HTML de la dialog */
  $dialog!: HTMLDialogElement;
  /** Elément HTML du titre de la modale */
  $title!: HTMLElement[];
  /** Elément HTML du bouton de fermeture */
  $dismissButton!: HTMLButtonElement;
  /** Slot du footer */
  $footerSlot!: HTMLSlotElement;
  /** Elément footer */
  $footer!: HTMLElement;

  // Variables internes
  /** Taille calculée de la modale */
  _dialogSize?: DOMRect;
  /** Valeur de la propriété de style overflow sur l'élément body à l'ouverture de la modale */
  _overflowOnClose: string | null = null;
  /** Vrai pour afficher la modale, faux sinon */
  #open: boolean = FTModalSide.DEFAULT_OPEN;
  /** Titre de la modale */
  #label = FTModalSide.DEFAULT_LABEL;

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super(htmlTemplate);
    this._initHTMLRefs();
    this._initEvents();
  }

  protected override _initHTMLRefs(): void {
    this.$dialog = this.shadowRoot!.querySelector("dialog")!;
    this.$title = Array.from(this.shadowRoot!.querySelectorAll(".modal-title"));
    this.$dismissButton = this.shadowRoot!.querySelector("#ftmodal-dismiss")!;
    this.$footerSlot = this.shadowRoot!.querySelector('slot[name="footer"]')!;
    this.$footer = this.shadowRoot!.querySelector("footer")!;
  }

  protected override _initEvents(): void {
    // Aucun évènement à initialiser au départ
  }

  protected override _init() {
    this._manageFooterVisibility();
  }

  override disconnectedCallback() {
    this.$footerSlot.removeEventListener("slotchange", this._onSlotChange);
    this.$dialog.removeEventListener("cancel", this._cancelHandler);
    this.$dialog.removeEventListener("mousedown", this._backdropClickHandler);
    this.removeEventListener("click", this._dismissHandler);
    document.removeEventListener("keydown", this._escHandler);
  }

  // ***** PARAMETRES *****
  static override get observedAttributes() {
    return ["open", "label", "class"];
  }

  protected override _attributesActions(name: string, oldValue: string | null, newValue: string | null): void {
    switch (name) {
      case "label":
        this.#label = String(newValue);
        this.$title.forEach((el) => (el.textContent = this.#label));
        break;

      // Cas pour un attribut dont la présence ou l'absence donne la valeur
      case "open":
        // Tant qu'une valeur est passée, un attribut ternaire est considéré true
        if (newValue === null) this.#open = false;
        else this.#open = true;

        if (this.open) this._open();
        else this._close();
        break;
    }
  }

  /** Vrai pour afficher la modale, faux sinon */
  set open(value: unknown) {
    this._propertyToAttribute("open", value, true);
  }
  get open(): boolean {
    return this.#open;
  }

  /** Titre de la modale, il est affiché dans le header et en rappel dans le label caché du bouton de fermeture */
  set label(value: unknown) {
    this._propertyToAttribute("label", value);
  }
  get label(): string {
    return this.#label;
  }

  // ***** API *****
  /** Affiche la modale */
  public show() {
    const ftModalShowEvent = this._emitModalEvent("ft-modal-show");
    if (ftModalShowEvent.defaultPrevented) {
      return;
    }

    this.open = true;
  }

  /** Ferme la modale */
  public hide() {
    const ftModalHideEvent = this._emitModalEvent("ft-modal-hide");

    // Si la fermeture est annulée
    if (ftModalHideEvent.defaultPrevented) {
      this._emitModalEvent("ft-modal-hide-prevented");
      return;
    }

    this.open = false;
  }

  // ***** FONCTIONS PRIVEES *****
  get _cssLoaded(): boolean {
    // La modale étant cachée par défaut, le CSS sera chargé le temps de son affichage
    return true;
  }

  /** Quand aucun élément n'est assigné au slot du footer, cache l'élément footer */
  private _manageFooterVisibility() {
    if (this.$footerSlot.assignedElements().length === 0) {
      this.$footer.hidden = true;
    } else {
      this.$footer.removeAttribute("hidden");
    }
    this.$footerSlot.addEventListener("slotchange", this._onSlotChange);
  }

  /** Empêche le scroll sur le corps de page quand la modale est ouverte */
  private _freezeBody() {
    // On ajoute overflow hidden
    if (document.body.style.overflow) {
      // On fait un backup de l'overflow actuel
      this._overflowOnClose = document.body.style.overflow;
    }
    document.body.style.overflow = "hidden";
  }

  /** Remet le scroll sur le corps de page quand la modale est fermée */
  private _unfreezeBody() {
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

  /** Gère l'ouverture de la modale */
  _open() {
    this.$dialog.inert = false;
    this.$dialog.removeAttribute("aria-hidden");
    this.$dialog.showModal();
    this.$dismissButton.focus();

    this.addEventListener("click", this._dismissHandler);
    this.$dialog.addEventListener("mousedown", this._backdropClickHandler);
    this.$dialog.addEventListener("cancel", this._cancelHandler);
    document.addEventListener("keydown", this._escHandler);

    this._freezeBody();
    return this._emitModalEvent("ft-modal-shown");
  }

  /** Gère la fermeture de la modale */
  _close(): CustomEvent | void {
    this._unfreezeBody();
    this.removeEventListener("click", this._dismissHandler);

    // Si l'utilisateur ne veut pas d'animation, on désactive le setTimeout permettant l'animation
    const animationTiming =
      typeof globalThis.matchMedia === "function" && globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 500;
    setTimeout(() => {
      this.$dialog.close();
      this.$dialog.inert = true;
      // Garder car les tests playwrights se basent dessus pour vérifier la fermeture de la modale
      this.$dialog.setAttribute("aria-hidden", "true");

      this.$dialog.removeEventListener("cancel", this._cancelHandler);
      this.$dialog.removeEventListener("mousedown", this._backdropClickHandler);
      document.removeEventListener("keydown", this._escHandler);
      this._emitModalEvent("ft-modal-hidden");
    }, animationTiming);
  }

  /**
   * Emet l'évènement correspondant (ouverture, fermeture, ...)
   * @param  name Nom de l'évènement à transmettre
   * @emits Evènement du nom renseigné
   */
  private _emitModalEvent(name: FTModalSideEvents): CustomEvent {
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
  /** Quand le slot du footer est renseigné, calcul la visibilité du footer */
  private readonly _onSlotChange = () => {
    if (this.$footerSlot.assignedElements().length === 0) this.$footer.setAttribute("hidden", "");
    else this.$footer.removeAttribute("hidden");
  };

  /**
   * Au clic sur le backdrop, ferme la modale
   * @param {MouseEvent} event
   */
  private readonly _backdropClickHandler = (event: MouseEvent) => {
    if (event.target === this.$dialog) {
      // On calcul la taille du dialog la première fois uniquement.
      this._dialogSize ??= this.$dialog.getBoundingClientRect();
      // Vérifie si le clic a eu lieu en dehors du contenu du dialog (donc sur le backdrop)
      if (event.clientX < this._dialogSize.left || event.clientX > this._dialogSize.right) {
        this.hide();
        this._dialogSize = undefined;
      }
    }
  };

  /**
   * À l'appui sur la touche escape, envoie l'ordre de refuser la modale
   * @param {KeyboardEvent} event
   */
  _escHandler = (event: KeyboardEvent) => {
    if (event.key === "Escape") this._dismissModal(event);
  };

  /**
   * Gestion de l'événement 'cancel' déclenché par le <dialog> lorsque la touche Esc est appuyée ou un bouton "annulé" est cliqué
   * @param {Event} event
   */
  private readonly _cancelHandler = (event: Event) => {
    event.preventDefault(); // Empêche la fermeture automatique du dialog sur "Escape"
  };

  /**
   * Au click sur la modale, regarde si un bouton de fermeture a été cliqué et ferme la modale si c'est le cas
   * @param {MouseEvent} event
   */
  private readonly _dismissHandler = (event: MouseEvent) => {
    if (event.target) {
      // Use composedPath to get the original clicked element across shadow boundaries
      const $target = event.composedPath()[0] as HTMLElement;
      const dismissed = $target.dataset["dismiss"] || $target.closest('[data-dismiss="modal"]') !== null; // Recherche l'élément avec data-dismiss="modal"
      const accepted = $target.dataset["accept"] || $target.closest('[data-accept="modal"]') !== null; // Recherche l'élément avec data-accept="modal"

      if (dismissed) this._dismissModal(event);
      else if (accepted) this._acceptModal(event);
    }
  };
}

if (!globalThis.customElements.get("ft-modalside")) globalThis.customElements.define("ft-modalside", FTModalSide);
