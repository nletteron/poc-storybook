import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'storybook-static');
if (!fs.existsSync(path.join(site, 'index.json'))) throw new Error('Exécuter npm run build-storybook avant les tests.');
const catalogue = JSON.parse(fs.readFileSync(path.join(root, 'src/design-system/catalogue.json')));
const index = JSON.parse(fs.readFileSync(path.join(site, 'index.json')));
const stories = Object.values(index.entries).filter(e => e.type === 'story' && e.title.startsWith('France Travail/'));
assert.equal(stories.length, catalogue.reduce((count, entry) => count + entry.variants.length, 0), 'Toutes les stories doivent être indexées');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const requested = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const file = path.resolve(site, '.' + (requested === '/' ? '/index.html' : requested));
  if (!file.startsWith(site + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end(); return; }
  res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
page.setDefaultTimeout(8000);
const results = [];
const failures = [];
const reportDir = path.join(root, 'test-results/dsft');
fs.mkdirSync(reportDir, { recursive: true });
let missing = new Set();
const requestedFramework = process.argv.find(arg => arg.startsWith('--framework='))?.slice(12) ?? 'javascript';
page.on('response', response => { if (response.status() >= 400) missing.add(response.url().replace(url, '')); });
async function open(module, name) {
  const story = stories.find(e => e.importPath.endsWith(`/${module}.stories.tsx`) && e.exportName === 'Example' + name.replace(/[^a-zA-Z0-9]/g, '_'));
  assert.ok(story, `Story ${module}/${name}`);
  await page.goto(`${url}/iframe.html?id=${encodeURIComponent(story.id)}&viewMode=story&args=framework:${requestedFramework}`);
  await page.locator('iframe.dsft-demo-frame').waitFor();
  const frame = await (await page.locator('iframe.dsft-demo-frame').elementHandle()).contentFrame();
  await frame.waitForFunction(() => globalThis.__DSFT_READY__, { timeout: 8000 });
  assert.equal(await frame.evaluate(() => globalThis.__DSFT_FRAMEWORK__), requestedFramework);
  await frame.evaluate(() => document.fonts.ready);
  await frame.waitForFunction(() => {
    const ready = node => [...node.querySelectorAll('*')].every(el => !el.classList.contains('loading') && (!el.shadowRoot || ready(el.shadowRoot)));
    return ready(document);
  }, { timeout: 10000 });
  // Let finite entrance animations and opacity transitions finish. Infinite
  // spinner animations must keep running and cannot be awaited.
  await frame.evaluate(async () => {
    const animations = node => [...node.querySelectorAll('*')].flatMap(el => [
      ...el.getAnimations(), ...(el.shadowRoot ? animations(el.shadowRoot) : []),
    ]);
    await Promise.all(animations(document).filter(animation => Number.isFinite(animation.effect?.getComputedTiming().iterations))
      .map(animation => animation.finished.catch(() => {})));
  });
  return frame;
}
const moduleFilter = process.argv.find(arg => arg.startsWith('--module='))?.slice(9);
const interactionsOnly = process.argv.includes('--interactions-only');
try {
  for (const component of catalogue.filter(e => !interactionsOnly && (!moduleFilter || e.module === moduleFilter))) {
    for (const variant of component.variants) {
      missing = new Set();
      try {
        const frame = await open(component.module, variant.name);
        const state = await frame.evaluate(tags => ({
          errors: globalThis.__DSFT_ERRORS__,
          missingTags: tags.filter(tag => !customElements.get(tag)),
          content: document.querySelector('#demo').innerHTML,
          target: !!document.querySelector('[data-demo]'),
        }), component.tags);
        assert.deepEqual(state.errors, [], 'Aucune erreur JavaScript dans la démonstration');
        assert.deepEqual(state.missingTags, [], 'Tous les éléments officiels sont enregistrés');
        assert.ok(state.content.length > 0);
        if (!['FTAutoloader', 'FTUtils'].includes(component.module)) assert.ok(state.target);
        assert.deepEqual([...missing], [], 'Toutes les ressources doivent être disponibles');
        results.push(`${component.module}/${variant.name}`);
        if (variant === component.variants[0]) await page.screenshot({ path: path.join(reportDir, component.module + '.png'), fullPage: true });
      } catch (error) {
        failures.push({ story: `${component.module}/${variant.name}`, error: error.message, missing: [...missing] });
        console.error('ÉCHEC', component.module, variant.name, error.message.slice(0, 650));
      }
    }
    console.log(`${component.module} : vérifié`);
  }
  if (!moduleFilter && failures.length === 0) {
    console.log('Interactions : datepicker');
    let frame = await open('FTDatepicker', 'Standard');
    await frame.locator('ft-datepicker input').fill('30/11/2026');
    assert.equal(await frame.locator('ft-datepicker input').inputValue(), '30/11/2026');
    await frame.locator('ft-datepicker button').click();
    await frame.locator('ft-datepicker-dialog [role="dialog"]').waitFor({ state: 'visible' });
    console.log('Interactions : autocomplétion');
    frame = await open('FTAutocomplete', 'Recherche');
    await frame.locator('#ville').fill('Pa');
    await frame.getByRole('option', { name: 'Paris' }).click();
    assert.equal(await frame.locator('#ville').inputValue(), 'Paris');
    for (const [example, message] of [['SansResultat', 'Aucun résultat'], ['Erreur', "Une erreur s'est produite"]]) {
      frame = await open('FTAutocomplete', example);
      await frame.locator('#ville').fill('test');
      await frame.getByText(message, { exact: true }).waitFor({ state: 'visible' });
      assert.deepEqual(await frame.evaluate(() => globalThis.__DSFT_ERRORS__), []);
    }
    console.log('Interactions : masque et compteur');
    frame = await open('FTMaskDirective', 'date');
    await frame.locator('#masque').pressSequentially('30112026');
    assert.equal(await frame.locator('#masque').inputValue(), '30/11/2026');
    frame = await open('FTCharcounterDirective', 'Textarea');
    await frame.locator('#message').fill('Bonjour');
    assert.match(await frame.locator('.form-counter').innerText(), /133/);
    console.log('Interactions : pagination et tri');
    frame = await open('FTPagination', 'Standard');
    await frame.locator('[data-ft-pagination-page="2"]').click();
    assert.match(await frame.locator('#events').textContent(), /"current": 2/);
    frame = await open('FTTablesort', 'alpha');
    await frame.locator('ft-tablesort button').click();
    assert.equal(await frame.locator('tbody tr').first().locator('td').first().textContent(), 'Architecte');
    console.log('Interactions : fenêtres');
    for (const module of ['FTModal', 'FTModalSide', 'FTDialog', 'FTAccessibilityCenter']) {
      frame = await open(module, catalogue.find(e => e.module === module).variants[0].name);
      await frame.locator('[data-action="open"]').click();
      assert.equal(await frame.locator('dialog[open]').count(), 1);
      await frame.locator('dialog[open]').press('Escape');
    }
    frame = await open('FTCaptcha', 'DistantSimule');
    console.log('Interactions : captcha et menus');
    // The component immediately removes the checkbox while solving the
    // challenge; click and assert its resulting validation event.
    await frame.locator('ft-captcha-distant input[type="checkbox"]').click();
    await frame.waitForFunction(() => document.querySelector('#events').textContent.includes('"isCaptchaValid": true'));
    frame = await open('FTCollapse', 'Ferme');
    await frame.locator('ft-collapse button').click();
    await frame.getByText('Informations complémentaires sur votre démarche.').waitFor({ state: 'visible' });
    frame = await open('FTDropdownDirective', 'Actions');
    await frame.locator('[data-ft-dropdown]').click();
    await frame.getByRole('button', { name: 'Télécharger' }).waitFor({ state: 'visible' });
    // Representative mobile checks, including every header mode.
    await page.setViewportSize({ width: 390, height: 844 });
    for (const module of ['FTHeader', 'FTFooter', 'FTDatepicker', 'FTStepper', 'FTBreadcrumb']) {
      const component = catalogue.find(e => e.module === module);
      for (const variant of module === 'FTHeader' ? component.variants : component.variants.slice(0, 1)) {
        frame = await open(module, variant.name);
        assert.deepEqual(await frame.evaluate(() => globalThis.__DSFT_ERRORS__), []);
        await page.screenshot({ path: path.join(reportDir, `${module}-${variant.name}-mobile.png`), fullPage: true });
      }
    }
    console.log('Interactions et contrôles mobiles : OK');
    await page.setViewportSize({ width: 1440, height: 1000 });
    const docs = Object.values(index.entries).find(entry => entry.type === 'docs' && entry.title === 'France Travail/Formulaires/Sélecteur de date');
    assert.ok(docs, 'La page Docs est indexée');
    await page.goto(`${url}/iframe.html?id=${encodeURIComponent(docs.id)}&viewMode=docs`);
    await page.getByRole('heading', { name: 'Sélecteur de date', exact: true }).waitFor();
    await page.locator('iframe.dsft-demo-frame').first().waitFor();
    await page.screenshot({ path: path.join(reportDir, 'Documentation.png') });
    console.log('Documentation Storybook : OK');
  }
} catch (error) {
  failures.push({ story: 'interactions', error: error.stack });
  console.error(error);
} finally {
  fs.writeFileSync(path.join(reportDir, 'report.json'), JSON.stringify({ stories: results.length, passed: results, failures }, null, 2));
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
console.log(`${results.length}/${stories.length} stories validées, ${failures.length} échecs. Rapport : test-results/dsft/report.json`);
if (failures.length) process.exitCode = 1;
