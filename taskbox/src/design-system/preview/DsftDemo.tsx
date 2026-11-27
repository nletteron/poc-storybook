import { useId } from 'react';
import { getExample, getComposition } from '../core/catalogue';
import type { DemoArgs } from '../core/types';
import { frameDocument } from './frame-document';
import '../styles/storybook.css';

export function DsftDemo(args: DemoArgs) {
  const id = useId();
  const { component, variant, attributes } = getExample(args);
  const framework = args.framework ?? 'javascript';
  const config = getComposition(args.module, { example: args.example, attributes });
  const html = frameDocument(config, framework, new URL('.', document.baseURI).href);
  return <div className="dsft-story" data-framework={framework}>
    {(variant.note || component.note) && <p className="dsft-story-note">{variant.note || component.note}</p>}
    <iframe id={id} title={`${component.title} — ${variant.name} — ${framework}`} className="dsft-demo-frame"
      style={{ height: component.height ?? 520 }} srcDoc={html} />
  </div>;
}
