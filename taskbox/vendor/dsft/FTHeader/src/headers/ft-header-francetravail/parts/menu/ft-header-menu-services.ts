import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";
import { ftHeaderUtils } from "../../ft-header-francetravail-utils";

export default class FTHeaderMenuServices extends FTElementWithoutShadowRoot {
  // Références HTML
  $btnService!: HTMLButtonElement;

  // ***** INTERFACE HTMLElement *****
  protected _initContent(): void {
    const $template = document.createElement("template");
    $template.innerHTML = this._getMenuHTML();
    this.appendChild($template.content.cloneNode(true));
  }

  protected _initHTMLRefs(): void {
    this.$btnService = this.querySelector("#btn-services")!;
  }

  protected _init(): void {
    this._initDropdowns();
  }

  // ***** FONCTIONS PRIVEES *****
  /** Initialise le dropdown du menu */
  private _initDropdowns() {
    if (this.$btnService) {
      const dropdownContent = ftHeaderUtils.isConnected() ? this._getDropdownConnecteContentHTML() : this._getDropdownDeconnecteContentHTML();
      ftHeaderUtils.initDropdown(this.$btnService, dropdownContent);
    }
  }

  private _getMenuHTML(): string {
    const nomMenu = ftHeaderUtils.isConnected() ? "Mes services" : "Services";

    return /*html*/ `<div class="dropdown-main-menu">
  <button id="btn-services" type="button" class="btn btn-header-menu btn-lg btn-dropdown" data-ft-dropdown="menu-services">
    <span class="btn-content"><span class="sr-only">Afficher le menu &nbsp;</span>${nomMenu}</span>
    <span aria-hidden="true" class="icon icon-chevron-sm-d"></span>
  </button>
  <div class="dropdown-menu dropdown-full-width services-dropdown" id="menu-services"></div>
</div>`;
  }

  private _getDropdownDeconnecteContentHTML(): string {
    return `<div class="container flex-row-list">
  <h2 class="sr-only">Services</h2>
  <div class="main-col flex-column-list">
    <ft-header-services></ft-header-services>
    <ft-header-related-${ftHeaderUtils.getEspace()}></ft-header-related-${ftHeaderUtils.getEspace()}>
  </div>

  <div class="side-col">
    <ft-header-plus-services></ft-header-plus-services>
  </div>
</div>`;
  }

  private _getDropdownConnecteContentHTML(): string {
    return `<ft-header-subnav-connecte></ft-header-subnav-connecte>
<ft-header-services-connecte class="container services-auth"></ft-header-services-connecte>`;
  }
}

if (!globalThis.customElements.get("ft-header-menu-services")) globalThis.customElements.define("ft-header-menu-services", FTHeaderMenuServices);
