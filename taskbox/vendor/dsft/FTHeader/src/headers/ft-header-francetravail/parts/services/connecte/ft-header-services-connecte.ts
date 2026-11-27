import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";
import { SERVICES_CONNECTE } from "../../../data/data.env";
import { FTHeaderThematique } from "../../../ft-header";
import { ftHeaderUtils } from "../../../ft-header-francetravail-utils";
import { ftHeaderServicesConnecteTemplate } from "./ft-header-services-connecte.html";

export default class FTHeaderServicesConnecte extends FTElementWithoutShadowRoot {
  // Références HTML
  $servicesContainer!: HTMLDivElement;

  // Variables privées
  #thematiques: FTHeaderThematique[] = [];
  readonly #thematiquesIcons = ["target", "folder", "mail"];

  // ***** INTERFACE HTMLElement *****
  protected _initContent(): void {
    this.appendChild(ftHeaderServicesConnecteTemplate.getBaseTemplate());
  }

  protected _initHTMLRefs(): void {
    this.$servicesContainer = this.querySelector("#services-auth")!;
  }

  protected _init(): void {
    if (ftHeaderUtils.getEspace() === "pro") this.services = SERVICES_CONNECTE.pro;
    else this.services = ftHeaderUtils.getServices();
  }

  // ***** PARAMETRES *****
  set services(services: FTHeaderThematique[]) {
    this.#thematiques = services;
    this._initThematiques();
  }

  // ***** FONCTIONS PRIVEES *****
  /** Initialise les thématiques */
  private _initThematiques() {
    if (this.$servicesContainer) {
      const $heading = `<h2 class="sr-only">Mes services</h2>`;
      const thematiquesHTML = ftHeaderServicesConnecteTemplate.getThematiquesHTML(this.#thematiques, this.#thematiquesIcons);
      // Dans l'espace Pro on ajoute un bloc supplémentaire pour accéder à des services dédiés
      const proBlock = ftHeaderUtils.getEspace() === "pro" ? ftHeaderServicesConnecteTemplate.getContactProHTML() : "";

      this.$servicesContainer.hidden = true;
      this.$servicesContainer.innerHTML = $heading + thematiquesHTML + proBlock;
      this.$servicesContainer.hidden = false;
    }
  }
}

if (!globalThis.customElements.get("ft-header-services-connecte"))
  globalThis.customElements.define("ft-header-services-connecte", FTHeaderServicesConnecte);
