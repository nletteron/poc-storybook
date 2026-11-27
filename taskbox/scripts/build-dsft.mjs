import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
await import('./generate-dsft.mjs');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const legacyHost = path.join(root, 'public/dsft/demo-host.js');
if (fs.existsSync(legacyHost)) fs.unlinkSync(legacyHost);
const vendor = path.join(root, 'vendor/dsft');
const entry = (dir, name) => path.join(vendor, dir, 'src', name + '.ts');
const alias = {
  '@dsft/ft-element/ft-element-without-shadowroot': entry('FTElement', 'ft-element-without-shadowroot'),
  '@dsft/ft-utils': entry('FTUtils', 'ft-utils'),
  '@dsft/ft-directive': entry('FTDirective', 'ft-directive'),
};
const files = [];
function walk(dir) {
  for (const file of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, file.name);
    if (file.isDirectory()) walk(full);
    else if (file.name.endsWith('.ts') && !file.name.endsWith('.d.ts')) files.push(full);
  }
}
walk(vendor);
// A single bundle shares the base classes and registers every public element,
// including header, footer, stepper and datepicker subcomponents.
const imports = files.filter(f => !f.includes(`${path.sep}FTAutoloader${path.sep}`))
  .map(f => `export * from ${JSON.stringify(f.replaceAll('\\', '/'))};`).join('\n');
const placeholders = {
  '%CDN_URL%': './dsft',
  '%WEBCO_URL%': 'https://cdn.francetravail.fr',
  '%FT_SUFFIXE_URL%': '.francetravail.fr',
  '%ORG_SUFFIXE_URL%': '.francetravail.org',
  '%EMPLOI_STORE_URL%': 'https://www.emploi-store.fr',
  '%GUSO_URL%': 'https://www.guso.fr',
  '%LOGO_CANDIDAT%': 'Logo_France_Travail_RVB_Horizontal_Coul_Positif',
  '%LOGO_PRO%': 'Logo_France_Travail_Pro_RVB_Horizontal_Coul_Positif',
  '%JAHIA%': 'https://www.francetravail.fr/',
  '%CAPTCHA_API%': 'https://ftcaptcha.francetravail.fr',
  '%MAINTENANCE%': 'false',
};
const plugins = [{ name: 'dsft-environment', setup(builder) {
  builder.onResolve({ filter: /^@dsft\/ft-element$/ }, ({ importer }) => ({
    path: /[\\/](FTBooking|FTCardError|FTProgressbar)[\\/]/.test(importer)
      ? path.join(root, 'scripts/compat/ft-element-v1.ts') : entry('FTElement', 'ft-element'),
  }));
  builder.onLoad({ filter: /\.ts$/ }, async ({ path: file }) => {
    if (!file.startsWith(vendor)) return;
    let contents = fs.readFileSync(file, 'utf8');
    // Reproduce upstream's legacy build step: four packages keep their HTML
    // (and sometimes CSS) beside the TS and inject it in connectedCallback.
    const htmlFile = file.replace(/\.ts$/, '.html');
    if (contents.includes('customElements.define') && fs.existsSync(htmlFile)) {
      const cssFile = file.replace(/\.ts$/, '.css');
      const html = fs.readFileSync(htmlFile, 'utf8');
      const css = fs.existsSync(cssFile) ? `<style>${fs.readFileSync(cssFile, 'utf8')}</style>` : '';
      contents = contents.replace('connectedCallback() {', `connectedCallback() { this.shadowRoot!.innerHTML = ${JSON.stringify(css + html)};`);
    }
    for (const [token, value] of Object.entries(placeholders)) contents = contents.replaceAll(token, value);
    return { contents, loader: 'ts', resolveDir: path.dirname(file) };
  });
} }];
await build({
  stdin: { contents: imports, resolveDir: root, loader: 'ts' },
  absWorkingDir: root, bundle: true, format: 'iife', globalName: 'DSFT',
  alias, plugins, target: 'es2022', sourcemap: true,
  outfile: path.join(root, 'public/dsft/runtime.js'),
  footer: { js: `DSFT.FTElement.STYLE_URL = new URL('./studio/design-system/css/styles.css', document.currentScript.src).href;` },
});
await build({
  entryPoints: [entry('FTAutoloader', 'ft-autoloader')],
  absWorkingDir: root, bundle: true, format: 'iife', alias, plugins, target: 'es2022',
  outfile: path.join(root, 'public/dsft/ft-autoloader.js'),
});
const frameworkOutput = path.join(root, 'public/dsft/frameworks');
if (fs.existsSync(frameworkOutput)) {
  // Only remove our flat, generated JS outputs so old hashed chunks do not
  // accumulate in public across rebuilds.
  for (const file of fs.readdirSync(frameworkOutput)) {
    if (file.endsWith('.js') && fs.statSync(path.join(frameworkOutput, file)).isFile()) fs.unlinkSync(path.join(frameworkOutput, file));
  }
}
await build({
  entryPoints: Object.fromEntries(['angular', 'react', 'javascript', 'nunjucks'].map(framework => [framework,
    path.join(root, `src/design-system/preview/entry-${framework}.${framework === 'react' ? 'tsx' : 'ts'}`)])),
  bundle: true, splitting: true, format: 'esm', target: 'es2022', minify: true,
  outdir: frameworkOutput,
  tsconfig: path.join(root, 'tsconfig.app.json'),
  plugins: [{ name: 'raw-templates', setup(builder) {
    builder.onResolve({ filter: /\?raw$/ }, args => ({ path: path.resolve(args.resolveDir, args.path.slice(0, -4)), namespace: 'raw-template' }));
    builder.onLoad({ filter: /.*/, namespace: 'raw-template' }, args => ({ contents: fs.readFileSync(args.path, 'utf8'), loader: 'text' }));
  } }],
});
fs.copyFileSync(path.join(root, 'src/design-system/styles/preview.css'), path.join(root, 'public/dsft/preview.css'));
console.log('DSFT : sources officielles compilées dans public/dsft.');
