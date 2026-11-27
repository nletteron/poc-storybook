import { useLayoutEffect, useRef } from 'react';
import { getComposition } from '../../compositions/config';
import { mountDomComposition } from '../../compositions/dom';
import type { CompositionOptions } from '../../core/types';

export interface ReactCompositionProps extends CompositionOptions {
  module: string;
  onReady?: () => void;
}
// A React lifecycle adapter for imperative native Web Components. Prepare their
// attributes on a detached fragment, then connect them exactly once. This also
// supports the legacy components whose setters need connected DOM references.
export function ReactComposition({ module, example, attributes, onEvent, onReady }: ReactCompositionProps) {
  const container = useRef<HTMLDivElement>(null);
  const eventCallback = useRef(onEvent);
  eventCallback.current = onEvent;
  const readyCallback = useRef(onReady);
  readyCallback.current = onReady;
  useLayoutEffect(() => {
    const handle = mountDomComposition(container.current!, getComposition(module, { example, attributes }),
      event => eventCallback.current?.(event));
    let mounted = true;
    void handle.ready.then(() => { if (mounted) readyCallback.current?.(); });
    return () => { mounted = false; handle.destroy(); };
  }, [module, example, attributes]);
  return <div ref={container} className="dsft-composition-root" />;
}
