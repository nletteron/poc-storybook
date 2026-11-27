// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTCardErrorReactProps extends CompositionOptions { onReady?: () => void; }

export function FTCardErrorReact(props: FTCardErrorReactProps) {
  return <ReactComposition {...props} module="FTCardError" />;
}
