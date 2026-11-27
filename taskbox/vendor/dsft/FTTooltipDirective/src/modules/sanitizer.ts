/**
 * --------------------------------------------------------------------------
 * Bootstrap util/sanitizer.js
 * Licensed under MIT (https://github.com/twbs/bootstrap/blob/main/LICENSE)
 * --------------------------------------------------------------------------
 */

/**
 * Nettoie une chaîne HTML de ses balises
 *
 * @param unsafeHtml Chaîne HTML à nettoyer
 * @returns Chaîne HTML nettoyée
 *
 * @see https://github.com/twbs/bootstrap/blob/main/js/src/util/sanitizer.js
 */
function sanitizeHtml(unsafeHtml: string): string {
  if (!unsafeHtml.length) return unsafeHtml;

  const domParser = new window.DOMParser();
  const createdDocument = domParser.parseFromString(unsafeHtml, "text/html");
  const elements = Array.from(createdDocument.body.querySelectorAll("*"));

  // Remplace les éléments HTML par leur contenu uniquement
  elements.forEach((element) => {
    element.replaceWith(...Array.from(element.childNodes));
  });

  return createdDocument.body.innerHTML;
}

export { sanitizeHtml };
