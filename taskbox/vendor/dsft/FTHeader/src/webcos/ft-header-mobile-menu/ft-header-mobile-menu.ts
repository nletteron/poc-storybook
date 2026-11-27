import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";
import { FTHeaderMenuModel } from "../../headers/ft-header/ft-header.model";
import { ftHeaderMobileMenuTemplate } from "./ft-header-mobile-menu.html";

export default class FTHeaderMobileMenu extends FTElementWithoutShadowRoot {
  // ***** INTERFACE HTMLElement *****
  protected _initContent(): void {
    this.appendChild(ftHeaderMobileMenuTemplate.getBaseTemplate());
  }

  // ***** API *****
  set menu(menu: FTHeaderMenuModel) {
    const menuHTML = ftHeaderMobileMenuTemplate.getMenuHTML(menu);
    const menuContainer = this.querySelector("#dropdown-menu-mobile .container")!;
    const afterSlot = menuContainer.querySelector("slot[name='menu-mobile-after']")!;
    // On insère le menu avant le slot "menu-mobile-after" qui contient les actions par défaut
    afterSlot.insertAdjacentHTML("beforebegin", menuHTML);
  }
}

if (!globalThis.customElements.get("ft-header-mobile-menu")) globalThis.customElements.define("ft-header-mobile-menu", FTHeaderMobileMenu);
