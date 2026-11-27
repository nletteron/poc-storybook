import { FTHeaderRegroupement, FTHeaderService, FTHeaderThematique } from "../../../ft-header";

// ***** FONCTIONS PUBLIQUES *****
function getBaseTemplate(): Node {
  const $template = document.createElement("template");
  $template.innerHTML = /*html*/ `<div class="services-auth" id="services-auth"></div>`;
  return $template.content.cloneNode(true);
}

/**
 * Génère le HTML des thématiques des services
 * @param thematiques Thématiques à générer
 * @param thematiquesIcons Icônes des thématiques
 * @returns HTML généré
 */
function getThematiquesHTML(thematiques: FTHeaderThematique[], thematiquesIcons: string[]): string {
  let html = "";
  let iconIndex = 0;
  thematiques.forEach((thematique) => {
    html += `<div class="column flex-column-list">
      <h3 class="title section-title flex-row-list">
        <span aria-hidden="true" class="icon icon-${thematiquesIcons[iconIndex]}"></span><span>${thematique.libelle}</span>
      </h3>
      <div class="group">${_getRegroupementsHTML(thematique.sousElements)}</div>
    </div>`;
    iconIndex++;
  });
  return html;
}

function getContactProHTML(): string {
  return /*html*/ `<div class="column flex-column-list">
  <div class="related-container contact-block">
    <div class="media">
      <svg aria-hidden="true" focusable="false" width="60" height="80" viewBox="0 0 60 80" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M27.5 12C27.5 18.6274 22.1274 24 15.5 24C8.87258 24 3.5 18.6274 3.5 12C3.5 5.37258 8.87258 0 15.5 0C22.1274 0 27.5 5.37258 27.5 12Z"
          fill="#9AB0FB"
        ></path>
        <path
          d="M21.7291 24.4168C21.6752 24.7695 21.2799 24.9539 20.975 24.7685L18.5353 23.2845L22.1606 21.5941L21.7291 24.4168Z"
          fill="#9AB0FB"
        ></path>
        <path
          d="M12.5 12C12.5 12.5523 12.0523 13 11.5 13C10.9477 13 10.5 12.5523 10.5 12C10.5 11.4477 10.9477 11 11.5 11C12.0523 11 12.5 11.4477 12.5 12Z"
          fill="white"
        ></path>
        <path
          d="M16.5 12C16.5 12.5523 16.0523 13 15.5 13C14.9477 13 14.5 12.5523 14.5 12C14.5 11.4477 14.9477 11 15.5 11C16.0523 11 16.5 11.4477 16.5 12Z"
          fill="white"
        ></path>
        <path
          d="M20.5 12C20.5 12.5523 20.0523 13 19.5 13C18.9477 13 18.5 12.5523 18.5 12C18.5 11.4477 18.9477 11 19.5 11C20.0523 11 20.5 11.4477 20.5 12Z"
          fill="white"
        ></path>
        <path
          d="M36.2834 63.962C39.2621 71.1162 50.3259 79.2925 55.8578 79.9739C61.3897 80.6552 59.971 67.6948 59.4323 64.6434C55.4323 41.9883 43.9713 34.8341 38.4961 34.4082C38.2124 34.5501 35.6366 34.817 27.6025 34.7489C19.5685 34.6807 13.5884 45.8493 11.6025 51.4421V66.6022C18.8649 63.2238 33.2575 56.6945 36.2834 63.962Z"
          fill="#4567D7"
        ></path>
        <path
          d="M21.3972 68.9033H38.6014C39.4247 57.5757 40.6284 34.8853 38.5162 34.4083C35.8759 33.8121 28.0403 34.7498 27.6997 34.7499C27.87 35.9424 23.5548 57.9164 21.3972 68.9033Z"
          fill="#F9BC2B"
        ></path>
        <path
          d="M38.9421 60.1298C42.1445 63.0596 44.3078 64.4167 45.1595 64.729L41.1716 68.4623C41.1871 68.4882 41.1565 68.4764 41.1565 68.4764L41.1716 68.4623C41.1283 68.3896 40.7224 68.0203 38.2608 66.262C34.9221 63.8773 30.5671 64.076 28.807 64.4735L27.7849 63.1959C28.9773 62.9404 32.1286 62.9404 34.1726 63.0256C33.1506 62.4294 30.0561 62.7701 28.3811 62.8553L27.9553 62.0887C29.2328 61.4926 31.7027 61.3222 34.1726 61.4926C33.4913 60.9475 29.7438 61.2654 27.9553 61.4926L27.5294 60.8112C29.2328 60.3853 30.5955 59.704 35.0243 60.1298C33.321 59.1078 29.6019 59.8743 27.9553 60.3853L27.2739 59.2781C29.829 58.3413 35.7398 57.2 38.9421 60.1298Z"
          fill="#500100"
        ></path>
        <path d="M20.301 49.0251L21.9082 42.0742L22.5841 49.2806L20.301 49.0251Z" fill="#02005F"></path>
        <path
          d="M44.8188 45.5654L44.8224 45.6005C44.9855 46.6236 50.7657 62.0569 53.6765 69.7535L46.6074 63.3658L44.8224 45.6005C44.82 45.5858 44.8188 45.5741 44.8188 45.5654Z"
          fill="#02005F"
        ></path>
        <path
          d="M37.6646 35.6003C36.7277 33.4711 36.5574 29.8088 37.1536 26.1465L29.0625 30.7456V34.5783C29.0625 34.5783 28.9773 38.3257 29.2328 39.0071C29.4883 39.6884 29.829 40.4549 31.4472 40.4549C33.0654 40.4549 38.5605 37.6365 37.6646 35.6003Z"
          fill="#580000"
        ></path>
        <path
          d="M29.0625 34.4931V30.7456L37.1536 26.1465L36.8061 30.3198C36.8061 30.3198 34.2578 35.43 29.0626 36.963L29.0625 34.4931Z"
          fill="#1E0100"
        ></path>
        <path
          d="M39.2827 23.336C39.6233 25.2097 38.2322 26.033 37.1534 26.1466C35.6204 28.4462 31.1915 33.0453 27.6999 31.4271C25.4744 30.3957 26.4789 22.9386 27.4441 18.7369L36.1317 16.5225C36.8698 18.0271 38.9046 21.2568 39.2827 23.336Z"
          fill="#580003"
        ></path>
        <path
          d="M39.0271 23.3366C36.8858 22.8777 35.0241 20.2134 34.5131 18.6519C33.1504 19.5604 29.9735 20.6066 27.2737 18.6519C24.8038 16.8637 24.9742 15.3306 24.9742 14.6493C24.9741 13.2014 26.8479 12.8604 27.8699 12.5197C28.6875 12.2472 28.6365 11.6684 28.5513 11.3277C28.4609 10.966 29.1474 10.0501 30.8508 10.0498C33.0481 10.0494 34.6835 11.9522 35.1945 13.1162C35.5352 12.9459 36.7275 11.9236 38.3457 12.6901C40.7615 13.8344 40.2195 17.2041 40.9008 18.0558C43.8751 21.7736 40.2195 23.5921 39.0271 23.3366Z"
          fill="#031A2B"
        ></path>
        <path d="M8 67.5H38.629C39.1101 67.5 39.5 67.9029 39.5 68.4V69H8V67.5Z" fill="#675DA9"></path>
        <path
          d="M2.06755 53.3501C1.07462 51.3482 2.53058 49 4.76472 49H24.371C25.0207 49 25.6151 49.3661 25.9075 49.9465L34.75 67.5H9.0859L2.06755 53.3501Z"
          fill="white"
        ></path>
        <path
          d="M0.24534 53.3446C-0.525576 51.803 0.613806 50 2.35888 50H23.69C24.3592 50 24.971 50.3723 25.2703 50.9618L34.5 69H8.14354L0.24534 53.3446Z"
          fill="#675DA9"
        ></path>
        <ellipse cx="15.5" cy="59.5" rx="2" ry="2" fill="white"></ellipse>
      </svg>
      <div class="media-body">
        <h3 class="title">Besoin de joindre mon conseiller ou de me rendre dans mon agence ?</h3>
        <p class="access-link-wrapper mb-0">
          <a id="contact-link-pro" class="access-link" href="https://pro%FT_SUFFIXE_URL%/accueil/votreconseiller">
            J'accède à mes contacts France Travail Pro
          </a>
        </p>
      </div>
    </div>
  </div>
</div>`;
}

// ***** FONCTIONS PRIVEES *****
/**
 * Génère le html d'une liste de regroupements
 * @param regroupements Liste des regroupements
 * @returns HTML généré
 */
function _getRegroupementsHTML(regroupements: FTHeaderRegroupement[]): string {
  let html = "";
  let columIndex = 1;
  regroupements.forEach((regroupement) => {
    if (columIndex === 1 || columIndex === Math.ceil(regroupements.length / 2) + 1) html += `<div class="flex-column-list">`;
    html += `<ft-collapse class="menu-item">
        <h4 slot="trigger" class="title section-title">
          <button
            type="button"
            class="btn btn-reset btn-sm"
          >
            <span class="btn-content">${regroupement.libelle}</span>
            <span aria-hidden="true" class="icon icon-chevron-sm-d"></span>
          </button>
        </h4>
        <div slot="bottom-content">
          <ul class="list flex-column-list mb-0">${_getServicesHTML(regroupement.sousElements)}</ul>
        </div>
      </ft-collapse>`;
    if (columIndex === Math.ceil(regroupements.length / 2) || columIndex === regroupements.length) html += `</div>`;
    columIndex++;
  });
  return html;
}

/**
 * Génère le HTML d'une liste de services
 * @param services Liste des services
 * @returns HTML généré
 */
function _getServicesHTML(services: FTHeaderService[]): string {
  let html = "";
  services.forEach((service) => {
    html += `<li class="item"><a class="text-link" href="${service.url}">${service.libelle}</a></li>`;
  });
  return html;
}

export const ftHeaderServicesConnecteTemplate = {
  getBaseTemplate,
  getThematiquesHTML,
  getContactProHTML,
};
