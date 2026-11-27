import { FTHeaderThematique } from "../../ft-header";

export const SERVICES_CONNECTE_PRO: FTHeaderThematique[] = [
  {
    code: "recrutements",
    libelle: "Mes recrutements",
    sousElements: [
      {
        libelle: "Je diffuse une offre et améliore ma visibilité",
        sousElements: [
          {
            libelle: "Publier mon offre sur francetravail.fr",
            url: "https://pro%FT_SUFFIXE_URL%/depotoffrerecruteur/accueil",
          },
          {
            libelle: "Rédiger une offre d'emploi avec l'aide de mon conseiller",
            url: "https://pro%FT_SUFFIXE_URL%/accueil/description/publier-offre-conseiller",
          },
          {
            libelle: "Donner de la visibilité à mon entreprise",
            url: "https://pro%FT_SUFFIXE_URL%/accueil/description/page-entreprise",
          },
        ],
      },
      {
        libelle: "Je trouve des candidats",
        sousElements: [
          {
            libelle: "Rechercher des candidats en ligne",
            url: "https://pro%FT_SUFFIXE_URL%/recherche-profil/rechercheprofil",
          },
          {
            libelle: "Suivre mes offres et les candidatures en ligne",
            url: "https://pro%FT_SUFFIXE_URL%/vos-recrutements/#/accueil",
          },
          {
            libelle: "Identifier le bon profil, mon conseiller s'en charge",
            url: "https://pro%FT_SUFFIXE_URL%/accueil/description/profil-conseiller",
          },
          {
            libelle: "Demander à mon conseiller une pré-sélection des candidatures",
            url: "https://pro%FT_SUFFIXE_URL%/accueil/description/preselection",
          },
          {
            libelle: "Elargir ma recherche avec le recrutement par simulation",
            url: "https://pro%FT_SUFFIXE_URL%/accueil/description/mrs",
          },
        ],
      },
      {
        libelle: "Je rencontre des candidats",
        sousElements: [
          {
            libelle: "Participer à un événement emploi ou faire connaître un évènement",
            url: "https://pro%FT_SUFFIXE_URL%/accueil/description/evenements",
          },
          {
            libelle: "Découvrir l'immersion professionnelle",
            url: "https://immersion-facile.beta.gouv.fr/accueil-entreprises",
          },
        ],
      },
      {
        libelle: "Je mobilise des aides et mesures",
        sousElements: [
          {
            libelle: "Tout savoir sur les aides à l'embauche",
            url: "https://pro%FT_SUFFIXE_URL%/aides-embauche/touteslesaides",
          },
          {
            libelle: "Vérifier si une aide est disponible pour mon candidat",
            url: "https://pro%FT_SUFFIXE_URL%/accueil/description/detecteur-eligibilite-aide",
          },
          {
            libelle: "Comprendre le dispositif d'aide à la formation avant embauche (POEI)",
            url: "https://pro%FT_SUFFIXE_URL%/accueil/description/poei",
          },
          {
            libelle: "Recruter une personne en situation de handicap",
            url: "https://pro%FT_SUFFIXE_URL%/accueil/description/recrutement-handicap",
          },
          {
            libelle: "Estimer le coût d'un futur salarié",
            url: "https://pro%FT_SUFFIXE_URL%/cout-salarie/#estimer-cout-salarie",
          },
        ],
      },
    ],
  },
  {
    code: "demarches",
    libelle: "Mes démarches",
    sousElements: [
      {
        libelle: "Je gère mes contrats de travail",
        sousElements: [
          {
            libelle: "Remettre une attestation employeur",
            url: "https://pro%FT_SUFFIXE_URL%/accueil/description/attestation-employeur",
          },
          {
            libelle: "Licencier pour motif économique",
            url: "https://pro%FT_SUFFIXE_URL%/accueil/description/csp",
          },
          {
            libelle: "Recourir à l’activité partielle",
            url: "https://pro%FT_SUFFIXE_URL%/accueil/description/activite-reduite",
          },
          {
            libelle: "Déclarer un refus de CDI suite à une fin de CDD ou de contrat de mission",
            url: "https://www.demarches-simplifiees.fr/commencer/refus-de-cdi-informer-francetravail",
          },
          {
            libelle: "Se renseigner sur le droit du travail",
            url: "https://pro%FT_SUFFIXE_URL%/accueil/description/droit-travail",
          },
        ],
      },
      {
        libelle: "J'effectue mes déclarations et règle mes cotisations sociales",
        sousElements: [
          {
            libelle: "Régler ses cotisations sociales",
            url: "https://pro%FT_SUFFIXE_URL%/accueil/description/declarations-sociales",
          },
          {
            libelle: "Régler ses cotisations sociales depuis l'étranger",
            url: "https://pro%FT_SUFFIXE_URL%/accueil/description/declarations-sociales-hdsn",
          },
          {
            libelle: "Employer des artistes et techniciens en CDD sans être un professionnel du spectacle",
            url: "https://pro%FT_SUFFIXE_URL%/accueil/description/guso",
          },
          {
            libelle: "Professionnel du spectacle : les services clés en main ?",
            url: "https://pro%FT_SUFFIXE_URL%/accueil/description/employeur-intermittent",
          },
        ],
      },
      {
        libelle: "Employeur public : je gère l'indemnisation de mon personnel contre le risque de chômage",
        sousElements: [
          {
            libelle: "Découvrir les dispositifs pour la gestion du risque chômage",
            url: "https://pro%FT_SUFFIXE_URL%/accueil/description/risque-chomage",
          },
          {
            libelle: "Découvrir la convention de gestion",
            url: "https://pro%FT_SUFFIXE_URL%/accueil/description/convention-gestion",
          },
          {
            libelle: "Découvrir l’auto-assurance",
            url: "https://pro%FT_SUFFIXE_URL%/accueil/description/auto-assurance",
          },
          {
            libelle: "Découvrir la réglementation et les obligations déclaratives",
            url: "https://pro%FT_SUFFIXE_URL%/accueil/description/reglementation-employeur-public",
          },
        ],
      },
    ],
  },
];
