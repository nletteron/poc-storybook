import { ftPaginationUtils } from "./ft-pagination.utils";
import { ftPaginationTemplates } from "./ft-pagination.templates";

/** Objet de configuration d'un webcomposant FTPagination */
export interface FTPaginationConfig {
  /** Nombre de pages au total */
  total: number;
  /** Page courante */
  current?: number;
  /** Affichage clair ou sombre */
  variant?: FTPaginationVariant;
}

/** Evènements envoyés par le webcomposant FTPagination */
export type FTPaginationEvent = "ft-pagination-page-change";

/** Retour d'un évènement de type PageChange */
export interface FTPaginationPageChangeEventModel {
  /** Numéro de la nouvelle page courante */
  current: number;
}

const FTPaginationVariant = ["light", "dark"] as const;
/** Variantes possibles pour FTPagination */
export type FTPaginationVariant = (typeof FTPaginationVariant)[number];

export class FTPagination extends HTMLElement {
  // Références HTML
  /** Elément HTML du lien pour aller à la page suivante */
  $linkNext!: HTMLLinkElement;
  /** Elément HTML du lien pour aller à la page précédente */
  $linkPrevious!: HTMLLinkElement;
  /** Elément HTML de la liste des pages */
  $list!: HTMLOListElement;
  /** Elément HTML du texte du lien pour aller à la page suivante */
  $pageNext!: HTMLSpanElement;
  /** Elément HTML du texte du lien pour aller à la page précédente */
  $pagePrevious!: HTMLSpanElement;

  // Variables internes
  #htmlConnected = false;
  /** Page courante */
  #current!: number;
  /** Nombre total de pages */
  #total!: number;
  /** Variante de style */
  #variant!: FTPaginationVariant;
  /** Configuration initiale */
  #initConfig: FTPaginationConfig = {
    total: 1,
    current: 1,
    variant: "light",
  };

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  /** Enregistre les attributs obervables = paramètres du composant */
  static get observedAttributes() {
    return ["current", "total", "variant"];
  }

  /** Initialisation des références HTML et des évènements + initialisation du HTML */
  connectedCallback() {
    (window as any).ftAutoloader?.registerDirective("ft-tooltip-directive.mjs").then((module: any) => {
      module.ftTooltipDirectiveManager.initAll(this.shadowRoot);
      module.ftTooltipDirectiveManager.observeNode(this.shadowRoot);
    });
    this._loadCSS();

    this.$linkNext = this.shadowRoot!.getElementById(`ft-pagination-link-next`) as HTMLLinkElement;
    this.$linkPrevious = this.shadowRoot!.getElementById(`ft-pagination-link-previous`) as HTMLLinkElement;
    this.$list = this.shadowRoot!.getElementById(`ft-pagination-list`) as HTMLOListElement;
    this.$pageNext = this.shadowRoot!.getElementById(`ft-pagination-page-next`) as HTMLSpanElement;
    this.$pagePrevious = this.shadowRoot!.getElementById(`ft-pagination-page-previous`) as HTMLSpanElement;

    this.$linkNext.addEventListener("click", this._onNextPage.bind(this));
    this.$linkPrevious.addEventListener("click", this._onPreviousPage.bind(this));
    this.$list.addEventListener("click", this._onPageChange.bind(this));

    // Permet l'initialisation du composant avec les valeurs renseignées avant l'instanciation du DOM (config initiale).
    this.#htmlConnected = true;
    for (const key in this.#initConfig) {
      // @ts-ignore
      this[key] = this.#initConfig[key];
    }

    this._render();
  }

  /** Suppression des évènements quand le composant est détruit, tous les évènements doivent être supprimés. */
  disconnectedCallback() {
    this.$linkNext.removeEventListener("click", this._onNextPage);
    this.$linkPrevious.removeEventListener("click", this._onPreviousPage);
    this.$list.removeEventListener("click", this._onPageChange);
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
   * Configure la page courante
   * @param value - Numéro de la page courante
   */
  set current(value: unknown) {
    if (!value) return;
    this.#current = this._parseInt(String(value), "current", 1);
    this._render();
  }

  /**
   * Retourne la page courante
   */
  get current(): number {
    return this.#current;
  }

  /**
   * Configure le nombre total de pages
   * @param value - Nombre total de pages
   */
  set total(value: unknown) {
    if (!value) return;
    this.#total = this._parseInt(String(value), "total", 1);
    this._render();
  }

  /**
   * Retourne le nombre total de pages
   */
  get total(): number {
    return this.#total;
  }

  /**
   * Configure la variante de style
   * @param value - Liebllé de la variante de style
   */
  set variant(value: unknown) {
    if (!value) return;

    this.#variant = this._parseEnum(value, "variant", [...FTPaginationVariant], "light");
    this._updateVariantClass(this.#variant);
  }

  /**
   * Retourne la variante de style
   */
  get variant(): FTPaginationVariant {
    return this.#variant;
  }

  // ***** FONCTIONS PRIVEES *****
  /**
   * Affiche la pagination
   */
  _render() {
    if (!this.#htmlConnected) return;

    this._updateNavigation();
    this._createPages();
  }

  /**
   * Crée la liste des pages
   */
  _createPages() {
    const pages = ftPaginationUtils._calculatePages(this.current, this.total);
    const current = ftPaginationUtils._clamp(this.current, 1, this.total);
    let $items = "";

    for (let index = 0; index < pages.length; index++) {
      const page = pages[index];

      // Ellipse (-1 représente une ellipse)
      if (page === -1) {
        $items += ftPaginationTemplates._createEllipsis(this.variant);
        continue;
      }

      // Page standard ou courante
      $items += ftPaginationTemplates._createPage(page, page === current, this.variant);
    }

    this._removePages();
    this.$linkPrevious!.closest("li")!.insertAdjacentHTML("afterend", $items);
  }

  /**
   * Supprime les pages déjà créées dans la pagination dans le but de les recréer
   */
  _removePages() {
    const $items = this.$list.getElementsByTagName("li");

    for (let index = $items.length - 2; index > 0; index--) {
      const $item = $items[index];
      $item.remove();
    }
  }

  /**
   * Active ou désactive les liens de page précédente et suivante en fonction de la page courante
   */
  _updateNavigation() {
    const isNextDisabled = this.current >= this.total;
    const isPreviousDisabled = this.current <= 1;
    const nextPage = ftPaginationUtils._clamp(this.current + 1, 1, this.total);
    const previousPage = ftPaginationUtils._clamp(this.current - 1, 1, this.total > 1 ? this.total - 1 : 1);

    this.$linkPrevious.setAttribute("aria-disabled", String(isPreviousDisabled));
    this.$linkNext.setAttribute("aria-disabled", String(isNextDisabled));
    this.$pagePrevious.textContent = String(previousPage);
    this.$pageNext.textContent = String(nextPage);
  }

  /**
   * Modifie la variante de style de la pagination
   * @param variant Variante de style
   */
  _updateVariantClass(variant: FTPaginationVariant) {
    const $links = this.$list.querySelectorAll(".btn");

    for (let index = 0; index < $links.length; index++) {
      const $link = $links[index];

      $link.classList.remove(...FTPaginationVariant);
      $link.classList.add(variant);
    }
  }

  // ***** INTERACTIONS *****
  /**
   * Au clic du lien de page précédente
   * @emits ft-pagination-page-changed
   */
  _onPreviousPage() {
    if (this.current <= 1) return;

    this.current = this.current - 1;
    this._render();
    this._emit("ft-pagination-page-change", { detail: { current: this.current } });
  }

  /**
   * Au clic du lien de page suivante
   * @emits ft-pagination-page-changed
   */
  _onNextPage() {
    if (this.current >= this.total) return;

    this.current = this.current + 1;
    this._render();
    this._emit("ft-pagination-page-change", { detail: { current: this.current } });
  }

  /**
   * Au clic d'un numéro de page
   *
   * @param event
   * @emits ft-pagination-page-changed
   */
  _onPageChange(event: MouseEvent) {
    const target = event.target as HTMLElement;
    const page = target.dataset["ftPaginationPage"];

    if (target.tagName !== "A" || !page) return;

    this.current = page;
    this._render();
    this._emit("ft-pagination-page-change", { detail: { current: this.current } });
  }

  // ***** UTILS *****
  /**
   * Emet un évènement personnalisé
   *
   * @param type Type d'évènement
   * @param options Options de l'évènement
   */
  _emit(type: FTPaginationEvent, { bubbles = true, composed = true, cancelable = true, ...options }: CustomEventInit = {}) {
    const event = new CustomEvent(type, { bubbles, composed, cancelable, ...options });

    this.dispatchEvent(event);
  }

  /**
   * Convertit une valeur en nombre (reçue par un attribut / propriété)
   *
   * Si la conversion échoue, un message est affiché dans la console et une valeur par défaut est retournée
   *
   * @param value Valeur à parser
   * @param attributeName Nom de l'attribut recevant la valeur
   * @param fallback Valeur de fallback
   */
  _parseInt(value: string, attributeName: string, fallback: number) {
    const parsedValue = parseInt(value, 10);

    if (isNaN(parsedValue)) {
      console.warn(`FTPagination - La valeur "${value}" passée à l'attribut "${attributeName}" n'est pas un nombre, fallback à ${fallback}.`);

      return fallback;
    }

    return parsedValue;
  }

  /**
   * Retourne une valeur d'un enum (reçue par un attribut / propriété)
   *
   * Si la valeur n'est pas trouvée dans l'enum, un message est affiché dans la console et une valeur par défaut est retournée
   * @param value Valeur à parser
   * @param attributeName Nom de l'attribut recevant la valeur
   * @param enumValues Valeurs de l'enum
   * @param fallback Valeur de fallback
   */
  _parseEnum<T>(value: unknown, attributeName: string, keys: string[], fallback: keyof T): keyof T {
    const str = String(value);
    if (!keys.includes(str)) {
      // Filtre les clés de l'enum qui ne sont pas des nombres
      console.warn(
        `FTPagination - La valeur "${value}" passée à l'attribut "${attributeName}" n'est pas valide, fallback à "${String(fallback)}" (valeurs disponibles : ${keys.join(", ")}).`,
      );
      return fallback;
    }
    return str as keyof T;
  }

  /** Ajoute les thèmes CSS du CDN Studio */
  /* istanbul ignore next */
  _loadCSS() {
    this.hidden = true; // Prevents FOUC
    this.classList.add("loading");

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `%CDN_URL%/studio/design-system/css/styles.css`;
    link.onload = (() => {
      this.hidden = false;
      this.classList.remove("loading");
    }).bind(this);

    this.shadowRoot!.prepend(link);
  }
}

if (!window.customElements.get("ft-pagination")) window.customElements.define("ft-pagination", FTPagination, {});
