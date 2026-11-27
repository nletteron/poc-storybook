import { FTDirective, FTDirectiveManager, HTMLElementWithDirective } from "@dsft/ft-directive";

export type FTMaskType = "date" | "hour";
type FTMaskDelimiteur = "/" | ":";

interface MaskConfig {
  delimiteur: FTMaskDelimiteur;
  maxDigits: number;
  delimitPositions: number[];
}

const MASK_CONFIGS: Record<FTMaskType, MaskConfig> = {
  date: {
    delimiteur: "/",
    maxDigits: 8,
    delimitPositions: [2, 5],
  },
  hour: {
    delimiteur: ":",
    maxDigits: 4,
    delimitPositions: [2],
  },
};

const DIGIT_REGEX = /^\d$/;
const EXTRACT_DIGITS_REGEX = /\D/g;
const COUNT_DIGITS_REGEX = /\d/g;
const CONTROL_KEYS = new Set(["ArrowLeft", "ArrowRight", "Tab", "Home", "End"]);
const EDITION_COMMANDS = new Set(["c", "v", "a"]);
const DELETION_KEYS = new Set(["Backspace", "Delete"]);

export class FTMaskDirective extends FTDirective {
  // ***** VARIABLES *****
  #lastKey?: string;
  #type: FTMaskType = "date";
  #prevValue = "";

  #deletionPos = 0;

  constructor($trigger: HTMLElement) {
    super($trigger);
    this._init();
  }

  /** Récupère le champ input avec assertion du type pour Typescript */
  private get input(): HTMLInputElement {
    return this.$trigger as HTMLInputElement;
  }

  /** Récupère la configuration du masque selon le type */
  private get config(): MaskConfig {
    return MASK_CONFIGS[this.#type];
  }

  /** Ajoute sur le champ les évènements nécessaires à la directive */
  protected override _init() {
    this.$trigger.addEventListener("keydown", this._onKeydown);
    this.$trigger.addEventListener("input", this._onInput);
    this.$trigger.addEventListener("paste", this._onPaste);

    this.#type = (this.$trigger.dataset["ftMask"] as FTMaskType) || "date";
  }

  // ***** FONCTIONS PRIVEES *****
  // *** POSITION CURSEUR ***
  /**
   * Indique que l'utilisateur a saisi après la position du délimiteur d'une position donnée
   * @param digits Ensemble des chiffres saisis
   * @param delimPos Position du délimiteur à vérifier
   * @param caretPos Position du curseur de saisie
   * @returns Vrai si l'utilisateur a dépassé la position du délimiteur, faux sinon
   */
  private _isUserAfterDelimitPos(digits: string, delimPos: number, caretPos: number): boolean {
    const isNewDigit = this.#lastKey ? DIGIT_REGEX.test(this.#lastKey) : false;
    return digits.length >= delimPos && isNewDigit && caretPos >= delimPos + 1;
  }

  /**
   * Calcule la nouvelle position du caret en se basant sur le nombre de chiffres
   * avant la position initiale et en ajoutant le décalage pour les délimiteurs présents / ajoutés
   * @param oldValue Ancienne valeur du champ
   * @param oldCaretPos Ancienne position du curseur
   * @param newValue Nouvelle valeur dans le champ
   */
  private _calculateCaretPos(oldValue: string, oldCaretPos: number, newValue: string): number {
    const digitsBeforeCaret = (oldValue.slice(0, oldCaretPos).match(COUNT_DIGITS_REGEX) || []).length;
    let newPos = digitsBeforeCaret;

    if (digitsBeforeCaret > 1) newPos++; // compte le délimiteur après le jour ou l'heure
    if (this.#type === "date" && digitsBeforeCaret > 3) newPos++; // compte le délimiteur après le mois pour la date uniquement

    return Math.min(newPos, newValue.length);
  }

  /**
   * Place le curseur au bon endroit après une saisie, une suppression, ...
   * @param raw Donnée brut du champ
   * @param initialCaretPos Position du curseur avant la saisie
   * @param formattedValue Valeur formattée
   */
  private _setCaretPos(raw: string, initialCaretPos: number, formattedValue: string) {
    // Vérifie si un délimiteur a été supprimé
    if (this.#deletionPos >= 0 && this.#prevValue[this.#deletionPos] === this.config.delimiteur) {
      return this.#deletionPos;
    }

    const newCaretPos = this._calculateCaretPos(raw, initialCaretPos, formattedValue);
    this.input.setSelectionRange(newCaretPos, newCaretPos);
  }

  // *** CLAVIER ***
  /**
   * Permet de savoir si une combinaison de touche correspond à un copier / coller / sélectionner
   * @param e Evènement clavier
   * @returns Vrai si la combinaison est une commande pour copier / coller / sélectionner
   */
  private _isEditionCommand(e: KeyboardEvent): boolean {
    return (e.ctrlKey || e.metaKey) && EDITION_COMMANDS.has(e.key.toLowerCase());
  }

  /**
   * Permet de savoir si la touche appuyée est une touche de contrôle
   * @param key Touche clavier
   * @returns Vrai si la touche est une touche de contrôle, faux sinon
   */
  private _isControlKey(key: string): boolean {
    return CONTROL_KEYS.has(key);
  }

  /**
   * Permet de savoir si la touche appuyée est une touche de suppression
   * @param key Touche clavier
   * @returns Vrai si la touche est une touche de suppression, faux sinon
   */
  private _isDeletionKey(key: string): boolean {
    return DELETION_KEYS.has(key);
  }

  /** Pour Backspace et Delete, on enregistre la position et la valeur */
  private _handleDeletionKey(key: string): void {
    const selectionStart = this.input.selectionStart || 0;
    this.#deletionPos = key === "Backspace" ? selectionStart - 1 : selectionStart;
    this.#prevValue = this.input.value;
  }

  /** Autorise manuellement le délimiteur uniquement si le curseur est à la bonne position */
  private _handleDelimiterKey(e: KeyboardEvent): void {
    const caretPos = this.input.selectionStart || 0;
    const isValidDelimPos = this.config.delimitPositions.includes(caretPos);

    if (!isValidDelimPos) e.preventDefault();
  }

  /** Pour toutes les autres touches, n'autorise que les chiffres */
  private _handleOtherKey(e: KeyboardEvent): void {
    if (!DIGIT_REGEX.test(e.key)) {
      e.preventDefault();
      return;
    }
    this.#lastKey = e.key;
  }

  // *** FORMATTAGE ***
  /** Gère les événements "paste" pour reformater le texte collé */
  private _formatPastedData(digits: string): string {
    let result = "";

    // 2 premiers chiffres + délimiteur
    if (digits.length >= 2) {
      result += digits.substring(0, 2) + this.config.delimiteur;
    }

    // chiffres du milieu
    if (this.#type === "hour") {
      result += digits.substring(2, this.config.maxDigits);
    } else if (digits.length >= 4) {
      result += digits.substring(2, 4) + this.config.delimiteur;
      result += digits.substring(4, this.config.maxDigits);
    }

    return result;
  }

  /**
   * Calcule si un délimiteur doit être ajouté à la saisie
   * @param part Partie à analyser (jour, mois ou heure)
   * @param digits Chaîne contenant tous les chiffres déjà saisis
   * @param raw Donnée brut dans le champ (avec les délimiteurs)
   * @param delimPos Position souhaitée du délimiteur dans le champ pour cette partie
   * @param caretPos Position du curseur
   * @returns Partie avec le délimiteur ajouté si besoin, ou la partie telle quelle sinon
   */
  private _formatPart(part: string, digits: string, raw: string, delimPos: number, caretPos: number): string {
    // Si la partie n'est pas complète et ne contient qu'un chiffre
    if (part.length !== 2) return part;

    // Vrai si la partie a déjà un délimiteur qui la suit
    const hasManualDelim = raw[delimPos] === this.config.delimiteur;
    // Vrai si un chiffre vient d'être saisi après la position où devrait se trouver le délimiteur
    const hasNewDigitAtDelimPos = this._isUserAfterDelimitPos(digits, delimPos, caretPos);
    // Vrai si la saisie vient de se compléter (cas du copié collé, suppression d'un caractère au milieu, ...)
    const isFull = digits.length === this.config.maxDigits;

    const shouldDelimit = hasManualDelim || hasNewDigitAtDelimPos || isFull;
    return shouldDelimit ? part + this.config.delimiteur : part;
  }

  /**
   * Ajoute les délimiteurs aux sous-parties d'une saisie
   * @param digits Chiffres uniquement d'une saisie
   * @returns Donnée formattée avec les délimiteurs
   */
  private _formatInput(digits: string): string {
    let result = "";

    // Partie 1: jour/heure (2 chiffres)
    const part1 = digits.substring(0, 2);
    result += this._formatPart(part1, digits, this.input.value, 2, this.input.selectionStart || 0);

    if (this.#type === "date") {
      // Partie 2: mois (2 chiffres)
      const part2 = digits.substring(2, 4);
      result += this._formatPart(part2, digits, this.input.value, 5, this.input.selectionStart || 0);

      // Partie 3: année (4 chiffres)
      result += digits.substring(4, 8);
    } else {
      // Partie 2: minutes (2 chiffres)
      result += digits.substring(2, 4);
    }

    return result;
  }

  // ***** INTERACTIONS *****
  /** Contrôle les touches autorisées ou non */
  readonly _onKeydown = (e: KeyboardEvent) => {
    if (this._isEditionCommand(e)) return;
    if (this._isControlKey(e.key)) return;

    if (this._isDeletionKey(e.key)) {
      this._handleDeletionKey(e.key);
      return;
    }

    if (e.key === this.config.delimiteur) {
      this._handleDelimiterKey(e);
      return;
    }

    this._handleOtherKey(e);
  };

  /** Gère les événements "paste" pour reformater le texte collé */
  readonly _onPaste = (e: ClipboardEvent) => {
    e.preventDefault();
    const clipboardData = e.clipboardData?.getData("text") || "";
    // Supprime tout sauf les chiffres et limite la longueur à celle autorisée
    const digits = clipboardData.replaceAll(EXTRACT_DIGITS_REGEX, "").substring(0, this.config.maxDigits);
    this.input.value = this._formatPastedData(digits);
  };

  /** Gère la mise en forme automatique de la date au fur et à mesure de la saisie */
  readonly _onInput = () => {
    const raw = this.input.value;
    const initialCaretPos = this.input.selectionStart || 0;

    // Extraction et limitation des chiffres
    let digits = raw.replaceAll(EXTRACT_DIGITS_REGEX, "").substring(0, this.config.maxDigits);

    // Formatage
    const formattedValue = this._formatInput(digits);
    this.input.value = formattedValue;

    // Repositionnement du caret
    this._setCaretPos(raw, initialCaretPos, formattedValue);

    // Réinitialisation des flags
    this.#deletionPos = -1;
    this.#lastKey = undefined;
  };
}

export class FTMaskDirectiveManager extends FTDirectiveManager {
  constructor() {
    super("ft-mask");
  }

  public override init($elem: HTMLElementWithDirective): void {
    $elem[this.directiveProperty] = new FTMaskDirective($elem);
  }
}
export const ftMaskDirectiveManager = new FTMaskDirectiveManager();

const w = globalThis as any;
if (!w.ftMaskDirectiveManager) w.ftMaskDirectiveManager = ftMaskDirectiveManager;
if (!w.ftMaskDirective) w.ftMaskDirective = FTMaskDirective;
