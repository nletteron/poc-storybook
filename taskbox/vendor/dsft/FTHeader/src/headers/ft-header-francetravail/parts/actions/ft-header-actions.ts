import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";
import { ftHeaderUtils } from "../../ft-header-francetravail-utils";

/**
 * DESKTOP
 * Deconnecte : Contient les boutons de recherche et de connexion
 * Connecte : Contient les boutons de recherche, de notifications et d'actions utilisateurs
 */
export default class FTHeaderActions extends FTElementWithoutShadowRoot {
  // ***** INTERFACE HTMLElement *****
  protected _initContent(): void {
    const $template = document.createElement("template");
    $template.innerHTML = ftHeaderUtils.isConnected() ? this._getActionsConnecteHTML() : this._getActionsDeconnecteHTML();
    this.appendChild($template.content.cloneNode(true));
  }

  // ***** FONCTIONS PRIVEES *****
  _getActionsConnecteHTML(): string {
    return /*html*/ `<div class="header-right-menu">
  <ft-header-actions-search></ft-header-actions-search>
  <ft-header-actions-notifications></ft-header-actions-notifications>
  <ft-header-actions-user></ft-header-actions-user>
</div>`;
  }

  _getActionsDeconnecteHTML(): string {
    return /*html*/ `<div class="header-right-menu">
  <ft-header-actions-search></ft-header-actions-search>
  <ft-header-actions-connexion></ft-header-actions-connexion>
</div>`;
  }
}

if (!globalThis.customElements.get("ft-header-actions")) globalThis.customElements.define("ft-header-actions", FTHeaderActions);
