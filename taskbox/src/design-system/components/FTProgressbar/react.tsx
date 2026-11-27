// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTProgressbarReactProps extends CompositionOptions { onReady?: () => void; }

export function FTProgressbarReact(props: FTProgressbarReactProps) {
  return <ReactComposition {...props} module="FTProgressbar" />;
}
