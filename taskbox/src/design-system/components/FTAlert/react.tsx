// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTAlertReactProps extends CompositionOptions { onReady?: () => void; }

export function FTAlertReact(props: FTAlertReactProps) {
  return <ReactComposition {...props} module="FTAlert" />;
}
