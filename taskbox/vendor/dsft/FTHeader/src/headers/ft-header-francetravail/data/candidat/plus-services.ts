import { FTHeaderLienService } from "../data";

export const PLUS_SERVICES_CANDIDAT: FTHeaderLienService[] = [
  {
    titre: "Emploi Store",
    icon: "%CDN_URL%/studio/logos/services-digitaux/emploi-store/emploi-store-app.svg",
    url: "%EMPLOI_STORE_URL%/portail/accueil",
    descr: "Retrouvez les sites et applications pour votre projet pro et votre recherche d'emploi.",
  },
  {
    titre: "Mes évènements emploi",
    icon: "%CDN_URL%/studio/logos/services-digitaux/mes-evenements/mes-evenements-app.svg",
    url: "https://mesevenementsemploi%FT_SUFFIXE_URL%/mes-evenements-emploi/",
    descr: "Consultez le calendrier des rencontres pro (job dating, conférence, atelier ...).",
  },
  {
    titre: "GUSO",
    icon: "%CDN_URL%/studio/logos/services-digitaux/guso/guso-app.svg",
    url: "%GUSO_URL%",
    descr: "Accédez au site dédié aux employeurs occasionnels du spectacle vivant.",
  },
];
