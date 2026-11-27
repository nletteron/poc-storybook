import { FTHeaderMenuModel, FTHeaderMenuLinkModel, FTHeaderMenuSubnavModel, FTHeaderMenuCustomModel } from "../../headers/ft-header/ft-header.model";

/**
 * Génère le template de base du webcomposant FTHeaderMobileMenu.
 * @returns Template de base du webcomposant
 */
function getBaseTemplate(): Node {
  const $template = document.createElement("template");
  $template.innerHTML = /*html*/ `<div class="dropdown">
  <button
    class="btn btn-tertiary light btn-ratio-square ds-header-btn-menu-mobile"
    data-ft-dropdown="dropdown-menu-mobile"
    type="button"
    data-ft-tooltip="Afficher le menu"
    data-ft-vocalize="false"
  >
    <span class="sr-only">Afficher le menu&nbsp;</span>
    <span class="btn-content">
      <svg
        class="burger-icon"
        width="16"
        height="17"
        viewBox="0 0 16 17"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        <!-- Lignes courbées -->
        <path
          class="curved top"
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M15.1835 8.91005C10.4048 8.47562 5.59662 8.47562 0.81795 8.91005C0.405437 8.94755 0.0406294 8.64354 0.0031282 8.23103C-0.0343729 7.81852 0.269634 7.45371 0.682146 7.41621C5.55116 6.97357 10.4503 6.97357 15.3193 7.41621C15.7318 7.45371 16.0358 7.81852 15.9983 8.23103C15.9608 8.64354 15.596 8.94755 15.1835 8.91005Z"
          fill="currentColor"
        ></path>
        <path
          class="curved middle"
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M15.1835 8.91005C10.4048 8.47562 5.59662 8.47562 0.81795 8.91005C0.405437 8.94755 0.0406294 8.64354 0.0031282 8.23103C-0.0343729 7.81852 0.269634 7.45371 0.682146 7.41621C5.55116 6.97357 10.4503 6.97357 15.3193 7.41621C15.7318 7.45371 16.0358 7.81852 15.9983 8.23103C15.9608 8.64354 15.596 8.94755 15.1835 8.91005Z"
          fill="currentColor"
        ></path>
        <path
          class="curved bottom"
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M15.1835 8.91005C10.4048 8.47562 5.59662 8.47562 0.81795 8.91005C0.405437 8.94755 0.0406294 8.64354 0.0031282 8.23103C-0.0343729 7.81852 0.269634 7.45371 0.682146 7.41621C5.55116 6.97357 10.4503 6.97357 15.3193 7.41621C15.7318 7.45371 16.0358 7.81852 15.9983 8.23103C15.9608 8.64354 15.596 8.94755 15.1835 8.91005Z"
          fill="currentColor"
        ></path>
        <!-- Lignes droites -->
        <rect class="straight top" x="0" y="7.5" width="16" height="1.5" rx="1" fill="currentColor"></rect>
        <rect class="straight bottom" x="0" y="7.5" width="16" height="1.5" rx="1" fill="currentColor"></rect>
      </svg>
    </span>
  </button>

  <div class="dropdown-menu dropdown-full-width" id="dropdown-menu-mobile">
    <div class="container">
      <!-- Contenu libre avant le menu mobile -->
      <slot name="menu-mobile-before"></slot>
      <!-- Contenu libre après le menu mobile (par défaut, il contient les boutons d’actions) -->
      <slot name="menu-mobile-after">
        <hr role="presentation" />
        <slot name="actions"></slot>
      </slot>
    </div>
  </div>
</div>`;
  return $template.content.cloneNode(true);
}

/**
 * Génère le template du menu de navigation du header avec en type d'éléments :
 * - Liens simples
 * - Sous-menus (collapse) avec liens
 * - Contenus personnalisés (slot)
 *
 * @param menu - Liste des éléments du menu s'il existe
 * @returns HTML généré
 */
function getMenuHTML(menu: FTHeaderMenuModel): string {
  if (menu?.length) {
    let itemsTemplate = "";
    let isCustomMenuList = false;
    menu.forEach((item, index) => {
      if ("items" in item) itemsTemplate += _getMenuCollapseHTML(item, index);
      else if ("href" in item) itemsTemplate += _getMenuLinkHTML(item);
      else {
        itemsTemplate += _getMenuContentWithCustomContent(item, index);
        isCustomMenuList = true;
      }
    });

    if (isCustomMenuList) {
      // Pas de liste pour une suite de menus customisés
      return /*html*/ `${itemsTemplate}`;
    } else {
      return /*html*/ `<ul class="ds-header-menu">${itemsTemplate}</ul>`;
    }
  } else {
    // Pas de menu
    return "";
  }
}

// ***** FONCTIONS PRIVEES *****
/**
 * Génère le template HTML d'un lien de menu, peut être actif ou non.
 *
 * @param link Lien d'un menu
 * @returns HTML généré
 */
function _getMenuLinkHTML(link: FTHeaderMenuLinkModel): string {
  const activeClass = link.current ? " active" : "";
  const activeAria = link.current ? ' aria-current="true"' : "";

  return /*html*/ `
  <li class="ds-header-menu-item${activeClass}">
    <a${activeAria} class="btn btn-tertiary light ds-header-menu-btn" href="${link.href}">
      <span class="btn-content">${link.content}</span>
    </a>
  </li>`;
}

/**
 * Génère le template d'un sous-menu (collapse) avec une liste de liens, peut être actif ou non.
 *
 * @param subnav Sous-menu
 * @param index Index du sous-menu
 * @returns HTML généré
 */
function _getMenuCollapseHTML(subnav: FTHeaderMenuSubnavModel, index: number): string {
  const activeClass = subnav.current ? " active" : "";
  const activeAria = subnav.current ? ' aria-current="true"' : "";

  let collapseTemplate = "";
  subnav.items.forEach((link) => {
    collapseTemplate += /*html*/ `<li><a class="text-link" href="${link.href}">${link.content}</a></li>`;
  });

  return /*html*/ `
  <li class="ds-header-menu-item${activeClass}">
    <button${activeAria}
      class="btn btn-tertiary light ds-header-menu-btn is-rotating"
      data-ft-collapse="header-collapse-menu-mobile-${index}"
      type="button">
      <span class="btn-content">${subnav.content}</span>
      <span aria-hidden="true" class="icon icon-chevron-sm-d"></span>
    </button>
    <div id="header-collapse-menu-mobile-${index}">
      <ul class="list-unstyled">${collapseTemplate}</ul>
    </div>
  </li>`;
}

/**
 * Génère le template d'un contenu personnalisé (slot).
 *
 * @param content Contenu personnalisé
 * @param index Index du contenu
 * @returns HTML généré
 */
function _getMenuContentWithCustomContent(content: FTHeaderMenuCustomModel, index: number): string {
  return /*html*/ `
<h2 class="h4">${content.content}</h2>
<slot name="menu-${index}"></slot>`;
}

export const ftHeaderMobileMenuTemplate = {
  getBaseTemplate,
  getMenuHTML,
};
