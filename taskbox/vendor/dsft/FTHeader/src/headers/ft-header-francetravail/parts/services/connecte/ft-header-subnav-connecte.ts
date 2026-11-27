import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";
import { AUTRES_LIENS } from "../../../data/data.env";
import { ftHeaderUtils } from "../../../ft-header-francetravail-utils";

/**
 * DESKTOP CONNECTE
 * Affiché dans le menu "Mes services" quand l'utilisateur est connecté
 * Contient des liens vers l'espace personnel et la modification du compte
 */
export default class FTHeaderSubnavConnecte extends FTElementWithoutShadowRoot {
  // Eléments HTML
  $modalSearch: any = null;
  $btnSearch!: HTMLButtonElement;

  // ***** INTERFACE HTMLElement *****
  protected _initContent(): void {
    const $template = document.createElement("template");
    $template.innerHTML = /*html*/ `<div class="sub-navigation with-shadow">
  <div class="container">
    <div class="btn-wrapper">
      <a href="${AUTRES_LIENS[ftHeaderUtils.getEspace()].espacePersonnel}" class="btn btn-primary btn-lg">
        <span aria-hidden="true" class="icon icon-home"></span>
        <span class="btn-content">Accéder à mon espace</span>
      </a>
    </div>
    <div class="btn-wrapper">
      <a href="${AUTRES_LIENS[ftHeaderUtils.getEspace()].compte}" class="btn btn-tertiary light btn-lg">
        <span aria-hidden="true" class="icon icon-gear"></span>
        <span class="btn-content">Modifier mon compte</span>
      </a>
    </div>
  </div>
</div>`;
    this.appendChild($template.content.cloneNode(true));
  }
}

if (!globalThis.customElements.get("ft-header-subnav-connecte"))
  globalThis.customElements.define("ft-header-subnav-connecte", FTHeaderSubnavConnecte);
