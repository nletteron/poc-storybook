// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTCaptchaReactProps extends CompositionOptions { onReady?: () => void; }

export function FTCaptchaReact(props: FTCaptchaReactProps) {
  return <ReactComposition {...props} module="FTCaptcha" />;
}
