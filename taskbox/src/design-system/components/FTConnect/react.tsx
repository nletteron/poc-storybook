// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTConnectReactProps extends CompositionOptions { onReady?: () => void; }

export function FTConnectReact(props: FTConnectReactProps) {
  return <ReactComposition {...props} module="FTConnect" />;
}
