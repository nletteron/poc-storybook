// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTCollapseReactProps extends CompositionOptions { onReady?: () => void; }

export function FTCollapseReact(props: FTCollapseReactProps) {
  return <ReactComposition {...props} module="FTCollapse" />;
}
