import { javascriptImplementations } from '../components/registry-javascript';
import { startPreview } from './start-preview';

void startPreview('javascript', (root, config) =>
  javascriptImplementations[config.module](root, { example: config.example, attributes: config.attributes }));
