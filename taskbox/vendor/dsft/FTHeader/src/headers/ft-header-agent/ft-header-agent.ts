import { FTHeaderGeneric } from "../ft-header/ft-header";

export default class FTHeaderAgent extends FTHeaderGeneric {
  constructor() {
    super("agent");
  }
}

if (!globalThis.customElements.get("ft-header-agent")) globalThis.customElements.define("ft-header-agent", FTHeaderAgent);
