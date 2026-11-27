import { AUTRES_LIENS } from "../../../data/data.env";
import { ftHeaderUtils } from "../../../ft-header-francetravail-utils";

/**
 * Génère le HTML du bloc contenant les différents boutons d'actions pour l'utilisateur
 * @returns HTML généré
 */
function getUserButtons(): string {
  const mainBtn = ftHeaderUtils.isConnected() ? _getEspaceBtn() : _getConnexionBtn();
  const modifierCompteBtn = ftHeaderUtils.isConnected() ? _getModifierCompteBtn() : "";
  const deconnexionBtn = ftHeaderUtils.isConnected() ? _getDeconnexionBtn() : "";

  return /*html*/ `
  <div class="sub-navigation with-shadow">
    <div class="container">
      <div class="btn-wrapper">${mainBtn}</div>
      <div class="btn-wrapper">
        ${modifierCompteBtn}
        ${deconnexionBtn}
      </div> 
    </div>
  </div>`;
}

// ***** DECONNECTE *****
/**
 * HTML du bouton qui permet de se connecter en choisissant l'espace de connexion
 * @returns HTML généré
 */
function _getConnexionBtn(): string {
  return /*html*/ `<button class="btn btn-primary btn-lg" data-ft-modal-toggle="mobile-connexion-modal" type="button">
    <span aria-hidden="true" class="icon icon-user"></span>
    <span class="btn-content">Se connecter</span>
  </button>`;
}

// ***** CONNECTE *****
/**
 * HTML du lien vers les préférences utilisateurs
 * @returns HTML généré
 */
function _getModifierCompteBtn(): string {
  return /*html*/ `<a href="${AUTRES_LIENS[ftHeaderUtils.getEspace()].compte}" class="btn btn-tertiary light btn-lg">
    <span aria-hidden="true" class="icon icon-gear"></span>
    <span class="btn-content">Modifier mon compte</span>
  </a>`;
}

/**
 * HTML du lien vers la page d'accueil de l'espace connecté utilisateur
 * @returns HTML généré
 */
function _getEspaceBtn(): string {
  return /*html*/ `<a href="${AUTRES_LIENS[ftHeaderUtils.getEspace()].espacePersonnel}" class="btn btn-primary btn-lg">
    <span aria-hidden="true" class="icon icon-home"></span>
    <span class="btn-content">Accéder à mon espace personnel</span>
  </a>`;
}

/**
 * HTML du bouton de déconnexion
 * @returns HTML généré
 */
function _getDeconnexionBtn(): string {
  return /*html*/ `<ft-header-deconnexion-btn mobile></ft-header-deconnexion-btn>`;
}

export const ftHeaderMobileMenuUserButtonsTemplate = {
  getUserButtons: getUserButtons,
};
