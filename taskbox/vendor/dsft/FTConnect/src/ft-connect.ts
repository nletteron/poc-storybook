/** Objet de configuration d'un webcomposant FTConnect */
export interface FTConnectConfig {
  /** Couleur du bouton */
  mode?: FTConnectMode;
  /** Espace de connexion */
  espace?: FTConnectEspace;
}

/** Couleurs possibles du bouton */
export type FTConnectMode = "light" | "dark";
/** Espace de connexion possibles */
export type FTConnectEspace = "candidat" | "pro";

export class FTConnect extends HTMLElement {
  // Références HTML
  /** Bouton de connexion */
  $btn!: HTMLButtonElement;
  /** Elément HTML pouvant contenir le point rose en espace Pro */
  $suffix!: HTMLSpanElement;
  /** Image du logo */
  $logo!: HTMLImageElement;

  // Variables internes
  #htmlConnected = false;
  #espace: FTConnectEspace = "candidat";
  #mode: FTConnectMode = "dark";

  static #LOGO = {
    light: "%CDN_URL%/studio/logos/marque/Symbole_France_Travail_RVB_Coul_Positif.svg",
    dark: "%CDN_URL%/studio/logos/marque/Symbole_France_Travail_RVB_Coul_Negatif.svg",
  };

  static #TEMPLATE = {
    candidat: ``,
    pro: `<span class="dot-pink" aria-hidden="true"></span><span class="sr-only">&nbsp;</span>Pro`,
  };

  /** Configuration initiale */
  #initConfig: FTConnectConfig = {
    espace: "candidat",
    mode: "dark",
  };

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  /** Enregistre les attributs obervables = paramètres du composant */
  static get observedAttributes() {
    return ["data-mode", "mode", "espace"];
  }

  /** Initialisation des références HTML et des évènements + initialisation du HTML */
  connectedCallback() {
    this.$btn = this.shadowRoot!.querySelector("#ft-btn")!;
    this.$suffix = this.shadowRoot!.querySelector("#ft-suffix")!;
    this.$logo = this.shadowRoot!.querySelector("#ft-logo")!;

    // Permet l'initialisation du composant avec les valeurs renseignées avant l'instanciation du DOM (config initiale).
    this.#htmlConnected = true;
    for (const key in this.#initConfig) {
      // @ts-ignore
      this[key] = this.#initConfig[key];
    }
  }

  /**
   * Observation des modifications d'attributs.
   *  - Quand la nouvelle valeur est identique à l'ancienne ou vide, ne fait rien
   *  - Quand le composant n'est pas encore connecté au HTML, stock la valeur de l'attribut dans la configuration initiale.
   *  - Quand le composant est connecté au HTML, change le paramètre du même nom que l'attribut.
   * @param {string} name - Nom de l'attribut modifié
   * @param {string} oldValue - Ancienne valeur de l'attribut
   * @param {string} newValue - Nouvelle valeur de l'attribut
   */
  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (oldValue === newValue || !newValue) return;
    // @ts-ignore
    if (this.#htmlConnected) this[name] = newValue;
    // @ts-ignore
    else this.#initConfig[name] = newValue;
  }

  // ***** PARAMETRES *****
  /**
   * Espace du bouton de connexion (candidat ou pro).
   * @param value - Valeur passée au paramètre du composant ou à l'attribut.
   */
  set espace(value: unknown) {
    this.#espace = this._checkEnum(String(value), "espace", ["candidat", "pro"], "candidat");
    this._changeEspace();
  }
  get espace(): string {
    return this.#espace;
  }

  /**
   * Mode d'affichae entre clair ou foncé.
   * @param value - Valeur passée au paramètre du composant ou à l'attribut.
   */
  set mode(value: unknown) {
    this.#mode = this._checkEnum(String(value), "mode", ["light", "dark"], "dark");
    this._changeMode();
  }
  get mode(): string {
    return this.#mode;
  }

  // ***** FONCTIONS PRIVEES *****
  /** Change les classes et le logo selon le mode de couleur renseigné. */
  private _changeMode() {
    if (this.#mode === "light") {
      this.$btn.classList.replace("dark", "light");
      this.$logo.src = FTConnect.#LOGO.light;
    } else {
      this.$btn.classList.replace("light", "dark");
      this.$logo.src = FTConnect.#LOGO.dark;
    }
  }

  /** Selon l'espace renseigné, ajoute un point rose ou non. */
  private _changeEspace() {
    const template = this.#espace === "pro" ? FTConnect.#TEMPLATE.pro : FTConnect.#TEMPLATE.candidat;
    this.$suffix.innerHTML = template;
  }

  /**
   * Retourne une valeur d'un enum (reçue par un attribut / propriété)
   * Si la valeur n'est pas trouvée dans l'enum, un message est affiché dans la console et une valeur par défaut est retournée
   * @param value Valeur à parser
   * @param attributeName Nom de l'attribut recevant la valeur
   * @param enumValues Valeurs de l'enum
   * @param fallback Valeur de fallback
   */
  private _checkEnum<T>(value: string, attributeName: string, keys: string[], fallback: keyof T) {
    if (!keys.includes(value)) {
      // Filtre les clés de l'enum qui ne sont pas des nombres
      console.warn(
        `FTConnect - La valeur "${value}" passée à l'attribut "${attributeName}" n'est pas valide,utilisation de la valeur par défaut "${String(fallback)}" (valeurs disponibles : ${keys.join(", ")}).`,
      );
      return fallback;
    }
    return value as keyof T;
  }
}

if (!window.customElements.get("ft-connect")) window.customElements.define("ft-connect", FTConnect);
