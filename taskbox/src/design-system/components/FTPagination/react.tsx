// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTPaginationReactProps extends CompositionOptions { onReady?: () => void; }

export function FTPaginationReact(props: FTPaginationReactProps) {
  return <ReactComposition {...props} module="FTPagination" />;
}
