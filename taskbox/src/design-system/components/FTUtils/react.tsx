// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTUtilsReactProps extends CompositionOptions { onReady?: () => void; }

export function FTUtilsReact(props: FTUtilsReactProps) {
  return <ReactComposition {...props} module="FTUtils" />;
}
