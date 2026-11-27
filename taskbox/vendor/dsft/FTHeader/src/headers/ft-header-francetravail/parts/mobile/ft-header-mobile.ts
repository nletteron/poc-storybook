import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";
import { ftHeaderUtils } from "../../ft-header-francetravail-utils";
import { ftHeaderMobileMenuTemplate } from "./menu/ft-header-mobile-menu.html";
import { ftHeaderMobileTemplate } from "./ft-header-mobile.html";

export default class FTHeaderMobile extends FTElementWithoutShadowRoot {
  // ***** INTERFACE HTMLElement *****
  protected _init() {
    this.generate();
  }

  // ****** API *****
  /** Permet d'initialiser le contenu HTML en prenant en compte l'espace et la connexion */
  generate() {
    this.innerHTML = ftHeaderMobileTemplate.getMobileHTML();
    this._initMenuDropdown();
  }

  // ***** FONCTIONS PRIVEES *****
  /** Permet de pouvoir afficher le menu au click sur le bouton et de le générer qu'au 1er click */
  _initMenuDropdown() {
    const $dropdownBtn = this.querySelector("#mobile-menu-btn") as HTMLButtonElement;
    const menuHTML = ftHeaderMobileMenuTemplate.getMenu();
    ftHeaderUtils.initDropdown($dropdownBtn, menuHTML);
  }
}

if (!globalThis.customElements.get("ft-header-mobile")) globalThis.customElements.define("ft-header-mobile", FTHeaderMobile);
