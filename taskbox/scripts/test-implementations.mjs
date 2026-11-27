import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'storybook-static');
const catalogue = JSON.parse(fs.readFileSync(path.join(root, 'src/design-system/catalogue.json'), 'utf8'));
const sourceFiles = JSON.parse(fs.readFileSync(path.join(root, 'src/design-system/docs/implementation-sources.json'), 'utf8'));
const entries = Object.values(JSON.parse(fs.readFileSync(path.join(site, 'index.json'), 'utf8')).entries);
const frameworks = ['angular', 'react', 'javascript', 'nunjucks'];
const reportDir = path.join(root, 'test-results/implementations');
fs.mkdirSync(reportDir, { recursive: true });
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const file = path.resolve(site, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (!file.startsWith(site + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404).end(); return; }
  res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const failures = [];
const passed = [];
const interactions = [];
const moduleFilter = process.argv.find(arg => arg.startsWith('--module='))?.slice(9);
const docsOnly = process.argv.includes('--docs-only');

async function frameReady(iframe) {
  const frame = await (await iframe.elementHandle()).contentFrame();
  try {
    await frame.waitForFunction(() => globalThis.__DSFT_READY__, null, { timeout: 12000 });
    await frame.evaluate(() => document.fonts.ready);
    await frame.waitForFunction(() => {
      const ready = node => [...node.querySelectorAll('*')].every(el => !el.classList.contains('loading') && (!el.shadowRoot || ready(el.shadowRoot)));
      return ready(document);
    }, null, { timeout: 12000 });
  } catch (error) {
    throw new Error(`${error.message}\n${JSON.stringify(await frame.evaluate(() => globalThis.__DSFT_ERRORS__))}`);
  }
  assert.deepEqual(await frame.evaluate(() => globalThis.__DSFT_ERRORS__), []);
  return frame;
}

try {
  // Verify all real implementation source files, not hardcoded documentation
  // snippets, are the ones displayed by the common documentation composition.
  for (const component of catalogue) {
    const docs = entries.find(e => e.type === 'docs' && e.importPath.endsWith(`/${component.module}.stories.tsx`));
    assert.ok(docs, `Docs ${component.module}`);
    for (const framework of [...frameworks, 'shared']) for (const file of sourceFiles[component.module][framework]) {
      assert.equal(file.content, fs.readFileSync(path.join(root, 'src/design-system', file.filename), 'utf8'));
    }
  }
  if (!docsOnly) await Promise.all(frameworks.map(async framework => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    page.setDefaultTimeout(10000);
    let missing = [];
    page.on('response', response => { if (response.status() >= 400) missing.push(response.url()); });
    const open = async (module, example) => {
      const story = entries.find(e => e.type === 'story' && e.importPath.endsWith(`/${module}.stories.tsx`) && e.exportName === 'Example' + example.replace(/[^a-zA-Z0-9]/g, '_'));
      assert.ok(story);
      missing = [];
      await page.goto(`${base}/iframe.html?id=${encodeURIComponent(story.id)}&viewMode=story&args=framework:${framework}`);
      await page.locator('iframe.dsft-demo-frame').waitFor();
      const frame = await frameReady(page.locator('iframe.dsft-demo-frame'));
      assert.equal(await frame.evaluate(() => globalThis.__DSFT_FRAMEWORK__), framework);
      return frame;
    };
    for (const component of catalogue.filter(e => !moduleFilter || e.module === moduleFilter)) {
      for (const variant of component.variants) {
        const label = `${framework}/${component.module}/${variant.name}`;
        try {
          const frame = await open(component.module, variant.name);
          assert.deepEqual(await frame.evaluate(tags => tags.filter(tag => !customElements.get(tag)), component.tags), []);
          await frame.evaluate(async () => {
            const roots = [document];
            for (let i = 0; i < roots.length; i++) for (const el of roots[i].querySelectorAll('*')) if (el.shadowRoot) roots.push(el.shadowRoot);
            await Promise.all(roots.flatMap(node => [...node.querySelectorAll('img')]).filter(img => img.getAttribute('src')).map(img => img.decode().catch(() => {})));
          });
          assert.deepEqual(missing, [], 'Ressources disponibles');
          if (component.module === 'FTBooking' && variant.name === 'Preselection') {
            assert.equal(await frame.locator('ft-booking input[type="radio"]:checked').count(), 1, 'La présélection de créneau est conservée');
          }
          if (component.module === 'FTDatepicker' && variant.name === 'Standard') {
            const input = frame.locator('ft-datepicker input');
            assert.equal(await input.isEnabled(), true);
            await input.fill('30/11/2026');
            await frame.locator('ft-datepicker #dialog-toggle-button').click();
            await frame.locator('ft-datepicker-dialog [role="dialog"]').waitFor({ state: 'visible' });
            interactions.push(label + '/calendar');
          }
          if (component.module === 'FTAutocomplete') {
            await frame.locator('#ville').fill('Pa');
            if (variant.name === 'Recherche') {
              await frame.getByRole('option', { name: 'Paris' }).click();
              assert.equal(await frame.locator('#ville').inputValue(), 'Paris');
            } else await frame.getByText(variant.name === 'Erreur' ? "Une erreur s'est produite" : 'Aucun résultat', { exact: true }).waitFor({ state: 'visible' });
            interactions.push(label + '/search');
          }
          if (['FTModal', 'FTModalSide', 'FTDialog', 'FTAccessibilityCenter'].includes(component.module)) {
            await frame.locator('[data-action="open"]').click();
            assert.equal(await frame.locator('dialog[open]').count(), 1);
            await frame.locator('dialog[open]').press('Escape');
            interactions.push(label + '/dialog');
          }
          if (component.module === 'FTPagination' && variant.name === 'Standard') {
            await frame.locator('[data-ft-pagination-page="2"]').click();
            assert.match(await frame.locator('#events').textContent(), /"current": 2/);
            interactions.push(label + '/page');
          }
          if (component.module === 'FTCaptcha' && variant.setup?.startsWith('captcha-')) {
            await frame.locator('input[type="checkbox"]').click();
            await frame.waitForFunction(() => document.querySelector('#events').textContent.includes('isCaptchaValid'));
            assert.match(await frame.locator('#events').textContent(), new RegExp(`"isCaptchaValid": ${variant.setup === 'captcha-success'}`));
            interactions.push(label + '/captcha');
          }
          assert.deepEqual(await frame.evaluate(() => globalThis.__DSFT_ERRORS__), []);
          passed.push(label);
        } catch (error) { failures.push({ story: label, error: error.stack }); console.error(label, error.message.slice(0, 700)); }
      }
    }
    console.log(`${framework} : ${passed.filter(label => label.startsWith(framework + '/')).length} variantes validées`);
    await page.close();
  }));

  if (!moduleFilter) {
    const page = await browser.newPage({ viewport: { width: 1680, height: 1100 } });
    page.setDefaultTimeout(15000);
    const docs = entries.find(e => e.type === 'docs' && e.importPath.endsWith('/FTDatepicker.stories.tsx'));
    await page.goto(`${base}/iframe.html?id=${encodeURIComponent(docs.id)}&viewMode=docs`);
    await page.getByRole('heading', { name: 'Sélecteur de date', exact: true }).waitFor();
    const labels = { angular: 'Angular', react: 'React', javascript: 'JavaScript', nunjucks: 'Nunjucks' };
    const selectTechnology = async framework => {
      const tab = page.getByRole('tab', { name: labels[framework], exact: true });
      await tab.click();
      assert.equal(await tab.getAttribute('aria-selected'), 'true');
      assert.equal(await page.getByRole('tabpanel').count(), 1);
      assert.equal(await page.locator('iframe.dsft-demo-frame').count(), 1, 'Seul l’aperçu de l’onglet actif est monté');
      return frameReady(page.locator(`[data-implementation-framework="${framework}"] iframe`));
    };
    assert.equal(await page.getByRole('tab').count(), 4);
    for (const framework of frameworks) {
      const frame = await selectTechnology(framework);
      assert.equal(await frame.evaluate(() => globalThis.__DSFT_FRAMEWORK__), framework);
    }
    // Roving tab focus, automatic activation, and wrapping on a horizontal tablist.
    for (const [key, expected] of [['Home', 'Angular'], ['ArrowRight', 'React'], ['End', 'Nunjucks'], ['ArrowRight', 'Angular'], ['ArrowLeft', 'Nunjucks'], ['Home', 'Angular']]) {
      await page.getByRole('tab', { selected: true }).press(key);
      const active = page.getByRole('tab', { name: expected, selected: true, exact: true });
      assert.equal(await active.count(), 1);
      assert.equal(await active.evaluate(element => element === document.activeElement), true);
    }
    await page.getByLabel('Variante commune', { exact: true }).selectOption('Desactive');
    for (const framework of frameworks) {
      const frame = await selectTechnology(framework);
      assert.equal(await frame.locator('ft-datepicker input').isDisabled(), true);
    }
    await page.getByLabel('Variante commune', { exact: true }).selectOption('Standard');
    await page.locator('.dsft-comparison-controls summary').click();
    await page.getByLabel('Attributs supplémentaires (JSON)').fill('{"value":"12/12/2026","first-available-date":"01/12/2026"}');
    await page.getByRole('button', { name: 'Appliquer aux quatre implémentations' }).click();
    for (const framework of frameworks) {
      const frame = await selectTechnology(framework);
      assert.equal(await frame.locator('ft-datepicker input').inputValue(), '12/12/2026');
      assert.equal(await frame.locator('ft-datepicker').getAttribute('first-available-date'), '01/12/2026');
    }
    await selectTechnology('angular');
    await page.getByLabel('Fichier source Angular', { exact: true }).selectOption('1');
    assert.match(await page.locator('[data-implementation-framework="angular"] .dsft-source-code').textContent(), /@switch/);
    await page.screenshot({ path: path.join(reportDir, 'documentation-desktop.png') });
    await page.setViewportSize({ width: 390, height: 844 });
    await selectTechnology('react');
    await page.screenshot({ path: path.join(reportDir, 'documentation-mobile.png') });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true,
      `La page Docs ne déborde pas horizontalement : ${await page.evaluate(() => [...document.querySelectorAll('body > *, article, article > *, select, code')].filter(el => el.getBoundingClientRect().right > innerWidth).map(el => `${el.tagName}.${el.className}: ${Math.round(el.getBoundingClientRect().right)}`).join(', '))}`);
    await page.close();
    console.log('Page commune : quatre onglets, navigation au clavier, aperçu unique, variantes, attributs, sources et mobile vérifiés.');
  }
} catch (error) { failures.push({ story: 'documentation', error: error.stack }); console.error(error); }
finally {
  fs.writeFileSync(path.join(reportDir, docsOnly ? 'documentation-report.json' : 'report.json'), JSON.stringify({ passed: passed.length, interactions: interactions.length, stories: passed, failures }, null, 2));
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
console.log(`${passed.length} variantes × environnement validées ; ${interactions.length} interactions ; ${failures.length} échecs.`);
if (failures.length) process.exitCode = 1;
