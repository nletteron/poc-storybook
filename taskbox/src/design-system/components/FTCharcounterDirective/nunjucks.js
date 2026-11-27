// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { getComposition } from '../../compositions/config';
import { mountDomComposition } from '../../compositions/dom';

/**
 * @param {HTMLElement} container
 * @param {import('nunjucks').Environment} environment
 * @param {import('../../core/types').CompositionOptions} [options]
 */
export function mountFTCharcounterDirectiveNunjucks(container, environment, options = {}) {
  const config = getComposition('FTCharcounterDirective', options);
  const html = environment.render('FTCharcounterDirective.njk', { example: config.example, attributes: config.attributes });
  return mountDomComposition(container, config, options.onEvent, html);
}
