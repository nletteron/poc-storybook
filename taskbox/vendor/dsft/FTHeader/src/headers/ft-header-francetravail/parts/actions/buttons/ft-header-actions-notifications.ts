import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";
import { FTHeaderNotification } from "../../../ft-header";
import { ftHeaderUtils } from "../../../ft-header-francetravail-utils";

/**
 * DESKTOP & MOBILE : MODE CONNECTE
 * Espace Candidat : Lien vers la liste des courriers reçus
 * Espace Pro : Bouton d'action pour ouvrir la liste des notifications
 * Dans les deux cas une pastille indiquant le nombre de courriers / notifications non lus est affichée si ce nombre est supérieur à 0
 */
export default class FTHeaderActionsNotifications extends FTElementWithoutShadowRoot {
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
    data-ft-dropdown="dropdown-notification"
    data-ft-tooltip="Voir mes notifications"
    data-ft-vocalize="false"
    tag-navigation="header/voir_notifications"
  >
    <span aria-hidden="true" class="icon icon-bell"></span>
    <span class="btn-content sr-only">Voir mes notifications</span>
  </button>

  <div class="dropdown-menu dropdown-menu-right" id="dropdown-notification"></div>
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
    this._initDirectives();
  }

  override disconnectedCallback(): void {
    document.removeEventListener("click", this._onClickDocument);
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
  /** Initialisation du dropdown */
  private _initDirectives() {
    ftHeaderUtils.initDropdown(this.$btn, `<ft-header-notifications></ft-header-notifications>`);
  }

  /**
   * TODO: temporaire
   * Cache le lien, affiche le bouton, met le bon nombre d'alertes dans le badge et le bon contenu du bouton
   * @param notifications Liste des notifications
   */
  private _notificationsAsNotifCenter(notifications: FTHeaderNotification[]) {
    this.$btn.removeAttribute("hidden");
    this.$link.setAttribute("hidden", "true");
    this.$link.classList.remove("btn");

    const nbNotifs = notifications.filter((n) => !n.lue).length;
    this._setBadge(nbNotifs);
    const $btnContent = this.$btn.querySelector(".btn-content") as HTMLSpanElement;
    $btnContent.innerHTML = `Voir mes notifications (${nbNotifs} notifications)`;

    this.$btn.addEventListener("click", this._onClickBtnNotifs, { once: true, passive: true });
  }

  /** TODO: temporaire en attendant que tous les projets soients passés aux notifications */
  private _notificationsAsCourrier(nbCourriers: number): void {
    this.$link.removeAttribute("hidden");
    this.$link.classList.add("btn");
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

  // ***** INTERACTIONS *****
  /** Si l'utilisateur click sur le bouton pour ouvrir les notifications, ajoute un écouteur pour permettre de fermer la dropdown via un click externe */
  private readonly _onClickBtnNotifs = () => {
    document.addEventListener("click", this._onClickDocument);
  };

  /**
   * Au click sur la page, vérifie si la dropdown des notifications doit être fermée et la ferme
   * @param event Evènement du click
   */
  private readonly _onClickDocument = (event: Event) => {
    // Ne ferme pas si le click se trouve dans la dropdown, dans la modale en mode mobile, ou sur le bouton d'ouverture des notifications
    const inNotifs = !!(event.composedPath()[0] as HTMLElement)?.closest("ft-header-notifications, dialog, .btn-notifications");
    if (!inNotifs) {
      const $btnWithDropdown = (this.$btn as any)["ftDropdown"] as any;
      if ($btnWithDropdown?._opened) $btnWithDropdown.close();
    }
  };
}

if (!globalThis.customElements.get("ft-header-actions-notifications"))
  globalThis.customElements.define("ft-header-actions-notifications", FTHeaderActionsNotifications);
