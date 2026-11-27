// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTTablesortReactProps extends CompositionOptions { onReady?: () => void; }

export function FTTablesortReact(props: FTTablesortReactProps) {
  return <ReactComposition {...props} module="FTTablesort" />;
}
