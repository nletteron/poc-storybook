import { createNunjucksEnvironment } from '../adapters/nunjucks/environment';
import { templates } from '../components/nunjucks-precompiled';
import { nunjucksImplementations } from '../components/registry-nunjucks';
import { startPreview } from './start-preview';

const environment = createNunjucksEnvironment(templates);
void startPreview('nunjucks', (root, config) => nunjucksImplementations[config.module](root, environment, {
  example: config.example, attributes: config.attributes,
}));
