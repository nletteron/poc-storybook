export const frameworks = ['angular', 'react', 'javascript', 'nunjucks'] as const;
export type Framework = typeof frameworks[number];
export type Attributes = Record<string, unknown>;
export interface CompositionConfig {
  module: string;
  example: string;
  html: string;
  attributes: Attributes;
  events: string[];
  setup?: string;
  dark?: boolean;
}
export interface CompositionOptions {
  example?: string;
  attributes?: Attributes;
  onEvent?: (event: CustomEvent) => void;
}
export interface CompositionHandle {
  ready: Promise<void>;
  destroy: () => void;
}
export interface DemoArgs extends Attributes {
  module: string;
  example: string;
  framework?: Framework;
}
export interface Variant {
  name: string;
  html: string;
  attributes: Attributes;
  setup?: string;
  dark?: boolean;
  note?: string;
}
export interface CatalogueEntry {
  module: string;
  group: string;
  title: string;
  summary: string;
  variants: Variant[];
  height?: number;
  note?: string;
  events: string[];
}
export interface CompositionDefinition {
  module: string;
  variants: Variant[];
  events: string[];
}
