import { FTHeaderLienService } from "../data";

export const SERVICES_CANDIDAT: FTHeaderLienService[] = [
  {
    titre: "S'actualiser",
    url: "https://actualisationenrichie%FT_SUFFIXE_URL%/",
    descr: "Déclarer votre situation chaque mois",
    icon: "reload",
  },
  {
    titre: "Rechercher des offres",
    url: "https://candidat%FT_SUFFIXE_URL%/offres/emploi",
    descr: "Postuler à des emplois",
    icon: "search",
  },
  {
    titre: "S'inscrire ou se réinscrire",
    url: "https://candidat%FT_SUFFIXE_URL%/inscription-en-ligne/",
    descr: "Comme demandeur d'emploi",
    icon: "ink-pen",
  },
  {
    titre: "Estimer mes allocations et aides",
    url: "https://candidat%FT_SUFFIXE_URL%/portail-simulateurs/",
    descr: "Découvrir ce à quoi vous êtes éligible",
    icon: "credit-card",
  },
  {
    titre: "Se connecter à son espace personnel",
    url: "https://candidat%FT_SUFFIXE_URL%/espacepersonnel/",
    descr: "Accéder à tous mes services en ligne",
    icon: "user",
  },
  {
    titre: "Questions et contacts",
    url: "https://www%FT_SUFFIXE_URL%/faq/candidat.html",
    descr: "Trouver des réponses et le bon contact",
    icon: "help",
  },
];
