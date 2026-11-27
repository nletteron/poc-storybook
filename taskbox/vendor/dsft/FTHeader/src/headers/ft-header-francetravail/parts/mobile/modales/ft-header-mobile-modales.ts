import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";

export default class FTHeaderMobileModales extends FTElementWithoutShadowRoot {
  // ***** INTERFACE HTMLElement *****
  protected _initContent(): void {
    const $template = document.createElement("template");
    $template.innerHTML = /*html*/ `<!-- Modales pour le mode mobile, elles doivent être à la racine car pour leur animation elles prennent de la place visuellement -->
<ft-modalside class="header-modal search-modal lg" id="mobile-search-modal" label="Recherche">
  <ft-header-search tag-popin="header/popin_recherche"></ft-header-search>
</ft-modalside>
<ft-modalside class="header-modal notification-modal lg" id="mobile-notification-modal" label="Mes notifications">
  <ft-header-notifications></ft-header-notifications>
</ft-modalside>
<ft-modalside class="header-modal login-modal lg" id="mobile-connexion-modal" label="Se connecter">
  <h2 class="login-modal-title">Choisissez votre profil</h2>
  <ul class="login-modal-list">
    <li class="login-modal-item">
      <a class="login-modal-card h4 mb-0" href="https://candidat%FT_SUFFIXE_URL%/espacepersonnel/">
        <img class="mr-2" src="%CDN_URL%/studio/design-system/illustrations/spots/avatar.svg" width="64" height="64" alt="" />
        <span class="login-modal-label">Candidat</span>
        <span aria-hidden="true" class="icon icon-chevron-r"></span>
      </a>
    </li>

    <li class="login-modal-item">
      <a class="login-modal-card h4 mb-0" href="https://pro%FT_SUFFIXE_URL%/accueil/choixauthentification">
        <img class="mr-2" src="%CDN_URL%/studio/design-system/illustrations/spots/work.svg" width="64" height="64" alt="" />
        <span class="login-modal-label">Employeur</span>
        <span aria-hidden="true" class="icon icon-chevron-r"></span>
      </a>
    </li>

    <li class="login-modal-item">
      <a class="login-modal-card h4 mb-0" href="https://particulieremployeur%FT_SUFFIXE_URL%/particulieremployeur/">
        <img class="mr-2" src="%CDN_URL%/studio/design-system/illustrations/spots/handshake.svg" width="64" height="64" alt="" />
        <span class="login-modal-label">Particulier employeur</span>
        <span aria-hidden="true" class="icon icon-chevron-r"></span>
      </a>
    </li>
  </ul>
</ft-modalside>`;
    this.appendChild($template.content.cloneNode(true));
  }
}

if (!globalThis.customElements.get("ft-header-mobile-modales")) globalThis.customElements.define("ft-header-mobile-modales", FTHeaderMobileModales);
