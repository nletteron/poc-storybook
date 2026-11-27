import { FTElement } from "@dsft/ft-element";
import { warn } from "@dsft/ft-utils";
import { htmlTemplateDistant } from "./templates/ft-captcha.html";
import { cssStylesheetDistant } from "./templates/ft-captcha.css";
import { challenge } from "./modules/challenge";
import { checkingState, invalidState, invalidStateBtn, validState, waitingState } from "./templates/ft-captcha-states.html";

/** Evènements envoyés par le webcomposant FTCaptchaDistant */
export type FTCaptchaDistantEvents = "ft-captcha-validation";

/** Challenge récupéré via l'API */
export interface FTCaptchaChallenge {
  algorithm: string;
  challenge: string;
  salt: string;
  signature: string;
}

/** Renvoyé après une validation du captcha */
export interface FTCaptchaDistantValidation {
  /** Vrai si le captcha est réussi, false sinon */
  isCaptchaValid: boolean;
  /** Vrai si la solution a été trouvée */
  isSolutionValid: boolean;
  /** Vrai si le honeypot a été rempli */
  honeyPotFilled: boolean;
  /** Nombre de millisecondes écoulées avant la validation */
  millisecondsToFill: number;
  /** Challenge à résoudre */
  challenge: FTCaptchaChallenge;
}

export class FTCaptchaDistant extends FTElement {
  // ***** VARIABLES *****
  // Constantes
  /** Nom du webcomposant affiché dans les logs */
  static readonly NAME = "FTCaptcha";
  static readonly CHALLENGE_API = "%CAPTCHA_API%/captcha/v1/altcha";

  // Références HTML
  /** Champ à destination des bots */
  $honeypot!: HTMLInputElement;
  /** Consignes et messages de status */
  $content!: HTMLDivElement;
  /** Case à cocher du captcha */
  $input?: HTMLInputElement;
  /** Message de status en cas de réussite */
  $status!: HTMLElement;
  /** Message d'alerte en cas d'échec */
  $alert!: HTMLElement;

  // Variables internes
  _challengeModule: any;
  #initTimer = 0;
  #captcha?: FTCaptchaChallenge;

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super(htmlTemplateDistant);
    this._challengeModule = challenge; // pour les tests, accès au module

    this._initHTMLRefs();
    this._initEvents();
    this.shadowRoot!.adoptedStyleSheets = [cssStylesheetDistant];
  }

  protected override _initHTMLRefs(): void {
    this.$honeypot = this.shadowRoot!.querySelector("#ft-captcha-hn")!;
    this.$content = this.shadowRoot!.querySelector("#ft-captcha-content")!;
    this.$input = this.$content.querySelector("input")!;
    this.$status = this.$content.querySelector("[role='status']")!;
    this.$alert = this.$content.querySelector("[role='alert']")!;
  }

  protected override _initEvents(): void {
    this.$input?.addEventListener("change", this._onCheck, { once: true });
  }

  protected override _init() {
    this.#initTimer = Date.now();
  }

  override disconnectedCallback() {
    // Pas d'usage
  }

  // ***** PARAMETRES *****
  static override get observedAttributes() {
    return [];
  }

  protected override _attributesActions(name: string, oldValue: string | null, newValue: string | null): void {
    // Pas de paramètres pour ce webcomposant
  }

  // ***** API *****
  /** Lance la validation du challenge */
  public validate() {
    this._setWaitingState();
    return challenge
      .get(FTCaptchaDistant.CHALLENGE_API)
      .then((captcha: FTCaptchaChallenge) => {
        this.#captcha = captcha;
        return challenge.run(captcha);
      })
      .then(({ captcha, solution }: { captcha: FTCaptchaChallenge; solution: any }) => {
        if (solution?.number === undefined) {
          throw new Error("FTCaptcha - Le résultat du challenge n'est pas cohérent.");
        } else {
          const payload = challenge.createPayload(captcha, solution, Boolean(this.$honeypot.value), this.#initTimer);
          return challenge.post(FTCaptchaDistant.CHALLENGE_API + "/validation", payload);
        }
      })
      .then((isSolutionValid: boolean) => {
        this._onChallengeResolved(isSolutionValid);
      })
      .catch((err: Error) => {
        this._onChallengeError(err);
      });
  }

  /** Permet de réinitialiser le captcha */
  public initialize() {
    this._onRetryBtn();
  }

  // ***** FONCTIONS PRIVEES *****
  get _cssLoaded(): boolean {
    const $elem = this.shadowRoot!.firstElementChild as HTMLElement;
    return globalThis.getComputedStyle($elem).getPropertyValue("box-sizing") === "border-box";
  }

  /**
   * Lorsque le challenge a fini d'être résolu, il peut être validé ou non. On retourne le résultat au projet
   * @param {boolean} isSolutionValid True si la solution calculée a été validée, false sinon
   */
  private _onChallengeResolved(isSolutionValid: boolean) {
    if (isSolutionValid && !this.$honeypot.value) {
      this._setValidState();
      this._sendValidationEvent(true, isSolutionValid);
    } else {
      this._setInvalidState();
      this._sendValidationEvent(false, isSolutionValid);
    }
  }

  /**
   * Lorsque le challenge retourne une erreur (mauvaise validation, API ko, ...), affiche l'état invalide et envoie le détail
   * @param {string} err Message de l'erreur
   */
  private _onChallengeError(err: Error) {
    warn(FTCaptchaDistant.NAME, "Problème lors de la récupération ou la validation du challenge", err);
    this._setInvalidState();
    this._sendValidationEvent(false, false);
  }

  /**
   * Envoie l'évènement de validation au projet appelant
   * @param {boolean} isCaptchaValid Le captcha est considéré comme valide
   * @param {boolean} isSolutionValid La solution calculée est valide
   * @emits onValidation
   */
  private _sendValidationEvent(isCaptchaValid: boolean, isSolutionValid: boolean) {
    if (this.#captcha) {
      const detail: FTCaptchaDistantValidation = {
        isCaptchaValid: isCaptchaValid,
        isSolutionValid: isSolutionValid,
        honeyPotFilled: !!this.$honeypot.value,
        millisecondsToFill: Math.floor(Date.now() - this.#initTimer),
        challenge: this.#captcha,
      };

      this._emit("ft-captcha-validation", {
        detail: detail,
      });
      // Support de l'ancien nom
      this._emit("onValidation", {
        detail: detail,
      });
    }
  }

  /** Affiche la case à cocher pour valider le challenge. */
  private _setCheckingState() {
    this.$content.insertAdjacentHTML("beforeend", checkingState);
    this.$input = this.$content.querySelector("input")!;
    this.$input.addEventListener("change", this._onCheck, { once: true });
    this.$input!.focus();
  }

  /** Affiche le spinner en attendant la réponse du serveur et supprime l'état "checking" précédent. */
  private _setWaitingState() {
    this.$content.querySelector(".form-check")?.remove();
    this.$status.innerHTML = waitingState;
  }

  /** Affiche l'état validé et supprime l'état "waiting" précédent. */
  private _setValidState() {
    this.$status.innerHTML = "";
    this.$alert.innerHTML = validState;
  }

  /**
   * Affiche l'état invalidé et supprime l'état "waiting" précédent.
   * Ajoute un bouton pour réessayer le challenge.
   */
  private _setInvalidState() {
    this.$status.innerHTML = "";
    this.$alert.innerHTML = invalidState;
    this.$content.insertAdjacentHTML("beforeend", invalidStateBtn);
    const $btn = this.$content.querySelector("button")!;
    $btn!.addEventListener("click", this._onRetryBtn, { once: true });
    $btn!.focus();
  }

  // ***** INTERACTIONS *****
  /** Supprime l'état "invalidé" et affiche l'état "checking" */
  private readonly _onRetryBtn = () => {
    this.$alert.innerHTML = "";
    this.$content.querySelector("button")?.remove();
    this._setCheckingState();
  };

  /** Valide le challenge au click sur la case à cocher */
  private readonly _onCheck = () => {
    this.validate();
  };
}

if (!globalThis.customElements.get("ft-captcha-distant")) globalThis.customElements.define("ft-captcha-distant", FTCaptchaDistant);
