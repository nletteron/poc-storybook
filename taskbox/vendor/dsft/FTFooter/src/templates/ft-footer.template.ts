import { FTFooterApp, FTFooterCategory, FTFooterLink, FTFooterSocial, FTFooterSocials, FTFooterStore } from "../ft-footer.model";

/**
 * Crée les catégories et les liens qu'elles contiennent
 * @param categories Categories à créer
 * @returns HTML généré
 */
function createCategoriesHTML(categories: FTFooterCategory[]): string {
  let html = "";

  for (let i = 0, l = categories.length; i < l; i++) {
    const category = categories[i];
    let categoryID = "footer_category_" + i;

    html += /*html*/ `
      <div class="section">
        <p role="heading" aria-level="2" class="section-title">
          ${category.libelle}
          <button type="button" class="btn btn-reset btn-ratio-square collapse-section-button is-rotating" data-ft-collapse="${categoryID}">
            <span aria-hidden="true" class="icon icon-chevron-sm-d"></span>
            <span class="btn-content sr-only">Ouvrir la section ${category.libelle}</span>
          </button>
        </p>
        <ul class="link-list list-unstyled" id="${categoryID}">
          ${_createLinkList(category.sousElements)}
        </ul>
      </div>`;
  }

  return html;
}

/**
 * Crée la liste de liens d'une catégorie
 * @param links Liste des liens de la catégorie
 * @returns HTML contenant la liste des liens
 */
function _createLinkList(links: FTFooterLink[]): string {
  let html = "";

  for (let i = 0, l = links.length; i < l; i++) {
    const link = links[i];
    if (link.nouvelleFenetre) {
      html += /*html*/ `
        <li hidden>
          <a class="text-link" href="${link.url}" title="${link.libelle} (nouvelle fenêtre)" rel="noopener noreferrer" target="_blank">
            ${link.libelle}
            <span aria-hidden="true" class="icon icon-launch"></span>
          </a>
        </li>`;
    } else {
      html += /*html*/ `<li hidden><a class="text-link" href="${link.url}">${link.libelle}</a></li>`;
    }
  }
  return html;
}

/**
 * Crée le HTML des liens vers les applications mobiles
 * @param apps Liens d'applications à créer
 * @returns HTML généré
 */
function createAppsHTML(apps: FTFooterApp[]): string {
  let html = "";

  for (let i = 0, l = apps.length; i < l; i++) {
    const app = apps[i];
    html += /*html*/ `
      <div class="app-block">
        <div class="title-container">
          <img class="mobile-app-logo" src="%CDN_URL%/studio/logos/mobile/${app.libelle}/${app.libelle}-app.svg" alt="" width="40" height="40">
          <p role="heading" aria-level="2" class="section-title">Télécharger l'application ${_formatTitle(app.libelle)}</p>
        </div>
        <div class="content">
          <img class="mobile-app-logo" src="%CDN_URL%/studio/logos/mobile/${app.libelle}/${app.libelle}-app.svg" alt="" width="40" height="40" />
          <div class="store-block">
            ${_createStoreList(app.stores)}
          </div>
        </div>
      </div>`;
  }
  return html;
}

/**
 * Génère la liste des stores disponibles
 * @param apps Stores mobiles disponibles
 * @returns HTML généré
 */
function _createStoreList(apps: FTFooterStore[]) {
  let html = "";
  const storeTitleMap: Record<FTFooterStore["libelle"], string> = {
    "app-store": "Télécharger dans l'App Store",
    "google-play": "Disponible sur Google Play",
  };

  for (let i = 0, l = apps.length; i < l; i++) {
    const app = apps[i];
    html += /*html*/ `
      <a href="${app.url}" title="${storeTitleMap[app.libelle]} (nouvelle fenêtre)" rel="noopener noreferrer" target="_blank">
        <span class="sr-only">${storeTitleMap[app.libelle]}</span>
        <img src="%CDN_URL%/studio/logos/mobile/${app.libelle}-link.svg" class="store-logo" alt="" height="40" />
      </a>`;
  }

  return html;
}

/**
 * Crée le HTML des liens vers les réseaux sociaux
 * @param apps Liens des réseaux à créer
 * @returns HTML généré
 */
function createSocialsHTML(socials: FTFooterSocials): string {
  let html = "";
  html += /*html*/ `
    <div class="social-block">
      <p role="heading" aria-level="2" class="section-title">${socials.libelle}</p>
      ${_createSocialList(socials.items)}
    </div>`;
  return html;
}

/**
 * Génère le HTML des réseaux sociaux
 * @param socials Liste des réseaux sociaux
 * @returns HTML généré
 */
function _createSocialList(socials: FTFooterSocial[]): string {
  let html = "";
  if (!socials || socials.length === 0) return html;

  if (socials.length > 1) {
    html += `<ul class="content list-unstyled">`;
    for (let i = 0, l = socials.length; i < l; i++) {
      html += _createSocialItem(socials[i]);
    }
    html += `</ul>`;
  } else {
    html += _createSocialButton(socials[0]);
  }

  return html;
}

/**
 * Génère le HTML d'un réseau social
 * @param social Réseau social
 * @returns HTML généré
 */
function _createSocialItem(social: FTFooterSocial): string {
  return /*html*/ `
    <li>
      <a href="${social.url}" class="btn btn-tertiary dark btn-ratio-square" data-ft-tooltip="Visiter notre page sur ${_formatTitle(social.libelle)} (nouvelle fenêtre)" rel="noopener noreferrer" target="_blank">
        <span class="sr-only">${_formatTitle(social.libelle)}</span>
        <span aria-hidden="true" class="icon icon-${social.libelle}"></span>
      </a>
    </li>`;
}

/**
 * Génère le HTML d'un bouton de réseau social
 * @param social Réseau social
 * @returns HTML généré
 */
function _createSocialButton(social: FTFooterSocial): string {
  return /*html*/ `
    <p class="content">
      <a class="btn btn-tertiary dark" href="${social.url}" rel="noopener noreferrer" target="_blank">
        <span aria-hidden="true" class="icon icon-${social.libelle}"></span>
        <span class="btn-content">Suivez nous sur ${_formatTitle(social.libelle)}</span>
      </a>
    </p>`;
}

/**
 * Génère le HTML des liens vers les mentions spéciales
 * @param mentions Liens des mentions spéciales à générer
 * @returns HTML généré
 */
function createMentionsHTML(mentions: FTFooterLink[]): string {
  let html = "";
  for (let i = 0, l = mentions.length; i < l; i++) {
    const mention = mentions[i];
    html += /*html*/ `<li><a class="text-link" href=${mention.url}>${mention.libelle}</a></li>`;
  }
  return html;
}

/**
 * Remplace les tirets d'une chaîne par des espaces et capitalise chaque mot
 * @param value Chaîne à formatter
 * @returns Chaîne formattée (ex : `je-recrute` => `Je Recrute`)
 */
function _formatTitle(value: string) {
  return value.replaceAll("-", " ").replaceAll(/\b\w/g, (char) => char.toUpperCase());
}

export const ftFooterTemplate = {
  createCategoriesHTML: createCategoriesHTML,
  createAppsHTML: createAppsHTML,
  createSocialsHTML: createSocialsHTML,
  createMentionsHTML: createMentionsHTML,
};
