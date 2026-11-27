import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nunjucks from 'nunjucks';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceRoot = path.join(root, 'src/design-system');
const catalogue = JSON.parse(fs.readFileSync(path.join(sourceRoot, 'catalogue.json'), 'utf8'));
const write = (file, contents) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, contents); };
const read = file => fs.readFileSync(path.join(sourceRoot, file), 'utf8');
const header = '// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.\n';
const registries = { angular: [], react: [], javascript: [], nunjucks: [] };
const sources = {};
let precompiled = '// Nunjucks templates compiled at build time; no browser compiler.\nexport const templates = {\n';

for (const component of catalogue) {
  const name = component.module;
  const keys = [...new Set(component.variants.flatMap(variant => Object.keys(variant.attributes)))];
  const angularBindings = keys.map(key => `[attr.${key}]="values['${key}']"`).join(' ');
  const angularTemplate = `@switch (config.example) {\n${component.variants.map(variant => `  @case (${JSON.stringify(variant.name)}) {\n    ${variant.html.replace('data-demo', 'data-demo ' + angularBindings)}\n  }`).join('\n')}\n}\n`;
  const files = {
    'composition.json': JSON.stringify({ module: name, variants: component.variants, events: component.events }, null, 2) + '\n',
    'react.tsx': `${header}import { ReactComposition } from '../../adapters/react/ReactComposition';\nimport type { CompositionOptions } from '../../core/types';\n\nexport interface ${name}ReactProps extends CompositionOptions { onReady?: () => void; }\n\nexport function ${name}React(props: ${name}ReactProps) {\n  return <ReactComposition {...props} module="${name}" />;\n}\n`,
    'angular.component.ts': `${header}import { Component, CUSTOM_ELEMENTS_SCHEMA, ViewEncapsulation } from '@angular/core';\nimport { AngularComposition } from '../../adapters/angular/AngularComposition';\nimport template from './angular.html?raw';\n\n@Component({\n  selector: 'dsft-${name.toLowerCase()}',\n  standalone: true,\n  schemas: [CUSTOM_ELEMENTS_SCHEMA],\n  encapsulation: ViewEncapsulation.None,\n  template,\n})\nexport class ${name}AngularComponent extends AngularComposition {\n  protected override readonly templateAttributes = new Set<string>(${JSON.stringify(keys)});\n}\n`,
    'angular.html': angularTemplate,
    'javascript.js': `${header}import { getComposition } from '../../compositions/config';\nimport { mountDomComposition } from '../../compositions/dom';\n\n/**\n * @param {HTMLElement} container\n * @param {import('../../core/types').CompositionOptions} [options]\n */\nexport function mount${name}(container, options = {}) {\n  return mountDomComposition(container, getComposition('${name}', options), options.onEvent);\n}\n`,
    'nunjucks.js': `${header}import { getComposition } from '../../compositions/config';\nimport { mountDomComposition } from '../../compositions/dom';\n\n/**\n * @param {HTMLElement} container\n * @param {import('nunjucks').Environment} environment\n * @param {import('../../core/types').CompositionOptions} [options]\n */\nexport function mount${name}Nunjucks(container, environment, options = {}) {\n  const config = getComposition('${name}', options);\n  const html = environment.render('${name}.njk', { example: config.example, attributes: config.attributes });\n  return mountDomComposition(container, config, options.onEvent, html);\n}\n`,
  };
  const nunjucksBindings = keys.map(key => {
    const value = `attributes[${JSON.stringify(key)}]`;
    const presence = ['required', 'disabled', 'readonly', 'open'].includes(key) ? ` and ${value} != false` : '';
    return `{% if ${value} is defined and ${value} is not none${presence} %} ${key}="{{ ${value} | attributeValue }}"{% endif %}`;
  }).join('');
  files['component.njk'] = `{# Generated; HTML escapes remain enabled. Import render() to reuse this macro. #}\n{% macro render(example, attributes) %}\n${component.variants.map((variant, i) => `{% ${i ? 'elif' : 'if'} example == ${JSON.stringify(variant.name)} %}\n${variant.html.replace('data-demo', 'data-demo' + nunjucksBindings)}`).join('\n')}\n{% endif %}\n{% endmacro %}\n{{ render(example, attributes) }}\n`;
  for (const [filename, content] of Object.entries(files)) write(path.join(sourceRoot, 'components', name, filename), content);
  for (const obsolete of ['javascript.ts', 'nunjucks.ts']) {
    const file = path.join(sourceRoot, 'components', name, obsolete);
    if (fs.existsSync(file) && fs.readFileSync(file, 'utf8').startsWith('// Generated from scripts/dsft-catalogue.mjs.')) fs.unlinkSync(file);
  }
  const compiled = nunjucks.precompileString(files['component.njk'], {
    name: `${name}.njk`, wrapper: templates => templates[0].template,
  });
  precompiled += `${JSON.stringify(name + '.njk')}: (function() {\n${compiled}\n})(),\n`;
  registries.angular.push({ name: `${name}AngularComponent`, file: `${name}/angular.component` });
  registries.react.push({ name: `${name}React`, file: `${name}/react` });
  registries.javascript.push({ name: `mount${name}`, file: `${name}/javascript.js` });
  registries.nunjucks.push({ name: `mount${name}Nunjucks`, file: `${name}/nunjucks.js` });
  const source = (filename, content, language) => ({ filename, content, language });
  const common = file => source(file, read(file), file.endsWith('.css') ? 'css' : file.endsWith('.tsx') ? 'tsx' : 'typescript');
  sources[name] = {
    angular: [source(`components/${name}/angular.component.ts`, files['angular.component.ts'], 'typescript'), source(`components/${name}/angular.html`, files['angular.html'], 'html'), common('adapters/angular/AngularComposition.ts'), common('adapters/angular/mount-angular.ts')],
    react: [source(`components/${name}/react.tsx`, files['react.tsx'], 'tsx'), common('adapters/react/ReactComposition.tsx')],
    javascript: [source(`components/${name}/javascript.js`, files['javascript.js'], 'javascript'), common('compositions/dom.ts')],
    nunjucks: [source(`components/${name}/component.njk`, files['component.njk'], 'html'), source(`components/${name}/nunjucks.js`, files['nunjucks.js'], 'javascript'), common('adapters/nunjucks/environment.ts')],
    shared: [source(`components/${name}/composition.json`, files['composition.json'], 'json'), common('styles/preview.css'), common('core/attributes.ts'), common('compositions/behaviors.js')],
  };
  const guideFile = path.resolve(root, '../documentations/composants', name + '.md');
  const guide = fs.readFileSync(guideFile, 'utf8').split('\n## Implémentations sur une même page')[0];
  write(guideFile, guide + `\n## Implémentations sur une même page\n\nLa page Docs de ce composant compare Angular, React, JavaScript et Nunjucks. Le sélecteur de variante et les attributs JSON s’appliquent aux quatre aperçus. Chaque panneau permet de lire et copier les fichiers réellement exécutés.\n\n| Environnement | Source principale | Complément |\n| --- | --- | --- |\n| Angular | \`taskbox/src/design-system/components/${name}/angular.component.ts\` | \`angular.html\` et base AngularComposition |\n| React | \`taskbox/src/design-system/components/${name}/react.tsx\` | Adaptateur ReactComposition |\n| JavaScript | \`taskbox/src/design-system/components/${name}/javascript.js\` | Montage DOM partagé |\n| Nunjucks | \`taskbox/src/design-system/components/${name}/component.njk\` | \`nunjucks.js\` pour les interactions |\n\nDonnées communes : \`components/${name}/composition.json\`. Les styles, comportements, composants et stories sont séparés. Lire le [guide des implémentations](../05-implementations-multiframework.md) pour les contrats d’API, les prérequis et les tests.\n`);
}
write(path.join(sourceRoot, 'components/registry-compositions.ts'), `${header}import type { CompositionDefinition } from '../core/types';\n${catalogue.map(component => `import ${component.module} from './${component.module}/composition.json';`).join('\n')}\n\nexport const compositions: Record<string, CompositionDefinition> = {\n${catalogue.map(component => '  ' + component.module + ',').join('\n')}\n};\n`);
for (const [framework, entries] of Object.entries(registries)) {
  const imports = entries.map(entry => `import { ${entry.name} } from './${entry.file}';`).join('\n');
  const contract = framework === 'angular' ? 'Type<AngularComposition>' : `typeof ${entries[0].name}`;
  const typeImports = framework === 'angular' ? "import type { Type } from '@angular/core';\nimport type { AngularComposition } from '../adapters/angular/AngularComposition';\n" : '';
  write(path.join(sourceRoot, 'components', `registry-${framework}.ts`), `${header}${typeImports}${imports}\n\nexport const ${framework}Implementations: Record<string, ${contract}> = {\n${entries.map((entry, i) => `  ${catalogue[i].module}: ${entry.name},`).join('\n')}\n};\n`);
}
write(path.join(sourceRoot, 'components/nunjucks-precompiled.js'), precompiled + '};\n');
write(path.join(sourceRoot, 'docs/implementation-sources.json'), JSON.stringify(sources, null, 2) + '\n');
const guideIndex = path.resolve(root, '../documentations/README.md');
const indexText = fs.readFileSync(guideIndex, 'utf8').split('\n## Comparer les quatre implémentations')[0];
write(guideIndex, indexText + '\n## Comparer les quatre implémentations\n\nChaque page Docs réunit les aperçus Angular, React, JavaScript et Nunjucks, les fichiers sources et les variantes synchronisées. Voir le [guide dédié](05-implementations-multiframework.md) pour la structure, les API et la validation des 368 rendus.\n');
console.log(`${catalogue.length} composants : implémentations Angular, React, JavaScript et Nunjucks générées.`);
