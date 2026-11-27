import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";
import { FTHeaderLienService } from "../../../data/data";
import { PLUS_SERVICES } from "../../../data/data.env";
import { ftHeaderUtils } from "../../../ft-header-francetravail-utils";

export default class FTHeaderPlusServices extends FTElementWithoutShadowRoot {
  // Références HTML
  $servicesContainer!: HTMLDivElement;

  // Variables internes
  #services: FTHeaderLienService[] = [];

  // ***** INTERFACE HTMLElement *****
  protected _initContent(): void {
    const $template = document.createElement("template");
    $template.innerHTML = /*html*/ `<div class="related-container more-services flex-column-list h-100">
  <h2 class="title section-title">Plus de services</h2>
  <div class="service-list flex-column-list" id="services-plus-container"></div>
</div>`;
    this.appendChild($template.content.cloneNode(true));
  }

  protected _initHTMLRefs(): void {
    this.$servicesContainer = this.querySelector("#services-plus-container")! as HTMLDivElement;
  }

  protected _init(): void {
    this.#services = PLUS_SERVICES[ftHeaderUtils.getEspace()];

    this.classList.add("h-100");

    this.$servicesContainer.hidden = true;
    this.$servicesContainer.innerHTML = this._getPlusServicesHTML();
    this.$servicesContainer.hidden = false;

    if (ftHeaderUtils.getEspace() === "pro") this.$servicesContainer.parentElement?.classList.add("more-service-entreprise");
  }

  // ***** FONCTIONS PRIVEES *****
  /**
   * Génère le HTML d'une liste de services annexes
   * @returns HTML généré
   */
  private _getPlusServicesHTML(): string {
    let html = "";
    this.#services.forEach((service) => {
      html += `
    <div class="header-service-link media has-block-link">
      <div class="icon-container">
        ${service.iconAsFonticon ? `<span aria-hidden="true" class="icon icon-${service.icon}"></span>` : `<img loading="lazy" src="${service.icon}" alt="" />`}
      </div>
      <div class="media-body flex-column-list">
        <h3 class="title mb-0"><a href="${service.url}" class="block-link text-link">${service.titre}</a></h3>
        <p class="content mb-0">${service.descr}</p>
      </div>
    </div>`;
    });
    return html;
  }
}

if (!globalThis.customElements.get("ft-header-plus-services")) globalThis.customElements.define("ft-header-plus-services", FTHeaderPlusServices);
