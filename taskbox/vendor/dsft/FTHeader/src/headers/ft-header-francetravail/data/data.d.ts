import { FTHeaderThematique } from "../ft-header";

// Types internes au composant
export interface FTHeaderNewsModel {
  titre: string;
  url: string;
  chapo: string;
  urlImage?: string;
  image?: string;
  imageAlt: string;
}

export interface FTHeaderLienService {
  titre: string;
  url: string;
  descr?: string;
  icon?: string;
  iconAsFonticon?: boolean;
}

export interface FTHeaderServicesConnecte {
  pro: FTHeaderThematique[];
}

export interface FTHeaderServicesGlobaux {
  candidat: FTHeaderLienService[];
  pro: FTHeaderLienService[];
}

export interface FTHeaderAutresLiens {
  candidat: FTHeaderAutresLiensCandidat;
  pro: FTHeaderAutresLiensPro;
  particulier: FTHeaderAutresLiensParticulier;
}

export interface FTHeaderAutresLiensCandidat {
  connexion: string;
  espacePersonnel: string;
  compte: string;
  faq: string;
}

export interface FTHeaderAutresLiensPro {
  connexion: string;
  espacePersonnel: string;
  compte: string;
  contactPro: string;
  faq: string;
}

/**
 * Liens de navigation disponibles dans le header pour les visiteurs de l'espace Particulier.
 * Cet espace ne propose qu'un lien de connexion dans le header — contrairement aux espaces
 * Candidat et Pro qui exposent également les liens vers l'espace personnel et le compte.
 */
export interface FTHeaderAutresLiensParticulier {
  connexion: string;
}
