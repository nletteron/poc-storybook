/**
 * Copyright (c) 2021 Floating UI contributors
 * Licensed under the MIT Licence
 */

import { autoUpdate, computePosition, flip, hide, offset, shift, type ComputePositionConfig, type ComputePositionReturn } from "@floating-ui/dom";

interface FTGetPositionParams {
  referenceEl: HTMLElement;
  floatingEl: HTMLElement;
  options?: Partial<ComputePositionConfig>;
}

type FTGetPositionReturn = Pick<ComputePositionReturn, "middlewareData" | "placement" | "x" | "y">;

interface FTEnableAutoUpdateParams extends FTGetPositionParams {
  callbackFn: (position: FTGetPositionReturn) => void;
}

export class FTFloatingPositionService {
  #cleanupAutoUpdateFn: (() => void) | null = null;

  /**
   * Calcule la position d'un élément flottant par rapport à un élément de référence
   * (exemple : dropdown, popover, tooltip, etc.)
   *
   * @param referenceEl Elément depuis lequel calculer la position
   * @param floatingEl Elément sur lequel appliquer la position
   * @param options Options de calcul de la position (@see https://floating-ui.com/docs/computePosition#options)
   */
  public async getPosition({ referenceEl, floatingEl, options }: FTGetPositionParams): Promise<FTGetPositionReturn> {
    const { middlewareData, placement, x, y } = await computePosition(referenceEl, floatingEl, {
      middleware: [offset(4), flip(), shift({ padding: 6 }), hide()],
      placement: "top",
      strategy: "absolute",
      ...options,
    });

    return { middlewareData, placement, x: this._roundByDPR(x), y: this._roundByDPR(y) };
  }

  /**
   * Re-calcule en continu la position d'un élément flottant par rapport
   * à un élément de référence (resize, scroll, animation, etc.)
   *
   * **IMPORTANT** : doit uniquement être appelé après l'ouverture d'un élément flottant
   * ou après l'ajout au DOM (@see https://floating-ui.com/docs/autoUpdate#usage)
   *
   * @param referenceEl Elément depuis lequel le re-calcul de la position est effectué
   * @param floatingEl Elément sur lequel appliqué le re-calcul de la position
   * @param callbackFn Fonction à exécuter à chaque re-calcul de la position (reçoit en paramètre la nouvelle position calculée)
   * @param options Options de calcul de la position (@see https://floating-ui.com/docs/computePosition#options)
   */
  public enableAutoUpdate({ referenceEl, floatingEl, callbackFn, options }: FTEnableAutoUpdateParams) {
    this.#cleanupAutoUpdateFn = autoUpdate(referenceEl, floatingEl, async () => {
      const position = await this.getPosition({ referenceEl, floatingEl, options });

      callbackFn(position);
    });
  }

  /**
   * Stoppe le re-calcul en continu de la position d'un élément flottant
   *
   * **IMPORTANT** : doit obligatoirement être appelé après la suppression du DOM d'un
   * élément flottant (@see https://floating-ui.com/docs/autoUpdate#usage)
   */
  public cleanupAutoUpdate() {
    if (!this.#cleanupAutoUpdateFn) return;

    this.#cleanupAutoUpdateFn();
    this.#cleanupAutoUpdateFn = null;
  }

  /**
   * Arrondit une valeur suivant le ratio de résolution d'un périphérique (`devicePixelRatio`)
   *
   * Si un élément flottant est positionné avec la propriété `transform` (ce qui
   * active l'accélération matérielle), il faut arrondir les valeurs à décimales
   * pour éviter un affichage flou (@see https://floating-ui.com/docs/misc#subpixel-and-accelerated-positioning)
   *
   * @param value Valeur à arrondir
   */
  private _roundByDPR(value: number) {
    const dpr = window.devicePixelRatio || 1;

    return Math.round(value * dpr) / dpr;
  }
}
