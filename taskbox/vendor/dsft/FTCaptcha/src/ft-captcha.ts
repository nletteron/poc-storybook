import { FTElement } from "@dsft/ft-element";
import { checkInt, checkEnum, deprecate, getNotificationContainer } from "@dsft/ft-utils";
import { htmlTemplate } from "./templates/ft-captcha.html";
import { cssStylesheet } from "./templates/ft-captcha.css";
import { FTCaptchaValidationMessage, FTCaptchaModeTexts } from "./ft-captcha.model";

/** Objet de configuration d'un webcomposant FTCaptcha */
export interface FTCaptchaConfig {
  /** Nombre de lettres du captcha textuel */
  length: number;
  /** Temps minimal de complétion du captcha pour que ce soit considéré comme rempli par un humain */
  timer: number;
  /** Mode du captcha : textuel ou calcul */
  mode: FTCaptchaMode;
}

/** Evènements envoyés par le webcomposant FTCaptcha */
export type FTCaptchaEvents = "ft-captcha-validation";

/** Valeurs possibles pour la propriété mode de FTCaptcha */
export type FTCaptchaMode = "text" | "calcul";

interface FTCaptchaValidation {
  isValid: boolean;
  isBot: boolean;
  honeyPotFilled: boolean;
  millisecondsToFill: number;
}

// ***** ATTRIBUTS OBSERVES *****
const Attributes = {
  LENGTH: "length",
  TIMER: "timer",
  MODE: "mode",
} as const;
type Attributes = (typeof Attributes)[keyof typeof Attributes];

export class FTCaptcha extends FTElement {
  // ***** VARIABLES *****
  // Constantes
  /** Nom du webcomposant affiché dans les logs */
  static readonly NAME = "FTCaptcha";
  static readonly DEFAULT_LENGTH = 8;
  static readonly DEFAULT_TIMER = 1000;
  static readonly DEFAULT_MODE: FTCaptchaMode = "text";

  // Références HTML
  /** Bouton pour valider la saisie */
  $validateBtn!: HTMLButtonElement;
  /** Bouton qui sert à réinitialiser le captcha */
  $initBtn!: HTMLButtonElement;
  /** Bouton qui permet d'écouter le captcha */
  $audioBtn!: HTMLButtonElement;
  /** Champ de saisie pour récopier la réponse */
  $input!: HTMLInputElement;
  /** Conteneur avec le label et le champ */
  $formGroup!: HTMLDivElement;
  /** Champ de saisie invisible pour tromper les robots */
  $honeypot!: HTMLInputElement;
  /** Elément contenant les messages de status de réussite ou échec */
  $status!: HTMLElement;
  /** Elément contenant le captcha à résoudre */
  $captcha!: HTMLSpanElement;
  /** Label du champ de saisie pour recopier le captcha */
  $label!: HTMLLabelElement;
  /** Contient l'entièreté du composant */
  $componentContainer!: HTMLDivElement;

  // Variables internes
  /** Nombre de lettres du captcha textuel */
  #length = FTCaptcha.DEFAULT_LENGTH;
  /** Temps minimal de complétion du captcha pour que ce soit considéré comme rempli par un humain */
  #timer = FTCaptcha.DEFAULT_TIMER;
  /** Mode du captcha : textuel ou calcul */
  #mode: FTCaptchaMode = FTCaptcha.DEFAULT_MODE;

  /** Captcha à résoudre */
  _captcha?: string;
  /** Résultat de l'opération pour le captcha en mode calcul */
  _captchaResult?: number;
  /** Date de démarrage du captcha */
  _currentTimer?: number;

  /** Messages affichés sous le champ selon le status de validation du captcha */
  _msg: FTCaptchaValidationMessage = {
    valid: "Validation réussie.",
    notSameTxt: "Le texte affiché et le texte recopié ne correspondent pas.",
    notSameCalcul: "Le résultat de l'opération n'est pas correcte.",
    botSuspicion: "La validation n'a pas pu être effectuée.",
  };

  /** Textes du label et du placeholder selon le mode du captcha */
  _txt: FTCaptchaModeTexts = {
    text: {
      label: `<span class="sr-only">Pour continuer&nbsp;</span>Recopiez le texte ci-dessus`,
      placeholder: "Recopiez le texte",
    },
    calcul: {
      label: `<span class="sr-only">Pour continuer&nbsp;</span>Rentrez le résultat de l'opération`,
      placeholder: "Résultat de l'opération",
    },
  };

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super(htmlTemplate);
    deprecate(FTCaptcha.NAME, "FTCaptcha", "Remplacer par FTCaptchaDistant", new Date("10/07/2025"));

    this._initHTMLRefs();
    this._initEvents();
    this.shadowRoot!.adoptedStyleSheets = [cssStylesheet];
  }

  protected override _initHTMLRefs(): void {
    this.$input = this.shadowRoot!.querySelector("#ft-captcha-answer")!;
    this.$honeypot = this.shadowRoot!.querySelector("#ft-captcha-hn")!;
    this.$validateBtn = this.shadowRoot!.querySelector("#ft-captcha-validate")!;
    this.$initBtn = this.shadowRoot!.querySelector("#ft-captcha-init")!;
    this.$audioBtn = this.shadowRoot!.querySelector("#ft-captcha-audio")!;
    this.$status = this.shadowRoot!.querySelector("#ft-captcha-status")!;
    this.$captcha = this.shadowRoot!.querySelector("#ft-captcha-generated")!;
    this.$label = this.shadowRoot!.querySelector("#ft-captcha-label")!;
    this.$formGroup = this.shadowRoot!.querySelector("#ft-captcha-group")!;
    this.$componentContainer = this.shadowRoot!.querySelector(".ft-captcha")!;
  }

  protected override _initEvents(): void {
    this.$validateBtn.addEventListener("click", this._onClickValidateBtn);
    this.$initBtn.addEventListener("click", this._onClickInitBtn);
    this.$audioBtn.addEventListener("click", this._onClickAudioBtn);
    this.$input.addEventListener("keydown", this._onPress);
  }

  protected override _init() {
    this.initialize();
  }

  override disconnectedCallback() {
    // Pas d'usage
  }

  // ***** PARAMETRES *****
  static override get observedAttributes() {
    return Object.values(Attributes);
  }

  protected override _attributesActions(name: string, oldValue: string | null, newValue: string | null): void {
    switch (name) {
      case Attributes.TIMER:
        this.#timer = checkInt(newValue, FTCaptcha.NAME, Attributes.TIMER, FTCaptcha.DEFAULT_TIMER);
        break;

      case Attributes.LENGTH:
        this.#length = this.#length = checkInt(newValue, FTCaptcha.NAME, Attributes.LENGTH, FTCaptcha.DEFAULT_LENGTH);
        break;

      case Attributes.MODE:
        this.#mode = checkEnum(newValue, FTCaptcha.NAME, Attributes.MODE, ["text", "calcul"], FTCaptcha.DEFAULT_MODE);
        this.initialize();
        break;
    }
  }

  /**
   * Timer minimum avant lequel une soumission entraîne une suspicion de bot
   * @param {string} value - Nombre en millisecondes.
   */
  set timer(value: unknown) {
    this._propertyToAttribute(Attributes.TIMER, value);
  }
  get timer(): number {
    return this.#timer;
  }

  /**
   * Longueur du captcha texte
   * @param {string} value - Longueur du captcha.
   */
  set length(value: unknown) {
    this._propertyToAttribute(Attributes.LENGTH, value);
  }
  get length(): number {
    return this.#length;
  }

  /**
   * Mode du captcha : texte ou calcul
   * @param {string} value - Mode du captcha.
   */
  set mode(value: unknown) {
    this._propertyToAttribute(Attributes.MODE, value);
  }
  get mode(): FTCaptchaMode {
    return this.#mode;
  }

  // ***** API *****
  /** Génère un nouveau captcha, l'insère dans le HTML et démarre le timer. */
  public initialize() {
    if (this.#mode === "text") this._initTextCaptcha();
    else this._initCalculCaptcha();

    this.$captcha.innerHTML = this._captcha!;
    this._currentTimer = Date.now();
    this._resetInput();
  }

  /**
   * Demande une validation de l'état actuel et affiche le message selon l'état :
   * - Si il y a une suspicion de bot ou que la soumission ne correspond pas au challenge, met dans l'état invalide
   * - Sinon met dans l'état valide
   * Envoie ensuite l'évènement de validation
   */
  public validate() {
    const validation = this._checkValues();

    this._setValidationState(validation);
    this._setMsg(this._getValidationMessage(validation));

    this._emit("ft-captcha-validation", { detail: validation });
    this._emit("onValidation", { detail: validation }); // Support de l'ancien nom d'évènement
  }

  // ***** FONCTIONS PRIVEES *****
  get _cssLoaded(): boolean {
    return globalThis.getComputedStyle(this.$input).getPropertyValue("position") === "relative";
  }

  /**
   * Ajoute les classes et les attributs pour afficher le message de succès.
   */
  _setAsValid() {
    this.$formGroup.classList.add("has-success");
    this.$formGroup.classList.remove("has-error");
    this.$status.classList.add("valid-feedback");
    this.$status.classList.remove("invalid-feedback");
    this.$input.removeAttribute("aria-invalid");
    this.$input.classList.remove("is-invalid");
    this.$input.classList.add("is-valid");
  }

  /**
   * Ajoute les classes et les attributs pour afficher le message d'échec.
   */
  _setAsInvalid() {
    this.$formGroup.classList.add("has-error");
    this.$formGroup.classList.remove("has-success");
    this.$status.classList.add("invalid-feedback");
    this.$status.classList.remove("valid-feedback");
    this.$input.setAttribute("aria-invalid", "true");
    this.$input.classList.add("is-invalid");
    this.$input.classList.remove("is-valid");
    this.$input.focus();
  }

  /**
   * Ajoute un message au champ
   * @param {string} msg Message à afficher
   */
  _setMsg(msg: string) {
    this.$status.innerHTML = `<p style="margin-bottom:0;">${msg}</p>`;
    this.$input.setAttribute("aria-describedby", "ft-captcha-status");
  }

  _setValidationState(validation: FTCaptchaValidation) {
    if (validation.isValid && !validation.isBot) {
      this._setAsValid();
      return;
    }

    this._setAsInvalid();
  }

  _getValidationMessage(validation: FTCaptchaValidation): string {
    if (validation.isBot) return this._msg.botSuspicion;
    if (validation.isValid) return this._msg.valid;
    return this.#mode === "text" ? this._msg.notSameTxt : this._msg.notSameCalcul;
  }

  /**
   * Remet à zéro le champ : supprime les classes et attributs d'erreur ou de succès, remet le placeholder et la longueur.
   * Supprime le message et ajoute ou non le barrage graphique du texte.
   */
  _resetInput() {
    let txt = this.#mode === "text" ? this._txt.text : this._txt.calcul;
    this.$label.innerHTML = txt.label;
    this.$input.value = "";
    this.$formGroup.classList.remove("has-success", "has-error");
    this.$input.removeAttribute("aria-invalid");
    this.$input.removeAttribute("aria-describedby");
    this.$input.setAttribute("placeholder", txt.placeholder);
    this.$status.innerHTML = "";
  }

  /***** Initialisation des captcha *****/
  /**
   *Génère un nombre de lettres et de chiffres aléatoires correspondant au nombre renseigné en paramètre.
   */
  _initTextCaptcha() {
    this._captcha = "";
    const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let counter = 0;
    while (counter < this.#length) {
      this._captcha += characters.charAt(Math.floor(Math.random() * characters.length));
      counter += 1;
    }

    this.$captcha.parentElement?.classList.add("with-line-through");
    this.$input.setAttribute("maxlength", this.#length.toString());
    this.$input.setAttribute("minlength", this.#length.toString());
    this.$input.setAttribute("size", this.#length.toString());
    this.$input.setAttribute("pattern", "[a-zA-Z0-9]*");
    this.$input.setAttribute("type", "text");
  }

  /**
   * Génère une addition à deux chiffres aléatoirement (entre 1 et 10)
   */
  _initCalculCaptcha() {
    let firstNumber = Math.floor(Math.random() * 10) + 1;
    let secondNumber = Math.floor(Math.random() * 10) + 1;
    this._captchaResult = firstNumber + secondNumber;
    this._captcha = firstNumber + " + " + secondNumber;

    this.$captcha.parentElement?.classList.remove("with-line-through");
    this.$input.setAttribute("max", "20");
    this.$input.setAttribute("min", "1");
    this.$input.removeAttribute("size");
    this.$input.removeAttribute("pattern");
    this.$input.removeAttribute("maxlength");
    this.$input.removeAttribute("minlength");
    this.$input.setAttribute("type", "number");
  }

  // ***** FONCTIONS PRIVEES *****
  /**
   * Vérifie la soumission :
   * - Indique si la valeur renseignée est égale au challenge
   * - Indique s'il y a une suspicion de bot
   *   - Le honey pot est renseigné
   *   - Le temps de soumission a été trop rapide
   * @returns Un objet de validation avec les différents indices
   */
  _checkValues(): FTCaptchaValidation {
    const answeredValue = this.$input.value;
    const isHoneyPot = this.$honeypot.value;
    let validation: FTCaptchaValidation = {
      isValid: false,
      isBot: false,
      honeyPotFilled: false,
      millisecondsToFill: Math.floor(Date.now() - this._currentTimer!),
    };

    if (isHoneyPot) {
      validation.isBot = true;
      validation.honeyPotFilled = true;
    }
    if (validation.millisecondsToFill <= this.#timer) {
      validation.isBot = true;
    }

    if (this.#mode === "text") {
      // prend en compte si l'utilisateur saisit en minuscule
      if (answeredValue.toUpperCase() === this._captcha) {
        validation.isValid = true;
      }
    } else if (Number.parseInt(answeredValue, 10) === this._captchaResult) {
      validation.isValid = true;
    }

    return validation;
  }

  // ***** INTERACTIONS *****
  /**
   * Quand l'utilisateur appuie sur entrée dans le champ, démarre une validation
   * @param {KeyboardEvent} event
   */
  private readonly _onPress = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      this.validate();
    }
  };

  /**
   * Au click sur le bouton pour changer le captcha, génère un nouveau captcha et met le focus dans le champ.
   */
  private readonly _onClickInitBtn = () => {
    this.initialize();
    this.$input.focus();
  };

  /**
   * A l'appuie sur le bouton de validation, valide la soumission.
   */
  private readonly _onClickValidateBtn = () => {
    this.validate();
  };

  /**
   * Vocalise le contenu du captcha.
   */
  /* istanbul ignore next */
  private readonly _onClickAudioBtn = () => {
    if (this._captcha) {
      const synth = globalThis.speechSynthesis;
      if (this.#mode === "text") {
        const letters = this._captcha.split("");
        letters.forEach((letter) => {
          const utterThis = new SpeechSynthesisUtterance(letter);
          synth.speak(utterThis);
        });
      } else {
        const utterThis = new SpeechSynthesisUtterance(this._captcha);
        synth.speak(utterThis);
      }
    }
  };
}

if (!globalThis.customElements.get("ft-captcha")) globalThis.customElements.define("ft-captcha", FTCaptcha);
