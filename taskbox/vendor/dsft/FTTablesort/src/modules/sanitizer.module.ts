/** Balises inline autorisées dans le label. */
const ALLOWED_TAGS = new Set(["b", "br", "em", "i", "mark", "small", "span", "strong", "sub", "sup", "u"]);

/** Balises explicitement interdites avec suppression complète de leur sous-arbre. */
const BLOCKED_TAGS = new Set(["iframe", "object", "embed", "script", "style", "svg", "math", "template"]);

/**
 * Nettoie une chaîne HTML en ne conservant qu'un sous-ensemble de balises inline sûres.
 * Les attributs sont supprimés et les balises non autorisées sont remplacées par leur contenu texte/HTML autorisé.
 *
 * @param unsafeHtml Chaîne HTML à nettoyer
 * @returns Chaîne HTML nettoyée
 */
export default function sanitizeHtml(unsafeHtml: string): string {
  if (!unsafeHtml.length) return unsafeHtml;

  const domParser = new globalThis.DOMParser();
  const createdDocument = domParser.parseFromString(unsafeHtml, "text/html");
  const container = document.createElement("div");

  Array.from(createdDocument.body.childNodes)
    .flatMap((node) => sanitizeNode(node))
    .forEach((node) => container.appendChild(node));

  return container.innerHTML;
}

/**
 * Nettoie récursivement un noeud HTML.
 *
 * @param node Noeud à nettoyer
 * @returns Liste de noeuds nettoyés à réinjecter dans le DOM
 */
function sanitizeNode(node: Node): Node[] {
  if (node.nodeType === Node.TEXT_NODE) {
    return [document.createTextNode(node.textContent ?? "")];
  }

  if (node.nodeType !== Node.ELEMENT_NODE) {
    return [];
  }

  const element = node as HTMLElement;
  const tagName = element.tagName.toLowerCase();

  if (BLOCKED_TAGS.has(tagName)) {
    return [];
  }

  const children = Array.from(element.childNodes).flatMap((child) => sanitizeNode(child));

  if (!ALLOWED_TAGS.has(tagName)) {
    return children;
  }

  const cleanElement = document.createElement(tagName);
  children.forEach((child) => cleanElement.appendChild(child));
  return [cleanElement];
}
