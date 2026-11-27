import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";
import { ftHeaderUtils } from "../../../ft-header-francetravail-utils";

/**
 * DESKTOP
 * Bouton affiché dans la zone d'actions, ouvre la recherche dans une popin prenant toute la largeur.
 */
export default class FTHeaderActionsSearch extends FTElementWithoutShadowRoot {
  // Références HTML
  $dropdownBtn!: HTMLButtonElement;

  // ***** INTERFACE HTMLElement *****
  protected _initContent(): void {
    const $template = document.createElement("template");
    $template.innerHTML = /*html*/ `<div class="dropdown-main-menu" role="search">
  <button
    id="dropdown-search-btn"
    type="button"
    class="btn btn-tertiary light btn-ratio-square btn-lg btn-search"
    data-ft-tooltip="Rechercher"
    data-ft-dropdown="dropdown-search"
  >
    <span aria-hidden="true" class="icon icon-search"></span>
    <span class="btn-content sr-only">Rechercher</span>
  </button>

  <div class="dropdown-menu dropdown-full-width" id="dropdown-search"></div>
</div>`;
    this.appendChild($template.content.cloneNode(true));
  }

  protected _initHTMLRefs(): void {
    this.$dropdownBtn = this.querySelector("#dropdown-search-btn") as HTMLButtonElement;
  }

  protected _init(): void {
    ftHeaderUtils.initDropdown(this.$dropdownBtn, "<ft-header-search tag-popin='header/popin_recherche'></ft-header-search>");
  }
}

if (!globalThis.customElements.get("ft-header-actions-search")) globalThis.customElements.define("ft-header-actions-search", FTHeaderActionsSearch);
