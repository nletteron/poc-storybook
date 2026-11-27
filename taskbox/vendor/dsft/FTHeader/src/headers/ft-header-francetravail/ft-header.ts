import { FTElement } from "@dsft/ft-element";
import { checkBoolean, checkEnum, checkInt, checkJSON, warn } from "@dsft/ft-utils";
import { ftHeaderFranceTravailTemplate } from "./templates/ft-header-francetravail.html";
import cssStylesheet from "./templates/ft-header-francetravail.css";
import FTHeaderActionsNotification from "./parts/actions/buttons/ft-header-actions-notifications";
import FTHeaderActionsUser from "./parts/actions/buttons/ft-header-actions-user";
import FTHeaderServicesConnecte from "./parts/services/connecte/ft-header-services-connecte";

// ***** TYPES EXPORTES *****
/** Objet de configuration d'un webcomposant FTHeader */
export interface FTHeaderConfig {
  /** Affiche le mode connecté ou déconnecté */
  connecte?: boolean;
  /** Espace de la page affichée */
  espace?: FTHeaderEspace;
  /** **Mode connecté** - Nom de l'utilisateur connecté */
  utilisateur?: string;
  /** **Mode connecté** - Nombre de courriers reçus pour un utilisateur connecté ou liste des notifications reçues */
  notifications?: number | FTHeaderNotification[];
  /** **Mode connecté & espace candidat** - Menu des services connectés sur l'espace candidat */
  services?: FTHeaderThematique[];
}

/** Thématique contenant des regroupements de services (liens menant à des fonctionnalités séparées type Créer son CV, ...) */
export interface FTHeaderThematique {
  /** Code unique de la thématique */
  code?: string;
  /** Libellé de la thématique */
  libelle: string;
  /** Liste des regroupements de service */
  sousElements: FTHeaderRegroupement[];
}

/** Regroupement de services (liens menant à des fonctionnalités séparées type Créer son CV, ...) */
export interface FTHeaderRegroupement {
  /** Code unique du regroupement */
  code?: string;
  /** Description du regroupement */
  description?: string;
  /** Libellé du regroupement */
  libelle: string;
  /** Liste des services */
  sousElements: FTHeaderService[];
}

/** Liens menant à des fonctionnalités séparées type Créer son CV, ... */
export interface FTHeaderService {
  /** Code unique du service */
  code?: string;
  /** Libellé du service */
  libelle: string;
  /** URL du service */
  url: string;
}

export interface FTHeaderNotification {
  /** Texte de la notification */
  label: string;
  /** Lien de la notification */
  lien: string;
  /** Lien de la catégorie */
  lienCategorie?: string;

  /** Type de notification (erreur si le service est en erreur) */
  type?: "standard" | "courrier" | "message" | "rdv" | "error";
  /** Lieu pour une notification de type RDV */
  lieu?: string;
  /** Date d'une notification */
  date?: string;
  /** Vrai si la notification a été lue, faux sinon */
  lue?: boolean;
  /** Vrai si la notification doit envoyer un event plutôt qu'être un lien, faux sinon */
  event?: boolean;
}

/** Noms des slots disponibles pour FTHeader */
export type FTHeaderSlots = "search";

/** Evènements envoyés par le webcomposant FTHeader */
export type FTHeaderEvents = "ft-header-deconnect" | "ft-header-alert-click" | "ft-header-skiplink";

/** Espaces possible pour l'affichage */
const FTHeaderEspace = {
  CANDIDAT: "candidat",
  PRO: "pro",
} as const;
/** Valeurs possibles pour la propriété espace de FTHeader */
export type FTHeaderEspace = (typeof FTHeaderEspace)[keyof typeof FTHeaderEspace];

// ***** ATTRIBUTS OBSERVES *****
const Attributes = {
  CONNECTE: "connecte",
  ESPACE: "espace",
  UTILISATEUR: "utilisateur",
  NOTIFICATIONS: "notifications",
  SERVICES: "services",
} as const;
type Attributes = (typeof Attributes)[keyof typeof Attributes];

/**
 * Webcomposant principal FTHeader France Travail
 * Gère les modes connectés et déconnectés.
 * S'affiche de manière différente en fonction de l'espace choisi.
 */
export class FTHeaderFranceTravail extends FTElement {
  // ***** VARIABLES *****
  // Constantes
  /** Nom du webcomposant affiché dans les logs */
  static readonly NAME = "FTHeader FranceTravail";
  static readonly DEFAULT_CONNECTE = false;
  static readonly DEFAULT_ESPACE = FTHeaderEspace.CANDIDAT;
  static readonly DEFAULT_UTILISATEUR = "";
  static readonly DEFAULT_NOTIFICATIONS: FTHeaderNotification[] = [];
  static readonly DEFAULT_COURRIERS = 0;
  static readonly DEFAULT_SERVICES: FTHeaderThematique[] = [];
  /** MediaQuery partagée détectant le breakpoint desktop (≥ 1024px) */
  static readonly MOBILE_QUERY = globalThis.matchMedia("(min-width: 1024px)");

  // Variables internes
  /** Affiche le mode connecté ou déconnecté */
  #connecte: boolean = FTHeaderFranceTravail.DEFAULT_CONNECTE;
  /** Espace de la page affichée */
  #espace: FTHeaderEspace = FTHeaderFranceTravail.DEFAULT_ESPACE;
  /** **Mode connecté** - Nom de l'utilisateur connecté */
  #utilisateur: string = FTHeaderFranceTravail.DEFAULT_UTILISATEUR;
  /** **Mode connecté & espace pro** - Liste des notifications reçues */
  #notifications: FTHeaderNotification[] = FTHeaderFranceTravail.DEFAULT_NOTIFICATIONS;
  /** **Mode connecté & espace candidat** - Nombre de courriers reçus */
  #courriers: number = FTHeaderFranceTravail.DEFAULT_COURRIERS;
  /** **Mode connecté & espace candidat** - Menu des services connectés sur l'espace candidat */
  #services: FTHeaderThematique[] = FTHeaderFranceTravail.DEFAULT_SERVICES;

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super(ftHeaderFranceTravailTemplate.htmlTemplate);
    this._initHTMLRefs();
    this._initEvents();
    this.shadowRoot!.adoptedStyleSheets = [cssStylesheet];

    (globalThis as any)["ftAutoloader"]?.registerDirectiveInShadowRoot("ft-tooltip-directive", this.shadowRoot);
    (globalThis as any)["ftAutoloader"]?.registerDirectiveInShadowRoot("ft-dropdown-directive", this.shadowRoot);
    (globalThis as any)["ftHeaderFranceTravail"] = this;

    this.#notifications = this._getNotificationsCookies();
  }

  protected override _initHTMLRefs(): void {
    // Pas de références HTML à initialiser
  }

  protected override _initEvents(): void {
    // Quand la modale de déconnexion est acceptée,
    // envoie un évènement personnalisé pour notifier l'utilisateur parent
    // et intercepte l'enfant pour uniformiser le nom
    this.shadowRoot!.addEventListener("ft-modal-accepted", (event) => {
      event.stopImmediatePropagation();
      event.stopPropagation();
      this._emit("ft-header-deconnect", { detail: true });
    });

    // Quand la modale a fini de se fermer en cas d'annulation
    // place le focus sur le bouton utilisateur pour éviter de perdre le focus
    this.shadowRoot!.addEventListener("ft-modal-hidden", (event) => {
      (this.shadowRoot!.querySelector("#btn-user") as HTMLButtonElement)?.focus();
    });

    this.shadowRoot!.addEventListener("ft-header-lock-scroll", this._lockScroll);
    this.shadowRoot!.addEventListener("ft-header-unlock-scroll", this._unlockScroll);
  }

  protected override _init() {
    FTHeaderFranceTravail.MOBILE_QUERY.addEventListener("change", this._onMediaChange);
  }

  override disconnectedCallback() {
    FTHeaderFranceTravail.MOBILE_QUERY.removeEventListener("change", this._onMediaChange);
  }

  // ***** PARAMETRES *****
  static override get observedAttributes() {
    return Object.values(Attributes);
  }

  protected override _attributesActions(name: string, oldValue: string | null, newValue: string | null): void {
    switch (name) {
      case Attributes.CONNECTE:
        this.#connecte = checkBoolean(newValue, FTHeaderFranceTravail.NAME, Attributes.CONNECTE, FTHeaderFranceTravail.DEFAULT_CONNECTE);
        this._connecteChanged();
        break;

      case Attributes.ESPACE:
        this.#espace = checkEnum(
          newValue,
          FTHeaderFranceTravail.NAME,
          Attributes.ESPACE,
          Object.values(FTHeaderEspace),
          FTHeaderFranceTravail.DEFAULT_ESPACE,
        );
        this._espaceChanged();
        break;

      case Attributes.UTILISATEUR:
        this.#utilisateur = newValue ?? FTHeaderFranceTravail.DEFAULT_UTILISATEUR;
        this._utilisateurChanged();
        break;

      case Attributes.NOTIFICATIONS:
        // En cas de suppression de l'attribut dans le cas d'une valeur JSON, on ne veut pas réinitialiser les notifications à la valeur par défaut
        if (oldValue?.startsWith("[") && newValue === null) return;
        this._notificationsChanged(newValue);
        break;

      case Attributes.SERVICES:
        if (newValue !== null) this._servicesChanged(newValue);
        break;
    }
  }

  /** Affiche le mode connecté ou déconnecté */
  set connecte(value: unknown) {
    this._propertyToAttribute(Attributes.CONNECTE, value);
  }
  get connecte(): boolean {
    return this.#connecte;
  }

  /** Espace de la page affichée. */
  set espace(value: unknown) {
    this._propertyToAttribute(Attributes.ESPACE, value);
  }
  get espace(): FTHeaderEspace {
    return this.#espace;
  }

  /** Nom de l'utilisateur connecté. */
  set utilisateur(value: unknown) {
    this._propertyToAttribute(Attributes.UTILISATEUR, value);
  }
  get utilisateur(): string {
    return this.#utilisateur;
  }

  /**
   * Nombre de courriers reçus pour un utilisateur connecté sur l'espace candidat ou liste des notifications en espace pro.
   * Volontairement non reflétée en attribut HTML : la valeur peut être un JSON volumineux,
   * la synchronisation s'effectue uniquement dans le sens attribut → propriété.
   */
  set notifications(value: unknown) {
    this._notificationsChanged(value);
  }
  get notifications(): FTHeaderNotification[] {
    return this.#notifications;
  }
  get courriers(): number {
    return this.#courriers;
  }

  /**
   * Menu des services connectés sur l'espace candidat.
   * Volontairement non reflétée en attribut HTML : la valeur peut être un JSON volumineux,
   * la synchronisation s'effectue uniquement dans le sens attribut → propriété.
   */
  set services(value: unknown) {
    this._servicesChanged(value);
  }
  get services(): FTHeaderThematique[] {
    return this.#services;
  }

  // ***** FONCTIONS PRIVEES *****
  get _cssLoaded(): boolean {
    return globalThis.getComputedStyle(this.shadowRoot!.querySelector("header")!).position !== "static";
  }

  /** Génère le HTML du composant */
  private _generateHTML() {
    this.shadowRoot!.querySelector("header")?.remove();

    const htmlTemplate = document.createElement("template");
    htmlTemplate.innerHTML = ftHeaderFranceTravailTemplate.getHeaderHTML(this.#espace, this.#connecte, FTHeaderFranceTravail.MOBILE_QUERY.matches);
    this.shadowRoot!.appendChild(htmlTemplate.content.cloneNode(true));
  }

  /** Quand la connexion change, tout le HTML est généré à nouveau */
  private _connecteChanged() {
    this._generateHTML();
  }

  /** Quand l'espace change, tout le HTML est généré à nouveau */
  private _espaceChanged() {
    this._generateHTML();
  }

  /** Quand l'utilisateur change, met à jour le composant affichant les informations utilisateur */
  private _utilisateurChanged() {
    const $user = this.shadowRoot!.querySelector("ft-header-actions-user") as FTHeaderActionsUser;
    if ($user) $user.utilisateur = this.#utilisateur;
  }

  /** Quand les notifications changent, met à jour les composants affichant les notifications */
  private _notificationsChanged(value: unknown) {
    const $notifications = this.shadowRoot!.querySelectorAll(
      "ft-header-actions-notifications, ft-header-notifications, ft-header-mobile-notifs",
    ) as NodeListOf<FTHeaderActionsNotification>;

    if (value?.toString().startsWith("[")) {
      this.#notifications = checkJSON(value, FTHeaderFranceTravail.NAME, Attributes.NOTIFICATIONS, FTHeaderFranceTravail.DEFAULT_NOTIFICATIONS);
      this.removeAttribute(Attributes.NOTIFICATIONS);
      $notifications.forEach(($notif) => ($notif.notifications = this.#notifications));
    } else {
      this.#courriers = checkInt(value, FTHeaderFranceTravail.NAME, Attributes.NOTIFICATIONS, FTHeaderFranceTravail.DEFAULT_COURRIERS);
      $notifications.forEach(($notif) => ($notif.courriers = this.#courriers));
    }
  }

  /** Quand les services changent, met à jour les composants affichant les services connectés */
  private _servicesChanged(newValue: unknown) {
    this.#services = checkJSON(newValue, FTHeaderFranceTravail.NAME, Attributes.SERVICES, FTHeaderFranceTravail.DEFAULT_SERVICES);
    this.removeAttribute(Attributes.SERVICES);

    const $headerServices = this.shadowRoot!.querySelectorAll("ft-header-services-connecte") as any as FTHeaderServicesConnecte[];
    $headerServices.forEach(($service) => ($service.services = this.#services));
  }

  /**
   * Récupère les cookies des notifications
   * @returns Valeur des notifications enregistrées dans les cookies
   */
  private _getNotificationsCookies(): FTHeaderNotification[] {
    const notifsCookies = document.cookie
      .split("; ")
      .find((row) => row.startsWith("notifications="))
      ?.split("=")[1];

    if (!notifsCookies) return FTHeaderFranceTravail.DEFAULT_NOTIFICATIONS;

    try {
      const parsed = JSON.parse(decodeURIComponent(notifsCookies));
      return Array.isArray(parsed) ? parsed : FTHeaderFranceTravail.DEFAULT_NOTIFICATIONS;
    } catch {
      warn(FTHeaderFranceTravail.NAME, "Cookie 'notifications' invalide, valeur par défaut utilisée");
      return FTHeaderFranceTravail.DEFAULT_NOTIFICATIONS;
    }
  }

  // ***** EVEMENTS *****
  /** Permet de vérouiller le scroll derrière le header quand un menu est ouvert. */
  private readonly _lockScroll = () => {
    this.classList.add("dropdown-menu-visible");
  };

  /** Supprime le verouillage du scroll derrière le header quand un menu est fermé. */
  private readonly _unlockScroll = () => {
    if (this.classList.length === 1) this.removeAttribute("class");
    else this.classList.remove("dropdown-menu-visible");
  };

  /** Au changement de taille de l'écran */
  private readonly _onMediaChange = (mql: MediaQueryListEvent) => {
    this._generateHTML();
  };
}

/** Chargement des composants indispensables */
(globalThis as any).ftAutoloader?.registerFile("ft-collapse");
(globalThis as any).ftAutoloader?.registerFile("ft-modal");
(globalThis as any).ftAutoloader?.registerFile("ft-modalside");
if (!globalThis.customElements.get("ft-header")) globalThis.customElements.define("ft-header", FTHeaderFranceTravail);
