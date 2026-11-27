# FTDirective

## Description

FTDirective est une librairie contenant les classes de base pour pouvoir créer une directive et gérer son chargement dans la page.

La librairie est disponible via un paquet NPM :

```sh
npm i @dsft/ft-directive
```

## Paramètres et fonctionnalités

```typescript
/** Étend l'interface HTMLElement pour qu'un élément puisse avoir une directive associée */
export interface HTMLElementWithDirective extends HTMLElement {
  [key: string]: unknown;
}
export declare abstract class FTDirective {
  /** Elément HTML sur lequel est positionné la directive */
  $trigger: HTMLElement;
  /** Racine où se trouve cet élément (shadowRoot ou document) */
  $root: Node;
  /**
   * Initialisation de la directive
   * @param $trigger Elément sur lequel est positionnée la directive
   */
  protected _initParent($trigger: HTMLElement): void;
  /**
   * Pour les fonctions d'intéractions, les positionne dans le contexte de la classe.
   * Exemple : this._onHover = this._onHover.bind(this);
   */
  protected abstract _bindEventHandlers(): void;
  /** Initialise le bon fonctionnement de la directive */
  protected abstract _init(): void;
}
/** Permet de gérer le chargement de la directive dans le DOM et de repérer de nouvelles instances à initialiser */
export declare abstract class FTDirectiveManager {
  /** Nom de l'attribut de la directive */
  directiveAttribute: string;
  /** Nom de la propriété où est initialisée la directive sur un élément HTML */
  directiveProperty: string;
  /**
   * Crée un nouveau directive manager
   * @param attr Nom de l'attribut de la directive
   */
  constructor(attr: string);
  /**
   * Permet d'initialiser la directive sur un élément
   * @param $elem Elément à initialiser
   */
  abstract init($elem: HTMLElementWithDirective): void;
  /**
   * A partir d'un élément, récupère tous ses enfants et vérifie si l'élément ou ses enfants ont l'attribut de la directive
   * Si c'est le cas et qu'il n'y a pas déjà une initialisation de la directive, initialise la directive sur l'élément.
   * @param $root Elément à partir duquel on vérifie les éléments qui ont l'attribut de la directive
   */
  initAll($root: Element | Document | ShadowRoot): void;
  /**
   * Observe toutes les modifications du DOM à partir d'un noeud
   * @param $root Noeud à observer
   */
  observeNode($root: Node): void;
  /**
   * Vérifie si un élément HTML possède l'attribut de la directive et n'a pas déjà la propriété initialisée
   * @param $elem Elément à analyser
   * @returns Vrai s'il faut l'initialiser, false sinon
   */
  private _shouldBeInit;
}
```
