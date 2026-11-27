// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { getComposition } from '../../compositions/config';
import { mountDomComposition } from '../../compositions/dom';

/**
 * @param {HTMLElement} container
 * @param {import('../../core/types').CompositionOptions} [options]
 */
export function mountFTCharcounterDirective(container, options = {}) {
  return mountDomComposition(container, getComposition('FTCharcounterDirective', options), options.onEvent);
}
