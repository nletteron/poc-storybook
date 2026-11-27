import { FTElement } from "@dsft/ft-element";
import { htmlTemplate } from "./templates/ft-accessibility-center.html";
import { FTAccessibilityCenterDysFont, FTAccessibilityCenterPrefs } from "./ft-accessibility-center.model";

export class FTAccessibilityCenter extends FTElement {
  // ***** VARIABLES *****
  // Constantes
  /** Nom du webcomposant affiché dans les logs */
  static readonly NAME = "FTAccessibilityCenter";
  static readonly DEFAULT_SHOW_WEBREADER = false;
  static readonly DEFAULT_SHOW_DYSLEXIA = false;
  static readonly DEFAULT_DYSLEXIA_FONT: FTAccessibilityCenterDysFont = "OpenDyslexic-Regular";

  // Constantes liées aux cookies
  static readonly COOKIES_NAME = "access-prefs=";
  static readonly COOKIES_EXP_MONTHS = 6;

  // Références HTML
  $switchWebreader!: HTMLInputElement;
  $switchDyslexia!: HTMLInputElement;
  $selectDyslexiaFont!: HTMLSelectElement;

  // Variables internes
  readonly #prefs: FTAccessibilityCenterPrefs;
  readonly #domain: string;

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super(htmlTemplate);
    this._initHTMLRefs();
    this._initEvents();

    (globalThis as any).ftAutoloader?.registerDirective("ft-tooltip-directive.mjs").then((module: any) => {
      module.ftTooltipDirectiveManager.initAll(this.shadowRoot);
      module.ftTooltipDirectiveManager.observeNode(this.shadowRoot);
    });

    this.#domain = this._getCookieDomain();
    this.#prefs = this._getPrefs();
    this._setFormPrefs();
    this._applyPrefs();
  }

  protected override _initHTMLRefs(): void {
    this.$switchWebreader = this.shadowRoot!.querySelector("#toggle-webreader")!;
    this.$switchDyslexia = this.shadowRoot!.querySelector("#toggle-dyslexia-font")!;
    this.$selectDyslexiaFont = this.shadowRoot!.querySelector("#select-dyslexia-font")!;
  }

  protected override _initEvents(): void {
    this.addEventListener("ft-modal-accepted", this._onAccepted);
    this.addEventListener("ft-modal-dismissed", this._onDismissed);
  }

  protected override _init() {
    // Pas d'actions à effectuer
  }

  override disconnectedCallback() {
    this.removeEventListener("ft-modal-accepted", this._onAccepted);
    this.removeEventListener("ft-modal-dismissed", this._onDismissed);
  }

  // ***** PARAMETRES *****
  static override get observedAttributes() {
    return [];
  }

  protected override _attributesActions(name: string, oldValue: string | null, newValue: string | null): void {
    // Aucun attribut observé
  }

  // ***** API *****
  // Pas d'API

  // ***** FONCTIONS PRIVEES *****
  get _cssLoaded(): boolean {
    const $observedElem = this.shadowRoot!.querySelector("#access-btn")!;
    return globalThis.getComputedStyle($observedElem).getPropertyValue("position") === "relative";
  }

  // *** COOKIES & PREFS ***
  /**
   * Récupère les options utilisateur au chargement de la page
   * @returns Les préférences stockées ou les préférences par défaut si aucune préférence définie dans les cookies
   */
  private _getPrefs(): FTAccessibilityCenterPrefs {
    const accessCookie = document.cookie
      .split("; ")
      .find((row) => row.startsWith(FTAccessibilityCenter.COOKIES_NAME))
      ?.split("=")[1];

    if (accessCookie) return JSON.parse(accessCookie);
    else
      return {
        showWebreader: FTAccessibilityCenter.DEFAULT_SHOW_WEBREADER,
        showDysFont: FTAccessibilityCenter.DEFAULT_SHOW_DYSLEXIA,
        dysFont: FTAccessibilityCenter.DEFAULT_DYSLEXIA_FONT,
      };
  }
  /** Synchronise le formulaire de la modale avec les préférences */
  private _setFormPrefs() {
    if (this.#prefs.showWebreader) this.$switchWebreader.checked = true;
    if (this.#prefs.showDysFont) this.$switchDyslexia.checked = true;
    this.$selectDyslexiaFont.value = this.#prefs.dysFont;
  }
  /**
   * Détermine le domaine pour stocker les cookies : domaine parent à la page (sans le sous-domaine) ou localhost
   * @returns Le domaine à appliquer aux cookies
   */
  private _getCookieDomain(): string {
    const host = globalThis.location.host;
    const domainRegex = /\.[a-zA-Z-]+\.(fr|intra|org|io)/;
    const domain = new RegExp(domainRegex).exec(host);

    if (domain) return domain[0];
    else return "localhost";
  }
  /** Enregistre les préférences utilisateur */
  private _setCookies() {
    let expDate = new Date();
    expDate.setMonth(expDate.getMonth() + FTAccessibilityCenter.COOKIES_EXP_MONTHS);

    document.cookie =
      FTAccessibilityCenter.COOKIES_NAME + JSON.stringify(this.#prefs) + ";domain=" + this.#domain + ";expires=" + expDate.toUTCString();
  }

  /** Pour chaque préférence utilisateur renseignée, active ou désactive les modules associés */
  private _applyPrefs() {
    if (this.#prefs.showWebreader) this._activateWebreader();
    else this._desactivateWebreader();

    if (this.#prefs.showDysFont) this._activateDyslexiaFont();
    else this._desactivateDyslexiaFont();

    this._injectDyslexicFontCSS();
  }

  // *** WEBREADER ***
  private _activateWebreader() {
    if (!this.shadowRoot!.querySelector("ft-webreader")) {
      const $webreader = document.createElement("ft-webreader");
      this.shadowRoot!.appendChild($webreader);
    }
  }
  private _desactivateWebreader() {
    this.shadowRoot!.querySelector("ft-webreader")?.remove();
  }

  // *** FONT DYSLEXIE ***
  /** Ajoute le CSS pour permettre l'utilisation de la police dyslexique */
  private _injectDyslexicFontCSS() {
    const previousFontStyle = document.getElementById("dyslexic-font-style");
    if (!previousFontStyle?.textContent.includes(this.#prefs.dysFont)) {
      previousFontStyle?.remove();

      const style = document.createElement("style");
      style.id = "dyslexic-font-style";
      style.textContent = `@font-face {
  font-family: 'OpenDyslexic';
  src: url('https://cdn.francetravail.fr/studio/design-system/fonts/opendyslexic/${this.#prefs.dysFont}.woff2') format('opentype');
  font-weight: normal;
  font-style: normal;
}
.dyslexic-font *:not(.icon):not([class*=icon-]), .dyslexic-font h1, .dyslexic-font h2, .dyslexic-font h3,
.dyslexic-font h4, .dyslexic-font h5, .dyslexic-font h6 {
  font-family: 'OpenDyslexic', Arial, sans-serif !important;
}`;
      document.head.appendChild(style);
    }
  }
  private _activateDyslexiaFont() {
    document.querySelector("body")?.classList.add("dyslexic-font");
  }
  private _desactivateDyslexiaFont() {
    document.querySelector("body")?.classList.remove("dyslexic-font");
  }

  // ***** INTERACTIONS *****
  /** Quand l'utilisateur accepte les paramètres rentrés dans la modale, fait les actions pour les paramètres actifs */
  private readonly _onAccepted = () => {
    this.#prefs.showWebreader = this.$switchWebreader.checked;
    this.#prefs.showDysFont = this.$switchDyslexia.checked;
    this.#prefs.dysFont = this.$selectDyslexiaFont.value as FTAccessibilityCenterDysFont;

    this._applyPrefs();
    this._setCookies();
  };

  /** Quand l'utilisateur ferme la modale sans accepter ses changements, il faut remettre les dernières valeurs */
  private readonly _onDismissed = () => {
    this.$switchWebreader.checked = this.#prefs.showWebreader;
    this.$switchDyslexia.checked = this.#prefs.showDysFont;
    this.$selectDyslexiaFont.value = this.#prefs.dysFont;
  };
}

(globalThis as any).ftAutoloader?.registerFile("ft-modal");
(globalThis as any).ftAutoloader?.registerFile("ft-webreader");
if (!globalThis.customElements.get("ft-accessibility-center")) globalThis.customElements.define("ft-accessibility-center", FTAccessibilityCenter);
