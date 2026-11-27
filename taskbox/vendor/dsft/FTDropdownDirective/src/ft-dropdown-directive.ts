import { FTDirective, FTDirectiveManager, HTMLElementWithDirective } from "@dsft/ft-directive";

import { flip, hide, offset, shift } from "@floating-ui/dom";
import { FTFloatingPositionService } from "./services/ft-floating-position.service";
import { isInContainer, isInSlot, isFocusInContainer, isFocusInSlot } from "@dsft/ft-utils";

/** Evènements envoyés par la directive FTDropdownDirective */
export type FTDropdownDirectiveEvents = "ft-dropdown-show" | "ft-dropdown-close";

export class FTDropdownDirective extends FTDirective {
  // Références HTML
  /** Elément HTML du contenu affiché / caché par le dropdown */
  $content?: HTMLElement;

  // Variables internes
  /** Vrai si le dropdown est ouvert, faux sinon */
  #opened = false;
  /** Identifiant du contenu du dropdown */
  #contentID: string = "";
  /** Observer pour l'ajout / suppression de la classe open */
  #mutationObserver?: MutationObserver;

  /** Service de positionnement d'un élément flottant */
  readonly #floatingPositionService: FTFloatingPositionService;
  #supportsPopover = false;
  #shouldUsePopover = false;

  /**
   * @param $trigger Elément HTML du bouton qui déclenche le dropdown
   */
  constructor($trigger: HTMLElement) {
    super($trigger);
    this._init();
    this.#floatingPositionService = new FTFloatingPositionService();
  }

  protected override _init() {
    this._initContent();
    this._initBtn();
    this._observeClass();
  }

  // ***** API *****
  get opened(): boolean {
    return this.#opened;
  }

  /** Ferme le dropdown */
  public close() {
    if (!this.$content) return;

    document.removeEventListener("click", this._onClickDocument);
    document.removeEventListener("keyup", this._onKeyup);

    if (this.#supportsPopover && this.#shouldUsePopover) {
      (this.$content as any).hidePopover();
      this.#floatingPositionService.cleanupAutoUpdate();
    }

    this.#opened = false;
    this.$content.parentElement?.classList.remove("show");
    this.$content.classList.remove("show");
    this.$trigger.setAttribute("aria-expanded", "false");

    const event = new CustomEvent("ft-dropdown-close", { bubbles: true, composed: true, cancelable: true });
    this.$trigger.dispatchEvent(event);
  }

  /** Ouvre le dropdown */
  public show() {
    if (!this.$content) return;

    if (this.#supportsPopover && this.#shouldUsePopover) {
      // Positionnement dans top-layer via attribut popover
      this._manageDropdownPosition();
      this.$content.setAttribute("popover", "manual");
      (this.$content as any).showPopover();
    }

    this.#opened = true;
    this.$content.parentElement?.classList.add("show");
    this.$content.classList.add("show");
    this.$trigger.setAttribute("aria-expanded", "true");

    document.addEventListener("click", this._onClickDocument);
    document.addEventListener("keyup", this._onKeyup);

    const event = new CustomEvent("ft-dropdown-show", { bubbles: true, composed: true, cancelable: true });
    this.$trigger.dispatchEvent(event);
  }

  // ***** FONCTIONS PRIVEES *****
  /** Permet de vérifier l'ajout ou suppression de la classe "show" pour afficher ou cacher le contenu */
  _observeClass() {
    if (!this.$content) return;
    // Disconnect previous observer if exists
    if (this.#mutationObserver) this.#mutationObserver.disconnect();

    this.#mutationObserver = new MutationObserver((mutations) => {
      const contentHasOpenClass = this.$content?.classList.contains("show");
      if (this.#opened !== contentHasOpenClass) this._toggle();
    });
    this.#mutationObserver.observe(this.$content, { attributeFilter: ["class"] });
  }

  /** Récupère le contenu à afficher/cacher via l'ID renseigné sur le bouton */
  _initContent() {
    const contentID = this.$trigger.dataset.ftDropdown;

    if (contentID) {
      this.#contentID = contentID;
      const $content = this.$root.querySelector("#" + contentID) as HTMLElement;
      if ($content) {
        this.$content = $content;
        this.#supportsPopover = (this.$content as any).showPopover === "function";
        // Logique qui permet de vérifier si le dropdown est un menu du FTHeader
        this.#shouldUsePopover = !this.$content.classList.contains("dropdown-full-width");

        /**
         * On surcharge le CSS utilisé pour s'assurer que le dropdown s'affiche.
         * Solution temporaire à supprimer quand le CSS sera à jour côté CDN
         * Cf MR https://git-scm.pole-emploi.intra/studio/design-system/-/merge_requests/302
         **/
        if (this.#supportsPopover && this.#shouldUsePopover) {
          this.$content.style.inset = "0 auto auto 0";
          this.$content.style.border = "none";
          this.$content.style.margin = "0";
        }
      } else throw new Error(`FTDropdownDirective - Le contenu précisé par l'ID ${contentID} n'existe pas`);
    }
  }

  /** Initialise le bouton avec l'action de click et les attributs d'accessibilité */
  _initBtn() {
    this.$trigger.addEventListener("click", this._onClickBtn);

    // Il faut l'attribut aria-controls et aria-expanded pour l'accessibilité
    this.$trigger.setAttribute("aria-controls", this.#contentID);
    this.$trigger.setAttribute("aria-expanded", this.#opened.toString());
  }

  /** Alterne entre l'ouverture et la fermeture du dropdown */
  _toggle() {
    if (this.#opened) this.close();
    else this.show();
  }

  /**
   * Positionne le $content
   * Doit être effectué après l'ajout au DOM pour que le calcul de la position soit correct avec la librairie Floating UI
   */
  private _manageDropdownPosition() {
    const initialPlacement = "bottom-start";
    this.#floatingPositionService.enableAutoUpdate({
      referenceEl: this.$trigger,
      floatingEl: this.$content as HTMLElement,
      callbackFn: (position) => {
        if (this.$content) {
          // Injecte la position du tooltip
          this.$content.style.transform = `translate(${position.x}px, ${position.y}px)`;

          // Gère la visibilité de la dropdown si le déclencheur n'est plus visible à l'écran
          // Peut se produire au scroll de la fenêtre, mais aussi à l'intérieur
          // d'une zone scrollable contenant un dropdown. Sans cela, le dropdown étant
          // injecté à la fin du document, le scroll dans une zone avec overflow
          // ne masque pas le dropdown à l'écran
          // @see https://floating-ui.com/docs/hide
          const isTriggerHidden = position.middlewareData.hide?.referenceHidden;
          const contentVisibility = isTriggerHidden ? "hidden" : "visible";

          if (this.$content.style.visibility !== contentVisibility) {
            this.$content.style.visibility = contentVisibility;
          }
        }
      },
      options: {
        middleware: [offset(4), flip(), shift({ padding: 2 }), hide()],
        placement: initialPlacement,
      },
    });
  }

  // ***** INTERACTIONS *****
  /**
   * Au click sur le bouton du composant, alterne entre ouvrir et fermer le dropdown.
   * @param {MouseEvent} event - Evènement de click
   */
  readonly _onClickBtn = (event: Event) => {
    this._toggle();
  };

  /**
   * Au click en dehors du composant, ferme le dropdown.
   * @param {MouseEvent} event - Evènement de click
   */
  readonly _onClickDocument = (event: Event) => {
    if (this.$content) {
      const $element = event.composedPath()[0] as Element;
      const clickInSlot = isInSlot($element, this.$content);
      const clickInContent = isInContainer($element, this.$content);
      const clickInButton = isInContainer($element, this.$trigger);
      if (!clickInContent && !clickInSlot && !clickInButton) this.close();
    }
  };

  /**
   * A la touche "échappe" ferme le dropdown et positionne le focus sur le bouton.
   * A la touche "tabulation" ou "maj + tabulation", si le prochain élément ayant le focus n'est pas contenu dans le dropdown : ferme le dropdown.
   * @param event Evènement clavier
   */
  readonly _onKeyup = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      this.close();
      this.$trigger.focus();
    }
    if (event.key === "Tab" && this.$content) {
      // Si le focus est dans un slot dans le contenu
      const focusInSlot = isFocusInSlot(this.$content);
      const focusInDropdown = isFocusInContainer(this.$content);
      if (!focusInDropdown && !focusInSlot) this.close();
    }
  };
}

export class FTDropdownDirectiveManager extends FTDirectiveManager {
  constructor() {
    super("ft-dropdown");
  }

  public override init($elem: HTMLElementWithDirective): void {
    $elem[this.directiveProperty] = new FTDropdownDirective($elem);
  }
}
export const ftDropdownDirectiveManager = new FTDropdownDirectiveManager();

const w = globalThis as any;
if (!w.ftDropdownDirectiveManager) w.ftDropdownDirectiveManager = ftDropdownDirectiveManager;
if (!w.ftDropdownDirective) w.ftDropdownDirective = FTDropdownDirective;
