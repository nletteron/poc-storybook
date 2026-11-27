import type { Meta } from '@storybook/react-vite';
import { DsftDemo, catalogue } from './DsftDemo';
import { ImplementationPage } from './docs/ImplementationPage';

export function createMeta(module: string): Meta<typeof DsftDemo> {
  const component = catalogue.find(entry => entry.module === module)!;
  const attributes = Object.assign({}, ...component.variants.map(variant => variant.attributes));
  return {
    title: `France Travail/${component.group}/${component.title}`,
    component: DsftDemo,
    tags: ['autodocs'],
    args: { module, example: component.variants[0].name, framework: 'javascript', ...component.variants[0].attributes },
    argTypes: {
      module: { table: { disable: true }, control: false },
      example: { table: { disable: true }, control: false },
      framework: { name: 'Implémentation', options: ['angular', 'react', 'javascript', 'nunjucks'], control: 'select' },
      ...Object.fromEntries(Object.entries(attributes).map(([key, value]) => [key, {
        description: `Attribut officiel ${key}, appliqué au composant de la démonstration.`,
        control: { type: typeof value === 'boolean' ? 'boolean' : typeof value === 'number' ? 'number' : typeof value === 'object' ? 'object' : 'text' },
      }])),
    },
    parameters: {
      layout: 'fullscreen',
      docs: {
        page: () => <ImplementationPage module={module} />,
        description: { component: `${component.summary}\n\n${component.note ?? ''}` },
      },
    },
  };
}
