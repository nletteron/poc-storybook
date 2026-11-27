import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";
import { FTHeaderNotification } from "../../../ft-header";
import { ftHeaderUtils } from "../../../ft-header-francetravail-utils";

export default class FTHeaderMobileNotifs extends FTElementWithoutShadowRoot {
  // Eléments HTML
  $badge!: HTMLSpanElement;
  $link!: HTMLAnchorElement;
  $btn!: HTMLButtonElement;

  // ***** INTERFACE HTMLElement *****
  // TODO: A revoir quand tous les projets seront passés aux notifications
  protected _initContent(): void {
    const $template = document.createElement("template");
    $template.innerHTML = /*html*/ `<div class="dropdown dropdown-notification position-relative">
  <span class="badge badge-over-button" aria-hidden="true">0</span>

  <a
    href="https://candidat%FT_SUFFIXE_URL%/mescourriers"
    class="btn btn-tertiary light btn-ratio-square btn-lg btn-notifications"
    data-ft-tooltip="Voir mes courriers"
    data-ft-vocalize="false"
    tag-navigation="header/voir_courriers"
  >
    <span aria-hidden="true" class="icon icon-mail"></span>
    <span class="btn-content sr-only">Voir mes courriers</span>
  </a>

  <button
    type="button"
    class="btn btn-tertiary light btn-ratio-square btn-lg btn-notifications"
    data-ft-modal-toggle="mobile-notification-modal"
    data-ft-tooltip="Voir mes notifications"
    data-ft-vocalize="false"
    tag-navigation="header/voir_notifications"
  >
    <span aria-hidden="true" class="icon icon-bell"></span>
    <span class="btn-content sr-only">Voir mes notifications</span>
  </button>
</div>`;
    this.appendChild($template.content.cloneNode(true));
  }

  protected _initHTMLRefs(): void {
    this.$badge = this.querySelector(".badge")!;
    this.$link = this.querySelector("a")!;
    this.$btn = this.querySelector("button")!;
  }

  protected _init(): void {
    this.notifications = ftHeaderUtils.getNotifications();
    this.courriers = ftHeaderUtils.getCourriers();
  }

  // ***** PARAMETRES *****
  /** Liste des notifications */
  set notifications(value: FTHeaderNotification[]) {
    if (ftHeaderUtils.getEspace() === "pro") {
      this._notificationsAsNotifCenter(value);
    }
  }

  /** Nombre de courriers reçus */
  set courriers(value: number) {
    if (ftHeaderUtils.getEspace() === "candidat") {
      this._notificationsAsCourrier(value);
    }
  }

  // ***** FONCTIONS PRIVEES *****
  /**
   * TODO: temporaire
   * Cache le lien, affiche le bouton, met le bon nombre d'alertes dans le badge et le bon contenu du bouton
   * @param notifications Liste des notifications
   */
  private _notificationsAsNotifCenter(notifications: FTHeaderNotification[]) {
    this.$btn.removeAttribute("hidden");
    this.$link.setAttribute("hidden", "true");

    const nbNotifs = notifications.filter((n) => !n.lue).length;
    this._setBadge(nbNotifs);
    const $btnContent = this.$btn.querySelector(".btn-content") as HTMLSpanElement;
    $btnContent.innerHTML = `Voir mes notifications (${nbNotifs} notifications)`;
  }

  /** TODO: temporaire en attendant que tous les projets soients passés aux notifications */
  private _notificationsAsCourrier(nbCourriers: number): void {
    this.$link.removeAttribute("hidden");
    this.$btn.setAttribute("hidden", "true");
    this._setBadge(nbCourriers);

    const $linkContent = this.$link.querySelector(".btn-content") as HTMLSpanElement;
    $linkContent.innerHTML = `Voir mes courriers (${nbCourriers} courriers)`;
  }

  /**
   * S'il existe des courriers / notifications, affiche un badge, sinon le cache
   * @param nbCourriers Nombre de courriers / alertes
   */
  private _setBadge(nbCourriers: number) {
    if (nbCourriers > 0) {
      if (this.$badge) {
        this.$badge.innerHTML = nbCourriers.toString();
        this.$badge.removeAttribute("hidden");
      }
    } else {
      this.$badge?.setAttribute("hidden", "true");
    }
  }
}

if (!globalThis.customElements.get("ft-header-mobile-notifs")) globalThis.customElements.define("ft-header-mobile-notifs", FTHeaderMobileNotifs);
