import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";
import { FTHeaderLienService } from "../../data/data";
import { SERVICES } from "../../data/data.env";
import { ftHeaderUtils } from "../../ft-header-francetravail-utils";

export default class FTHeaderServices extends FTElementWithoutShadowRoot {
  // Références HTML
  $container!: HTMLDivElement;

  // Variables privées
  #services: FTHeaderLienService[] = [];
  readonly #groupLimit = 3;

  // ***** INTERFACE HTMLElement *****
  protected _initContent(): void {
    const $template = document.createElement("template");
    $template.innerHTML = /*html*/ `<div id="services-container" class="services"></div>`;
    this.appendChild($template.content.cloneNode(true));
  }

  protected _initHTMLRefs(): void {
    this.$container = this.querySelector("#services-container")! as HTMLDivElement;
  }

  protected _init(): void {
    this.#services = SERVICES[ftHeaderUtils.getEspace()];

    this.$container.hidden = true;
    this.$container.innerHTML = this._getServicesHTML();
    this.$container.hidden = false;
  }

  // ***** FONCTIONS PRIVEES *****
  /**
   * Génère le HTML d'une liste de services
   * @returns HTML généré
   */
  private _getServicesHTML(): string {
    const groups: string[] = [];
    for (let i = 0; i < this.#services.length; i += this.#groupLimit) {
      const items = this.#services
        .slice(i, i + this.#groupLimit)
        .map(
          (service) => `
    <div class="header-service-link media has-block-link">
      <div class="icon-container"><span aria-hidden="true" class="icon icon-${service.icon}"></span></div>
      <div class="media-body">
        <h3 class="title mb-0"><a href="${service.url}" class="block-link text-link">${service.titre}</a></h3>
        <p class="content mb-0">${service.descr}</p>
      </div>
    </div>`,
        )
        .join("");
      groups.push(`<div class="group">${items}</div>`);
    }
    return groups.join("");
  }
}

if (!globalThis.customElements.get("ft-header-services")) globalThis.customElements.define("ft-header-services", FTHeaderServices);
