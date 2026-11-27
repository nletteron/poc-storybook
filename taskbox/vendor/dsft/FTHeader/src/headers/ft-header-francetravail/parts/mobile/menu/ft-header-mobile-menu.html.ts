import { ftHeaderUtils } from "../../../ft-header-francetravail-utils";
import { ftHeaderMobileMenuUserButtonsTemplate } from "./ft-header-mobile-menu-user-buttons.html";

/**
 * Génère le menu mobile selon l'état de connexion de l'utilisateur
 * @returns HTML généré
 */
function getMenu(): string {
  const titreServices = ftHeaderUtils.isConnected() ? "Mes services" : "Services";
  const services = ftHeaderUtils.isConnected()
    ? `<ft-header-services-connecte></ft-header-services-connecte>`
    : `<ft-header-services></ft-header-services>`;
  const relatedServices = ftHeaderUtils.isConnected() ? "" : _getRelatedServices();
  const actualites = ftHeaderUtils.getEspace() === "candidat" ? _getActualitesCandidat() : _getActualitesPro();
  const actualitesClass =
    ftHeaderUtils.getEspace() === "candidat" ? "news" : "related-container advice-container advice-container-yellow flex-column-list h-100 ";
  const autreEspace = ftHeaderUtils.isConnected() ? "" : _getAccesAutreEspace();

  return /*html*/ `
    ${ftHeaderMobileMenuUserButtonsTemplate.getUserButtons()}
    <div class="main-content">
      <h2 class="title section-title">${titreServices}</h2>
      ${services}
      ${relatedServices}

      <div class="${actualitesClass}">
        ${actualites}
        <div class="btn-wrapper">${_getSearchBtn()}</div>
      </div>

      ${autreEspace}
    </div>`;
}

// ***** COMMUN *****
/**
 * Génère le HTML des actualités de l'espace Candidat
 * @returns HTML généré
 */
function _getActualitesCandidat(): string {
  return /*html*/ `
    <h2 class="title section-title">Actualités</h2>
    <ft-header-actualites-une></ft-header-actualites-une>
    <div class="themes flex-column-list">
      <ft-header-actualites-thematiques-candidat></ft-header-actualites-thematiques-candidat>
    </div>`;
}

/**
 * Génère le HTML des actualités de l'espace Pro
 * @returns HTML généré
 */
function _getActualitesPro(): string {
  return /*html*/ `
    <h2 class="title section-title">Conseils et actualités</h2>
    <div class="advice-block-list">
      <ft-header-actualites-difficultes-pro></ft-header-actualites-difficultes-pro>
      <ft-header-actualites-diversite-pro></ft-header-actualites-diversite-pro>
    </div>
    <ft-header-actualites-une></ft-header-actualites-une>`;
}

/**
 * Génère le HTML du bouton de recherche
 * @returns HTML généré
 */
function _getSearchBtn(): string {
  return /*html*/ `<button role="search" data-ft-modal-toggle="mobile-search-modal" type="button" class="btn btn-tertiary light btn-lg btn-block">
  <span aria-hidden="true" class="icon icon-search"></span>
  <span class="btn-content">Rechercher une information</span>
</button>`;
}

// ***** DECONNECTE *****
/**
 * Génère le HTML des services annexes selon l'espace
 * @returns HTML généré
 */
function _getRelatedServices() {
  if (ftHeaderUtils.getEspace() === "candidat") {
    return /*html*/ `<ft-header-related-candidat></ft-header-related-candidat>
  <ft-header-plus-services></ft-header-plus-services>`;
  } else {
    return /*html*/ `<ft-header-related-pro></ft-header-related-pro>
  <ft-header-plus-services></ft-header-plus-services>`;
  }
}

/**
 * Génère le HTML du bouton qui permet d'accéder à l'espace qui n'est pas en cours
 * @returns HTML généré
 */
function _getAccesAutreEspace(): string {
  if (ftHeaderUtils.getEspace() === "candidat") {
    return /*html*/ `
      <a class="btn btn-secondary btn-lg" href="https://pro%FT_SUFFIXE_URL%/accueil">
        <span class="btn-content">
          <!-- Laisser les span collés pour avoir la puce rose collée au texte -->
          <span>France Travail</span><span class="dot-pink" aria-hidden="true"></span><span class="emphasis">Pro</span>
        </span>
      </a>`;
  } else {
    return /*html*/ `
      <a class="btn btn-secondary btn-lg" href="https://www%FT_SUFFIXE_URL%/accueil">
        <span class="btn-content">Accès candidat</span>
      </a>`;
  }
}

export const ftHeaderMobileMenuTemplate = {
  getMenu: getMenu,
};
