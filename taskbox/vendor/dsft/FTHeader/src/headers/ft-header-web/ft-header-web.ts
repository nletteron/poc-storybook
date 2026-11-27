import { FTHeaderGeneric } from "../ft-header/ft-header";

export default class FTHeaderWeb extends FTHeaderGeneric {
  constructor() {
    super("web");
  }
}

if (!globalThis.customElements.get("ft-header-web")) globalThis.customElements.define("ft-header-web", FTHeaderWeb);
