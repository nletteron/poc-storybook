import { FTElement } from "@dsft/ft-element";
import { FTUtils } from "@dsft/ft-utils";
import { template404, template503, template403 } from "./templates/ft-carderror.html";

/** Objet de configuration d'un webcomposant FTCardError */
export interface FTCardErrorConfig {
  /** Code de l'erreur à afficher */
  code?: FTCardErrorCode;
  /** URL de la page d'accueil */
  homeUrl?: string;
}

const FTCardErrorCode = {
  404: "404",
  403: "403",
  503: "503",
  NOT_FOUND: "not-found",
  UNAUTHORIZED: "unauthorized",
  UNAVAILABLE: "unavailable",
} as const;
/** Valeurs possibles pour la propriété code de FTCardError */
export type FTCardErrorCode = (typeof FTCardErrorCode)[keyof typeof FTCardErrorCode];

export class FTCardError extends FTElement {
  // ***** VARIABLES *****
  // Variables internes
  /** Nom du webcomposant affiché dans les logs */
  static readonly NAME = "FTCardError";
  static readonly DEFAULT_CODE: FTCardErrorCode = "not-found";
  static readonly DEFAULT_HOME_URL = "https://www%FT_SUFFIXE_URL%/accueil";
  /** Template associé à un code */
  static readonly CODE_MAP = {
    "404": template404,
    "403": template403,
    "503": template503,
    "not-found": template404,
    unauthorized: template403,
    unavailable: template503,
  };

  protected _initConfig: FTCardErrorConfig = {
    code: FTCardError.DEFAULT_CODE,
    homeUrl: FTCardError.DEFAULT_HOME_URL,
  };

  /** Code de l'erreur à afficher */
  #code: FTCardErrorCode = FTCardError.DEFAULT_CODE;
  /** URL de la page d'accueil */
  #homeUrl: string = FTCardError.DEFAULT_HOME_URL;

  // Références HTML
  $homeLink?: HTMLAnchorElement | null;

  // ***** INTERFACE HTMLElement *****
  constructor() {
    // Initialisé à vide puisque le code 404 sera mis par défaut ou remplacé à l'init si renseigné par l'utilisateur
    // Evite de générer du HTML puis de le remplacer si le projet renseigne un autre code dès l'init
    super("");
  }
  static override get observedAttributes() {
    return ["code", "home-url"];
  }
  get cssLoaded(): boolean {
    const $section = this.shadowRoot?.querySelector("section")!;
    return globalThis.getComputedStyle($section).getPropertyValue("display") === "flex";
  }

  protected _init() {
    // RAS
  }

  // ***** PARAMETRES *****
  /** Code de l'erreur à afficher */
  set code(value: unknown) {
    this.#code = FTUtils.checkEnum(value, FTCardError.NAME, "code", Object.values(FTCardErrorCode), FTCardErrorCode.NOT_FOUND);

    const newTemplate = FTCardError.CODE_MAP[this.#code];
    const $section = this.shadowRoot!.querySelector("section") as HTMLElement;
    if ($section) $section.remove();
    this.shadowRoot!.innerHTML += newTemplate;

    this._setHomeLink();
  }
  get code(): string {
    return this.#code;
  }

  set homeUrl(value: unknown) {
    this.#homeUrl = value ? String(value) : FTCardError.DEFAULT_HOME_URL;
    this._setHomeLink();
  }
  get homeUrl(): string {
    return this.#homeUrl;
  }

  // ***** FONCTIONS PRIVEES *****
  /** Renseigne le lien vers la page d'accueil si renseigné */
  _setHomeLink() {
    this.$homeLink = this.shadowRoot?.querySelector("#home-link");
    if (this.$homeLink) this.$homeLink.href = this.#homeUrl;
  }
}

if (!globalThis.customElements.get("ft-carderror")) globalThis.customElements.define("ft-carderror", FTCardError);
