// Three modules in the snapshot still target FTElement 1.x. Adapt their old
// string templates and configuration contract without editing vendor sources.
import { FTElement as FTElementV2 } from '../../vendor/dsft/FTElement/src/ft-element';

export class FTElementV1 extends FTElementV2 {
  constructor(html: string | HTMLTemplateElement) {
    const template = typeof html === 'string' ? document.createElement('template') : html;
    if (typeof html === 'string') template.innerHTML = html;
    super(template);
  }
  connectedCallback() {
    if (this._htmlInjected) return;
    const defaults = (this as unknown as { _initConfig?: Record<string, unknown> })._initConfig ?? {};
    for (const [key, value] of Object.entries(defaults)) {
      const attribute = key.replace(/[A-Z]/g, c => '-' + c.toLowerCase());
      if (!this.hasAttribute(attribute)) this._attrBuffer[attribute] =
        typeof value === 'object' ? JSON.stringify(value) : String(value);
    }
    super.connectedCallback();
  }
  protected _initHTMLRefs() {}
  protected _initEvents() {}
  protected _init() {}
  get _cssLoaded() { return (this as unknown as { cssLoaded: boolean }).cssLoaded; }
  protected _attributesActions(name: string, _old: string | null, value: string | null) {
    const property = name.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
    Reflect.set(this, property, value);
  }
}
export { FTElementV1 as FTElement };
