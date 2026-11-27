// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTAutocompleteReactProps extends CompositionOptions { onReady?: () => void; }

export function FTAutocompleteReact(props: FTAutocompleteReactProps) {
  return <ReactComposition {...props} module="FTAutocomplete" />;
}
