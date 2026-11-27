// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { getComposition } from '../../compositions/config';
import { mountDomComposition } from '../../compositions/dom';

/**
 * @param {HTMLElement} container
 * @param {import('../../core/types').CompositionOptions} [options]
 */
export function mountFTCollapse(container, options = {}) {
  return mountDomComposition(container, getComposition('FTCollapse', options), options.onEvent);
}
