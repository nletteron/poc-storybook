// Types internes au composant qui ne seront pas exposés dans le paquet de types
export type FTAutocompletePosition = "below" | "above";

export type FTAutocompleteDisplayState = {
  loading: boolean;
  position: FTAutocompletePosition;
  expanded: boolean;
  resetPosition: boolean;
};
