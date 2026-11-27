export abstract class FTElement extends HTMLElement {
  // ***** VARIABLES *****
  static STYLE_URL = "%CDN_URL%/studio/design-system/css/styles.css?12345";

  /** True quand le webcomposant a son DOM injecté */
  protected _htmlInjected = false;
  /** Récupère les valeurs d'attributs passées avant le rendu du DOM */
  protected _attrBuffer: Record<string, string | null> = Object.create(null);

  // ***** INTERFACE HTMLElement *****
  constructor(tmpl: HTMLTemplateElement) {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot!.appendChild(tmpl.content.cloneNode(true));
  }

  /** Enregistre les attributs obervables = paramètres du composant */
  static get observedAttributes(): string[] {
    return [];
  }

  /** Ajoute le style du Design System, initialise les paramètres et appelle la fonction d'initialisation */
  connectedCallback(): void {
    // L'initialisation ne doit se faire qu'une seule fois.
    if (this._htmlInjected) return;

    this._loadCSS();
    this._init();

    // Permet l'initialisation du composant avec les valeurs renseignées avant l'instanciation du DOM (config initiale).
    this._htmlInjected = true;
    for (const key of Object.keys(this._attrBuffer)) {
      this.attributeChangedCallback(key, null, this._attrBuffer[key]);
    }
    this._attrBuffer = Object.create(null); // Vide le buffer après utilisation
  }

  /** Suppression des évènements quand le composant est détruit, seuls les évènements externes au webcomposant doivent être supprimés. */
  disconnectedCallback(): void {
    // À implémenter dans les classes filles
  }

  /**
   * Appelée quand le webcomposant est déplacé uniquement
   * Permet d'assurer que disconnected et connected ne sont pas effectués lors d'un déplacement du webcomposant,
   * ce qui supprimerait les listeners sans les remettre
   */
  connectedMoveCallback(): void {
    // À implémenter dans les classes filles
  }

  /**
   * Observation des modifications d'attributs.
   *  - Quand la nouvelle valeur est identique à l'ancienne, ne fait rien
   *  - Quand le composant n'est pas encore connecté au HTML, stock la valeur de l'attribut dans la configuration initiale.
   *  - Quand le composant est connecté au HTML, change le paramètre du même nom que l'attribut.
   * @param name - Nom de l'attribut modifié
   * @param oldValue - Ancienne valeur de l'attribut
   * @param newValue - Nouvelle valeur de l'attribut
   */
  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    if (oldValue === newValue) return;
    if (this._htmlInjected) this._attributesActions(name, oldValue, newValue);
    else this._attrBuffer[name] = newValue;
  }

  /** En mode de test, ne fait pas de chargement */
  static SET_TEST_MODE() {
    FTElement.prototype._loadCSS = () => {};
  }

  // ***** FONCTIONS PRIVEES *****
  /** Initialisation des références HTML contenues dans le shadowRoot uniquement */
  protected abstract _initHTMLRefs(): void;
  /** Initialisation des évènements internes au webcomposant */
  protected abstract _initEvents(): void;
  /**
   * Initialisation du webcomposant
   * - Ne doit pas contenir d'actions sur le DOM standard (enfants, attributs du webcomposant)
   * - Ne doit pas contenir les initialisations d'évènements internes
   * - Ne doit pas contenir l'initialisation des références HTML
   * - Doit contenir les initialisations d'évènements externes (en vérifiant qu'ils ne sont pas déjà initialisés)
   */
  protected abstract _init(): void;
  /** Retourne vrai si le CSS est correctement chargé dans le webcomposant */
  abstract get _cssLoaded(): boolean;
  /**
   * Actions à effectuer pour chaque paramètre (attribut) du webcomposant qui est modifié
   * @param name - Nom de l'attribut modifié
   * @param oldValue - Ancienne valeur de l'attribut
   * @param newValue - Nouvelle valeur de l'attribut
   */
  protected abstract _attributesActions(name: string, oldValue: string | null, newValue: string | null): void;

  /** Ajoute les thèmes CSS du CDN Studio */
  protected _loadCSS() {
    this.classList.add("loading");

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = FTElement.STYLE_URL;
    this.shadowRoot!.prepend(link);

    // On gère le temps de chargement avec un timeout
    const maxTimeout = 8000; // en ms, soit 8s
    const timeInterval = 200; // Interval de vérification
    let elapsedTime = 0;
    const interval = setInterval(() => {
      elapsedTime += timeInterval;
      // Si le style est appliqué ou qu'on a atteint le timeout
      if (this._cssLoaded || elapsedTime >= maxTimeout) {
        clearInterval(interval); // On arrête la vérification
        if (this.classList.length === 1)
          this.removeAttribute("class"); // Si seule la classe loading existe, retire l'attribut pour ne pas avoir un attribut class vide
        else this.classList.remove("loading"); // Sinon retire la classe "loading" uniquement
        if (elapsedTime === maxTimeout) {
          this.classList.add("loading-error"); // On ajoute la classe "loading-error" qui permet de gérer le comportement
        }
      }
    }, timeInterval);
  }

  /**
   * Emet un évènement personnalisé
   * @param type Nom de l'évènement
   * @param autres Paramètres standard d'un évènement
   * @returns L'évènement envoyé pour pouvoir vérifier son annulation
   */
  protected _emit(type: string, { bubbles = true, composed = true, cancelable = true, ...options }: CustomEventInit = {}): Event {
    const event = new CustomEvent(type, { bubbles, composed, cancelable, ...options });
    this.dispatchEvent(event);
    return event;
  }

  /**
   * Transforme une propriété en attribut
   * @param attrName Nom de l'attribut
   * @param value Valeur passée à la propriété
   * @param booleanAttr Indique si l'attribut est de type booléen (dont la présence ou l'absence détermine la valeur)
   */
  protected _propertyToAttribute(attrName: string, value: unknown, booleanAttr: boolean = false) {
    if (booleanAttr) {
      // Condition native du JS pour les propriétés comme disabled, readonly, ...
      if (value) this.setAttribute(attrName, "");
      else this.removeAttribute(attrName);
    } else {
      this.setAttribute(attrName, String(value));
    }
  }
}
