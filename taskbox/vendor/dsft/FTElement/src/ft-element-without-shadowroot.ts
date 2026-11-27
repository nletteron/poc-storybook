export abstract class FTElementWithoutShadowRoot extends HTMLElement {
  // ***** VARIABLES *****
  /** True quand le webcomposant a déjà été initialisé */
  protected _htmlInjected = false;
  /** Récupère les valeurs d'attributs passées avant le rendu du DOM */
  protected _attrBuffer: Record<string, string | null> = Object.create(null);

  // ***** INTERFACE HTMLElement *****
  /** Enregistre les attributs obervables = paramètres du composant */
  static get observedAttributes(): string[] {
    return [];
  }

  /** Appelle la fonction d'initialisation et initialise les paramètres */
  connectedCallback(): void {
    // L'initialisation du DOM et des listeners ne doit se faire qu'une seule fois.
    if (this._htmlInjected) return;

    this._initContent();
    this._initHTMLRefs();
    this._initEvents();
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
    // À implémenter dans les classes filles si besoin
  }

  /**
   * Appelée quand le webcomposant est déplacé uniquement
   * Permet d'assurer que disconnected et connected ne sont pas effectués lors d'un déplacement du webcomposant,
   * ce qui supprimerait les listeners sans les remettre
   */
  connectedMoveCallback(): void {
    // À implémenter dans les classes filles si besoin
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

  // ***** FONCTIONS PRIVEES *****
  /** Initialisation des références HTML */
  protected _initHTMLRefs(): void {
    // À implémenter dans les classes filles si besoin
  }

  /** Initialisation des évènements */
  protected _initEvents(): void {
    // À implémenter dans les classes filles si besoin
  }

  /**
   * Initialisation du webcomposant
   * - Ne doit pas contenir les initialisations d'évènements
   * - Ne doit pas contenir l'initialisation des références HTML
   * - Doit contenir l'initialisation du contenu HTML du webcomposant
   */
  protected _initContent(): void {
    // À implémenter dans les classes filles si besoin
  }

  protected _init(): void {
    // À implémenter dans les classes filles si besoin
  }

  /**
   * Actions à effectuer pour chaque paramètre (attribut) du webcomposant qui est modifié
   * @param name - Nom de l'attribut modifié
   * @param oldValue - Ancienne valeur de l'attribut
   * @param newValue - Nouvelle valeur de l'attribut
   */
  protected _attributesActions(name: string, oldValue: string | null, newValue: string | null): void {
    // À implémenter dans les classes filles si besoin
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
