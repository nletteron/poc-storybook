// Types internes au composant qui ne seront pas exposés dans le paquet de types
export interface FTAccessibilityCenterPrefs {
  showWebreader: boolean;
  showDysFont: boolean;
  dysFont: FTAccessibilityCenterDysFont;
}

export type FTAccessibilityCenterDysFont = "OpenDyslexic-Regular" | "OpenDyslexic-Bold" | "OpenDyslexicAlta-Regular" | "OpenDyslexicMono-Regular";
