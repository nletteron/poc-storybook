import { FTDirective, FTDirectiveManager, HTMLElementWithDirective } from "@dsft/ft-directive";
import { generateUID, getNotificationContainer } from "@dsft/ft-utils";

/**
 * - Rien n'est annoncé tant que la saisie est au-dessus de max(10%, 8)
 * - Arrivé à max(10%, 8) une alerte annonce que la saisie approche de la fin
 * - Entre max(10%, 8) et 0 un status annonce le nombre restant après chaque pause de saisie
 * - Arrivé à 0 une alerte est envoyée à chaque saisie
 */
export class FTCharcounterDirective extends FTDirective {
  // ***** VARIABLES *****
  // Références HTML
  /** Elément HTML contenant les messages de status */
  $status!: HTMLElement;
  /** Elément HTML contenant les messages d'alerte */
  $alert!: HTMLElement;
  /** Paragraphe contenant le message du compteur de caractère */
  $charcounter!: HTMLParagraphElement;

  // Variables internes
  /** Identifiant du trigger */
  #id!: string;
  /** Nombre maximum de caractères */
  #maxLength = 0;
  /** Timeout en cours */
  #timeoutInstance!: number;
  /** Seuil à partir duquel le nombre de caractères restant est restitué */
  #vocaliseThreshold = 0;

  /** Message dans la console quand l'identifiant n'est pas présent sur le trigger */
  static readonly MSG_NO_ID = "FTCharcounter - L'attribut 'id' n'est pas présent sur l'élément";
  /** Message dans la console quand le compteur de caractère n'est pas présent sur le trigger */
  static readonly MSG_NO_MAXLENGTH = "FTCharcounter - L'attribut 'maxlength' n'est pas présent sur l'élément";

  /**
   * Constructeur
   * @param $trigger Champ sur lequel doit être mis le compteur de caractères
   */
  constructor($trigger: HTMLElement) {
    super($trigger);
    this._init();
  }

  protected override _init() {
    this.$status = getNotificationContainer(this.$trigger, "status");
    this.$alert = getNotificationContainer(this.$trigger, "alert");
    this._getId();
    this._getMaxlength();
    this._calculateTreshold();

    this._initCharcounterText();
    this._supportDirectValueChange();
    this.$trigger.addEventListener("keyup", this._onKeyup);
    this.$trigger.addEventListener("input", this._onInput);
    this.$trigger.addEventListener("blur", this._onBlur);
  }

  // ***** API *****
  /**
   * Fournit le texte à afficher contenant le nombre de caractères restants dans un champ
   * @returns {string} Texte du nombre de caractères restants
   */
  public getText() {
    const nbCarRestants = this._getNbCarRestants();
    const txtAccorde = nbCarRestants > 1 ? "caractères restants" : "caractère restant";
    const chiffre = nbCarRestants === 0 ? "Aucun" : nbCarRestants;
    return `${chiffre} ${txtAccorde}`;
  }

  // ***** FONCTIONS PRIVEES *****
  /**
   * Nombre de caractères restants dans le champ
   * @returns Nombre de caractères restants
   */
  private _getNbCarRestants() {
    return this.#maxLength - (this.$trigger as HTMLInputElement).value.length;
  }

  /**
   * Vérifie si une touche appuyée correspond à une saisie
   * @param key Touche
   * @returns Vrai si la touche est une saisie, faux sinon
   */
  private _isLetterKey(key: string) {
    const excludedKeys = [
      "Tab",
      "Shift",
      "Control",
      "Alt",
      "CapsLock",
      "Escape",
      "PageUp",
      "PageDown",
      "End",
      "Home",
      "ArrowLeft",
      "ArrowUp",
      "ArrowRight",
      "ArrowDown",
      "Insert",
      "Meta",
    ];

    // Vérifie si le keycode est dans la liste des keycodes à exclure :
    if (excludedKeys.includes(key)) {
      return false;
    } else {
      return true;
    }
  }

  /** Le seuil de vocalisation est le maximum entre 5 caractères ou 10% du nombre maximum de caractères */
  private _calculateTreshold() {
    this.#vocaliseThreshold = Math.max(8, this.#maxLength * 0.1);
  }

  /** Si l'élément de formulaire a un ID, le récupère, sinon génère un ID et le lui assigne */
  private _getId(): void {
    if (this.$trigger.id) {
      this.#id = "charcounter-" + this.$trigger.id;
    } else {
      console.warn(FTCharcounterDirective.MSG_NO_ID);
      const UID = generateUID("input-", this.$root as Document | ShadowRoot);
      this.#id = "charcounter-" + UID;
      this.$trigger.setAttribute("id", UID);
    }
  }

  /** Vérifie que le textarea possède un nombre de caractère maximal et le récupère */
  private _getMaxlength(): void {
    const $input = this.$trigger as HTMLInputElement;
    if ($input.maxLength < 0) {
      console.warn(FTCharcounterDirective.MSG_NO_MAXLENGTH);
    } else {
      this.#maxLength = $input.maxLength;
    }
  }

  /** Ajoute le paragraphe visible reprenant le compteur de caractères */
  private _initCharcounterText(): void {
    const charcounterHTML = `<p id="${this.#id}" class="form-counter">${this.getText()}</p>`;
    this.$trigger.insertAdjacentHTML("afterend", charcounterHTML);
    this.$charcounter = this.$root.querySelector(`#${this.#id}`) as HTMLParagraphElement;
  }

  /**
   * En Angular, les ReactiveForms changent directement la valeur d'un champ en passant par la propriété value.
   * En passant par la propriété directement, l'évènement "input" n'est pas envoyé.
   * On surcharge les getter et setter pour intercepter les changements à value.
   * cf https://developer.mozilla.org/en-US/docs/Web/API/Element/input_event
   */
  private _supportDirectValueChange(): void {
    if (this.$trigger.nodeName === "TEXTAREA" || this.$trigger.nodeName === "INPUT") {
      const prototype = this.$trigger.nodeName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const valueDescriptor = Object.getOwnPropertyDescriptor(prototype, "value");

      Object.defineProperty(this.$trigger, "value", {
        get: () => {
          // Getter d’origine
          return valueDescriptor!.get?.call(this.$trigger);
        },
        set: (newValue) => {
          // Setter d’origine pour conserver le comportement natif
          valueDescriptor!.set?.call(this.$trigger, newValue);
          this._onInput();
          this._onKeyup();
        },
      });
    }
  }

  /** Vide les messages d'alerte et de status, et supprime les timeout en cours */
  private _emptyAll() {
    clearTimeout(this.#timeoutInstance);
    this.$status.innerHTML = "";
    this.$alert.innerHTML = "";
  }

  // ***** INTERACTIONS *****
  /**
   * Quand la saisie change dans le champ, met à jour le nombre de caractères restants affichés
   * et le restitue aux TAs après un laps de temps pour éviter de surcharger à chaque appui de touche
   */
  private readonly _onInput = () => {
    const newTxt = this.getText();
    this.$charcounter.innerText = newTxt;
    this._emptyAll();

    const nbCarRestants = this._getNbCarRestants();
    if (nbCarRestants < this.#vocaliseThreshold && nbCarRestants > 0) {
      this.#timeoutInstance = setTimeout(
        () => {
          this.$status.innerHTML = `<p>${newTxt}</p>`;
        },
        800,
        newTxt,
      );
    } else if (nbCarRestants === this.#vocaliseThreshold) {
      this.$alert.innerHTML = `<p>${newTxt}</p>`;
    }
  };

  /**
   * Utilisation de l'évènement keyup car l'évènement input n'est plus envoyé une fois le max du champ atteint, ce qui empêche de continuer de prévenir l'utilisateur
   * Quand l'utilisateur tente de saisir alors que le champ est déjà rempli, alerte les technologies d'assistance
   */
  private readonly _onKeyup = (event?: KeyboardEvent) => {
    if (this._isLetterKey(event?.key || "")) {
      const nbCarRestants = this._getNbCarRestants();
      if (nbCarRestants === 0) {
        this._emptyAll();
        this.$alert.innerHTML = `<p>${this.getText()}</p>`;
      }
    }
  };

  /** Quand l'utilisateur sort du champ, vide le status et l'alerte */
  private readonly _onBlur = () => {
    this._emptyAll();
  };
}

export class FTCharcounterDirectiveManager extends FTDirectiveManager {
  constructor() {
    super("ft-charcounter");
  }

  public override init($elem: HTMLElementWithDirective): void {
    $elem[this.directiveProperty] = new FTCharcounterDirective($elem);
  }
}
export const ftCharcounterDirectiveManager = new FTCharcounterDirectiveManager();

const w = globalThis as any;
if (!w.ftCharcounterDirectiveManager) w.ftCharcounterDirectiveManager = ftCharcounterDirectiveManager;
if (!w.ftCharcounterDirective) w.ftCharcounterDirective = FTCharcounterDirective;
