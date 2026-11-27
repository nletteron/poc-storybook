import { FTElement } from "@dsft/ft-element";
import { checkJSON } from "@dsft/ft-utils";
import html from "./templates/ft-booking.html";

/** Objet de configuration d'un webcomposant FTBooking */
export interface FTBookingConfig {
  /** Dates de rendez-vous disponibles */
  dates: FTBookingDateMeeting[];
  /** Date sélectionnée au format "FTBookingDateMeeting.label - FTBookingMeeting.label" */
  value?: string | null;
}

/** Rendez-vous disponibles pour une seule date */
export interface FTBookingDateMeeting {
  /** Label du jour du rendez-vous */
  label: string;
  /** Tableau des heures de RDV */
  hours: FTBookingMeeting[];
}

/** Heure ou créneau de rendez-vous disponible */
export interface FTBookingMeeting {
  /** Heure ou créneau ("10:00" ou "10:30 - 11:30") */
  label: string;
  /** Donnée à renvoyer au moment de la sélection */
  data: any;
}

/** Evènements envoyés par le webcomposant FTBooking */
export type FTBookingEvents = "ft-booking-change";

export class FTBooking extends FTElement {
  // ***** VARIABLES *****
  // Références HTML
  /** Contient la liste des jours de rendez-vous */
  $dayContainer!: HTMLDivElement;
  /** Bouton pour afficher plus de dates */
  $seeMoreBtn?: HTMLButtonElement;

  // Variables internes
  /** Nom du webcomposant affiché dans les logs */
  static readonly NAME = "FTBooking";
  /** Nombre de dates affichées par lot */
  static readonly NB_DATES_PER_PACK = 10;
  protected _initConfig: FTBookingConfig = { dates: [] };

  /** Dates de rendez-vous disponibles */
  #dates: FTBookingDateMeeting[] = [];
  /** Nombre de dates de rendez-vous affichées */
  #shownDates = 0;
  /** Nombre de groupes de dates affichés */
  #shownGroups = 0;
  /** Date sélectionnée au format "FTBookingDateMeeting.label - FTBookingMeeting.label" */
  #value: string | null = null;

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super(html);
    this._init();
    /* v8 ignore start */
    (window as any)["ftAutoloader"]?.registerDirective("ft-collapse-directive.mjs").then((module: any) => {
      module.ftCollapseDirectiveManager.initAll(this.shadowRoot);
      module.ftCollapseDirectiveManager.observeNode(this.shadowRoot);
    });
    /* v8 ignore stop */
  }

  static override get observedAttributes() {
    return ["dates", "value"];
  }

  /* v8 ignore next 4 */
  get cssLoaded(): boolean {
    const $elem = this.shadowRoot!.querySelector(".btn") as HTMLElement;
    if ($elem) return window.getComputedStyle($elem).getPropertyValue("align-items") === "center";
    else return false;
  }

  protected _init() {
    this.$dayContainer = this.shadowRoot!.querySelector("#day-container")! as HTMLDivElement;
  }

  /* v8 ignore next 7 */
  override disconnectedCallback() {
    this.$seeMoreBtn?.removeEventListener("click", this._onClickSeeMoreBtn);
    const $radios = this.shadowRoot!.querySelectorAll("input");
    $radios.forEach(($radio) => {
      $radio.removeEventListener("change", this._onChange);
    });
  }

  // ***** PARAMETRES *****
  /** Dates de rendez-vous disponibles */
  set dates(value: unknown) {
    if (value) {
      this.#dates = checkJSON(value, FTBooking.NAME, "dates", []);
      this.removeAttribute("dates");
      this.#shownGroups = 0;
      this._generate();
    }
  }
  get dates(): FTBookingDateMeeting[] {
    return this.#dates;
  }

  /**
   * Date sélectionnée au format "FTBookingDateMeeting.label - FTBookingMeeting.label"
   * Sélectionne la date et ouvre le panneau correspondant s'il était fermé.
   */
  set value(value: unknown) {
    const ids = this._getIdsFromValue(String(value));
    if (ids) {
      this._uncheckPreviousRadio(this);
      this.#value = String(value);
      this._checkRadio(ids.dateIndex, ids.hourIndex);
    } else {
      this.reset();
    }
  }
  get value(): string | null {
    return this.#value;
  }

  // ***** API *****
  /** Réinitialise la valeur sélectionnée */
  public reset() {
    this.#value = null;
    const $radio = this.shadowRoot!.querySelector(":checked") as HTMLInputElement;
    if ($radio) $radio.checked = false;
  }

  // ***** FONCTIONS PRIVEES *****
  /** Met à jour le contenu du webcomposant */
  private _generate() {
    this.$dayContainer.innerHTML = this._generateDates();
    this._checkMoreDatesAvailable();
    this._initRadios();
  }

  /**
   * Génère le HTML de x jours de rendez-vous disponibles
   * @returns HTML généré
   */
  private _generateDates(): string {
    let html = "";
    this.#shownDates = 0;

    for (let i = 0, l = this._getMaxDatesToShow(); i < l; i++) {
      const d = this.#dates[i];
      const timeSlotClass = d.hours[0].label.includes("-") ? " time-slot" : "";

      html += /*html*/ `
      <div class="day">
          ${this._generateDateBtn(d, i)}
          <div id="collapse-day-${i}">
              <fieldset class="hours-container${timeSlotClass}">
                  <legend class="sr-only">Choix de l'heure du rendez-vous du ${d.label}</legend>
                  <div class="hours">${this._generateDateHours(d, i)}</div>
              </fieldset>
          </div>
      </div>`;
      this.#shownDates++;
    }

    return html;
  }

  /**
   * Génère le HTML du bouton d'un jour de rendez-vous
   * @param date Rendez-vous
   * @param id Identifiant du rendez-vous
   * @returns HTML généré
   */
  private _generateDateBtn(date: FTBookingDateMeeting, id: number): string {
    return /*html*/ `
    <button
        type="button"
        id="day-${id}"
        class="btn btn-day-btn btn btn-lg day-btn"
        data-ft-collapse="collapse-day-${id}"
    >
        <span class="btn-content">${date.label}<span class="sr-only">&nbsp;${date.hours.length}&nbsp;rendez-vous disponibles</span></span>
        <span aria-hidden="true" class="icon icon-chevron-sm-d"></span>
    </button>`;
  }

  /**
   * Génère le HTML des heures de rendez-vous sur un jour
   * @param date Jour des rendez-vous disponibles
   * @param dateIndex Index du rendez-vous
   * @returns HTML généré
   */
  private _generateDateHours(date: FTBookingDateMeeting, dateIndex: number): string {
    let html = "";
    for (let hourIndex = 0, l = date.hours.length; hourIndex < l; hourIndex++) {
      const hourLabel = date.hours[hourIndex].label;
      const id = `hour-${dateIndex}-${hourIndex}`;
      const value = `${date.label} - ${hourLabel}`;
      html += /*html*/ `
      <label class="btn hours-btn" for="${id}">
          <input type="radio" id="${id}" name="booking-${dateIndex}" value="${value}"/>${hourLabel}
      </label>`;
    }
    return html;
  }

  /** Ajoute soit un bouton pour afficher plus de dates, soit un message indiquant l'absence de dates suivantes */
  private _checkMoreDatesAvailable() {
    // Si on affiche déjà toutes les dates disponibles
    if (this.#shownDates === this.#dates.length) {
      this.$dayContainer.innerHTML += this._generateNoMoreDateAlert();
    } else {
      this.$dayContainer.innerHTML += this._generateSeeMoreBtn();
      this.$seeMoreBtn = this.shadowRoot!.querySelector("#see-more")! as HTMLButtonElement;
      this.$seeMoreBtn.addEventListener("click", this._onClickSeeMoreBtn);
    }
  }

  /**
   * Génère le HTML de l'alerte indiquant l'absence de dates suivantes
   * @returns HTML généré
   */
  private _generateNoMoreDateAlert(): string {
    return /*html*/ `<ft-alert version="warning">
      <h2 class="alert-title">Dates suivantes indisponibles</h2>
      <p class="alert-content">Les dates suivantes ne sont pas encore ouvertes à la prise de rendez-vous</p>
    </ft-alert>`;
  }

  /**
   * Génère le HTML du bouton pour voir plus de dates
   * @returns HTML généré
   */
  private _generateSeeMoreBtn(): string {
    return /*html*/ `<div class="see-more">
      <button id="see-more" type="button" class="btn btn-secondary">Afficher plus de dates</button>
    </div>`;
  }

  /**
   * Calcule le nombre de dates à afficher
   * @returns Nombre de dates à afficher
   */
  private _getMaxDatesToShow(): number {
    this.#shownGroups++;
    const maxDates = this.#shownGroups * FTBooking.NB_DATES_PER_PACK;

    if (this.#dates.length <= maxDates) return this.#dates.length;
    else return maxDates;
  }

  /** Initialise les évènements pour récupérer quand un bouton radio est sélectionné */
  private _initRadios() {
    const $radios = this.shadowRoot!.querySelectorAll("input");
    $radios.forEach(($radio) => {
      $radio.addEventListener("change", this._onChange);
      ($radio as any)["data"] = this._getHourData($radio.id);
      ($radio as any)["ftBooking"] = this;
    });
  }

  /**
   * Coche un bouton radio et ouvre le panneau correspondant si fermé
   * @param dateIndex Index de la date
   * @param hourIndex Index de l'heure
   */
  private _checkRadio(dateIndex: number, hourIndex: number) {
    const $radio = this.shadowRoot!.querySelector(`#hour-${dateIndex}-${hourIndex}`) as HTMLInputElement;
    $radio.checked = true;
    const $dateBtn = this.shadowRoot!.querySelector(`#day-${dateIndex}`) as HTMLButtonElement;
    if ($dateBtn && $dateBtn.getAttribute("aria-expanded") !== "true") $dateBtn.click();
  }

  /**
   * A partir d'un identifiant d'un bouton radio, récupère la data de ce bouton
   * @param id Identifiant du bouton radio
   * @returns Data associée à l'heure ou au créneau du bouton radio
   */
  private _getHourData(id: string): any {
    const regexpResults = id.match(/[\d]+/g);
    const selectedDate = parseInt(regexpResults![0]);
    const selectedHour = parseInt(regexpResults![1]);
    return this.#dates[selectedDate].hours[selectedHour].data;
  }

  /**
   * A partir d'une valeur de rendez-vous, retourne l'index de la date et de l'heure correspondantes
   * @param value Valeur de rendez-vous
   * @returns Index de la date et de l'heure si trouvés, null sinon
   */
  private _getIdsFromValue(value: string): { dateIndex: number; hourIndex: number } | null {
    const dateIndex = this.#dates.findIndex((m) => value.includes(m.label));
    if (dateIndex > -1) {
      const hourIndex = this.#dates[dateIndex].hours.findIndex((h) => String(value).includes(h.label));
      if (hourIndex > -1) {
        return { dateIndex: dateIndex, hourIndex: hourIndex };
      } else {
        return null;
      }
    } else {
      return null;
    }
  }

  /**
   * Récupère le dernier bouton radio coché et le décoche pour n'avoir toujours qu'un bouton radio coché
   * @param ftBooking Référence vers l'instance de la classe
   */
  private _uncheckPreviousRadio(ftBooking: FTBooking) {
    if (ftBooking.#value) {
      const ids = ftBooking._getIdsFromValue(ftBooking.#value);
      if (ids) {
        const oldRadio = ftBooking.shadowRoot?.querySelector(`#hour-${ids.dateIndex}-${ids.hourIndex}`) as HTMLInputElement;
        if (oldRadio && oldRadio.checked) oldRadio.checked = false;
      }
    }
  }

  // ***** INTERACTIONS *****
  /** Au click sur le bouton "Voir plus de dates", affiche les dates prochaines et positionne le focus sur la 1ère date ajoutée */
  // `this` est le webcomposant
  private _onClickSeeMoreBtn = () => {
    this.$seeMoreBtn!.parentElement!.remove();
    this.$seeMoreBtn = undefined;

    this._generate();
    // Par paquets de 10 dates :
    // Si on affiche 20 dates, on met le focus sur la 11ème date qui a pour index 10.
    // Si on affiche 33 dates, on met le focus sur la 21ème date qui a pour index 20.
    // > (nombre de groupes affichés - 1) * nombre de dates par groupe
    const firstShownDate = (this.#shownGroups - 1) * FTBooking.NB_DATES_PER_PACK;
    (this.shadowRoot!.querySelector("#day-" + firstShownDate) as HTMLButtonElement)?.focus({ preventScroll: true });
  };

  /** Quand un bouton radio est sélectionné, envoie un évènement avec la donnée et la valeur choisie */
  // `this` est le bouton radio
  private _onChange() {
    const ftBooking = (this as any)["ftBooking"] as FTBooking;
    ftBooking._uncheckPreviousRadio(ftBooking);
    ftBooking.#value = this.value;
    ftBooking._emit("ft-booking-change", { detail: { value: this.value, data: (this as any)["data"] } });
  }
}

// Chargement des composants indispensables
(window as any).ftAutoloader?.registerFile("ft-alert");

if (!window.customElements.get("ft-booking")) window.customElements.define("ft-booking", FTBooking);
