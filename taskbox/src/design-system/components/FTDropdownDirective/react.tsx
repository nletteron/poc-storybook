// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTDropdownDirectiveReactProps extends CompositionOptions { onReady?: () => void; }

export function FTDropdownDirectiveReact(props: FTDropdownDirectiveReactProps) {
  return <ReactComposition {...props} module="FTDropdownDirective" />;
}
