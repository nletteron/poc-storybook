import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/dsft');
const origin = 'https://cdn.francetravail.fr';
const saved = new Map();
const unavailable = [];
const replacements = [];
async function download(url) {
  if (saved.has(url)) return saved.get(url);
  const work = (async () => {
    const response = await fetch(url);
    if (!response.ok) {
      if (response.status === 404 && url.endsWith('/illustrations/spots/mail.svg')) {
        const fallback = url.replace('/mail.svg', '/letter.svg');
        await download(fallback);
        const target = path.join(root, new URL(url).pathname);
        await fs.mkdir(path.dirname(target), { recursive: true });
        await fs.copyFile(path.join(root, new URL(fallback).pathname), target);
        replacements.push({ requested: url, copiedFrom: fallback, reason: 'Le CDN retourne 404 pour mail.svg.' });
        return new URL(url).pathname;
      }
      if (response.status === 404 && /\.(woff|ttf|eot)$/.test(url)) {
        unavailable.push(url);
        return null;
      }
      throw new Error(`${response.status} ${url}`);
    }
    const target = path.join(root, new URL(url).pathname);
    await fs.mkdir(path.dirname(target), { recursive: true });
    if (url.endsWith('.css')) {
      let css = await response.text();
      const urls = [...css.matchAll(/url\(\s*['"]?([^'"\)]+)['"]?\s*\)/g)]
        .map(m => m[1]).filter(u => !u.startsWith('data:')).map(u => new URL(u, url).href);
      for (const asset of new Set(urls)) await download(asset);
      // The CDN advertises obsolete fallback fonts that return 404. Modern
      // browsers use the available WOFF2 file; remove those broken fallbacks.
      for (const missing of unavailable) {
        css = css.replace(/,?\s*url\(\s*['"]?([^'"\)]+)['"]?\s*\)\s*format\([^)]*\)/g,
          (match, relative) => new URL(relative, url).href === missing ? '' : match);
      }
      await fs.writeFile(target, css);
    } else await fs.writeFile(target, Buffer.from(await response.arrayBuffer()));
    return new URL(url).pathname;
  })();
  saved.set(url, work);
  return work;
}
await download(origin + '/studio/design-system/css/styles.css');
await download(origin + '/studio/design-system/css/fonts.css');
// Static illustrations/logos referenced in TS or in legacy HTML templates.
const vendor = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../vendor/dsft');
async function scan(dir) {
  for (const file of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, file.name);
    if (file.isDirectory()) await scan(full);
    else if (/\.(ts|html|css)$/.test(file.name)) {
      const text = await fs.readFile(full, 'utf8');
      for (const match of text.matchAll(/%CDN_URL%(\/[^\s"'`<>]+?\.(?:svg|png|woff2))/g)) {
        if (!match[1].includes('${')) await download(origin + match[1]);
      }
    }
  }
}
await scan(vendor);
for (const file of [
  'logos/marque/Logo_France_Travail_RVB_Horizontal_Coul_Positif.svg',
  'logos/marque/Logo_France_Travail_Pro_RVB_Horizontal_Coul_Positif.svg',
  'logos/mobile/mon-espace/mon-espace-app.svg', 'logos/mobile/parcours-emploi/parcours-emploi-app.svg',
  'logos/mobile/je-recrute/je-recrute-app.svg', 'logos/mobile/app-store-link.svg', 'logos/mobile/google-play-link.svg',
]) await download(origin + '/studio/' + file);
await fs.writeFile(path.join(root, 'assets-provenance.json'), JSON.stringify({
  origin, retrieved: new Date().toISOString(), files: [...saved.keys()].filter(u => !unavailable.includes(u)), unavailable, replacements,
}, null, 2) + '\n');
console.log(`${saved.size - unavailable.length} ressources officielles sauvegardées localement.`);
