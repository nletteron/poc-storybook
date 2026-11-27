// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTFooterReactProps extends CompositionOptions { onReady?: () => void; }

export function FTFooterReact(props: FTFooterReactProps) {
  return <ReactComposition {...props} module="FTFooter" />;
}
