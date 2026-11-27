// Oblige l'import du module avec ESBuild car l'utilisation en type ne suffit pas
// Au niveau JS faire un new FTSousWebco() peut créer des soucis car on risque de créer le customElement avant sa définition (interdit)

// Autres
import "../../../webcos/ft-header-skiplinks";
import "../parts/search/ft-header-search";

// Actualités
import "../parts/actualites/ft-header-actualites-une";
import "../parts/actualites/candidat/ft-header-actualites-thematiques-candidat";
import "../parts/actualites/pro/ft-header-actualites-difficultes-pro";
import "../parts/actualites/pro/ft-header-actualites-diversite-pro";

// Notifications
import "../parts/notifications/ft-header-notifications";

// Déconnexion
import "../parts/deconnexion/ft-header-deconnexion-btn";

// Menu
import "../parts/menu/ft-header-menu-actualites";
import "../parts/menu/ft-header-menu-services";

// Services
import "../parts/services/ft-header-services";
import "../parts/services/plus/ft-header-plus-services";
import "../parts/services/related/ft-header-related-pro";
import "../parts/services/related/ft-header-related-candidat";
import "../parts/services/connecte/ft-header-services-connecte";

// Boutons d'actions en Desktop
import "../parts/actions/buttons/ft-header-actions-connexion";
import "../parts/actions/buttons/ft-header-actions-notifications";
import "../parts/actions/buttons/ft-header-actions-search";
import "../parts/actions/buttons/ft-header-actions-user";
import "../parts/actions/ft-header-actions";

// Subnav en Desktop
import "../parts/services/connecte/ft-header-subnav-connecte";

// Mobile
import "../parts/mobile/ft-header-mobile";
import "../parts/mobile/notifications/ft-header-mobile-notifs";
import "../parts/mobile/modales/ft-header-mobile-modales";

import { FTHeaderEspace } from "../ft-header";

// Template de démarrage avec les valeurs par défaut.
// Il est systématiquement remplacé par _generateHTML() dès que les attributs sont résolus.
const htmlTemplate = document.createElement("template");
htmlTemplate.innerHTML = getHeaderHTML("candidat", false, true);

function getHeaderHTML(espace: FTHeaderEspace, connecte: boolean, desktop: boolean): string {
  const actions = desktop ? _getDesktopActionsHTML(espace, connecte) : _getMobileActionsHTML();
  const modalesMobiles = desktop ? "" : `<ft-header-mobile-modales></ft-header-mobile-modales>`;

  return /*html*/ `<header role="banner" id="header-ft" class="header-ft">
  <ft-header-skiplinks></ft-header-skiplinks>
  <nav role="navigation" aria-label="principale" class="inner-header d-flex align-items-center justify-content-between h-100">
    <div class="header-left">
      ${_getLogoHTML(espace)}
      <div class="main-menu flex-row-list">
        <ft-header-menu-services></ft-header-menu-services>
        <ft-header-menu-actualites></ft-header-menu-actualites>
      </div>
    </div>

    <div class="header-right" id="header-right-container">${actions}</div>
  </nav>

  ${_getDeconnexionModalHTML(espace, connecte)}
  ${modalesMobiles}
</header>`;
}

// ***** FONCTIONS PRIVEES *****
function _getAccesHTML(espace: FTHeaderEspace, connecte: boolean): string {
  if (connecte) return "";

  const baseUrl = espace === "candidat" ? "https://pro%FT_SUFFIXE_URL%" : "https://www%FT_SUFFIXE_URL%";

  // Laisser les span collés pour avoir la puce rose collée au texte
  const linkText =
    espace === "candidat"
      ? `<span>France Travail</span><span class="dot-pink" aria-hidden="true"></span><span class="emphasis">Pro</span>`
      : "Accès candidat";

  return /*html*/ `<a id="access-link" class="btn btn-switch-profile" href="${baseUrl}/accueil">
  <span class="btn-content">${linkText}</span>
  <span aria-hidden="true" class="icon icon-chevron-sm-r"></span>
</a>`;
}

function _getLogoHTML(espace: FTHeaderEspace): string {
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

function _getDeconnexionModalHTML(espace: FTHeaderEspace, connecte: boolean): string {
  if (!connecte) return "";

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

function _getDesktopActionsHTML(espace: FTHeaderEspace, connecte: boolean): string {
  return /*html*/ `<ft-header-actions></ft-header-actions>
${_getAccesHTML(espace, connecte)}`;
}

function _getMobileActionsHTML(): string {
  return `<ft-header-mobile></ft-header-mobile>`;
}

export const ftHeaderFranceTravailTemplate = {
  htmlTemplate,
  getHeaderHTML,
};
