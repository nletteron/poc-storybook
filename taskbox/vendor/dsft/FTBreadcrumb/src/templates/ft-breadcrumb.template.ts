import { FTBreadcrumbLinks } from "../ft-breadcrumb";
import { FTBreadcrumbMode } from "../ft-breadcrumb.model";

export function getDesktopHTML(links: FTBreadcrumbLinks[]): string {
  return /*html*/ `<ol class="breadcrumb breadcrumb-desktop">${getListHTML(links)}</ol>`;
}

export function getMobileHTML(links: FTBreadcrumbLinks[], color: FTBreadcrumbMode): string {
  return /*html*/ `<div class="dropdown breadcrumb-dropdown">
  <a id="mobile-home-link" class="btn btn-tertiary ${color}" href="${links[0].href}">
    <span aria-hidden="true" class="icon icon-chevron-sm-l"></span>
    <span class="btn-content">${links[0].label}</span>
  </a>
  <button id="dropdown-btn" type="button" class="btn btn-tertiary ${color} btn-ratio-square" data-ft-dropdown="dropdown">
    <span aria-hidden="true" class="icon icon-more"></span>
    <span class="btn-content sr-only">Afficher le fil d'ariane</span>
  </button>
  <div id="dropdown" class="dropdown-menu dropdown-menu-left">
    <ol class="breadcrumb breadcrumb-mobile">${getListHTML(links.slice(1))}</ol>
  </div>
</div>`;
}

function getListHTML(links: FTBreadcrumbLinks[]): string {
  let listContent = "";
  links.forEach((link, index) => {
    // Elément courant
    if (index === links.length - 1) {
      listContent += /*html*/ `<li class="breadcrumb-item active" aria-current="page"><span class="breadcrumb-text">${link.label}</span></li>`;
    } else {
      listContent += /*html*/ `<li class="breadcrumb-item"><a class="breadcrumb-link" href="${link.href}">${link.label}</a></li>`;
    }
  });
  return listContent;
}
