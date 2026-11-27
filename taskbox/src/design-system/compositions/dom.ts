import type { CompositionConfig, CompositionHandle, CompositionOptions } from '../core/types';
import { applyAttributes } from '../core/attributes';
import { prepareComposition, connectComposition } from './behaviors';

// HTML here comes exclusively from the reviewed catalogue or precompiled
// Nunjucks templates. Editable values are applied as attributes, never HTML.
export function mountDomComposition(root: HTMLElement, config: CompositionConfig,
  onEvent?: CompositionOptions['onEvent'], markup = config.html): CompositionHandle {
  const environment = prepareComposition(config);
  const template = document.createElement('template');
  template.innerHTML = markup;
  applyAttributes(template.content.querySelector('[data-demo]'), config.attributes);
  root.replaceChildren(template.content);
  const connection = connectComposition(root, config, environment, onEvent);
  return { ready: connection.ready, destroy() { connection.destroy(); root.replaceChildren(); } };
}
