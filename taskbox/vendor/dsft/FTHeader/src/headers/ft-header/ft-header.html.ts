import "../../webcos/ft-header-skiplinks";
import "../../webcos/ft-header-mobile-menu/ft-header-mobile-menu";
import {
  FTHeaderLogoModel,
  FTHeaderMenuCustomModel,
  FTHeaderMenuLinkModel,
  FTHeaderMenuModel,
  FTHeaderMenuSubnavModel,
  FTHeaderType,
} from "./ft-header.model";

/**
 * Génère le HTML du header principal avec les slots.
 *
 * @param type - Type du header ("web" ou "agent") qui détermine le style CSS (hauteur du header)
 * @param slotLeft - Contenu par défaut pour l'emplacement gauche (logo, etc.)
 * @param slotCenter - Contenu par défaut pour l'emplacement central (menu, etc.)
 * @param slotRight - Contenu par défaut pour l'emplacement droit (actions, etc.)
 * @returns HTML
 */
export function getHeaderHTML(type: FTHeaderType, slotLeft: string = "", slotCenter: string = "", slotRight: string = ""): string {
  return /*html*/ `<header role="banner" id="header" part="header" class="ds-header ds-header-${type}">
  <ft-header-skiplinks></ft-header-skiplinks>

  <nav class="ds-header-content" role="navigation" aria-label="principale">
    <div class="ds-header-left">
      <slot name="left">${slotLeft}</slot>
    </div>

    <div class="ds-header-center">
      <slot name="center">${slotCenter}</slot>
    </div>

    <div class="ds-header-right">
      <slot name="right">${slotRight}</slot>
    </div>
  </nav>
</header>`;
}

// ***** LOGO *****
/**
 * Génère le HTML du logo du header avec support du logo Marianne optionnel.
 *
 * Compose le logo à partir de:
 * - Logo Marianne (optionnel), uniquement en web - image de la République Française
 * - Logo personnalisé - image du service/application
 * - Texte personnalisé (optionnel), uniquement en mode agent - titre et description
 *
 * @param logo - Configuration du logo (titre, description, URL, etc.)
 * @returns HTML
 */
export function getLogoHTML(logo: FTHeaderLogoModel): string {
  const marianneImg = `<img class="ds-header-logo-marianne" width="50" height="46" src="%CDN_URL%/studio/logos/marianne/Logo_Marianne_RVB_Coul_Positif.svg" alt="République Française - Liberté, Égalité, Fraternité">`;
  const marianneLogo = logo.marianne ? marianneImg : "";

  const logoAsText = `
<span class="ds-header-logo-content">
    <span class="ds-header-logo-label">${logo.title}</span>
    <span class="ds-header-logo-description">${logo.description}</span>
</span>`;
  const logoAsImgOnly = `<span class="sr-only">Retourner à l'accueil de ${logo.title}</span>`;
  const textLogo = logo.isApplication ? logoAsText : logoAsImgOnly;

  return /*html*/ `
<div class="ds-header-logo-container">
  ${marianneLogo}
  <a class="ds-header-logo" href="${logo.href}" title="Retourner à l'accueil de ${logo.title}">
    <img width="${logo.width}" height="${logo.height}" src="${logo.src}" alt="">
    ${textLogo}
  </a>
</div>`;
}

// ***** ACTIONS *****
/**
 * Génère le HTML des actions en mode bureau, affichées à droite du header.
 * On reprend tel quel les éléments du projet.
 *
 * @returns HTML
 */
export function getActionsDesktopHTML(): string {
  return /*html*/ `<div class="ds-header-right-desktop">
  <slot name="actions"></slot>
</div>`;
}

/**
 * S'il y a un menu, affiche un menu burger avec toutes les entrées du menu.
 * Sinon affiche simplement les actions comme en mode bureau.
 *
 * @param menu Liste des éléments du menu si existant
 * @returns HTML
 */
export function getActionsMobileHTML(menu: FTHeaderMenuModel): string {
  const mobileActions = menu?.length ? `<ft-header-mobile-menu></ft-header-mobile-menu>` : `<slot name="actions"></slot>`;

  return /*html*/ `<div class="ds-header-right-mobile">
  ${mobileActions}
</div>`;
}

// ***** MENU DESKTOP *****
/**
 * Génère le HTML du menu de navigation du header avec en type d'éléments :
 * - Liens simples
 * - Sous-menus (dropdowns) avec liens
 * - Sous-menus avec contenu personnalisé (slot)
 *
 * @param menu - Liste des éléments du menu s'il existe
 * @returns HTML
 */
export function getMenuDesktopHTML(menu: FTHeaderMenuModel): string {
  if (menu?.length) {
    let itemsTemplate = "";
    menu.forEach((item, index) => {
      if ("items" in item) itemsTemplate += _getMenuSubnavHTML(item, index);
      else if ("href" in item) itemsTemplate += _getMenuLinkHTML(item);
      else itemsTemplate += _getMenuSubnavWithCustomContentHTML(item, index);
    });

    return /*html*/ `<div class="ds-header-menu-desktop">
  <ul class="ds-header-menu">${itemsTemplate}</ul>
</div>`;
  } else {
    // Pas de menu
    return "";
  }
}

// ***** FONCTIONS PRIVEES *****
/**
 * Génère le HTML d'un lien de menu, peut être actif ou non.
 *
 * @param link Lien d'un menu
 * @returns HTML
 */
function _getMenuLinkHTML(link: FTHeaderMenuLinkModel): string {
  const activeClass = link.current ? " active" : "";
  const activeAria = link.current ? ' aria-current="true"' : "";

  return /*html*/ `
<li class="ds-header-menu-item${activeClass}">
  <a${activeAria} class="btn ds-header-menu-btn" href="${link.href}">
    <span class="btn-content">${link.content}</span>
  </a>
</li>`;
}

/**
 * Génère le HTML d'un sous-menu (dropdown) avec une liste de liens, peut être actif ou non.
 *
 * @param subnav Sous-menu
 * @param index Index du sous-menu
 * @returns HTML
 */
function _getMenuSubnavHTML(subnav: FTHeaderMenuSubnavModel, index: number): string {
  const activeClass = subnav.current ? " active" : "";
  const activeAria = subnav.current ? ' aria-current="true"' : "";

  let dropdownTemplate = "";
  subnav.items.forEach((link) => {
    dropdownTemplate += /*html*/ `<li><a class="dropdown-item" href="${link.href}">${link.content}</a></li>`;
  });

  return /*html*/ `
<li class="ds-header-menu-item${activeClass}">
  <div class="dropdown">
    <button${activeAria}
      class="btn ds-header-menu-btn"
      data-ft-dropdown="header-dropdown-menu-${index}"
      type="button">
      <span class="btn-content">${subnav.content}</span>
      <span aria-hidden="true" class="icon icon-chevron-sm-d"></span>
    </button>
    <div id="header-dropdown-menu-${index}" class="dropdown-menu dropdown-md">
      <ul class="dropdown-list">${dropdownTemplate}</ul>
    </div>
  </div>
</li>`;
}

/**
 * Génère le HTML d'un sous-menu (dropdown) avec contenu personnalisé (slot).
 *
 * @param subnav Sous-menu
 * @param index Index du sous-menu
 * @returns HTML
 */
function _getMenuSubnavWithCustomContentHTML(subnav: FTHeaderMenuCustomModel, index: number): string {
  return /*html*/ `
<li class="ds-header-menu-item">
  <div class="dropdown">
    <button class="ds-header-menu-btn btn" data-ft-dropdown="header-dropdown-menu-${index}" type="button">
      <span class="btn-content">${subnav.content}</span>
      <span aria-hidden="true" class="icon icon-chevron-sm-d"></span>
    </button>
    <div id="header-dropdown-menu-${index}" class="dropdown-menu dropdown-full-width">
      <div class="container">
        <slot name="menu-${index}"></slot>
      </div>
    </div>
  </div>
</li>`;
}
