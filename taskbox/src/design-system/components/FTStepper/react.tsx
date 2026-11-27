// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTStepperReactProps extends CompositionOptions { onReady?: () => void; }

export function FTStepperReact(props: FTStepperReactProps) {
  return <ReactComposition {...props} module="FTStepper" />;
}
