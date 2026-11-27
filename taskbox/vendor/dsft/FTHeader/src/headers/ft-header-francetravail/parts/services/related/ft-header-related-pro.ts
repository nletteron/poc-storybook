import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";

export default class FTHeaderRelatedPro extends FTElementWithoutShadowRoot {
  // ***** INTERFACE HTMLElement *****
  protected _initContent(): void {
    const $template = document.createElement("template");
    $template.innerHTML = /*html*/ `<div class="related-container login-block login-block-entreprise">
  <div class="media">
    <svg aria-hidden="true" focusable="false" width="60" height="80" viewBox="0 0 60 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M0 48C0 44.6863 2.68629 42 6 42H38C41.3137 42 44 44.6863 44 48V80H0V48Z" fill="#99B1FB"></path>
      <path
        d="M35.25 12C35.25 18.6274 29.8774 24 23.25 24C16.6226 24 11.25 18.6274 11.25 12C11.25 5.37258 16.6226 0 23.25 0C29.8774 0 35.25 5.37258 35.25 12Z"
        fill="#9AB0FB"
      ></path>
      <path d="M29.4791 24.4173C29.4252 24.77 29.0299 24.9544 28.725 24.769L26.2853 23.285L29.9106 21.5946L29.4791 24.4173Z" fill="#9AB0FB"></path>
      <path
        d="M28 38.5C28 45.1274 22.6274 50.5 16 50.5C9.37258 50.5 4 45.1274 4 38.5C4 31.8726 9.37258 26.5 16 26.5C22.6274 26.5 28 31.8726 28 38.5Z"
        fill="#0740E6"
      ></path>
      <path
        d="M10.61 51.0541C11.4415 48.6289 13.722 47 16.2857 47H47.6C51.7169 47 54.6109 51.0515 53.2757 54.9459L44 80H0L10.61 51.0541Z"
        fill="white"
      ></path>
      <path
        d="M10 34.5C10 34.0858 10.3358 33.75 10.75 33.75H19.25C19.6642 33.75 20 34.0858 20 34.5C20 34.9142 19.6642 35.25 19.25 35.25H10.75C10.3358 35.25 10 34.9142 10 34.5Z"
        fill="#94B2FA"
      ></path>
      <path
        d="M10 38.5C10 38.0858 10.3358 37.75 10.75 37.75H15.25C15.6642 37.75 16 38.0858 16 38.5C16 38.9142 15.6642 39.25 15.25 39.25H10.75C10.3358 39.25 10 38.9142 10 38.5Z"
        fill="#94B2FA"
      ></path>
      <path
        d="M10 42.5C10 42.0858 10.3358 41.75 10.75 41.75H21.25C21.6642 41.75 22 42.0858 22 42.5C22 42.9142 21.6642 43.25 21.25 43.25H10.75C10.3358 43.25 10 42.9142 10 42.5Z"
        fill="#94B2FA"
      ></path>
      <path d="M29.6704 41.3947C29.9059 41.6627 29.793 42.0841 29.455 42.1984L26.7501 43.1135L27.7853 39.2498L29.6704 41.3947Z" fill="#0740E6"></path>
      <path
        d="M20.25 12C20.25 12.5523 19.8023 13 19.25 13C18.6977 13 18.25 12.5523 18.25 12C18.25 11.4477 18.6977 11 19.25 11C19.8023 11 20.25 11.4477 20.25 12Z"
        fill="white"
      ></path>
      <path
        d="M24.25 12C24.25 12.5523 23.8023 13 23.25 13C22.6977 13 22.25 12.5523 22.25 12C22.25 11.4477 22.6977 11 23.25 11C23.8023 11 24.25 11.4477 24.25 12Z"
        fill="white"
      ></path>
      <path
        d="M28.25 12C28.25 12.5523 27.8023 13 27.25 13C26.6977 13 26.25 12.5523 26.25 12C26.25 11.4477 26.6977 11 27.25 11C27.8023 11 28.25 11.4477 28.25 12Z"
        fill="white"
      ></path>
      <path
        d="M60 24C60 30.6274 54.6274 36 48 36C41.3726 36 36 30.6274 36 24C36 17.3726 41.3726 12 48 12C54.6274 12 60 17.3726 60 24Z"
        fill="#B27BE2"
      ></path>
      <path d="M39.6487 35.353C39.6343 35.7095 39.9872 35.9659 40.3218 35.842L42.9998 34.8509L39.7638 32.4997L39.6487 35.353Z" fill="#B27BE2"></path>
      <path
        d="M45 24C45 24.5523 44.5523 25 44 25C43.4477 25 43 24.5523 43 24C43 23.4477 43.4477 23 44 23C44.5523 23 45 23.4477 45 24Z"
        fill="white"
      ></path>
      <path
        d="M49 24C49 24.5523 48.5523 25 48 25C47.4477 25 47 24.5523 47 24C47 23.4477 47.4477 23 48 23C48.5523 23 49 23.4477 49 24Z"
        fill="white"
      ></path>
      <path
        d="M53 24C53 24.5523 52.5523 25 52 25C51.4477 25 51 24.5523 51 24C51 23.4477 51.4477 23 52 23C52.5523 23 53 23.4477 53 24Z"
        fill="white"
      ></path>
    </svg>
    <div class="media-body">
      <h3 class="title">Accédez à votre espace personnel pour retrouver vos dossiers</h3>
      <p class="mb-0">Mais aussi consultez vos offres et candidatures, vos notifications et vos contacts.</p>
      <p class="access-link-wrapper mb-0">
        <a class="access-link" href="https://pro%FT_SUFFIXE_URL%/accueil/choixauthentification">Me connecter ou créer mon compte</a>
      </p>
    </div>
  </div>
</div>`;
    this.appendChild($template.content.cloneNode(true));
  }
}

if (!globalThis.customElements.get("ft-header-related-pro")) globalThis.customElements.define("ft-header-related-pro", FTHeaderRelatedPro);
