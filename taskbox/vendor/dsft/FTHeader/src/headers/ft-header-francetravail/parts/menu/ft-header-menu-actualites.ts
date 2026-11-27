import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";
import { ftHeaderUtils } from "../../ft-header-francetravail-utils";

export default class FTHeaderMenuActualites extends FTElementWithoutShadowRoot {
  // Références HTML
  $btnActualites!: HTMLButtonElement;

  // ***** INTERFACE HTMLElement *****
  protected _initContent(): void {
    const $template = document.createElement("template");
    $template.innerHTML = /*html*/ `<div class="dropdown-main-menu">
  <button id="btn-actualites" type="button" class="btn btn-header-menu btn-lg btn-dropdown" data-ft-dropdown="menu-actualites">
    <span class="btn-content"><span class="sr-only">Afficher le menu &nbsp;</span>Actualités</span>
    <span aria-hidden="true" class="icon icon-chevron-sm-d"></span>
  </button>
  <div class="dropdown-menu dropdown-full-width" id="menu-actualites"></div>
</div>`;
    this.appendChild($template.content.cloneNode(true));
  }

  protected _initHTMLRefs(): void {
    this.$btnActualites = this.querySelector("#btn-actualites")!;
  }

  protected _init(): void {
    this._initDropdowns();
  }

  // ***** FONCTIONS PRIVEES *****
  /** Initialise les dropdowns pour afficher / cacher le contenu du menu */
  private _initDropdowns() {
    if (this.$btnActualites) {
      const dropdownContent = ftHeaderUtils.getEspace() === "candidat" ? this._getActualitesCandidatHTML() : this._getActualitesProHTML();
      ftHeaderUtils.initDropdown(this.$btnActualites, dropdownContent);
    }
  }

  private _getActualitesCandidatHTML() {
    return /*html*/ `<div class="container flex-row-list">
  <h2 class="sr-only">Actualités</h2>
  <div class="main-col flex-column-list">
    <ft-header-actualites-une></ft-header-actualites-une>
  </div>
  <div class="side-col">
    <ft-header-actualites-thematiques-candidat></ft-header-actualites-thematiques-candidat>
  </div>
</div>`;
  }

  private _getActualitesProHTML() {
    return /*html*/ `<div class="container flex-row-list">
  <h2 class="sr-only">Actualités et conseils</h2>
  <div class="side-col">
    <div class="related-container advice-container advice-container-yellow">
      <ft-header-actualites-difficultes-pro></ft-header-actualites-difficultes-pro>
    </div>
    <div class="related-container advice-container advice-container-purple">
      <ft-header-actualites-diversite-pro></ft-header-actualites-diversite-pro>
    </div>
  </div>
  <div class="main-col flex-column-list">
    <ft-header-actualites-une></ft-header-actualites-une>
  </div>
</div>`;
  }
}

if (!globalThis.customElements.get("ft-header-menu-actualites"))
  globalThis.customElements.define("ft-header-menu-actualites", FTHeaderMenuActualites);
