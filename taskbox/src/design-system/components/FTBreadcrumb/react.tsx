// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { ReactComposition } from '../../adapters/react/ReactComposition';
import type { CompositionOptions } from '../../core/types';

export interface FTBreadcrumbReactProps extends CompositionOptions { onReady?: () => void; }

export function FTBreadcrumbReact(props: FTBreadcrumbReactProps) {
  return <ReactComposition {...props} module="FTBreadcrumb" />;
}
