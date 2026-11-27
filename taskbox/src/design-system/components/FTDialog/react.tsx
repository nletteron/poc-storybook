// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTDialogReactProps extends CompositionOptions { onReady?: () => void; }

export function FTDialogReact(props: FTDialogReactProps) {
  return <ReactComposition {...props} module="FTDialog" />;
}
