// Import OBLIGATOIRE avant le parsing du template ci-dessous.
// Le HTML contient <ft-header-skiplinks> : si la classe n'est pas enregistrée
// via customElements.define AVANT que htmlTemplate.innerHTML soit assigné,
// l'élément est créé dans le template (document inerte) avec un prototype
// HTMLElement nu. cloneNode() préserve ce prototype, donc l'instance clonée
// dans le shadowRoot n'aura jamais _initContent / _initHTMLRefs / _initEvents
// → erreur "this._initContent is not a function" au connectedCallback.
// Règle : tout sous-webcomposant utilisé dans ce template doit être importé ici.
import "../../../../webcos/ft-header-skiplinks";

import { FTHeaderMaintenanceEspace } from "../ft-header-maintenance";

const htmlTemplate = document.createElement("template");
htmlTemplate.innerHTML = getMaintenanceHTML();
export default htmlTemplate;

function getMaintenanceHTML(espace: FTHeaderMaintenanceEspace = "candidat", connecte: boolean = false, utilisateur: string = ""): string {
  const deconnexionDropdown = connecte ? _getDeconnexionDropdownHTML(utilisateur) : "";
  const deconnexionModal = connecte ? _getDeconnexionModalHTML(espace) : "";

  return /*html*/ `<header role="banner" id="header-ft" class="header-ft">
  <ft-header-skiplinks></ft-header-skiplinks>
  <nav role="navigation" aria-label="principale" class="inner-header d-flex align-items-center justify-content-between h-100">
    <div class="header-left">
      ${_getLogoHTML(espace)}
      <p class="maintenance-container d-flex align-items-center ml-4 mb-0">
        <span class="tag tag-maintenance">
          <span class="tag-content">Site en maintenance</span>
        </span>
      </p>
    </div>
    ${deconnexionDropdown}
  </nav>
  ${deconnexionModal}
</header>`;
}

function _getDeconnexionDropdownHTML(utilisateur: string): string {
  return /*html*/ `<div class="header-right" id="header-right-container">
  <div class="header-right-menu">
    <div class="dropdown">
      <button
        class="btn btn-lg btn-tertiary light btn-account btn-account-connected btn-dropdown"
        title="${utilisateur}"
        id="btn-user"
        type="button"
        data-ft-dropdown="dropdown-menu">
        <span class="user-icon-wrapper">
          <svg
            class="icon icon-user-connected"
            width="22"
            height="26"
            viewBox="0 0 22 26"
            fill="currentColor"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            focusable="false">
            <path
              d="M11 12a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM.6 22.1c.5-4 4-7.1 8.2-7.1h4.5a8.3 8.3 0 0 1 8.2 7.1 16 16 0 0 1-21 0Z"></path>
          </svg>
        </span>
        <span class="btn-content" aria-hidden="true">${utilisateur}</span>
        <span aria-hidden="true" class="icon icon-chevron-sm-d"></span>
      </button>
      <div
        class="dropdown-menu dropdown-menu-right with-footer dropdown-lg"
        id="dropdown-menu">
        <ul class="dropdown-list">
          <li>${_getDeconnexionBtnHTML()}</li>
        </ul>
      </div>
    </div>
  </div>
  <div class="mobile-controls">
    <div class="dropdown-main-menu dropdown-main-menu-mobile">
      ${_getDeconnexionBtnHTML(true)}
    </div>
  </div>
</div>`;
}

function _getDeconnexionBtnHTML(mobile: boolean = false): string {
  const squareClass = mobile ? " btn-ratio-square" : "";
  const classList = mobile ? "btn btn-tertiary light btn-lg" + squareClass : "dropdown-item";

  const tooltip = mobile ? `data-ft-tooltip="Me déconnecter" data-ft-vocalize="false"` : "";
  const btnContentClass = mobile ? "sr-only" : "btn-content";

  return `<button
  aria-controls="modal-deconnexion"
  aria-haspopup="dialog"
  class="${classList}"
  ${tooltip}>
  <span aria-hidden="true" class="icon icon-exit"></span>
  <span class="${btnContentClass}">Me déconnecter</span>
</button>`;
}

function _getLogoHTML(espace: FTHeaderMaintenanceEspace): string {
  const hrefPrefix = espace === "candidat" ? "www" : "pro";
  const homeName = espace === "candidat" ? "France Travail" : "France Travail Pro";
  const logoSrc = espace === "candidat" ? "%LOGO_CANDIDAT%" : "%LOGO_PRO%";

  return `<div class="logo-container">
  <img
    class="svg-marianne"
    width="50"
    height="46"
    src="%CDN_URL%/studio/logos/marianne/Logo_Marianne_RVB_Coul_Positif.svg"
    alt="République Française - Liberté, Égalité, Fraternité"
  />
  <a
    class="nav-brand d-flex align-items-center"
    href="https://${hrefPrefix}%FT_SUFFIXE_URL%/accueil" 
    title="Retourner à l'accueil de ${homeName}">
    <span class="sr-only">Retourner à l'accueil de ${homeName}</span>
    <img
      class="svg-brand"
      width="134"
      height="60"
      src="%CDN_URL%/studio/logos/marque/${logoSrc}.svg"
      alt="Retourner à l'accueil de ${homeName}"
    />
  </a>
</div>`;
}

function _getDeconnexionModalHTML(espace: FTHeaderMaintenanceEspace): string {
  const candidat = "Vous êtes sur le point de quitter votre espace personnel.";
  const pro = "Vous êtes sur le point de quitter votre compte Pro.";
  const deconnexionMessage = espace === "candidat" ? candidat : pro;

  return /*html*/ `<ft-modal id="modal-deconnexion" configuration='{"acceptBtnTxt":"Me déconnecter","closeBtnTxt":"Annuler"}'>
  <span slot="title">Demande de confirmation</span>
  <p id="espace-text" class="font-weight-bold">${deconnexionMessage}</p>
  <p>Pour y accéder de nouveau, vous devrez vous authentifier.</p>
  <p>Êtes-vous sûr de vouloir continuer ?</p>
</ft-modal>`;
}

export const ftHeaderMaintenanceTemplate = {
  getMaintenanceHTML: getMaintenanceHTML,
};
