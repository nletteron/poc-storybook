import type { CompositionConfig, CompositionHandle, Framework } from '../core/types';

declare global {
  var __DSFT_READY__: boolean;
  var __DSFT_FRAMEWORK__: Framework;
  var __DSFT_HANDLE__: CompositionHandle;
}
export async function startPreview(framework: Framework,
  mount: (root: HTMLElement, config: CompositionConfig) => CompositionHandle | Promise<CompositionHandle>) {
  const config = JSON.parse(document.getElementById('dsft-config')!.textContent!) as CompositionConfig;
  const handle = await mount(document.getElementById('demo')!, config);
  await handle.ready;
  globalThis.__DSFT_HANDLE__ = handle;
  globalThis.__DSFT_FRAMEWORK__ = framework;
  globalThis.__DSFT_READY__ = true;
  window.addEventListener('pagehide', () => handle.destroy(), { once: true });
}
