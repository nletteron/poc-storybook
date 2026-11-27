// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTModalSideReactProps extends CompositionOptions { onReady?: () => void; }

export function FTModalSideReact(props: FTModalSideReactProps) {
  return <ReactComposition {...props} module="FTModalSide" />;
}
