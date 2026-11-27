import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";

export default class FTHeaderDeconnexionBtn extends FTElementWithoutShadowRoot {
  // Eléments HTML
  $btn!: HTMLButtonElement;

  // ***** INTERFACE HTMLElement *****
  protected _initContent(): void {
    this.appendChild(this._getBaseTemplate());
  }

  protected _initHTMLRefs(): void {
    this.$btn = this.querySelector("#deconnexion-btn")!;
  }

  protected _initEvents(): void {
    this.$btn.addEventListener("click", this._onClickDeconnect);
  }

  // ***** FONCTIONS PRIVEES *****
  private _getBaseTemplate(): Node {
    const $template = document.createElement("template");
    const classList = this.hasAttribute("mobile") ? "btn btn-tertiary light btn-lg" : "dropdown-item";

    $template.innerHTML = `<button
  id="deconnexion-btn"
  aria-controls="modal-deconnexion"
  aria-haspopup="dialog"
  class="${classList}">
  <span aria-hidden="true" class="icon icon-exit"></span>
  <span>Me déconnecter</span>
</button>`;

    return $template.content.cloneNode(true);
  }

  // ***** EVENEMENTS *****
  /** Affiche la modale de déconnexion au click sur le bouton de déconnexion */
  private readonly _onClickDeconnect = () => {
    // La modale n'appartenant pas au webco, elle peut arriver après le chargement du webco
    // Il faut donc la rechercher à chaque fois
    const $modalDeconnect = (this.getRootNode() as ShadowRoot).querySelector("#modal-deconnexion") as any;
    $modalDeconnect?.show();

    // Ferme le dropdown du menu utilisateur quand la modale s'affiche
    const parentDropdown = (this.getRootNode() as ShadowRoot).querySelector("#btn-user") as any;
    if (parentDropdown?.ftDropdown) parentDropdown.ftDropdown.close();
  };
}

if (!globalThis.customElements.get("ft-header-deconnexion-btn"))
  globalThis.customElements.define("ft-header-deconnexion-btn", FTHeaderDeconnexionBtn);
