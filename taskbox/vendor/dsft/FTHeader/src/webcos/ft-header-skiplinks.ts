import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";

export default class FTHeaderSkiplinks extends FTElementWithoutShadowRoot {
  // ***** VARIABLES *****
  // Références HTML
  private _skiplinkContent!: HTMLElement;
  private _skiplinkFooter!: HTMLElement;

  // ***** INTERFACE HTMLElement *****
  protected _initContent(): void {
    const $template = document.createElement("template");
    $template.innerHTML = /*html*/ `<div class="skip-link-group" >
    <a id="skiplink-content" href="javascript:;" class="text-link skip-link sr-only sr-only-focusable">Accéder au contenu principal</a>
    <a id="skiplink-footer" href="javascript:;" class="text-link skip-link sr-only sr-only-focusable">Accéder au pied de page</a>
  </div>`;
    this.appendChild($template.content.cloneNode(true));
  }

  protected _initHTMLRefs(): void {
    this._skiplinkContent = this.querySelector("#skiplink-content")!;
    this._skiplinkFooter = this.querySelector("#skiplink-footer")!;
  }

  protected _initEvents(): void {
    this._skiplinkContent.addEventListener("click", this.handleSkipLinkClick);
    this._skiplinkFooter.addEventListener("click", this.handleSkipLinkClick);
  }

  // ***** EVÈNEMENTS *****
  /**
   * Gère le clic sur un lien d'accès rapide : si l'élément est trouvé, le focus est placé dessus et l'application scroll.
   * Sinon (si par exemple l'identifiant se trouve dans un ShadowRoot) renvoie un évènement avec l'identifiant.
   * @param event L'évènement de clic.
   */
  private readonly handleSkipLinkClick = (event: Event) => {
    const target = (event.currentTarget as HTMLElement).id === "skiplink-content" ? "contents" : "footer";
    const element = document.getElementById(target);
    if (element) {
      // Rend l'élément focalisable temporairement pour garantir le focus clavier.
      element.tabIndex = -1;
      element.scrollIntoView({ behavior: "smooth" });
      element.focus();
      element.removeAttribute("tabindex");
    } else {
      const event = new CustomEvent("ft-header-skiplink", { bubbles: true, composed: true, cancelable: true, detail: { target } });
      this.dispatchEvent(event);
    }
  };
}

if (!globalThis.customElements.get("ft-header-skiplinks")) globalThis.customElements.define("ft-header-skiplinks", FTHeaderSkiplinks);
