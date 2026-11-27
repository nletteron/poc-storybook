import { ftHeaderUtils } from "../../ft-header-francetravail-utils";

/**
 * Génère le HTML du menu mobile
 * @returns HTML généré
 */
function getMobileHTML(): string {
  const notificationButtonHTML = ftHeaderUtils.isConnected() ? "<ft-header-mobile-notifs></ft-header-mobile-notifs>" : "";

  return /*html*/ `
  <div id="mobile-container" class="mobile-controls">
    ${notificationButtonHTML}
    <div class="dropdown-main-menu dropdown-main-menu-mobile">
      <button type="button" id="mobile-menu-btn" class="btn btn-tertiary light btn-ratio-square btn-lg" data-ft-dropdown="mobile-menu-dropdown">
        <span class="btn-content">
          <span class="sr-only">Menu&nbsp;</span>
          ${_getMenuIconHTML()}
        </span>
      </button>

      <div class="dropdown-menu dropdown-full-width dropdown-mobile" id="mobile-menu-dropdown"></div>
    </div>
  </div>`;
}

/**
 * Génère le HTML de l'icône du menu mobile
 * @returns HTML généré
 */
function _getMenuIconHTML(): string {
  return `
    <svg
      aria-hidden="true"
      focusable="false"
      class="burger-icon"
      width="16"
      height="17"
      viewBox="0 0 16 17"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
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
    </svg>`;
}

export const ftHeaderMobileTemplate = {
  getMobileHTML: getMobileHTML,
};
