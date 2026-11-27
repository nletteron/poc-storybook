import { FTElement } from "@dsft/ft-element";
import { checkJSON } from "@dsft/ft-utils";
import htmlTemplate from "./templates/ft-footer-conseiller.html";
import cssStylesheet from "./templates/ft-footer-conseiller.css";

// ***** TYPES EXPORTES *****
/** Objet de configuration d'un webcomposant FTFooterConseiller */
export interface FTFooterConseillerConfig {
  /** URL du logo de l'application */
  src: string;
  /** Nom de l'application */
  name: string;
  /** Liens du footer */
  links?: FTFooterConseillerLinks[];
}

/** Format d'un lien affiché dans le footer */
export interface FTFooterConseillerLinks {
  /** Texte affiché du lien */
  label: string;
  /** URL du lien */
  href: string;
}

/** Evènements envoyés par le webcomposant FTFooterConseiller */
export type FTFooterConseillerEvents = "ft-footer-conseiller-contrast";

// ***** ATTRIBUTS OBSERVES *****
const Attributes = {
  SRC: "src",
  NAME: "name",
  LINKS: "links",
} as const;
type Attributes = (typeof Attributes)[keyof typeof Attributes];

export class FTFooterConseiller extends FTElement {
  // ***** VARIABLES *****
  // Constantes
  /** Nom du webcomposant affiché dans les logs */
  static readonly NAME = "FTFooterConseiller";
  static readonly DEFAULT_SRC = "";
  static readonly DEFAULT_NAME = "Nom de l'application";
  static readonly DEFAULT_LINKS: FTFooterConseillerLinks[] = [];

  // Constantes liées aux cookies
  static readonly COOKIES_NAME = "access-mode=";
  static readonly COOKIES_EXP_MONTHS = 6;

  // Références HTML
  /** Elément HTML du bouton pour revenir en haut */
  $backToTopBtn!: HTMLButtonElement;
  /** Elément HTML de l'image du logo */
  $logo!: HTMLImageElement;
  /** Elément HTML contenant le nom de l'application */
  $appName!: HTMLSpanElement;
  /** Elément HTML contenant la date de copyright */
  $copyright!: HTMLParagraphElement;
  /** Elément HTML contenant le bouton de contraste renforcé */
  $contrastBtn!: HTMLButtonElement;

  // Variables internes
  /** URL du logo de l'application */
  #src = FTFooterConseiller.DEFAULT_SRC;
  /** Nom de l'application */
  #name = FTFooterConseiller.DEFAULT_NAME;
  /** Liens du footer */
  #links = FTFooterConseiller.DEFAULT_LINKS;
  #isContrastActive = false;
  /** Domaine de stockage des cookies */
  readonly #domain: string;

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super(htmlTemplate);
    this._initHTMLRefs();
    this._initEvents();
    this.shadowRoot!.adoptedStyleSheets = [cssStylesheet];

    this.#domain = this._getCookieDomain();

    (globalThis as any)["dynatrace"]?.sendEvent({
      duration: 50,
      "event_properties.webcomponent": FTFooterConseiller.NAME,
      "event_properties.url": globalThis.location.href,
      "event_properties.type": "usage",
    });

    // Si on veut déclencher des actions dès l'initialisation du webcomposant
    this._attrBuffer[Attributes.NAME] = this.#name;
  }

  protected override _initHTMLRefs(): void {
    this.$backToTopBtn = this.shadowRoot!.querySelector(`#back-to-top`)!;
    this.$logo = this.shadowRoot!.querySelector(`#logo`)!;
    this.$appName = this.shadowRoot!.querySelector(`#app-name`)!;
    this.$copyright = this.shadowRoot!.querySelector(`#copyright`)!;
    this.$contrastBtn = this.shadowRoot!.querySelector(`#contrast-btn`)!;
  }

  protected override _initEvents(): void {
    this.$backToTopBtn.addEventListener("click", this._onClickBackToTop);
    this.$contrastBtn.addEventListener("click", this._onClickContrast);
  }

  protected override _init() {
    this._checkCookies();
  }

  override disconnectedCallback() {
    // Aucun évènement externe à déconnecter
  }

  // ***** PARAMETRES *****
  static override get observedAttributes() {
    return Object.values(Attributes);
  }

  protected override _attributesActions(name: string, oldValue: string | null, newValue: string | null): void {
    switch (name) {
      // Ajoute la source du logo
      case Attributes.SRC:
        this.#src = String(newValue);
        this.$logo.src = this.#src;
        break;

      // Insère le nom de l'application près du logo et dans le copyright
      case Attributes.NAME:
        this.#name = String(newValue);
        this.$appName.innerHTML = this.#name;
        this.$copyright.innerHTML = `© ${new Date().getFullYear()} - ${this.#name} | Tous droits réservés France Travail`;
        break;

      // Crée les liens du footer
      case Attributes.LINKS:
        // Suppression de l'attribut quand c'est un json pour éviter de voir les données dans le HTML, donc pas de prise en compte quand l'attribut est supprimé
        if (newValue !== null) {
          this.#links = checkJSON(newValue, FTFooterConseiller.NAME, Attributes.LINKS, FTFooterConseiller.DEFAULT_LINKS);
          this.removeAttribute(Attributes.LINKS);
          this._initLinks();
        }
        break;
    }
  }

  /** URL du logo de l'application */
  set src(value: unknown) {
    this._propertyToAttribute(Attributes.SRC, value);
  }
  get src(): string {
    return this.#src;
  }

  /** Nom de l'application */
  set name(value: unknown) {
    this._propertyToAttribute(Attributes.NAME, value);
  }
  get name(): string {
    return this.#name;
  }

  /**Liens du footer */
  set links(value: unknown) {
    // Dans le cas d'une valeur en JSON, on ne peut pas utiliser setAttribute car cela mettrait la valeur dans le HTML
    // Comme on supprime l'attribut à la fin dans tous les cas, on passe directement par la propriété
    this.#links = checkJSON(value, FTFooterConseiller.NAME, Attributes.LINKS, FTFooterConseiller.DEFAULT_LINKS);
    this._initLinks();
  }
  get links(): FTFooterConseillerLinks[] {
    return this.#links;
  }

  // ***** FONCTIONS PRIVEES *****
  get _cssLoaded(): boolean {
    return globalThis.getComputedStyle(this.shadowRoot!.querySelector(".footer-top")!).getPropertyValue("text-align") === "center";
  }

  /** Crée les liens du footer et les insère dans le HTML */
  private _initLinks() {
    const $nav = this.shadowRoot!.querySelector("#footer-nav");
    if ($nav) $nav.remove();

    if (this.#links.length) {
      let $linksElement = "";
      for (let i = 0, l = this.#links.length; i < l; i++) {
        $linksElement += `<li class="footer-nav-item"><a class="footer-nav-link" href="${this.#links[i].href}">${this.#links[i].label}</a></li>`;
      }
      const $nav = `<nav id="footer-nav" class="footer-nav" role="navigation" aria-label="Informations complémentaires"><ul class="footer-nav-list list-unstyled">${$linksElement}</ul></nav>`;
      this.$copyright.insertAdjacentHTML("afterend", $nav);
    }
  }

  /** Récupère le contraste au chargement de la page */
  private _checkCookies() {
    const accessCookie = document.cookie
      .split("; ")
      .find((row) => row.startsWith(FTFooterConseiller.COOKIES_NAME))
      ?.split("=")[1];
    if (accessCookie === "true") {
      this._setContrast();
    }
  }

  /** Enregistre les préférences utilisateur */
  private _setCookies() {
    let expDate = new Date();
    expDate.setMonth(expDate.getMonth() + FTFooterConseiller.COOKIES_EXP_MONTHS);
    document.cookie =
      FTFooterConseiller.COOKIES_NAME + this.#isContrastActive + ";domain=" + this.#domain + ";path=/" + ";expires=" + expDate.toUTCString();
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

  /** Applique le contraste renforcé, modifie les cookies et le bouton de contraste */
  private _setContrast() {
    this.#isContrastActive = true;
    this.$contrastBtn.querySelector(".icon")?.classList.remove("icon-eye");
    this.$contrastBtn.querySelector(".icon")?.classList.add("icon-eye-close");
    this.$contrastBtn.querySelector(".btn-content")!.innerHTML = "Désactiver le contraste renforcé";

    document.body.classList.add("accessibility", "high-contrast");
    this._setCookies();
    this._setAlert("Le contraste renforcé est activé");
    const event = new CustomEvent("ft-footer-conseiller-contrast", {
      bubbles: true,
      composed: true,
      cancelable: true,
      detail: { isContrastActive: true },
    });
    this.dispatchEvent(event);
  }

  /** Enlève le contraste renforcé, modifie les cookies et le bouton de contraste */
  private _unsetContrast() {
    this.#isContrastActive = false;
    this.$contrastBtn.querySelector(".icon")?.classList.add("icon-eye");
    this.$contrastBtn.querySelector(".icon")?.classList.remove("icon-eye-close");
    this.$contrastBtn.querySelector(".btn-content")!.innerHTML = "Activer le contraste renforcé";

    document.body.classList.remove("accessibility", "high-contrast");
    this._setCookies();
    this._setAlert("Le contraste renforcé est désactivé");
    const event = new CustomEvent("ft-footer-conseiller-contrast", {
      bubbles: true,
      composed: true,
      cancelable: true,
      detail: { isContrastActive: false },
    });
    this.dispatchEvent(event);
  }

  /** Permet de notifier le changement de contraste */
  private _setAlert(msg: string) {
    const $status = this.shadowRoot!.querySelector("#contrast-status")! as HTMLElement;
    $status.innerHTML = `<p>${msg}</p>`;
    setTimeout(() => {
      $status.innerHTML = "";
    }, 500);
  }

  // ***** INTERACTIONS *****
  /** Au click sur le bouton pour remonter en haut, place le focus sur le <body> et remonte le scroll en haut de page */
  private readonly _onClickBackToTop = () => {
    if (document.body.getAttribute("tabindex") !== "-1") document.body.setAttribute("tabindex", "-1");
    document.body.focus();
    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;
  };

  /** Switch le contraste au click sur le bouton de contraste */
  private readonly _onClickContrast = () => {
    this.#isContrastActive ? this._unsetContrast() : this._setContrast();
  };
}

if (!globalThis.customElements.get("ft-footer-conseiller")) globalThis.customElements.define("ft-footer-conseiller", FTFooterConseiller);
