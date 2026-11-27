import data from '../catalogue.json';
import type { CatalogueEntry, DemoArgs } from './types';
export { getComposition } from '../compositions/config';

export const catalogue: CatalogueEntry[] = data;
export function getExample(args: DemoArgs) {
  const component = catalogue.find(entry => entry.module === args.module);
  const variant = component?.variants.find(entry => entry.name === args.example);
  if (!component || !variant) throw new Error(`Composition DSFT inconnue : ${args.module}/${args.example}`);
  const { module: _module, example: _example, framework: _framework, ...attributes } = args;
  return { component, variant, attributes };
}
