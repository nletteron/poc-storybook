import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { reactImplementations } from '../components/registry-react';
import { startPreview } from './start-preview';

void startPreview('react', (root, config) => {
  const renderer = createRoot(root);
  const ready = new Promise<void>(resolve => renderer.render(createElement(reactImplementations[config.module], {
    example: config.example, attributes: config.attributes, onReady: resolve,
  })));
  return { ready, destroy: () => renderer.unmount() };
});
