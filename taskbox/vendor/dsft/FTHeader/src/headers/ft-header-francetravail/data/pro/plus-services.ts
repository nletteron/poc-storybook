import { FTHeaderLienService } from "../data";

export const PLUS_SERVICES_PRO: FTHeaderLienService[] = [
  {
    titre: "Pages employeurs",
    icon: "globe",
    iconAsFonticon: true,
    url: "https://pro%FT_SUFFIXE_URL%/accueil/description/page-entreprise",
    descr: "Communiquer sur ses recrutements et développer sa marque employeur.",
  },
  {
    titre: "Découvrir l'immersion professionelle",
    icon: "handshake",
    iconAsFonticon: true,
    url: "https://pro%FT_SUFFIXE_URL%/accueil/description/immersion-professionnelle",
    descr: "Pour faire découvrir ses métiers, son entreprise ou préparer un recrutement.",
  },
  {
    titre: "Elargir sa recherche avec le Recrutement par Simulation",
    icon: "briefcase-search",
    iconAsFonticon: true,
    url: "https://pro%FT_SUFFIXE_URL%/accueil/description/mrs",
    descr: "Recruter différemment : sans CV en privilégiant les aptitudes.",
  },
];
