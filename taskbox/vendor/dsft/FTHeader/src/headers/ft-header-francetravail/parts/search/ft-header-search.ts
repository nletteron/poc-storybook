import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";
import { AUTRES_LIENS } from "../../data/data.env";
import { ftHeaderUtils } from "../../ft-header-francetravail-utils";

export default class FTHeaderSearch extends FTElementWithoutShadowRoot {
  // ***** INTERFACE HTMLElement *****
  protected _initContent(): void {
    const $template = document.createElement("template");
    $template.innerHTML = /*html*/ `<div class="container" role="search">
  <div class="search-block flex-column-list">
    <div class="search-form flex-column-list">
      <p class="mb-0">
        Dans le champ ci-dessous, saisissez un mot-clé (exemple : actualisation) ou posez une question (exemple : comment trouver mon aide à
        l'embauche).
      </p>
      <form
        method="POST"
        class="d-flex flex-column flex-sm-row flex-wrap search-wrapper"
        action="https://www%FT_SUFFIXE_URL%/informations/ma-recherche.searchIE.do"
        target="_self"
      >
        <slot name="search">
          <h2 id="search-label" class="form-label w-100">Rechercher une information</h2>
          <div class="autocomplete" style="position: relative">
            <div class="form-control-wrapper">
              <!-- Le nom doit être identique à la donnée attendue par la page de recherche -->
              <input
                type="text"
                id="search-input"
                name="text"
                class="form-control autocomplete-input w-100"
                aria-labelledby="search-label"
                aria-describedby="help-search"
              />
            </div>
            <p id="help-search" class="help-block w-100">Ex: actualisation, aide à l'embauche</p>
          </div>

          <button type="submit" id="submit-search-btn" class="btn btn-primary submit-search">
            <span aria-hidden="true" class="icon icon-search"></span>
            <span class="btn-content">Rechercher<span class="sr-only">&nbsp;des informations</span> </span>
          </button>
        </slot>
      </form>
    </div>
    <div class="related-container faq-block">
      <div class="media">
        <img loading="lazy" id="search-img" src="%CDN_URL%/studio/design-system/illustrations/spots/question-woman.svg" width="64" alt="" />
        <div class="media-body flex-column-list">
          <p class="mb-0">
            <span class="emphasis">Vous avez une question ? Vous avez besoin de nous contacter ?</span> <br />
            Consultez sans attendre notre page «&nbsp;<a id="search-link" class="access-link" href="${AUTRES_LIENS[ftHeaderUtils.getEspace()].faq}">Questions et contacts</a>&nbsp;»&nbsp;!
          </p>
        </div>
      </div>
    </div>
  </div>
</div>`;
    this.appendChild($template.content.cloneNode(true));
  }
}

if (!globalThis.customElements.get("ft-header-search")) globalThis.customElements.define("ft-header-search", FTHeaderSearch);
