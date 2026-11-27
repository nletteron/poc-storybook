// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTTooltipDirectiveReactProps extends CompositionOptions { onReady?: () => void; }

export function FTTooltipDirectiveReact(props: FTTooltipDirectiveReactProps) {
  return <ReactComposition {...props} module="FTTooltipDirective" />;
}
