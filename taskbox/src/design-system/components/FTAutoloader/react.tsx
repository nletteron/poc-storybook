// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTAutoloaderReactProps extends CompositionOptions { onReady?: () => void; }

export function FTAutoloaderReact(props: FTAutoloaderReactProps) {
  return <ReactComposition {...props} module="FTAutoloader" />;
}
