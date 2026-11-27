// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTDirectiveReactProps extends CompositionOptions { onReady?: () => void; }

export function FTDirectiveReact(props: FTDirectiveReactProps) {
  return <ReactComposition {...props} module="FTDirective" />;
}
