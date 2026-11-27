// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTWebreaderReactProps extends CompositionOptions { onReady?: () => void; }

export function FTWebreaderReact(props: FTWebreaderReactProps) {
  return <ReactComposition {...props} module="FTWebreader" />;
}
