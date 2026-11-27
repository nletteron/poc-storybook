import type { CompositionConfig, Framework } from '../core/types';

const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
export function frameDocument(config: CompositionConfig, framework: Framework, base: string): string {
  const json = JSON.stringify(config).replaceAll('<', '\\u003c');
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><base href="${escape(base)}">
    <script>globalThis.__DSFT_ERRORS__=[];addEventListener('error',e=>__DSFT_ERRORS__.push(e.message));addEventListener('unhandledrejection',e=>__DSFT_ERRORS__.push(String(e.reason)));</script>
    <link rel="stylesheet" href="dsft/studio/design-system/css/fonts.css">
    <link rel="stylesheet" href="dsft/studio/design-system/css/styles.css">
    <link rel="stylesheet" href="dsft/preview.css">
    <script src="dsft/runtime.js"></script></head><body data-theme="${config.dark ? 'dark' : 'light'}">
    <div id="demo"></div><details><summary>Dernier événement émis</summary><pre id="events" aria-live="polite">Aucun événement pour le moment.</pre></details>
    <script id="dsft-config" type="application/json">${json}</script><script type="module" src="dsft/frameworks/${framework}.js"></script></body></html>`;
}
