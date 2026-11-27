import { useId, useState } from 'react';
import { DsftDemo } from '../preview/DsftDemo';
import { catalogue } from '../core/catalogue';
import { frameworks } from '../core/types';
import type { Attributes, Framework } from '../core/types';
import sources from './implementation-sources.json';
import { TechnologyTabs } from './TechnologyTabs';
import '../styles/implementations.css';

interface SourceFile { filename: string; content: string; language: string; }
const labels: Record<Framework, string> = { angular: 'Angular', react: 'React', javascript: 'JavaScript', nunjucks: 'Nunjucks' };
const descriptions: Record<Framework, string> = {
  angular: 'Composant standalone, template Angular et événements dsftEvent.',
  react: 'Composant React avec montage et nettoyage dans le cycle de vie.',
  javascript: 'Montage DOM natif, sans framework de rendu.',
  nunjucks: 'Macro précompilée, HTML échappé et comportements JavaScript partagés.',
};
const implementations = sources as Record<string, Record<Framework | 'shared', SourceFile[]>>;

function SourceFiles({ files, label }: { files: SourceFile[]; label: string }) {
  const id = useId();
  const [selected, setSelected] = useState(0);
  const [copied, setCopied] = useState(false);
  const file = files[Math.min(selected, files.length - 1)];
  return <div className="dsft-source-files">
    <div className="dsft-source-toolbar">
      <label className="dsft-visually-hidden" htmlFor={id}>Fichier source {label}</label>
      <select id={id} value={selected} onChange={event => { setSelected(Number(event.target.value)); setCopied(false); }}>
        {files.map((entry, index) => <option key={entry.filename} value={index}>{entry.filename}</option>)}
      </select>
      <button type="button" onClick={() => { void navigator.clipboard.writeText(file.content).then(() => setCopied(true)).catch(() => setCopied(false)); }}>
        {copied ? 'Copié' : 'Copier'}
      </button>
    </div>
    <div className="dsft-source-code"><pre data-language={file.language}><code>{file.content}</code></pre></div>
  </div>;
}

export function ImplementationPage({ module }: { module: string }) {
  const component = catalogue.find(entry => entry.module === module)!;
  const id = useId();
  const [technology, setTechnology] = useState<Framework>('angular');
  const [example, setExample] = useState(component.variants[0].name);
  const [overrides, setOverrides] = useState<Attributes>({});
  const [draft, setDraft] = useState('{}');
  const [error, setError] = useState('');
  const variant = component.variants.find(entry => entry.name === example)!;
  const config = { ...variant.attributes, ...overrides };
  const apply = () => {
    try {
      const parsed: unknown = JSON.parse(draft);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Saisissez un objet JSON.');
      if (Object.keys(parsed).some(key => !/^[a-z][a-z0-9-]*$/.test(key))) throw new Error('Les noms d’attributs doivent être en minuscules, avec des tirets si nécessaire.');
      if (Object.keys(parsed).some(key => ['module', 'example', 'framework'].includes(key))) throw new Error('module, example et framework sont réservés aux sélecteurs de la page.');
      setOverrides(parsed as Attributes);
      setError('');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'JSON invalide'); }
  };
  return <article className="dsft-implementation-page">
    <header className="dsft-implementation-header">
      <p className="dsft-eyebrow">France Travail / {component.group}</p>
      <h1>{component.title}</h1>
      <p>{component.summary}</p>
      <p>Choisissez une technologie pour afficher son aperçu et ses sources. La variante et les attributs restent communs aux quatre implémentations.</p>
    </header>
    <div className="dsft-comparison-controls">
      <label htmlFor={id}>Variante commune</label>
      <select id={id} value={example} onChange={event => { setExample(event.target.value); setOverrides({}); setDraft('{}'); setError(''); }}>
        {component.variants.map(entry => <option key={entry.name}>{entry.name}</option>)}
      </select>
      <details>
        <summary>Configurer les quatre aperçus</summary>
        <label htmlFor={`${id}-attributes`}>Attributs supplémentaires (JSON)</label>
        <textarea id={`${id}-attributes`} value={draft} onChange={event => setDraft(event.target.value)} spellCheck={false} />
        <button type="button" onClick={apply}>Appliquer aux quatre implémentations</button>
        {error && <p role="alert">{error}</p>}
      </details>
    </div>
    <div className="dsft-implementation-tabs">
      <TechnologyTabs id={id} items={frameworks.map(value => ({ value, label: labels[value] }))} selected={technology} onSelect={setTechnology} />
      {frameworks.map(framework => <section key={framework} id={`${id}-panel-${framework}`}
        role="tabpanel" aria-labelledby={`${id}-tab-${framework}`} tabIndex={0} hidden={technology !== framework}
        className="dsft-framework-card" data-implementation-framework={framework}>
        {technology === framework && <>
          <header><h2>{labels[framework]}</h2><p>{descriptions[framework]}</p></header>
          <div className="dsft-framework-columns">
            <div className="dsft-framework-preview"><DsftDemo {...config} module={module} example={example} framework={framework} /></div>
            <SourceFiles files={implementations[module][framework]} label={labels[framework]} />
          </div>
        </>}
      </section>)}
    </div>
    <section className="dsft-shared-composition">
      <h2>Composition et styles partagés</h2>
      <p>Les variantes et leurs données sont communes. Les styles du Design System restent dans le cœur officiel ; le CSS de présentation, les comportements et les adaptateurs sont séparés des stories.</p>
      <SourceFiles files={implementations[module].shared} label="Composition" />
      <p><a href={`https://github.com/France-Travail/webco-design-system/tree/c4ad1bc34e07afce2d420fd5edc4eef550581758/webcomponents/${module}`}>Source officielle de {module}</a> · Guide : <code>documentations/05-implementations-multiframework.md</code></p>
    </section>
  </article>;
}
