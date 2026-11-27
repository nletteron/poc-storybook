// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { getComposition } from '../../compositions/config';
import { mountDomComposition } from '../../compositions/dom';

/**
 * @param {HTMLElement} container
 * @param {import('nunjucks').Environment} environment
 * @param {import('../../core/types').CompositionOptions} [options]
 */
export function mountFTAccessibilityCenterNunjucks(container, environment, options = {}) {
  const config = getComposition('FTAccessibilityCenter', options);
  const html = environment.render('FTAccessibilityCenter.njk', { example: config.example, attributes: config.attributes });
  return mountDomComposition(container, config, options.onEvent, html);
}
