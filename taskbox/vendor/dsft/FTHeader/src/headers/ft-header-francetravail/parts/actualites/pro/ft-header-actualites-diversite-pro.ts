// Ce webco est utilisé pour le mode Desktop et pour le mode Mobile en Pro
// Il n'est pas intégré dans le même parent dans les deux cas et nécessite donc un webcomposant à part entière

import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";

/**
 * DESKTOP & MOBILE PRO
 * Contient les liens des pages d'informations sur la diversité des recrutements
 */
export default class FTHeaderActualitesDiversitePro extends FTElementWithoutShadowRoot {
  // ***** INTERFACE HTMLElement *****
  protected _initContent(): void {
    const $template = document.createElement("template");
    $template.innerHTML = /*html*/ `<div class="advice-block">
  <div class="block-header flex-column-list">
    <h3 class="title section-title">
      <span aria-hidden="true" class="icon icon-handicap"></span><span>Favoriser la diversité des recrutements&nbsp;?</span>
    </h3>
  </div>
  <div class="body flex-column-list">
    <section class="group flex-column-list">
      <ul class="advice-list flex-column-list mb-0">
        <li>
          <a href="https://pro%FT_SUFFIXE_URL%/accueil/inclusion/handicap" class="text-link">Recrutez une personne en situation de handicap</a>
        </li>
        <li>
          <a href="https://pro%FT_SUFFIXE_URL%/accueil/description/contrat-professionnalisation" class="text-link"
            >Bénéficiez d'une aide à l’embauche en contrat de professionnalisation</a
          >
        </li>
        <li>
          <a href="https://pro%FT_SUFFIXE_URL%/accueil/inclusion/insertion" class="text-link">Engagez-vous pour l’insertion professionnelle</a>
        </li>
      </ul>
    </section>
  </div>
</div>`;
    this.appendChild($template.content.cloneNode(true));
  }
}

if (!globalThis.customElements.get("ft-header-actualites-diversite-pro"))
  globalThis.customElements.define("ft-header-actualites-diversite-pro", FTHeaderActualitesDiversitePro);
