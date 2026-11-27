import { FTDirective, FTDirectiveManager, HTMLElementWithDirective } from "@dsft/ft-directive";
import { FTFloatingPositionService } from "./services/ft-floating-position.service";
import { sanitizeHtml } from "./modules/sanitizer";
import { checkBoolean, checkEnum, generateUID } from "@dsft/ft-utils";

// Utilisation d'un template global pour des soucis de performances, les tooltips étant clonés de nombreuses fois
const ftTooltipDirectiveTemplate = document.createElement("template");
ftTooltipDirectiveTemplate.innerHTML = `<div class="tooltip" role="tooltip"><p class="tooltip-inner"></p></div>`;

export enum FTTooltipPlacement {
  Top = "top",
  Right = "right",
  Bottom = "bottom",
  Left = "left",
}

export class FTTooltipDirective extends FTDirective {
  // ***** CONSTANTES *****
  /** Attribut de gestion de l'initialisation */
  static readonly ATTRIBUTE_DIRECTIVE = "data-ft-tooltip";
  /** Attribut de gestion du positionnement */
  static readonly ATTRIBUTE_PLACEMENT = "data-ft-placement";
  /** Attribut de gestion de la vocalisation */
  static readonly ATTRIBUTE_VOCALIZE = "data-ft-vocalize";
  /** Classe CSS indiquant que le tooltip est actuellement affiché */
  static readonly CLASSNAME_SHOW = "show";
  /** Nom de la classe du composant */
  static readonly COMPONENT_NAME = "FTTooltipDirective";
  /** Préfixe de l'identifiant généré du tooltip (utilisé pour le `aria-describedby`) */
  static readonly ID_PREFIX = "ftTooltip";
  /** Sélecteur CSS de l'élément contenant le contenu du tooltip */
  static readonly SELECTOR_CONTENT = ".tooltip-inner";

  // ***** RÉFÉRENCES HTML *****
  /** Contenu du tooltip */
  $content?: HTMLElement;
  /** Tooltip */
  $tooltip?: HTMLElement;

  // ***** VARIABLES INTERNES *****
  /** Service de positionnement d'un élément flottant */
  private readonly _floatingPositionService = new FTFloatingPositionService();
  /** Identifiant unique du tooltip */
  private readonly _id: string;

  constructor($trigger: HTMLElement) {
    super($trigger);
    this._id = generateUID(FTTooltipDirective.ID_PREFIX, this.$root);
    this._init();
  }

  protected override _init(): void {
    this._setFocusableTrigger();

    this.$trigger.addEventListener("mouseenter", this._onMouseenterTrigger);
    this.$trigger.addEventListener("focus", this._onFocusTrigger);
    this.$trigger.addEventListener("blur", this._onBlurTrigger);
  }

  // ***** API *****
  /** Affiche le tooltip */
  public show() {
    this._showTooltip();
  }

  /** Masque le tooltip */
  public hide() {
    this._hideTooltip();
  }

  // ***** FONCTIONS PRIVÉES *****
  /**
   * Configure et ajoute le tooltip dans le DOM s'il n'est pas déjà créé
   * @param content Contenu du tooltip
   */
  private async _createTooltip(content: string) {
    if (!this.$tooltip) {
      const $template = ftTooltipDirectiveTemplate.content.cloneNode(true);
      this.$tooltip = $template.firstChild as HTMLElement;
      this.$tooltip.id = this._id;

      this.$content = this.$tooltip.querySelector(FTTooltipDirective.SELECTOR_CONTENT)!;
      this.$content.innerHTML = sanitizeHtml(content);

      // Support de la touche échappe
      this.$root.addEventListener("keydown", this._onEscape);

      // Ajoute le tooltip au DOM
      const rootElement = this.$root instanceof ShadowRoot ? this.$root : document.body;
      rootElement.append(this.$tooltip);
      this._manageTooltipPosition();

      // Active l'API Popover
      // Doit être effectué après le positionnement par la librairie Floating UI
      // pour éviter des conflits de calculs de position
      // La valeur "manual" est utilisée pour gérer le cas où plusieurs tooltips
      // sont affichées en même temps (exemple : focus d'un élément et survol d'un autre)
      this.$tooltip.popover = "manual";
      this.$tooltip.classList.add("fade", "show"); // animation au cas où

      // Vocalise le tooltip au lecteur d'écran si
      if (this._shouldVocalize()) this.$trigger.setAttribute("aria-describedby", this._id);
    }
  }

  /**
   * Positionne le tooltip
   * Doit être effectué après l'ajout au DOM pour que le calcul de la position soit correct avec la librairie Floating UI
   */
  private _manageTooltipPosition() {
    if (this.$tooltip) {
      const initialPlacement = this._getPlacement();
      this._floatingPositionService.enableAutoUpdate({
        referenceEl: this.$trigger,
        floatingEl: this.$tooltip,
        callbackFn: (position) => {
          if (this.$tooltip) {
            // Injecte la position du tooltip
            this.$tooltip.style.transform = `translate(${position.x}px, ${position.y}px)`;

            // Ajoute la classe correspondant au placement du tooltip
            const placementClassName = `tooltip-${position.placement}`;
            const hasPlacementClassName = this.$tooltip.classList.contains(placementClassName);

            if (!hasPlacementClassName) {
              for (let placement of Object.values(FTTooltipPlacement)) {
                this.$tooltip?.classList.remove(`tooltip-${placement}`);
              }
              this.$tooltip.classList.add(placementClassName);
            }

            // Gère la visibilité du tooltip si le déclencheur n'est plus visible à l'écran
            // Peut se produire au scroll de la fenêtre, mais aussi à l'intérieur
            // d'une zone scrollable contenant un tooltip. Sans cela, le tooltip étant
            // injecté à la fin du document, le scroll dans une zone avec overflow
            // ne masque pas le tooltip à l'écran
            // @see https://floating-ui.com/docs/hide
            const isTriggerHidden = position.middlewareData.hide?.referenceHidden;
            const tooltipVisibility = isTriggerHidden ? "hidden" : "visible";

            if (this.$tooltip.style.visibility !== tooltipVisibility) {
              this.$tooltip.style.visibility = tooltipVisibility;
            }
          }
        },
        options: {
          placement: initialPlacement,
        },
      });
    }
  }

  /** Supprime le tooltip du DOM */
  private _removeTooltip() {
    if (this.$tooltip) {
      this.$root.removeEventListener("keydown", this._onEscape);
      this.$root.removeEventListener("mouseover", this._onMouseoverRoot);
      if (this.$root instanceof ShadowRoot) this.$root.host.removeEventListener("mouseleave", this._onMouseLeave);

      this.$tooltip.remove();
      this.$tooltip = undefined;

      // Stoppe le re-calcul en continu du tooltip
      // Doit être effectué après la suppression du DOM
      this._floatingPositionService.cleanupAutoUpdate();
    }
  }

  /**
   * Retourne le contenu du tooltip
   * @returns Contenu textuel du tooltip
   */
  private _getContent(): string {
    const content = this.$trigger.getAttribute(FTTooltipDirective.ATTRIBUTE_DIRECTIVE) || "";
    return content.trim();
  }

  /**
   * Retourne la position initiale souhaitée du tooltip
   * @returns Position initiale souhaitée pour le tooltip
   */
  private _getPlacement(): FTTooltipPlacement {
    const value = this.$trigger.getAttribute(FTTooltipDirective.ATTRIBUTE_PLACEMENT) || "top";

    const placement = checkEnum(
      value,
      FTTooltipDirective.COMPONENT_NAME,
      FTTooltipDirective.ATTRIBUTE_PLACEMENT,
      Object.values(FTTooltipPlacement),
      "top",
    ) as FTTooltipPlacement;

    return placement;
  }

  /**
   * Retourne l'activation de la vocalisation au lecteur d'écran du tooltip
   * @returns Vrai si la vocalisation est activée, faux sinon
   */
  private _shouldVocalize(): boolean {
    const value = this.$trigger.getAttribute(FTTooltipDirective.ATTRIBUTE_VOCALIZE) || "true";
    const vocalize = checkBoolean(value, FTTooltipDirective.COMPONENT_NAME, FTTooltipDirective.ATTRIBUTE_VOCALIZE, true);
    return vocalize;
  }

  /** Affiche le tooltip */
  private async _showTooltip() {
    const content = this._getContent(); // Récupère le contenu qui a pu changer entre temps
    if (content) {
      await this._createTooltip(content);
      if (!this._isShown()) this.$tooltip?.showPopover();
    }
  }

  /** Masque le tooltip */
  private _hideTooltip() {
    if (this.$tooltip) {
      this.$tooltip.classList.remove("show");

      if (this._isShown()) this.$tooltip?.hidePopover();
      this._removeTooltip();

      const vocalize = this._shouldVocalize();
      if (vocalize) this.$trigger.removeAttribute("aria-describedby");
    }
  }

  /**
   * Détermine si le tooltip est affiché
   * @returns Vrai si le tooltip est affiché, faux sinon
   */
  private _isShown(): boolean {
    if (this.$tooltip) {
      try {
        return this.$tooltip.matches(":popover-open");
      } catch (e) {
        console.warn(`${FTTooltipDirective.COMPONENT_NAME} - Le navigateur est trop ancien et ne supporte pas l'API Popover`, e);
        return this.$tooltip?.classList.contains("show");
      }
    } else {
      return false;
    }
  }

  /***** INTERACTIONS *****/
  /** Au survol du déclencheur, affiche le tooltip. */
  _onMouseenterTrigger = () => {
    this._showTooltip();
    this.$root.addEventListener("mouseover", this._onMouseoverRoot);
    if (this.$root instanceof ShadowRoot) this.$root.host.addEventListener("mouseleave", this._onMouseLeave);
  };

  /**
   * Dans un ShadowRoot où le seul élément existant est le trigger (cas de TableSort) alors c'est la sortie du shadowRoot qui permet la fermeture
   * On ferme le tooltip quand :
   *  - le focus n'est pas sur le trigger
   * @param event Evènement de la souris
   */
  _onMouseLeave = (event: Event) => {
    if (!this._hasFocus(this.$trigger)) {
      this._hideTooltip();
    }
  };

  /**
   * Quand le tooltip est ouvert, on tracke les mouvements de la souris pour savoir si le survol est dans le tooltip ou son trigger.
   * On ferme le tooltip quand :
   *  - la souris ne survole pas le tooltip
   *  - la souris ne survole pas le trigger
   *  - le focus n'est pas sur le trigger
   * @param event Evènement de la souris
   */
  _onMouseoverRoot = (event: Event) => {
    const target = event.target! as Node;
    if (!this.$tooltip?.contains(target) && !this.$trigger?.contains(target) && !this._hasFocus(this.$trigger)) {
      this._hideTooltip();
    }
  };

  /** Au focus du déclencheur, affiche le tooltip */
  _onFocusTrigger = () => {
    this._showTooltip();
  };

  /** A la perte du focus du déclencheur, masque le tooltip */
  _onBlurTrigger = () => {
    this._hideTooltip();
  };

  /**
   * A la pression de la touche "Echap", masque le tooltip
   *
   * @param event Evènement envoyé lors de l'appui sur une touche du clavier
   */
  _onEscape = (event: Event) => {
    if ((event as KeyboardEvent).key === "Escape") this._hideTooltip();
  };

  // ***** UTILS *****
  /** Vérifie que le trigger peut avoir le focus, sinon ajoute le nécessaire pour le rendre focusable */
  private _setFocusableTrigger() {
    const nativeFocusableHtmlElements = ["A", "BUTTON", "DETAILS", "INPUT", "SELECT", "TEXTAREA", "SUMMARY", "IFRAME"];
    const isFocusable = nativeFocusableHtmlElements.includes(this.$trigger.tagName) || this.$trigger.tabIndex >= 0 || this.$trigger.isContentEditable;

    if (!isFocusable) this.$trigger.setAttribute("tabindex", "0");
  }

  /**
   * Détermine si un élément HTML a le focus
   * @param $element Elément HTML à vérifier
   * @returns Vrai si l'élément a le focus, faux sinon
   */
  private _hasFocus($element: HTMLElement): boolean {
    return this.$root.activeElement === $element;
  }
}

export class FTTooltipDirectiveManager extends FTDirectiveManager {
  constructor() {
    super("ft-tooltip");
  }
  public override init($elem: HTMLElementWithDirective): void {
    $elem[this.directiveProperty] = new FTTooltipDirective($elem);
  }
}
export const ftTooltipDirectiveManager = new FTTooltipDirectiveManager();

const w = globalThis as any;
if (!w.ftTooltipDirectiveManager) w.ftTooltipDirectiveManager = ftTooltipDirectiveManager;
if (!w.ftTooltipDirective) w.ftTooltipDirective = FTTooltipDirective;
