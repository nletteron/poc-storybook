import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";
import { ftHeaderUtils } from "../../../ft-header-francetravail-utils";

/**
 * DESKTOP : MODE DECONNECTE
 * Bouton d'action pour ouvrir le menu de connexion
 * Le contenu du menu est identique quel que soit l'espace
 */
export default class FTHeaderActionsConnexion extends FTElementWithoutShadowRoot {
  // Références HTML
  $dropdownBtn!: HTMLButtonElement;

  // ***** INTERFACE HTMLElement *****
  protected _initContent(): void {
    const $template = document.createElement("template");
    $template.innerHTML = /*html*/ `<div class="dropdown">
  <button
    type="button"
    id="dropdown-connexion-btn"
    class="btn btn-tertiary light btn-lg btn-account btn-dropdown"
    data-ft-dropdown="dropdown-connexion"
  >
    <span aria-hidden="true" class="icon icon-user"></span>
    <span class="btn-content">Connexion</span>
    <span aria-hidden="true" class="icon icon-chevron-sm-d"></span>
  </button>
  <div class="dropdown-menu dropdown-menu-right" id="dropdown-connexion"></div>
</div>`;
    this.appendChild($template.content.cloneNode(true));
  }

  protected _initHTMLRefs(): void {
    this.$dropdownBtn = this.querySelector("#dropdown-connexion-btn") as HTMLButtonElement;
  }

  protected _init(): void {
    ftHeaderUtils.initDropdown(this.$dropdownBtn, this._getConnexionMenuHTML(), false);
  }

  // ***** FONCTIONS PRIVEES *****
  /**
   * Génère le menu de connexion pour le mode déconnecté
   * @returns HTML généré
   */
  _getConnexionMenuHTML(): string {
    return `<ul class="dropdown-list">
  <li>
    <a
      href="https://candidat%FT_SUFFIXE_URL%/espacepersonnel/"
      title="Connexion candidat"
      class="dropdown-item"
    >
      <span aria-hidden="true" class="icon icon-user"></span>
      <span class="sr-only">Connexion </span>Candidat
    </a>
  </li>

  <li>
    <a
      href="https://pro%FT_SUFFIXE_URL%/accueil/choixauthentification"
      title="Connexion employeur"
      class="dropdown-item"
    >
      <span aria-hidden="true" class="icon icon-building"></span>
      <span class="sr-only">Connexion </span>Employeur
    </a>
  </li>

  <li>
    <a
      href="https://particulieremployeur%FT_SUFFIXE_URL%/particulieremployeur/"
      title="Connexion particulier employeur"
      class="dropdown-item"
    >
      <span aria-hidden="true" class="icon icon-users"></span>
      <span class="sr-only">Connexion </span>Particulier Employeur
    </a>
  </li>
</ul>`;
  }
}

if (!globalThis.customElements.get("ft-header-actions-connexion"))
  globalThis.customElements.define("ft-header-actions-connexion", FTHeaderActionsConnexion);
