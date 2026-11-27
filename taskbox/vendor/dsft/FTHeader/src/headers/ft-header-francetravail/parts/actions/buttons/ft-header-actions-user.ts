import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";
import { ftHeaderUtils } from "../../../ft-header-francetravail-utils";

/**
 * DESKTOP : MODE CONNECTE
 * Bouton contenant le nom de l'utilisateur et ouvrant un menu avec des liens utiles et un bouton de déconnexion
 * Espace Candidat : Liens utiles de l'espace candidat (espace personnel, mon compte)
 * Espace Pro : Liens utiles de l'espace pro (mon compte, mon conseiller, ma page employeur, modifier mon mot de passe)
 */
export default class FTHeaderActionsUser extends FTElementWithoutShadowRoot {
  // Eléments HTML
  $btn!: HTMLButtonElement;

  // ***** INTERFACE HTMLElement *****
  protected _initContent(): void {
    const $template = document.createElement("template");
    $template.innerHTML = /*html*/ `<div class="dropdown">
  <button
    class="btn btn-lg btn-tertiary light btn-account btn-account-connected btn-dropdown"
    type="button"
    id="btn-user"
    data-ft-dropdown="dropdown-user"
  >
    <span class="user-icon-wrapper">
      <svg
        class="icon icon-user-connected"
        width="22"
        height="26"
        viewBox="0 0 22 26"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M11 12a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM.6 22.1c.5-4 4-7.1 8.2-7.1h4.5a8.3 8.3 0 0 1 8.2 7.1 16 16 0 0 1-21 0Z"></path>
      </svg>
    </span>
    <span class="btn-content"></span>
    <span aria-hidden="true" class="icon icon-chevron-sm-d"></span>
  </button>

  <div class="dropdown-menu dropdown-menu-right with-footer dropdown-md" id="dropdown-user"></div>
</div>`;
    this.appendChild($template.content.cloneNode(true));
  }

  protected _initHTMLRefs(): void {
    this.$btn = this.querySelector("#btn-user")!;
  }

  protected _init(): void {
    if (ftHeaderUtils.getUtilisateur()) this.utilisateur = ftHeaderUtils.getUtilisateur();
    this._initDropdown();
  }

  // ***** PARAMETRES *****
  /** Affiche le nom de l'utilisateur */
  set utilisateur(value: string) {
    this.$btn?.setAttribute("title", value);
    const $btnContent = this.$btn?.querySelector(".btn-content");
    if ($btnContent) $btnContent.textContent = value;
  }

  // ***** FONCTIONS PRIVEES *****
  /** Initialisation du dropdown */
  private _initDropdown() {
    let template = ftHeaderUtils.getEspace() === "candidat" ? this._getCandidatDropdownContentHTML() : this._getProDropdownContentHTML();
    ftHeaderUtils.initDropdown(this.$btn, template, false);
  }

  private _getCandidatDropdownContentHTML(): string {
    return `<ul id="dropdown-user-list" class="dropdown-list">
  <li>
    <a href="https://candidat%FT_SUFFIXE_URL%/espacepersonnel/" class="dropdown-item">
      <span aria-hidden="true" class="icon icon-home"></span>
      <span class="text-break text-wrap">Espace personnel</span>
    </a>
  </li>
  <li>
    <a href="https://candidat%FT_SUFFIXE_URL%/espacepersonnel/moncompte" class="dropdown-item">
      <span aria-hidden="true" class="icon icon-gear"></span>
      <span class="text-break text-wrap">Mon compte</span>
    </a>
  </li>
</ul>
<div class="dropdown-footer">
  <ft-header-deconnexion-btn></ft-header-deconnexion-btn>
</div>`;
  }

  private _getProDropdownContentHTML(): string {
    return `<ul id="dropdown-user-list" class="dropdown-list">
  <li>
    <a href="https://pro%FT_SUFFIXE_URL%/accueil/mesinformations/" class="dropdown-item">
      <span aria-hidden="true" class="icon icon-gear"></span>
      <span class="text-break text-wrap">Mon compte</span>
    </a>
  </li>
  <li>
    <a href="https://pro%FT_SUFFIXE_URL%/accueil/votreconseiller" class="dropdown-item">
      <span aria-hidden="true" class="icon icon-comment"></span>
      <span class="text-break text-wrap">Mon conseiller</span>
    </a>
  </li>
  <li>
    <a href="https://pro%FT_SUFFIXE_URL%/page-employeur/CreationModification" class="dropdown-item">
      <span aria-hidden="true" class="icon icon-globe"></span>
      <span class="text-break text-wrap">Ma page employeur</span>
    </a>
  </li>
  <li>
    <a href="https://pro%FT_SUFFIXE_URL%/compte/employeur/motdepasse/modifier" class="dropdown-item">
      <span aria-hidden="true" class="icon icon-lock"></span>
      <span class="text-break text-wrap">Modifier mon mot de passe</span>
    </a>
  </li>
</ul>
<div class="dropdown-footer">
  <ft-header-deconnexion-btn></ft-header-deconnexion-btn>
</div>`;
  }
}

if (!globalThis.customElements.get("ft-header-actions-user")) globalThis.customElements.define("ft-header-actions-user", FTHeaderActionsUser);
