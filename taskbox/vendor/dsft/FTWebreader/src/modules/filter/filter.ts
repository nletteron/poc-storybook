/**
 * Injecte du CSS pour permettre la sélection de texte dans les boutons
 * Exemeple le button FT-collapse
 */
function injectButtonTextSelectionStyles(): void {
  if (!document.getElementById("ft-reader-button-select-style")) {
    const style = document.createElement("style");
    style.id = "ft-reader-button-select-style";
    style.textContent = `
      button, button * {
        user-select: text !important;
        -webkit-user-select: text !important;
        -moz-user-select: text !important;
      }
    `;
    document.head.appendChild(style);
  }
}

// Injecte les styles au chargement du module
injectButtonTextSelectionStyles();

/**
 * Vérifie si un élément est à l'intérieur d'un élément ft-collapse replié (GÉNÉRIQUE)
 */
export function filterFtCollapse(parent: HTMLElement): boolean {
  const collapseContent = parent.closest('[id^="ft-collapse-"]');
  if (!collapseContent) return false;

  const collapseId = collapseContent.id;
  const controlButton = document.querySelector<HTMLButtonElement>(`button[aria-controls="${collapseId}"]`);

  if (controlButton) {
    const isExpanded = controlButton.getAttribute("aria-expanded") === "true";
    return !isExpanded;
  }

  return false;
}

/**
 * Vérifie si l'élément a la classe sr-only (GÉNÉRIQUE)
 */
export function filterSrOnly(parent: HTMLElement): boolean {
  return parent.classList.contains("sr-only") || parent.closest(".sr-only") !== null;
}

/**
 * Vérifie si l'élément est masqué via les styles CSS (GÉNÉRIQUE)
 */
export function filterCssHidden(parent: HTMLElement): boolean {
  const style = window.getComputedStyle(parent);
  if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") return true;
  return false;
}

/**
 * Vérifie si l'élément a aria-hidden="true" (GÉNÉRIQUE)
 */
export function filterAriaHidden(parent: HTMLElement): boolean {
  return parent.closest('[aria-hidden="true"]') !== null;
}

/**
 * Vérifie si l'élément est dans un dropdown fermé (aria-expanded="false") (GÉNÉRIQUE)
 */
export function filterDropdownClosed(parent: HTMLElement): boolean {
  // Vérifier si l'élément est dans un dropdown menu
  const dropdownMenu = parent.closest(".dropdown-menu");
  if (!dropdownMenu) return false;

  const dropdownId = dropdownMenu.id;
  if (!dropdownId) return false;

  // Chercher le bouton qui contrôle ce dropdown
  const controlButton =
    document.querySelector<HTMLButtonElement>(`button[data-ft-dropdown="${dropdownId}"]`) ||
    document.querySelector<HTMLButtonElement>(`button[aria-controls="${dropdownId}"]`) ||
    document.querySelector<HTMLButtonElement>(`[data-toggle="dropdown"][aria-controls="${dropdownId}"]`);

  if (controlButton) {
    const isExpanded = controlButton.getAttribute("aria-expanded") === "true";
    return !isExpanded; // Rejeter si le dropdown est fermé
  }

  return false;
}

/**
 * Filtre pour ft-alert dans le contexte des boutons radio (GÉNÉRIQUE)
 * Rejette les alertes des boutons radio non cochés
 * https://candidat-r.ft-qvr.fr/inscription-en-ligne/ma-situation
 */
export function filterFtAlertRadio(parent: HTMLElement): boolean {
  const alertElement = parent.closest("ft-alert");
  if (!alertElement) return false;

  const radioContainer = alertElement.closest(".form-check");
  if (!radioContainer) return false;

  const radioInput = radioContainer.querySelector<HTMLInputElement>('input[type="radio"]');
  return !radioInput?.checked;
}

/**
 * Vérifie si l'élément est dans un élément de navigation ou de structure non-contenu
 */
export function filterNavigation(parent: HTMLElement): boolean {
  const navRoles = ["navigation", "banner", "complementary", "contentinfo", "search"];
  const navSelectors =
    'nav, aside, .navbar, .nav, .breadcrumb, .pagination, .menu, .sidebar, .toolbar, [role="menubar"], .helpers, .share, .btn-share, .dropdown-favoris, .container.block-action';

  // Check if inside a nav-like element
  if (parent.closest(navSelectors)) return true;

  // Check ARIA roles on ancestors
  let el: HTMLElement | null = parent;
  while (el) {
    const role = el.getAttribute("role");
    if (role && navRoles.includes(role)) return true;
    el = el.parentElement;
  }

  return false;
}

/**
 * Vérifie si l'élément est dans un contenu collapse fermé (data-toggle="collapse")
 * Couvre Bootstrap collapse, article-disclosure, et tout pattern utilisant aria-controls.
 */
export function filterGenericCollapse(parent: HTMLElement): boolean {
  // Chercher un ancêtre qui est un conteneur collapse (a un id et la classe .collapse ou id article-block-*)
  const collapseContainer = parent.closest('.collapse, [id^="article-block-"]');
  if (!collapseContainer) return false;

  const containerId = collapseContainer.id;
  if (!containerId) return false;

  // Chercher le bouton qui contrôle ce conteneur via aria-controls ou data-target
  const controlButton =
    document.querySelector<HTMLButtonElement>(`[aria-controls="${containerId}"]`) ||
    document.querySelector<HTMLButtonElement>(`[data-target="#${containerId}"]`);

  if (controlButton) {
    const isExpanded = controlButton.getAttribute("aria-expanded") === "true";
    return !isExpanded; // Rejeter si fermé
  }

  // Si pas de bouton trouvé, vérifier la classe .collapse sans .show/.in (Bootstrap fermé)
  if (
    collapseContainer.classList.contains("collapse") &&
    !collapseContainer.classList.contains("show") &&
    !collapseContainer.classList.contains("in")
  ) {
    return true;
  }

  return false;
}

/**
 * Filtre pour les éléments dans des conteneurs aria-live cachés
 */
export function filterAriaLiveHidden(parent: HTMLElement): boolean {
  const ariaLiveContainer = parent.closest("[aria-live]") as HTMLElement;
  if (!ariaLiveContainer) return false;

  const style = ariaLiveContainer.style;
  return style.display === "none";
}

/**
 * Détermine si un nœud doit être rejeté en fonction de la visibilité et du contexte
 */
export function shouldRejectNode(parent: HTMLElement): boolean {
  // Applique tous les filtres
  if (filterFtCollapse(parent)) return true;
  if (filterSrOnly(parent)) return true;
  if (filterCssHidden(parent)) return true;
  if (filterAriaHidden(parent)) return true;
  if (filterAriaLiveHidden(parent)) return true;
  if (filterFtAlertRadio(parent)) return true;
  if (filterDropdownClosed(parent)) return true;
  if (filterNavigation(parent)) return true;
  if (filterGenericCollapse(parent)) return true;

  return false;
}

/**
 * Récupère tous les nœuds de texte visibles d'un élément racine
 */
export function getVisibleTextNodes(root: HTMLElement): Text[] {
  const walker: TreeWalker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node: Node): number {
      if (!(node instanceof Text)) return NodeFilter.FILTER_REJECT;

      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;

      if (shouldRejectNode(parent)) return NodeFilter.FILTER_REJECT;
      if (!node.textContent?.trim()) return NodeFilter.FILTER_REJECT;

      return NodeFilter.FILTER_ACCEPT;
    },
  });

  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  return nodes;
}

/**
 * Filtre les éléments qui sont des descendants d'autres éléments de la liste
 */
export function filterDescendants(elements: HTMLElement[]): HTMLElement[] {
  return elements.filter((el) => !elements.some((other) => other !== el && other.contains(el)));
}

/**
 * Récupère tous les éléments lisibles de l'élément principal
 */
export function getReadableElements(main: HTMLElement): HTMLElement[] {
  const allElements = Array.from(main.querySelectorAll<HTMLElement>("a, button, stepper-item-label, label, p, li, h1, h2, h3, h4")).filter((el) => {
    // Appliquer les mêmes filtres de visibilité qu'aux text nodes
    if (shouldRejectNode(el)) return false;
    // Exclure les éléments à l'intérieur d'un tableau (lus séparément via getReadableTableText)
    if (el.closest("table")) return false;
    return el.textContent?.trim();
  });

  // Filtre seulement les descendants (pas de filtre de doublons)
  return filterDescendants(allElements);
}

/**
 * Convertit un tableau HTML en texte structuré lisible.
 * Chaque ligne de données est lue comme "en-tête: valeur, en-tête: valeur."
 */
export function getReadableTableText(table: HTMLTableElement): string {
  if (shouldRejectNode(table)) return "";

  const rows = Array.from(table.querySelectorAll("tr"));
  if (rows.length === 0) return "";

  // Extraire les en-têtes depuis la première ligne (th) ou les th du thead
  const headers: string[] = [];
  const headerRow = table.querySelector("thead tr") || rows[0];
  const headerCells = headerRow.querySelectorAll("th");

  if (headerCells.length > 0) {
    headerCells.forEach((th) => {
      headers.push(th.textContent?.trim().replace(/\s+/g, " ") || "");
    });
  }

  const result: string[] = [];
  const caption = table.querySelector("caption")?.textContent?.trim();
  if (caption && caption !== "\u00a0") {
    result.push(`Tableau: ${caption}.`);
  } else {
    result.push("Tableau.");
  }

  // Lire les lignes de données
  for (const row of rows) {
    // Sauter la ligne d'en-tête
    if (row === headerRow && headerCells.length > 0) continue;

    const cells = row.querySelectorAll("td, th");
    if (cells.length === 0) continue;

    const parts: string[] = [];
    cells.forEach((cell, index) => {
      const cellText = cell.textContent?.trim().replace(/\s+/g, " ") || "";
      if (!cellText) return;

      if (headers.length > 0 && headers[index]) {
        parts.push(`${headers[index]}: ${cellText}`);
      } else {
        parts.push(cellText);
      }
    });

    if (parts.length > 0) {
      result.push(parts.join(", ") + ".");
    }
  }

  return result.join(" ");
}

/**
 * Récupère tous les tableaux visibles dans un conteneur
 */
export function getVisibleTables(root: HTMLElement): HTMLTableElement[] {
  return Array.from(root.querySelectorAll<HTMLTableElement>("table")).filter((table) => !shouldRejectNode(table));
}
