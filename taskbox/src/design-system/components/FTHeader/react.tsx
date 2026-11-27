// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTHeaderReactProps extends CompositionOptions { onReady?: () => void; }

export function FTHeaderReact(props: FTHeaderReactProps) {
  return <ReactComposition {...props} module="FTHeader" />;
}
