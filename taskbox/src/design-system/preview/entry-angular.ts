import '@angular/compiler';
import { angularImplementations } from '../components/registry-angular';
import { startPreview } from './start-preview';
import { mountAngularComposition } from '../adapters/angular/mount-angular';

void startPreview('angular', (root, config) => mountAngularComposition(root, angularImplementations[config.module], config));
