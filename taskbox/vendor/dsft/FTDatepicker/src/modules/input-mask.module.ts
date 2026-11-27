export default class Mask {
  $input: HTMLInputElement;

  private _lastKey?: string;

  // Permettent de gérer le cas de suppression manuelle d'un slash
  private _isDeletion = false;
  private _deletionPos = 0;
  private _prevValue = "";

  constructor(input: HTMLInputElement) {
    this.$input = input;
    this._addEvents();
  }

  // ***** API *****
  /** Supprime les évènements mis sur le champ */
  remove() {
    this.$input.removeEventListener("keydown", this._onKeydown);
    this.$input.removeEventListener("input", this._onInput);
    this.$input.removeEventListener("paste", this._onPaste);
  }

  // ***** PRIVATE FUNCTIONS *****
  /** Ajoute sur le champ les évènements nécessaires à la directive */
  private _addEvents() {
    this.$input.addEventListener("keydown", this._onKeydown);
    this.$input.addEventListener("input", this._onInput);
    this.$input.addEventListener("paste", this._onPaste);
  }

  /**
   * Permet de savoir si une combinaison de touche correspond à un copier / coller / sélectionner
   * @param e Evènement clavier
   * @returns Vrai si la combinaison est une commande pour copier / coller / sélectionner
   */
  private _isEditionCommand(e: KeyboardEvent): boolean {
    return (e.ctrlKey || e.metaKey) && ["c", "v", "a"].includes(e.key.toLowerCase());
  }

  /**
   * Permet de savoir si la touche appuyée est une touche de contrôle
   * @param key Touche clavier
   * @returns Vrai si la touche est une touche de contrôle, faux sinon
   */
  private _isControlKey(key: string): boolean {
    const controlKeys = ["ArrowLeft", "ArrowRight", "Tab", "Home", "End"];
    return controlKeys.includes(key);
  }

  /**
   * Indique que l'utilisateur a tappé après la position du "/" pour une position donnée
   * @param digits Ensemble des chiffres saisis
   * @param slashPos Position souhaitée du "/" dans l'input
   * @param initialCaretPos Position du curseur de saisie
   * @returns Vrai si l'utilisateur a dépassé la position du "/", faux sinon
   */
  private _isUserAfterSlashPos(digits: string, slashPos: number, initialCaretPos: number): boolean {
    const numberRegexp = new RegExp(/\d/);
    if (digits.length >= slashPos && this._lastKey && numberRegexp.exec(this._lastKey) && initialCaretPos >= slashPos + 1) return true;
    else return false;
  }

  /**
   * Permet d'ajouter le "/" au jour ou au mois selon la saisie
   * @param part Partie à analyser (jour ou mois)
   * @param digits Chaîne contenant tous les chiffres déjà saisis
   * @param raw Donnée brut dans le champ (avec les "/")
   * @param slashPos Position souhaitée du "/" dans le champ pour cette partie
   * @param initialCaretPos Position du curseur
   * @returns Chaîne avec le "/" au besoin
   */
  private _manageSlash(part: string, digits: string, raw: string, slashPos: number, initialCaretPos: number): string {
    let result = part;
    if (part.length === 2) {
      // Si l'utilisateur a saisi manuellement "/" au bon endroit
      // OU si un chiffre vient d'être saisi à la position concernée
      // OU si la date a le nombre complet de chiffres et qu'une modification a eu lieu
      // on ajoute le "/"
      if (raw[slashPos] === "/" || this._isUserAfterSlashPos(digits, slashPos, initialCaretPos) || digits.length === 8) {
        result += "/";
      }
    }
    return result;
  }

  /**
   * Calcule la nouvelle position du caret en se basant sur le nombre de chiffres
   * avant la position initiale et en ajoutant le décalage pour les "/" présents.
   */
  private _calculateCaretPos(oldValue: string, oldCaretPos: number, newValue: string): number {
    // Compter le nombre de chiffres dans l'ancienne valeur avant oldCaretPos
    const digitsBeforeCaret = (oldValue.slice(0, oldCaretPos).match(/\d/g) || []).length;
    let pos = digitsBeforeCaret;
    if (digitsBeforeCaret > 1) pos++; // ajout du "/" après le jour
    if (digitsBeforeCaret > 3) pos++; // ajout du "/" après le mois
    return Math.min(pos, newValue.length);
  }

  // ***** EVENTS *****
  /**
   * Contrôle les touches autorisées ou non
   * @param KeyboardEvent e Evènement clavier
   */
  readonly _onKeydown = (e: KeyboardEvent) => {
    if (this._isEditionCommand(e)) return;
    if (this._isControlKey(e.key)) return;

    // Pour Backspace et Delete, on enregistre la position et la valeur
    if (e.key === "Backspace" || e.key === "Delete") {
      this._isDeletion = true;
      const pos = this.$input.selectionStart || 0;
      // Pour Backspace, le caractère supprimé se trouve juste avant le caret
      this._deletionPos = e.key === "Backspace" ? pos - 1 : pos;
      this._prevValue = this.$input.value;
      // Autoriser l'action
      return;
    }

    // Autoriser manuellement "/" uniquement si le caret est à l'indice 2 ou 5
    if (e.key === "/") {
      if (this.$input.selectionStart !== 2 && this.$input.selectionStart !== 5) {
        e.preventDefault();
      }
      return;
    }

    // Pour toutes les autres touches, n'autorise que les chiffres
    const numberRegexp = new RegExp(/^\d$/);
    if (!numberRegexp.exec(e.key)) {
      e.preventDefault();
      return;
    }

    this._lastKey = e.key;
  };

  /**
   * À chaque modification, reconstruit la valeur en se basant sur les chiffres saisis,
   * en insérant automatiquement les "/" aux positions prévues, sauf si l'utilisateur
   * a supprimé manuellement un "/".
   *
   * Le repositionnement du caret est recalculé :
   * - Par défaut, on compte le nombre de chiffres avant la position initiale et on y ajoute
   *   les décalages liés aux "/" insérés automatiquement.
   * - Si une suppression de "/" a été détectée, on positionne le caret à la position d'origine.
   */

  /*
   * Gère les événements "paste" pour reformater le texte collé
   */
  readonly _onPaste = (e: ClipboardEvent) => {
    e.preventDefault();
    const clipboardData = e.clipboardData;
    let pastedData = clipboardData!.getData("text").replaceAll(/\D/g, ""); // Supprime tout sauf les chiffres

    // Limiter la longueur à 8 chiffres (ddmmyyyy)
    pastedData = pastedData.substring(0, 8);

    let formattedValue = "";
    if (pastedData.length >= 2) formattedValue += pastedData.substring(0, 2) + "/";
    if (pastedData.length >= 4) formattedValue += pastedData.substring(2, 4) + "/";
    formattedValue += pastedData.substring(4, 8);

    this.$input.value = formattedValue;
  };

  /**
   * Gère la mise en forme automatique de la date au fur et à mesure de la saisie
   */
  readonly _onInput = () => {
    const input = this.$input;
    const raw = input.value;
    const initialCaretPos = input.selectionStart || 0;

    // Extraction des chiffres (max 8 pour ddmmyyyy)
    let digits = raw.replaceAll(/\D/g, "");
    if (digits.length > 8) {
      digits = digits.substring(0, 8);
    }

    let result = "";

    // Partie JOUR (2 chiffres)
    const day = digits.substring(0, 2);
    result += this._manageSlash(day, digits, raw, 2, initialCaretPos);

    // Partie MOIS (2 chiffres)
    const month = digits.substring(2, 4);
    result += this._manageSlash(month, digits, raw, 5, initialCaretPos);

    // Partie ANNÉE (jusqu'à 4 chiffres)
    const year = digits.substring(4, 8);
    result += year;

    input.value = result;

    // Repositionnement du caret
    let newCaretPos: number;
    if (this._isDeletion) {
      // Si une suppression a eu lieu et que le caractère supprimé était un "/",
      // on conserve la position d'origine de la suppression.
      if (this._deletionPos >= 0 && this._prevValue[this._deletionPos] === "/") {
        newCaretPos = this._deletionPos;
      } else {
        newCaretPos = this._calculateCaretPos(raw, initialCaretPos, result);
      }
      this._isDeletion = false;
    } else {
      newCaretPos = this._calculateCaretPos(raw, initialCaretPos, result);
    }

    input.setSelectionRange(newCaretPos, newCaretPos);
    this._lastKey = undefined;
  };
}
