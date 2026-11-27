// Ce webco est utilisé pour le mode Desktop et pour le mode Mobile en Candidat
// Il n'est pas intégré dans le même parent dans les deux cas et nécessite donc un webcomposant à part entière

import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";

/**
 * DESKTOP & MOBILE CANDIDAT
 * Contient les liens des pages thématiques d'actualités
 */
export default class FTHeaderActualitesThematiquesCandidat extends FTElementWithoutShadowRoot {
  // ***** INTERFACE HTMLElement *****
  protected _initContent(): void {
    const $template = document.createElement("template");
    $template.innerHTML = /*html*/ `<div class="side-col">
  <div class="related-container flex-column-list theme-block theme-block-public">
    <h2 class="title section-title"><span aria-hidden="true" class="icon icon-users-group"></span><span>Vous êtes...</span></h2>

    <ul class="theme-profile-list">
      <li>
        <div class="theme-profile">
          <img class="theme-profile-img" src="%CDN_URL%/studio/design-system/illustrations/spots/senior.svg" alt="" width="48" height="48" />
          <div>
            <h3 class="theme-profile-title">
              <a href="%JAHIA%nwpRH" class="theme-profile-link">50 ans et +</a>
            </h3>
            <p class="theme-profile-description">Votre expérience a de l’avenir</p>
          </div>
        </div>
      </li>

      <li>
        <div class="theme-profile">
          <img class="theme-profile-img" src="%CDN_URL%/studio/design-system/illustrations/spots/handicap.svg" alt="" width="48" height="48" />
          <div>
            <h3 class="theme-profile-title">
              <a href="%JAHIA%handicap" class="theme-profile-link">Travailleurs handicapés</a>
            </h3>
            <p class="theme-profile-description">L’emploi accessible à chacun</p>
          </div>
        </div>
      </li>

      <li>
        <div class="theme-profile">
          <img class="theme-profile-img" src="%CDN_URL%/studio/design-system/illustrations/spots/user.svg" alt="" width="48" height="48" />
          <div>
            <h3 class="theme-profile-title">
              <a href="%JAHIA%2CGof" class="theme-profile-link">Jeunes</a>
            </h3>
            <p class="theme-profile-description">Notre priorité, votre 1er emploi</p>
          </div>
        </div>
      </li>
    </ul>
  </div>

  <div class="related-container flex-column-list theme-block theme-block-region">
    <h2 class="title section-title"><span aria-hidden="true" class="icon icon-roadsign"></span><span>Votre région</span></h2>

    <p class="mb-0">
      <a href="%JAHIA%LouPq" class="access-link font-weight-normal">Voir toutes les régions</a>
    </p>
  </div>

  <div class="related-container flex-column-list theme-block theme-block-metier">
    <h2 class="title section-title"><span aria-hidden="true" class="icon icon-briefcase"></span><span>Les métiers</span></h2>

    <ul class="theme-list">
      <li class="item"><a href="https://prendresoin.francetravail.fr/" class="text-link">Prendre soin</a></li>
      <li class="item"><a href="%JAHIA%sjLPF" class="text-link">Assistant(e)s maternel(le)s</a></li>
      <li class="item"><a href="https://cultureetspectacle.francetravail.fr/" class="text-link">Culture & Spectacle</a></li>
    </ul>

    <p class="mb-0">
      <a href="%JAHIA%e18Mc" class="access-link font-weight-normal">Voir tous les métiers</a>
    </p>
  </div>
</div>`;
    this.appendChild($template.content.cloneNode(true));
  }
}

if (!globalThis.customElements.get("ft-header-actualites-thematiques-candidat"))
  globalThis.customElements.define("ft-header-actualites-thematiques-candidat", FTHeaderActualitesThematiquesCandidat);
