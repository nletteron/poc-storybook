// Types internes au composant qui ne seront pas exposés dans le paquet de types
/** Catégorie de liens */
export interface FTFooterCategory {
  libelle: string;
  sousElements: FTFooterLink[];
}

export interface FTFooterLink {
  libelle: string;
  url: string;
  nouvelleFenetre: boolean;
}

/** Application mobile */
export interface FTFooterApp {
  libelle: string;
  stores: FTFooterStore[];
}

/** Store d'application mobile */
export interface FTFooterStore {
  libelle: "app-store" | "google-play";
  url: string;
}

/** Liens de partages */
export interface FTFooterSocials {
  libelle: string;
  items: FTFooterSocial[];
}

/** Lien de partage */
export interface FTFooterSocial {
  libelle: "facebook" | "instagram" | "youtube" | "linkedin" | "tiktok";
  url: string;
}
