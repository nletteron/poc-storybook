import { FTDirective, FTDirectiveManager, HTMLElementWithDirective } from "@dsft/ft-directive";

export class FTCollapseDirective extends FTDirective {
  // Références HTML
  /** Span contenant le texte du bouton qui déclenche le collapse */
  $btnTxt?: HTMLSpanElement;
  /** Contenu du collapse */
  $content?: HTMLElement;
  /** Tableau des éléments cachés par le collapse */
  $hiddenElements: HTMLElement[] = [];

  // Variables internes
  /** Vrai si l'animation est en cours, faux sinon */
  _animationInProcess = false;
  /** Durée de l'animation en ms */
  _animationDuration = 250;
  /** Vrai si le collapse est affiché, faux sinon */
  _opened = false;

  /** Texte du bouton dans l'état inverse de l'initial */
  _alternativeBtnTxt: string = "";
  /** Texte du bouton à l'état initial (peut être déjà ouvert ou fermé) */
  _initialBtnTxt: string = "";
  /** Contenu avant le bouton */
  _upContent = false;
  /** Identifiant du contenu */
  _contentID: string = "";

  constructor($trigger: HTMLElement) {
    super($trigger);
    this._init();
  }

  protected override _init(): void {
    this.$btnTxt = this.$trigger.querySelector(".btn-content") as HTMLSpanElement;

    this._getContent();
    this._initContent();
    this._initBtn();
    this._observeClass();
  }

  // ***** FONCTIONS PRIVEES *****
  /** Permet de vérifier l'ajout ou suppression de la classe "open" pour afficher ou cacher le contenu */
  _observeClass() {
    if (this.$content) {
      new MutationObserver((mutations) => {
        const contentHasOpenClass = this.$content!.classList.contains("open");
        if (this._opened !== contentHasOpenClass) this._onBtnClick();
      }).observe(this.$content, { attributeFilter: ["class"] });
    }
  }

  /** Récupère le contenu à afficher/cacher via l'ID renseigné sur le bouton */
  _getContent() {
    const contentID = this.$trigger.dataset["ftCollapse"];
    if (contentID) {
      this._contentID = contentID;
      const $content = this.$root.querySelector("#" + contentID) as HTMLElement;
      if ($content) this.$content = $content;
      else throw new Error(`FTCollapseDirective - Le contenu précisé avec l'ID ${contentID} n'existe pas`);
    }
  }

  /** Initialise le contenu avec les bons styles pour les animations, et les attributs d'accessibilité */
  _initContent() {
    this.$hiddenElements = this._getHiddenElements();
    this.$content?.setAttribute("style", `transition : height ${this._getAnimationDuration()}ms ease-out`);

    // Si le contenu possède la classe "open" alors il est ouvert dès l'initialisation
    if (this.$content?.classList.contains("open")) this._opened = true;
    else this.$hiddenElements[0].hidden = true;

    // Quand le bouton est après le contenu, le focus doit pouvoir être mis dessus à l'affichage
    if (this.$content && this.$content.compareDocumentPosition(this.$trigger) & Node.DOCUMENT_POSITION_FOLLOWING) {
      this._upContent = true;
      this.$hiddenElements[0].setAttribute("tabindex", "-1");
    }
  }

  /** Initialise le bouton avec l'action de click et les attributs d'accessibilité */
  _initBtn() {
    this._onBtnClick = this._onBtnClick.bind(this);
    this.$trigger.addEventListener("click", this._onBtnClick);

    if (this.$trigger.dataset["ftCollapseAlternativeText"]) {
      // Si l'option data-ft-collapse-alternative-txt est renseignée, on récupère le texte initial et le texte de l'alternative
      this._alternativeBtnTxt = this.$trigger.dataset["ftCollapseAlternativeText"] || "";
      this._initialBtnTxt = this.$btnTxt?.textContent || "";
    } else {
      // Si l'option data-ft-collapse-alternative-txt n'est pas renseignée, alors il faut l'attribut aria-controls et aria-expanded pour l'accessibilité
      this.$trigger.setAttribute("aria-controls", this._contentID);
      this.$trigger.setAttribute("aria-expanded", this._opened.toString());
    }
  }

  /** Alterne entre l'ouverture et la fermeture du dropdown */
  _toggle() {
    if (!this.$content) return;

    // On verrouille le toggle tant que l'animation n'est pas terminée
    this._animationInProcess = true;
    this.$content.classList.add("ds-collapse-opening");
    this._opened = !this._opened;

    const currentHeight = this.$content.getBoundingClientRect().height;

    // On inverse l'état caché pour calculer la hauteur cible et mettre la bonne durée d'animation
    this._setHiddenElements(!this._opened);
    const newHeight = this.$content.getBoundingClientRect().height;
    this.$content.style.overflow = "hidden";

    // On rétabli l'état caché actuel et on applique la hauteur actuelle en style
    this._setHiddenElements(this._opened);
    this.$content.style.height = `${currentHeight}px`;

    let handledHiddenElements = false;
    // Pour que l'animation fonctionne, il faut ruser avec un faux settimeout
    // laissant le temps au navigateur de prendre en compte le changement de hauteur
    setTimeout(() => {
      // On applique la hauteur cible pour déclencher l'animation
      this.$content!.style.height = `${newHeight}px`;
      // Si on est en train de déplier le collapse, on inverse l'état des élément de suite
      if (this._opened) {
        this._setHiddenElements(!this._opened);
        handledHiddenElements = true;
      }
    }, 0);

    // Pour l'animation, doit se faire au démarrage de la fermeture
    this._updateBtn();

    // On attend la fin de l'animation
    // @NOTE:
    // Idéalement, on s'appuierait sur l'élément "transitionend" avec l'option "once"
    // Mais on ne sait pas comment écrire un test qui attend cet événement.
    // On sait pas contre comment manipuler les setTimeout dans les tests :)
    setTimeout(() => {
      this._updateContent(handledHiddenElements);

      if (this._opened) {
        this.$content!.style.removeProperty("overflow");
        if (this._upContent) {
          this.$hiddenElements[0].focus();
        }
      }

      // L'animation est terminée, on déverrouille le toggle
      this._animationInProcess = false;
    }, this._getAnimationDuration() + 10);
  }

  /** Met à jour le bouton après un afficher/cacher */
  _updateBtn() {
    if (this._alternativeBtnTxt) {
      if (this.$btnTxt) this.$btnTxt.textContent = this._opened ? this._alternativeBtnTxt : this._initialBtnTxt;
      this.$trigger.classList.toggle("displayed");
    } else {
      this.$trigger.setAttribute("aria-expanded", this._opened.toString());
    }
  }

  /**
   * Met à jour le contenu après un afficher/cacher
   * @param handledHiddenElements
   */
  _updateContent(handledHiddenElements: boolean) {
    if (this.$content) {
      // On passe le style à auto pour que la prochaine mesure de la hauteur soit correcte
      this.$content!.style.removeProperty("height");
      this.$content!.classList.remove("ds-collapse-opening");

      if (this._opened) this.$content.classList.add("open");
      else this.$content.classList.remove("open");

      // Si on était sur une ouverture de collapse, on peut maintenant inverser l'état caché
      if (!handledHiddenElements) this._setHiddenElements(!this._opened);
    }
  }

  // ***** INTERACTIONS *****
  /** Au click sur le bouton, toggle l'affichage si aucune animation n'est en court */
  _onBtnClick() {
    if (!this._animationInProcess) this._toggle();
  }

  // ***** UTILS *****
  /**
   * Calcul la durée de l'animation
   * @returns Durée de l'animation
   */
  _getAnimationDuration(): number {
    // L'utilisateur veut-il une animation ?
    if (typeof globalThis.matchMedia === "function" ? globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches : true) {
      return 0;
    } else {
      return this._animationDuration;
    }
  }

  /** Récupère tous les éléments cachés dans le contenu, sinon le premier enfant du contenu, sinon lui-même */
  _getHiddenElements(): HTMLElement[] {
    if (!this.$content) return [];

    const hiddenElements = this.$content.querySelectorAll("[hidden]") as NodeListOf<HTMLElement>;
    if (hiddenElements.length) return this._filterNestedHiddenElements(Array.from(hiddenElements));
    else if (this.$content.firstElementChild) return [this.$content.firstElementChild] as HTMLElement[];
    else return [this.$content];
  }

  /**
   * Pour chaque élément avec l'attribut hidden, vérifie s'il n'est pas contenu dans un autre collapse.
   * @param $hiddenElements Tableau des éléments avec l'attribut "hidden" dans le contenu à cacher
   * @returns Tableau des éléments uniquements dans le contenu du collapse
   */
  _filterNestedHiddenElements($hiddenElements: HTMLElement[]): HTMLElement[] {
    // Récupére tous les contenus de collapse imbriqués dans le contenu de ce collapse
    let $nestedContents: HTMLElement[] = [];
    const $triggers = Array.from(this.$content!.querySelectorAll("[data-ft-collapse]")) as HTMLElement[];
    for (const trigger of $triggers) {
      const contentId = trigger.dataset["ftCollapse"];
      const content = this.$content!.querySelector("#" + contentId) as HTMLElement;
      if (content) $nestedContents.push(content);
    }

    // Filtre les éléments cachés pour exclure ceux dans les contenus imbriqués
    return $hiddenElements.filter((el) => {
      for (const nested of $nestedContents) {
        if (nested.contains(el)) return false;
      }
      return true;
    });
  }

  /**
   * Passe tous les éléments cachables à l'état caché (hide = true) ou affiché (hide=false)
   * @param hide Vrai si les éléments doivent être cachés
   */
  _setHiddenElements(hide: boolean): void {
    for (let i = 0, l = this.$hiddenElements.length; i < l; i++) {
      if (hide) this.$hiddenElements[i].hidden = true;
      else this.$hiddenElements[i].removeAttribute("hidden");
    }
  }
}

export class FTCollapseDirectiveManager extends FTDirectiveManager {
  constructor() {
    super("ft-collapse");
  }
  public override init($elem: HTMLElementWithDirective): void {
    $elem[this.directiveProperty] = new FTCollapseDirective($elem);
  }
}
export const ftCollapseDirectiveManager = new FTCollapseDirectiveManager();

const w = globalThis as any;
if (!w.ftCollapseDirectiveManager) w.ftCollapseDirectiveManager = ftCollapseDirectiveManager;
if (!w.ftCollapseDirective) w.ftCollapseDirective = FTCollapseDirective;
