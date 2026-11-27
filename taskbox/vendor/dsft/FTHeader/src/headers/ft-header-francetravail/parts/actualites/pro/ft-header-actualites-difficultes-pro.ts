// Ce webco est utilisé pour le mode Desktop et pour le mode Mobile en Pro
// Il n'est pas intégré dans le même parent dans les deux cas et nécessite donc un webcomposant à part entière
import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";

/**
 * DESKTOP & MOBILE PRO
 * Contient les liens des pages d'informations des difficultés rencontrées par les entreprises
 */
export default class FTHeaderActualitesDifficultesPro extends FTElementWithoutShadowRoot {
  // ***** INTERFACE HTMLElement *****
  protected _initContent(): void {
    const $template = document.createElement("template");
    $template.innerHTML = /*html*/ `<div class="advice-block">
  <div class="block-header flex-column-list">
    <h3 class="title section-title"><span aria-hidden="true" class="icon icon-speak-error"></span><span>Des difficultés à recruter&nbsp;?</span></h3>
  </div>
  <div class="body flex-column-list">
    <section class="group flex-column-list">
      <ul class="advice-list flex-column-list mb-0">
        <li>
          <a href="https://pro%FT_SUFFIXE_URL%/accueil/difficultes/notoriete" class="text-link"
            >Mon entreprise et mes métiers sont peu connus</a
          >
        </li>
        <li><a href="https://pro%FT_SUFFIXE_URL%/accueil/difficultes/offre" class="text-link">Mon offre n’est pas attractive</a></li>
        <li>
          <a href="https://pro%FT_SUFFIXE_URL%/accueil/difficultes/candidat" class="text-link">Je ne trouve pas les candidats adaptés</a>
        </li>
      </ul>
    </section>
  </div>
</div>`;
    this.appendChild($template.content.cloneNode(true));
  }
}

if (!globalThis.customElements.get("ft-header-actualites-difficultes-pro"))
  globalThis.customElements.define("ft-header-actualites-difficultes-pro", FTHeaderActualitesDifficultesPro);
