// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTDropdownReactProps extends CompositionOptions { onReady?: () => void; }

export function FTDropdownReact(props: FTDropdownReactProps) {
  return <ReactComposition {...props} module="FTDropdown" />;
}
