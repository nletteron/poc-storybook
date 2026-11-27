import { FTElement } from "@dsft/ft-element";
import { checkBoolean, checkEnum, warn, getElementByIdDeep } from "@dsft/ft-utils";
import { htmlTemplate } from "./templates/ft-alert.html";

/** Objet de configuration d'un webcomposant FTAlert */
export interface FTAlertConfig {
  /** Permet de spécifier le type d'alerte */
  version?: FTAlertVersion;
  /** Permet d'afficher ou non la croix de fermeture sur l'alerte. La valeur attendue est l'ID d'un élément pouvant prendre le focus */
  nextfocus?: string;
  /** Permet aux lecteurs d'écran de notifier l'utilisateur de l'apparition d'une alerte */
  notify?: boolean;
}

/** Valeurs possibles pour la propriété version de FTAlert */
export type FTAlertVersion = "success" | "warning" | "error" | "info";

/** Evènements envoyés par le webcomposant FTAlert */
export type FTAlertEvents = "ft-alert-close";

export class FTAlert extends FTElement {
  // ***** VARIABLES *****
  // Constantes
  /** Nom du webcomposant affiché dans les logs */
  static readonly NAME = "FTAlert";
  static readonly DEFAULT_VERSION: FTAlertVersion = "error";
  static readonly DEFAULT_NOTIFY = true;

  static readonly CLOSE_LABEL = "Fermer";

  // Références HTML
  /** Elément HTML contenant l'ensemble de l'alerte */
  $alertContainer!: HTMLDivElement;
  /** Elément HTML contenant l'icône de l'alerte */
  $iconContainer!: HTMLDivElement;
  /** Slot de l'alerte */
  $slot!: HTMLSlotElement;
  /** Bouton de fermeture de l'alerte */
  $buttonClose?: HTMLButtonElement;

  // Variables internes
  readonly #versionToClass = { success: "check-round-full", warning: "warning-full", error: "error-full", info: "info-full" };
  #version: FTAlertVersion = FTAlert.DEFAULT_VERSION;
  #notify: boolean = FTAlert.DEFAULT_NOTIFY;
  #nextFocus?: string;
  #closeLabel: string = FTAlert.CLOSE_LABEL;

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super(htmlTemplate);
    this._initHTMLRefs();
    this._initEvents();

    this._attrBuffer["version"] = this.#version;
  }

  protected override _initHTMLRefs(): void {
    this.$alertContainer = this.shadowRoot!.querySelector(".alert")!;
    this.$iconContainer = this.shadowRoot!.querySelector(".alert-icon-container")!;
    this.$slot = this.shadowRoot!.querySelector("slot")!;
  }

  protected override _initEvents(): void {
    this.$slot.addEventListener("slotchange", this._onSlotChange);
  }

  protected override _init() {
    // Aucune initialisation à faire sur le DOM
  }

  override disconnectedCallback() {
    this.$slot.removeEventListener("slotchange", this._onSlotChange);
    if (this.$buttonClose) this.$buttonClose.onclick = null;
  }

  // ***** PARAMETRES *****
  static override get observedAttributes() {
    return ["version", "nextfocus", "notify"];
  }

  protected override _attributesActions(name: string, oldValue: string | null, newValue: string | null): void {
    switch (name) {
      case "version":
        this.#version = checkEnum(newValue, FTAlert.NAME, "version", ["success", "warning", "error", "info"], "error");
        this._setVersionClass();
        this._setRole();
        this._setIcon();
        break;

      case "notify":
        this.#notify = checkBoolean(newValue, FTAlert.NAME, "notify", true);
        this._setRole();
        break;

      case "nextfocus":
        if (newValue) {
          this.#nextFocus = String(newValue);
          this._setDismissibleClass();
          this._setCloseBtn();
        } else {
          this.#nextFocus = undefined;
          this._removeDismissibleClass();
          this._removeCloseBtn();
        }
        break;
    }
  }

  /** Version du composant (erreur, warning, ...) */
  set version(value: unknown) {
    this._propertyToAttribute("version", value);
  }
  get version(): string {
    return this.#version;
  }

  /** Permet d'indiquer le prochain élément qui doit prendre le focus de l'alerte si cela ne suit pas l'ordre du dom */
  set nextfocus(value: unknown) {
    this._propertyToAttribute("nextfocus", value);
  }
  get nextfocus(): string | undefined {
    return this.#nextFocus;
  }

  /** Notifie l'utilisateur de l'apparition d'une alerte à l'écran */
  set notify(value: unknown) {
    this._propertyToAttribute("notify", value);
  }
  get notify(): boolean {
    return this.#notify;
  }

  // ***** FONCTIONS PRIVEES *****
  get _cssLoaded(): boolean {
    return globalThis.getComputedStyle(this.$alertContainer).getPropertyValue("display") === "flex";
  }

  /** Ajoute les classes permettant de fermer l'alerte et d'avoir des transitions */
  private _setDismissibleClass() {
    this.$alertContainer?.classList.add("alert-dismissible", "fade", "show");
  }

  /** Supprime les classes permettant de fermer l'alerte et d'avoir des transitions */
  private _removeDismissibleClass() {
    this.$alertContainer?.classList.remove("alert-dismissible", "fade", "show");
  }

  /** Crée le bouton pour fermer l'alerte */
  private _setCloseBtn() {
    if (!this.$buttonClose) {
      let crossButton = `
<button class="btn btn-sm btn-tertiary light close" type="button">
  <span class="sr-only">${this.#closeLabel}</span>
  <span aria-hidden="true" class="icon icon-close"></span>
</button>`;
      this.$alertContainer?.insertAdjacentHTML("beforeend", crossButton);
      const $btn = this.shadowRoot!.querySelector(".btn.close") as HTMLButtonElement;
      if ($btn) {
        this.$buttonClose = $btn;
        this.$buttonClose.onclick = this._onCloseBtn;
      }
    }
  }

  /** Supprime le bouton pour fermer l'alerte */
  private _removeCloseBtn() {
    this.$buttonClose?.remove();
    this.$buttonClose = undefined;
  }

  // *** GESTION VERSION ***
  /** Supprime les classes de la version précédente et rajoute la nouvelle */
  private _setVersionClass() {
    for (const version of Object.keys(this.#versionToClass)) {
      this.$alertContainer?.classList.remove(`alert-${version}`);
    }
    this.$alertContainer?.classList.add(`alert-${this.#version}`);
  }

  /** Met le rôle approprié sur l'alerte selon la version : status si info, alert sinon */
  private _setRole() {
    if (this.#notify) {
      this.$alertContainer?.setAttribute("role", this.#version === "info" ? "status" : "alert");
    } else {
      this.$alertContainer?.removeAttribute("role");
    }
  }

  /** Ajoute la bonne icône selon la version */
  private _setIcon() {
    const iconTemplate = `<span aria-hidden="true" class="icon icon-${this.#versionToClass[this.#version]}"></span>`;
    this.$iconContainer.innerHTML = iconTemplate;
  }

  // ***** INTERACTIONS *****
  /** Permet de vérifier que l'alerte contient obligatoirement un élément avec la classe de titre d'alerte */
  private readonly _onSlotChange = () => {
    let titleText;

    const $assignedElements = this.$slot.assignedElements();
    for (const $el of $assignedElements) {
      if ($el instanceof HTMLElement && $el.classList.contains("alert-title")) {
        titleText = $el.innerText;
        break;
      }

      const $nestedTitle = $el.querySelector<HTMLElement>(".alert-title");
      if ($nestedTitle) {
        titleText = $nestedTitle.innerText;
        break;
      }
    }

    if (titleText) {
      this.#closeLabel = `${FTAlert.CLOSE_LABEL} ${titleText}`;
      this.$buttonClose?.setAttribute("aria-label", this.#closeLabel);
    } else {
      warn(FTAlert.NAME, "L'alerte doit obligatoirement contenir un élément avec la classe 'alert-title' pour servir de titre à l'alerte.");
    }
  };

  /** Ferme l'alerte et focus l'élément renseigné via nextfocus */
  private readonly _onCloseBtn = (event: Event) => {
    const e = this._emit("ft-alert-close");
    if (!e.defaultPrevented) {
      event.stopPropagation();

      this.$alertContainer?.classList.remove("show");
      setTimeout(() => {
        this.remove();
      }, 250);

      // L'identifiant du focus a forcément été renseigné à ce stade puisque sinon il n'y a pas possibilité de fermer l'alerte
      const $focusableElement = getElementByIdDeep(this.#nextFocus!);
      $focusableElement?.focus();
      if (!$focusableElement) {
        console.error(`FTAlert - L'id spécifié via l'attribut 'nextfocus' n'est pas présent dans la page.`);
      }
    }
  };
}

if (!globalThis.customElements.get("ft-alert")) globalThis.customElements.define("ft-alert", FTAlert);
