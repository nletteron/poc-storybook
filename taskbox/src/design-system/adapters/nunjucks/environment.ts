import nunjucks from 'nunjucks/browser/nunjucks-slim';
import { attributeValue } from '../../core/attributes';

// The compiler runs at build time. Browser previews ship only the slim runtime.
export function createNunjucksEnvironment(templates: Record<string, object>) {
  // @types/nunjucks incorrectly declares an array for the actual name ->
  // compiled-template registry accepted by PrecompiledLoader.
  const PrecompiledLoader = nunjucks.PrecompiledLoader as unknown as new (registry: Record<string, object>) => nunjucks.ILoader;
  const loader = new PrecompiledLoader(templates);
  const environment = new nunjucks.Environment(loader, { autoescape: true, throwOnUndefined: true });
  environment.addFilter('attributeValue', attributeValue);
  return environment;
}
