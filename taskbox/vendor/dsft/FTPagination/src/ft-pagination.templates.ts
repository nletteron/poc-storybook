import { FTPaginationVariant } from "./ft-pagination";

/**
 * Template d'un item de la pagination
 *
 * @param page Numéro de la page
 * @param active Indique si la page est active
 * @param variant Variante de style
 */
function _createPage(page: number, active: boolean, variant: FTPaginationVariant = "light") {
  if (active) {
    return /*html*/ `<li class="pagination-item active">${_createPageLink(page, active, variant)}</li>`;
  }

  return /*html*/ `<li class="pagination-item">${_createPageLink(page, active, variant)}</li>`;
}

/**
 * Template d'un lien de la pagination
 *
 * @param page Numéro de la page
 * @param active Indique si la page est active
 * @param variant Variante de style
 */
function _createPageLink(page: number, active: boolean, variant: FTPaginationVariant = "light") {
  if (active) {
    return /*html*/ `
      <span aria-current="true" class="btn btn-tertiary ${variant}" data-ft-pagination-page="${page}">
        ${_createPageLabel(page)}
      </span>
    `;
  }

  return /*html*/ `
    <a class="btn btn-tertiary ${variant}" data-ft-pagination-page="${page}" href="javascript:;">
      ${_createPageLabel(page)}
    </a>
  `;
}

/**
 * Template d'un libellé de la pagination
 *
 * @param page Numéro de la page
 */
function _createPageLabel(page: number) {
  return /*html*/ `<span class="sr-only">Page&nbsp;</span>${page}`;
}

/**
 * Template d'une ellipse de la pagination
 *
 * @param variant Variante de style
 */
function _createEllipsis(variant: FTPaginationVariant = "light") {
  return /*html*/ `<li class="pagination-item" aria-hidden="true"><span class="btn btn-tertiary ${variant}">...</span></li>`;
}

export const ftPaginationTemplates = {
  _createPage,
  _createEllipsis,
};
