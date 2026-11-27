import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";
import { FTHeaderNotification } from "../../ft-header";
import { ftHeaderUtils } from "../../ft-header-francetravail-utils";
import { ftHeaderNotificationsTemplate } from "./ft-header-notifications.html";

export default class FTHeaderNotifications extends FTElementWithoutShadowRoot {
  // Eléments HTML
  $badge!: HTMLSpanElement;
  $list!: HTMLDivElement;

  #notifications: FTHeaderNotification[] = [];

  // ***** INTERFACE HTMLElement *****
  protected _initContent(): void {
    this.appendChild(ftHeaderNotificationsTemplate.getBaseTemplate());
  }

  protected _initHTMLRefs(): void {
    this.$badge = this.querySelector("#dropdown-notification-badge")! as HTMLSpanElement;
    this.$list = this.querySelector("#dropdown-notification-list")! as HTMLDivElement;
  }

  protected _init(): void {
    if (ftHeaderUtils.getNotifications()) this.notifications = ftHeaderUtils.getNotifications();
  }

  // ***** PARAMETRES *****
  /** Nombre de notifications reçues ou liste des notifications */
  set notifications(value: FTHeaderNotification[]) {
    this.#notifications = value;

    this._checkIsInModal();
    this._getNotificationsHTML();
    this._initLinksEvents();
  }

  // ***** FONCTIONS PRIVEES *****
  /** Génère la liste des notifications selon leur nombre et leur type */
  private _getNotificationsHTML() {
    this.$list.innerHTML = "";

    if (this.#notifications.length > 0) {
      if (this.#notifications.length === 1 && this.#notifications[0].type === "error") {
        this.$list.innerHTML = ftHeaderNotificationsTemplate.getErrorNotifHTML();
      } else {
        const parts: string[] = [];
        this.#notifications.forEach((notif, id) => {
          switch (notif.type) {
            case "rdv":
              parts.push(ftHeaderNotificationsTemplate.getRdvNotifHTML(notif));
              break;
            case "message":
              parts.push(ftHeaderNotificationsTemplate.getMessageNotifHTML(notif));
              break;
            case "courrier":
              parts.push(ftHeaderNotificationsTemplate.getCourrierNotifHTML(notif));
              break;
            default:
              parts.push(ftHeaderNotificationsTemplate.getStandardNotifHTML(notif, id));
              break;
          }
        });
        this.$list.innerHTML = parts.join("");
      }
    } else {
      this.$list.innerHTML = ftHeaderNotificationsTemplate.getNoNotifHTML();
    }
  }

  private _initLinksEvents() {
    const eventLinks = this.querySelectorAll("[data-id]") as NodeListOf<HTMLElement>;
    eventLinks.forEach((link) => {
      link.onclick = this._onClickEventLink;
    });
  }

  /** S'il existe des alertes, affiche un badge avec le nombre d'alerte. Sinon cache le badge */
  private _initBadge() {
    const nbNotifs = this.#notifications.filter((n) => !n.lue).length;
    if (nbNotifs > 0) {
      this.$badge.removeAttribute("hidden");
      this.$badge.innerHTML = `<span class="sr-only">: (</span>${nbNotifs}<span class="sr-only">non lues)</span>`;
    } else {
      this.$badge.hidden = true;
    }
  }

  /** Quand le composant est dans une modale, le titre n'est pas affiché */
  private _checkIsInModal() {
    if (this.parentElement?.tagName.toLocaleLowerCase() === "ft-modalside") this.querySelector(".dropdown-header")?.remove();
    else this._initBadge();
  }

  // ***** EVENEMENTS *****
  /**
   * Au click sur un lien de type "event", envoie le détail de la notification cliquée
   * @param event Evènement du click
   */
  private readonly _onClickEventLink = (event: MouseEvent) => {
    const $link = event.currentTarget as HTMLElement;
    this._emit("ft-header-alert-click", { detail: this.#notifications[Number.parseInt($link.dataset["id"] || "-1")] });
  };
}

if (!globalThis.customElements.get("ft-header-notifications")) globalThis.customElements.define("ft-header-notifications", FTHeaderNotifications);
