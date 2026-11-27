// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTBookingReactProps extends CompositionOptions { onReady?: () => void; }

export function FTBookingReact(props: FTBookingReactProps) {
  return <ReactComposition {...props} module="FTBooking" />;
}
