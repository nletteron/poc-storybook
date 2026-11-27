// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTDatepickerReactProps extends CompositionOptions { onReady?: () => void; }

export function FTDatepickerReact(props: FTDatepickerReactProps) {
  return <ReactComposition {...props} module="FTDatepicker" />;
}
