import htmlTemplate from "./ft-datepicker-dialog.html";
import { FTFloatingPositionService } from "../../services/ft-floating-position.service";
import { hide, offset, shift, flip } from "@floating-ui/dom";
import DateUtilsModule from "../../modules/date-utils.module";
import { FTDatepicker } from "../../ft-datepicker";

export class FTDatepickerDialog extends HTMLElement {
  // ***** VARIABLES *****
  // Références HTML
  $dialog?: HTMLDialogElement;
  $srMsg?: HTMLElement;
  $monthYearLabel?: HTMLElement;
  $prevYearBtn?: HTMLButtonElement;
  $prevMonthBtn?: HTMLButtonElement;
  $nextMonthBtn?: HTMLButtonElement;
  $nextYearBtn?: HTMLButtonElement;
  $cancelBtn?: HTMLButtonElement;
  $submitBtn?: HTMLButtonElement;
  $lastRow?: HTMLTableRowElement;
  $days: Array<HTMLTableCellElement> = [];

  // Variables internes
  /** Référence au datepicker parent */
  #ftDatepicker!: FTDatepicker;
  /** Service de positionnement d'un élément flottant */
  readonly #floatingPositionService = new FTFloatingPositionService();
  /** Date du jour en surbrillance dans la grille */
  #highlightedDate: Date = new Date();
  /** Cellule du jour en surbrillance dans la grille */
  #highlightedDay?: HTMLTableCellElement;
  /** Date sélectionnée (date saisie dans le champ si présente) */
  #selectedDate: Date | null = null;

  /** Vrai si ouverte, faux sinon */
  #opened = false;
  /** Vrai si la dialog a déjà été initialisée, faux sinon */
  #initialized: boolean = false;

  // ***** INTERFACE HTMLElement *****
  connectedCallback() {
    this.#ftDatepicker = (this.getRootNode() as ShadowRoot).host as FTDatepicker;
  }

  disconnectedCallback() {
    this._removeHandlers();
  }

  // ***** API *****
  /** Alterne l'état d'ouverture de la dialog */
  public toggle(): void {
    if (this.#opened) this._close();
    else this._open();
  }

  /** Pour les tests, permet de supprimer l'API popover afin de gagner en rapidité d'ouverture */
  public disablePopoverSupport() {
    this._supportsPopover = () => {
      return false;
    };
  }

  // ***** FONCTIONS PRIVEES *****
  // *** OUVERTURE & FERMETURE
  /**
   * Ouvre la dialog avec l'API popover si disponible, en CSS seulement sinon
   * La dialog n'est initialisée qu'à la première ouverture pour éviter de générer du HTML si elle n'est jamais utilisée
   */
  private _open(): void {
    if (!this.#initialized) this._initHTML();

    this.#selectedDate = this.#ftDatepicker.date;
    this.#highlightedDate = this.#selectedDate || DateUtilsModule.stringToDate(this.#ftDatepicker.firstAvailableDate) || new Date();
    this._changeMonthGrid();

    if (this._supportsPopover()) {
      this._calculatePosition();
      this.$dialog!.showPopover();
    } else {
      this.$dialog!.style.display = "block"; // Fallback CSS
      this._afterOpened();
    }
  }

  /**
   * L'ouverture peut se faire en asynchrone (calcul de la position avec popover) ou synchrone
   * Dans tous les cas à la fin de l'ouverture, place le focus, indique l'ouverture comme finie,
   * et ajoute la bonne classe au bouton d'ouverture.
   */
  private _afterOpened() {
    this.$dialog?.focus(); // Place le focus sur la modale
    this.#ftDatepicker.$openBtn.classList.add("active");
    this.#opened = true;
  }

  /**
   * Ferme la dialog avec l'API popover si disponible, en CSS seulement sinon
   * Quand l'ordre de fermeture vient de l'extérieur (clic hors de la dialog), on ne remet pas le focus sur le bouton d'ouverture
   * @param fromUserAction Vrai si le focus doit être mis sur le bouton du calendrier, faux sinon
   */
  private _close(fromUserAction = true) {
    if (this._supportsPopover()) {
      this.$dialog!.hidePopover();
      this.#floatingPositionService.cleanupAutoUpdate();
    } else {
      this.$dialog!.style.display = "none"; // Fallback CSS
    }

    this.#ftDatepicker.$openBtn.classList.remove("active");
    if (fromUserAction) this.#ftDatepicker.$openBtn.focus();
    this.#opened = false;
  }

  // *** FONCTIONS D'INITIALISATION ***
  /** Ajoute le HTML et met à jour les références, crée le calendrier et ajoute les interactions sur les boutons */
  private _initHTML() {
    this.appendChild(htmlTemplate.content.cloneNode(true));

    this._initHTMLRefs();
    this._initCalendar();
    this._initHandlers();

    this.#initialized = true;
  }

  /** Récupère toutes les références HTML utiles dans le cycle de vie de la dialog */
  private _initHTMLRefs(): void {
    this.$dialog = this.querySelector("#dialog") as HTMLDialogElement;
    this.$srMsg = this.querySelector("#dialog-sr-message") as HTMLElement;
    this.$monthYearLabel = this.querySelector("#year-month-label") as HTMLElement;
    this.$prevYearBtn = this.querySelector("#prev-year-btn") as HTMLButtonElement;
    this.$prevMonthBtn = this.querySelector("#prev-month-btn") as HTMLButtonElement;
    this.$nextMonthBtn = this.querySelector("#next-month-btn") as HTMLButtonElement;
    this.$nextYearBtn = this.querySelector("#next-year-btn") as HTMLButtonElement;
    this.$cancelBtn = this.querySelector("#dialog-cancel-btn") as HTMLButtonElement;
    this.$submitBtn = this.querySelector("#dialog-submit-btn") as HTMLButtonElement;
  }

  /** Crée la base vide du calendrier */
  private _initCalendar(): void {
    /** On construit la grille initiale */
    const $tableBody = this.querySelector("tbody") as HTMLTableSectionElement;
    $tableBody.innerHTML = "";

    for (let i = 0; i < 6; i++) {
      let $row = $tableBody.insertRow(i);
      this.$lastRow = $row;
      for (let j = 0; j < 7; j++) {
        const $cell = document.createElement("td");
        $cell.tabIndex = -1;
        $row.appendChild($cell);
        this.$days.push($cell);
      }
    }
  }

  /** Initialisation de toutes les fonctions d'interactions */
  private _initHandlers() {
    this.$submitBtn!.addEventListener("click", this._handleSubmitButton);
    this.$submitBtn!.addEventListener("keydown", this._handleSubmitButtonTabulation);
    this.$cancelBtn!.addEventListener("click", this._handleCancelButton);
    this.$prevMonthBtn!.addEventListener("click", this._handlePreviousMonthButton);
    this.$nextMonthBtn!.addEventListener("click", this._handleNextMonthButton);
    this.$prevYearBtn!.addEventListener("click", this._handlePreviousYearButton);
    this.$prevYearBtn!.addEventListener("keydown", this._handlePrevYearButtonTabulation);
    this.$nextYearBtn!.addEventListener("click", this._handleNextYearButton);
    document.body.addEventListener("keyup", this._handleEscape);
    document.body.addEventListener("mouseup", this._handleBackgroundMouseUp, true);
    this.$days.forEach(($day) => {
      $day.addEventListener("click", this._handleDayClick);
      $day.addEventListener("keydown", this._handleDayKeyDown);
    });
  }

  /**
   * Supprime toutes les interactions de la dialog lors de sa suppression du DOM.
   * Si la modale n'a jamais été ouverte avant d'être supprimée, les éléments HTML n'existent pas.
   */
  private _removeHandlers() {
    this.$submitBtn?.removeEventListener("click", this._handleSubmitButton);
    this.$submitBtn?.removeEventListener("keydown", this._handleSubmitButtonTabulation);
    this.$cancelBtn?.removeEventListener("click", this._handleCancelButton);
    this.$prevMonthBtn?.removeEventListener("click", this._handlePreviousMonthButton);
    this.$nextMonthBtn?.removeEventListener("click", this._handleNextMonthButton);
    this.$prevYearBtn?.removeEventListener("click", this._handlePreviousYearButton);
    this.$prevYearBtn?.removeEventListener("keydown", this._handlePrevYearButtonTabulation);
    this.$nextYearBtn?.removeEventListener("click", this._handleNextYearButton);
    document.body?.removeEventListener("keyup", this._handleEscape);
    document.body?.removeEventListener("mouseup", this._handleBackgroundMouseUp);
    this.$days.forEach(($day) => {
      $day.removeEventListener("click", this._handleDayClick);
      $day.removeEventListener("keydown", this._handleDayKeyDown);
    });
  }

  // *** FONCTIONS DE GESTION DU CALENDRIER ***
  /** Mise à jour de la grille, soit initialement, soit suite à une navigation Mois / Année */
  private _changeMonthGrid() {
    this.$monthYearLabel!.textContent = DateUtilsModule.dateToMonthAndYear(this.#highlightedDate);

    const firstDayOfMonth = new Date(this.#highlightedDate.getFullYear(), this.#highlightedDate.getMonth(), 1);
    const dayOfWeek = firstDayOfMonth.getDay();
    // On veut que la semaine commence un lundi
    const offset = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    firstDayOfMonth.setDate(firstDayOfMonth.getDate() - offset);

    const date = new Date(firstDayOfMonth);
    for (let i = 0; i < this.$days.length; i++) {
      let disableDay = date.getMonth() != this.#highlightedDate.getMonth();
      this._updateDayCell(this.$days[i], disableDay, date);
      date.setDate(date.getDate() + 1);
      // Hide last row if all dates are disabled (e.g. in next month)
      if (i === 35) {
        if (disableDay) this.$lastRow!.style.visibility = "hidden";
        else this.$lastRow!.style.removeProperty("visibility");
      }
    }

    // Chaque changement de grille implique éventuellement un changement de date en surbrillance
    this._checkValidBtnState();
  }

  /**
   * Pour une case du tableau, met à jour ses informations (date, état sélectionné, état désactivé, etc.)
   * @param $day Cellule du tableau à renseigner avec les bonnes informations
   * @param notInCurrentMonth Vrai si la cellule est non sélectionnable (jours du mois précédent ou suivant)
   * @param date Date du jour à insérer dans le tableau
   */
  private _updateDayCell($day: HTMLTableCellElement, notInCurrentMonth: boolean, date: Date): void {
    // Reset des classes et attributs pour mettre dans un état neutre
    $day.tabIndex = -1;
    $day.removeAttribute("aria-selected");
    $day.classList.remove("disabled");
    $day.removeAttribute("aria-disabled");
    $day.dataset.date = date.toLocaleDateString("fr-FR");

    const vocalisation = new Intl.DateTimeFormat("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
    $day.innerHTML = `<span aria-hidden="true">${date.getDate().toString()}</span>
    <span class="sr-only">${vocalisation}</span>`;

    // On marque le jour actuel
    if (DateUtilsModule.isToday(date)) {
      // On indique le fait qu'il s'agit de la date du jour
      $day.dataset.currentDate = "true";
      $day.querySelector(".sr-only")!.innerHTML += ` - Date du jour`;
    }
    // Sinon on s'assure que l'attribut ne soit pas sur l'élément (utile quand on passe d'un mois à l'autre)
    else {
      delete $day.dataset.currentDate;
    }

    // Cas d'un jour qui n'est pas dans le bon mois : il est invisible et ne contient rien
    if (notInCurrentMonth) {
      $day.classList.add("disabled");
      $day.innerHTML = "";
      delete $day.dataset.currentDate;
    } else {
      // Cas d'un jour visible mais non sélectionnable
      if (this.#ftDatepicker.excludeCallback(date)) {
        $day.setAttribute("aria-disabled", "true");
      }

      // Jour en surbrillance
      const highlighted = DateUtilsModule.isSameDay(date, this.#highlightedDate);
      if (highlighted) {
        $day.tabIndex = 0;
        this.#highlightedDay = $day;
      }

      // Jour sélectionné dans le champ
      const selected = this.#selectedDate !== null && DateUtilsModule.isSameDay(date, this.#selectedDate);
      if (selected) {
        $day.setAttribute("aria-selected", "true");
      }
    }
  }

  // *** UTILITAIRES ***
  /**
   * Indique la disponibilité de la fonctionnalité popover sur le navigateur de l'utilisateur
   * @returns Vrai si popover est disponible sur le navigateur de l'utilisateur, faux sinon
   */
  private _supportsPopover(): boolean {
    return typeof this.$dialog!.showPopover === "function";
  }

  /**
   * Positionne le $dialog
   * Doit être effectué après l'ajout au DOM pour que le calcul de la position soit correct avec la librairie Floating UI
   */
  private _calculatePosition() {
    const initialPlacement = "bottom-start";
    const referenceEl = (this.getRootNode() as ShadowRoot).querySelector("input") as HTMLElement;

    this.#floatingPositionService.enableAutoUpdate({
      referenceEl: referenceEl,
      floatingEl: this.$dialog!,
      callbackFn: (position) => {
        // Place au milieu de l'élément de référence horizontalement
        this.$dialog!.style.transform = `translate(${position.x}px, ${position.y}px)`;

        // Gère la visibilité du dialog si le déclencheur n'est plus visible à l'écran
        // Peut se produire au scroll de la fenêtre, mais aussi à l'intérieur
        // d'une zone scrollable contenant un datepicker. Sans cela, le tooltip étant
        // injecté à la fin du document, le scroll dans une zone avec overflow
        // ne masque pas le tooltip à l'écran
        // @see https://floating-ui.com/docs/hide
        const isTriggerHidden = position.middlewareData.hide?.referenceHidden;
        const dialogVisibility = isTriggerHidden ? "hidden" : "visible";

        if (this.$dialog!.style.visibility !== dialogVisibility) {
          this.$dialog!.style.visibility = dialogVisibility;
        }

        // Au premier placement, effectue certaines actions dédiées
        if (!this.#opened) this._afterOpened();
      },
      options: {
        middleware: [offset(4), flip(), shift({ padding: 2 }), hide()],
        placement: initialPlacement,
      },
    });
  }

  /**
   * Notifie les TAs d'un message
   * @param str Message à notifier aux TAs
   */
  private _setSrMessage(str: string): void {
    setTimeout(() => {
      if (str) this.$srMsg!.innerHTML = `<p>${str}</p>`;
      else this.$srMsg!.innerHTML = ""; // Supprime le paragraphe en cas de message vide
    }, 200);
    setTimeout(() => {
      this.$srMsg!.innerHTML = ""; // Supprime le message après un certain temps pour éviter de surcharger les lecteurs d'écran
    }, 1000);
  }

  /**
   * Change la date du champ après une sélection (bouton valider, click sur une date, ...)
   * @param date Date sélectionnée à envoyer au champ
   */
  private _setInputValueAndClose(date: Date) {
    // @ts-ignore
    this.#ftDatepicker.value = date.toLocaleDateString("fr-FR");
    this._close();
  }

  /** Le bouton Valider ne doit pas être activé si la date en surbrillance est exclue */
  private _checkValidBtnState() {
    if (this.#ftDatepicker.excludeCallback(this.#highlightedDate)) {
      this.$submitBtn!.setAttribute("aria-disabled", "true");
    } else {
      this.$submitBtn!.removeAttribute("aria-disabled");
    }
  }

  /**
   * En changeant de mois et/ou d'année, analyse quelle est la date valide dans le nouveau mois
   * @param newMonth Mois à analyser
   * @returns Le jour dans le nouveau mois s'il existe, le dernier jour du nouveau mois sinon
   */
  private _getValidDay(newYear: number, newMonth: number): number {
    let daysInOtherMonth = DateUtilsModule.getDaysInMonth(newYear, newMonth);
    // If the day we're focused on doesn't exist in the other month, we return the number of day of the other month
    return Math.min(this.#highlightedDate.getDate(), daysInOtherMonth);
  }

  // *** DEPLACEMENTS GRILLE ***
  /**
   * Déplace le jour en surbrillance au jour précédent ou suivant
   * @param {number} direction - -X pour le jour précédent et +X pour le jour suivant
   */
  private _moveHighlightedDate(direction: number): void {
    const newDate = new Date(this.#highlightedDate);
    newDate.setDate(newDate.getDate() + direction);
    this._moveHighlightedDay(newDate);
  }

  /**
   * Déplace le jour en surbrillance au mois précédent ou suivant
   * @param {number} direction - -X pour le mois précédent et +X pour le mois suivant
   */
  private _moveHighlightedMonth(direction: number): void {
    const newMonth = this.#highlightedDate.getMonth() + direction;
    const newDay = this._getValidDay(this.#highlightedDate.getFullYear(), newMonth);
    this.#highlightedDate.setMonth(newMonth, newDay);
    this._changeMonthGrid();
  }

  /**
   * Déplace le jour en surbrillance à l'année précédente ou suivante
   * @param {number} direction - -X pour l'année précédente et +X pour l'année suivante
   */
  private _moveHighlightedYear(direction: number): void {
    const newYear = this.#highlightedDate.getFullYear() + direction;
    const newMonth = this.#highlightedDate.getMonth();
    const newDay = this._getValidDay(newYear, newMonth);
    this.#highlightedDate.setFullYear(newYear, newMonth, newDay);
    this._changeMonthGrid();
  }

  /** Déplace le jour en surbrillance  */
  private _moveHighlightToFirstDayOfWeek(): void {
    const newDay = new Date(this.#highlightedDate);
    // Nativement getDay() : 0 = dimanche, 1 = lundi etc...
    // On se sert de cette info pour calculer combien de jours sont passés dans la semaine en cours
    const daysFromMonday = newDay.getDay() === 0 ? 6 : newDay.getDay() - 1;

    if (daysFromMonday === 0) {
      return;
    } // On est déjà lundi
    else {
      // On est dimanche
      newDay.setDate(newDay.getDate() - daysFromMonday);
      this._moveHighlightedDay(newDay);
    }
  }

  private _moveHighlightToLastDayOfWeek(): void {
    const newDay = new Date(this.#highlightedDate);

    // Nativement getDay() : 0 = dimanche, 1 = lundi etc...
    // On calcul le nombre de jours passés sur les 7 d'une semaine
    const daysToSunday = newDay.getDay() === 0 ? newDay.getDay() : 7 - newDay.getDay();

    // "7" veut dire q'on est à dimanche et qu'il y a encore 7 jours pour la semaine suivante
    if (daysToSunday === 7) {
      return;
    } else {
      newDay.setDate(newDay.getDate() + daysToSunday);
      this._moveHighlightedDay(newDay);
    }
  }

  /**
   * Déplace le jour en surbrillance au nouveau jour, et met à jour la grille si besoin
   * @param date Nouveau jour à mettre en surbrillance
   */
  private _moveHighlightedDay(date: Date): void {
    const previousDate = this.#highlightedDate;
    const $previousDay = this.#highlightedDay;

    this.#highlightedDate = date;

    if (previousDate.getMonth() != this.#highlightedDate.getMonth() || previousDate.getFullYear() != this.#highlightedDate.getFullYear()) {
      this._changeMonthGrid();
    } else {
      this.#highlightedDay = this.querySelector("[data-date='" + date.toLocaleDateString("fr-FR") + "']")!;
      this.#highlightedDay!.tabIndex = 0;
      $previousDay!.tabIndex = -1;
      this._checkValidBtnState();
    }
  }

  /**
   * Sélectionne la cellule validée
   * @param $day Cellule à sélectionner
   */
  private _selectDay($day: HTMLTableCellElement) {
    if ($day.hasAttribute("aria-disabled")) {
      this._setSrMessage("Cette date n'est pas sélectionnable.");
    } else {
      const selectedDate = DateUtilsModule.perfectStringToDate($day.dataset.date!);
      this._setInputValueAndClose(selectedDate);
    }
  }

  /** Déplace la surbrillance sur le dernier jour du mois courant */
  private _moveHighlightToLastDayOfMonth(): void {
    const lastDayOfMonth = new Date(this.#highlightedDate.getFullYear(), this.#highlightedDate.getMonth() + 1, 0);
    this._moveHighlightedDay(lastDayOfMonth);
  }

  /** Déplace la surbrillance sur le premier jour du mois courant */
  private _moveHighlightToFirstDayOfMonth(): void {
    const firstDayOfMonth = new Date(this.#highlightedDate.getFullYear(), this.#highlightedDate.getMonth(), 1);
    this._moveHighlightedDay(firstDayOfMonth);
  }

  // ***** INTERACTIONS *****
  /** Au click sur le bouton de validation, récupère la date en surbrillance et la valide dans le champ */
  private readonly _handleSubmitButton = (event: Event) => {
    if (this.#highlightedDay?.hasAttribute("aria-disabled")) {
      // Si c'est une date non sélectionnable préviens l'utilisateur
      this._setSrMessage("La date choisie n'est pas sélectionnable.");
    } else {
      // Ne permet pas de sélectionner un élément disabled
      this._setInputValueAndClose(this.#highlightedDate);
    }
    event.stopPropagation();
    event.preventDefault();
  };

  /** Quand au clavier on tabule sur le dernier bouton de la dialog, positionne sur le premier bouton */
  private readonly _handleSubmitButtonTabulation = (event: KeyboardEvent) => {
    if (event.key === "Tab" && !event.shiftKey) {
      this.$prevYearBtn!.focus();
      event.stopPropagation();
      event.preventDefault();
    }
  };

  /** Quand au clavier on shift+tabule sur le premier bouton de la dialog, positionne sur le dernier bouton */
  private readonly _handlePrevYearButtonTabulation = (event: KeyboardEvent) => {
    if (event.key === "Tab" && event.shiftKey) {
      this.$submitBtn!.focus();
      event.stopPropagation();
      event.preventDefault();
    }
  };

  /** Au click sur le bouton annuler, ferme la modale */
  private readonly _handleCancelButton = (event: Event) => {
    this._close();
    event.stopPropagation();
    event.preventDefault();
  };

  /** A l'appui sur la touche echappe ferme la modale */
  private readonly _handleEscape = (event: KeyboardEvent) => {
    if (event.key === "Escape") this._close();
  };

  /** Au click en-dehors de la dialog ferme la dialog */
  private readonly _handleBackgroundMouseUp = (event: MouseEvent) => {
    const targetNode = event.composedPath()[0] as Node;

    if (!this.$dialog!.contains(targetNode) && !this.#ftDatepicker.$openBtn.contains(targetNode)) {
      if (this.#opened) {
        this._close(false);
        event.stopPropagation();
        event.preventDefault();
      }
    }
  };

  /** Affiche le mois précédent */
  private readonly _handlePreviousMonthButton = (event: Event) => {
    this._moveHighlightedMonth(-1);
    event.stopPropagation();
    event.preventDefault();
  };

  /** Affiche le mois suivant */
  private readonly _handleNextMonthButton = (event: Event) => {
    this._moveHighlightedMonth(1);
    event.stopPropagation();
    event.preventDefault();
  };

  /** Affiche l'année précédente */
  private readonly _handlePreviousYearButton = (event: Event) => {
    this._moveHighlightedYear(-1);
    event.stopPropagation();
    event.preventDefault();
  };

  /** Affiche l'année suivante */
  private readonly _handleNextYearButton = (event: Event) => {
    this._moveHighlightedYear(1);
    event.stopPropagation();
    event.preventDefault();
  };

  /** Au click sur un jour, valide la date sélectionnée */
  private readonly _handleDayClick = (event: MouseEvent) => {
    const $target = event.currentTarget! as HTMLTableCellElement;
    this._selectDay($target);
    event.stopPropagation();
    event.preventDefault();
  };

  /** Gère toute la navigation clavier sur les jours de l'année */
  private readonly _handleDayKeyDown = (event: KeyboardEvent) => {
    let flag = false;

    switch (event.key) {
      case " ":
      case "Enter": {
        const $target = event.currentTarget! as HTMLTableCellElement;
        this._selectDay($target);
        flag = true;
        break;
      }

      case "Right":
      case "ArrowRight":
        this._moveHighlightedDate(1);
        flag = true;
        break;

      case "Left":
      case "ArrowLeft":
        this._moveHighlightedDate(-1);
        flag = true;
        break;

      case "Down":
      case "ArrowDown":
        this._moveHighlightedDate(7);
        flag = true;
        break;

      case "Up":
      case "ArrowUp":
        this._moveHighlightedDate(-7);
        flag = true;
        break;

      case "PageUp":
        if (event.shiftKey) this._moveHighlightedYear(-1);
        else this._moveHighlightedMonth(-1);
        flag = true;
        break;

      case "PageDown":
        if (event.shiftKey) this._moveHighlightedYear(1);
        else this._moveHighlightedMonth(1);
        flag = true;
        break;

      case "Home":
        if (event.shiftKey) this._moveHighlightToFirstDayOfMonth();
        else this._moveHighlightToFirstDayOfWeek();
        flag = true;
        break;

      case "End":
        if (event.shiftKey) this._moveHighlightToLastDayOfMonth();
        else this._moveHighlightToLastDayOfWeek();
        flag = true;
        break;
    }

    // On ne stoppe les propagations que pour les touches traitées
    if (flag) {
      this.#highlightedDay?.focus(); // on replace le focus sur le nouveau jour
      event.stopPropagation();
      event.preventDefault();
    }
  };
}

if (!globalThis.customElements.get("ft-datepicker-dialog")) globalThis.customElements.define("ft-datepicker-dialog", FTDatepickerDialog);
