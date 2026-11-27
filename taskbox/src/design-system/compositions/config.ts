import { compositions } from '../components/registry-compositions';
import type { CompositionConfig, CompositionOptions } from '../core/types';

export function getComposition(module: string, options: CompositionOptions = {}): CompositionConfig {
  const definition = compositions[module];
  if (!definition) throw new Error(`Module DSFT inconnu : ${module}`);
  const variant = definition.variants.find(entry => entry.name === (options.example ?? definition.variants[0].name));
  if (!variant) throw new Error(`Variante DSFT inconnue : ${module}/${options.example}`);
  return { ...variant, example: variant.name, module, events: definition.events,
    attributes: { ...variant.attributes, ...options.attributes } };
}
