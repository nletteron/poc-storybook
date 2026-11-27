import '@angular/compiler';
import { createComponent, provideZonelessChangeDetection } from '@angular/core';
import type { Type } from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import type { AngularComposition } from './AngularComposition';
import type { CompositionConfig, CompositionHandle, CompositionOptions } from '../../core/types';

export async function mountAngularComposition(root: HTMLElement, component: Type<AngularComposition>,
  config: CompositionConfig, onEvent?: CompositionOptions['onEvent']): Promise<CompositionHandle> {
  const app = await createApplication({ providers: [provideZonelessChangeDetection()] });
  const host = document.createElement('dsft-angular-composition');
  const view = createComponent(component, { hostElement: host, environmentInjector: app.injector });
  view.setInput('config', config);
  const subscription = view.instance.dsftEvent.subscribe(event => onEvent?.(event));
  app.attachView(view.hostView);
  view.changeDetectorRef.detectChanges();
  root.replaceChildren(host);
  return { ready: view.instance.ready, destroy() { subscription.unsubscribe(); view.destroy(); app.destroy(); root.replaceChildren(); } };
}
