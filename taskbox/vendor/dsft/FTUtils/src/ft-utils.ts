// *** Fonctions de parsing ***
/**
 * Convertit une chaîne en nombre (reçue par un attribut / propriété)
 * Si la conversion échoue, un message est affiché dans la console et une valeur par défaut est retournée
 * @param value Valeur à parser
 * @param name Nom du bcomposant
 * @param attributeName Nom de l'attribut recevant la valeur
 * @param fallback Valeur de fallback
 * @returns La valeur parsée ou le fallback
 */
export function checkInt(value: unknown, name: string, attributeName: string, fallback: number): number {
  const str = String(value);
  const parsedValue = Number.parseInt(str, 10);
  if (Number.isNaN(parsedValue)) {
    warn(name, `La valeur "${str}" passée à l'attribut "${attributeName}" n'est pas un nombre, utilisation de la valeur par défaut "${fallback}".`);
    return fallback;
  }
  return parsedValue;
}

/**
 * Convertit une chaîne en booléen (reçue par un attribut / propriété)
 * Si la conversion échoue, un message est affiché dans la console et une valeur par défaut est retournée
 * @param value Valeur à parser
 * @param name Nom du composant
 * @param attributeName Nom de l'attribut recevant la valeur
 * @param fallback Valeur de fallback
 * @returns La valeur parsée ou le fallback
 */
export function checkBoolean(value: unknown, name: string, attributeName: string, fallback: boolean): boolean {
  const str = String(value);
  if (str !== "true" && str !== "false") {
    warn(name, `La valeur "${str}" passée à l'attribut "${attributeName}" n'est pas un booléen, utilisation de la valeur par défaut "${fallback}".`);
    return fallback;
  }
  return str === "true";
}

/**
 * Convertit une chaîne en enum (reçue par un attribut / propriété)
 * Si la valeur n'est pas trouvée dans l'enum, un message est affiché dans la console et une valeur par défaut est retournée
 * @param value Valeur à parser
 * @param name Nom du composant
 * @param attributeName Nom de l'attribut recevant la valeur
 * @param enumValues Valeurs de l'enum
 * @param fallback Valeur de fallback
 */
export function checkEnum<T>(value: unknown, name: string, attributeName: string, keys: string[], fallback: keyof T) {
  const str = String(value);
  if (!keys.includes(str)) {
    // Filtre les clés de l'enum qui ne sont pas des nombres
    warn(
      name,
      `La valeur "${str}" passée à l'attribut "${attributeName}" n'est pas valide, utilisation de la valeur par défaut "${String(fallback)}" (valeurs disponibles : ${keys.join(", ")}).`,
    );
    return fallback;
  }
  return str as keyof T;
}

/**
 * Convertit une chaîne en objet JSON (reçue par un attribut / propriété)
 * Si la valeur n'est pas un JSON valide, un message est affiché dans la console et une valeur par défaut est retournée
 * @param value Valeur à parser
 * @param name Nom du composant
 * @param attributeName Nom de l'attribut recevant la valeur
 * @param fallback Valeur de fallback
 * @returns La valeur parsée ou le fallback
 */
export function checkJSON(value: unknown, name: string, attributeName: string, fallback: any): any {
  if (typeof value === "object") return value;

  const str = String(value);
  try {
    return JSON.parse(str);
  } catch (error: any) {
    warn(
      name,
      `La valeur "${str}" passée à l'attribut "${attributeName}" n'est pas valide, utilisation de la valeur par défaut "${fallback}". Pensez à utiliser la fonction JSON.stringify() avant de passer la valeur.`,
      error,
    );
    return fallback;
  }
}

/**
 * A partir d'une chaîne avec des tirets, retourne une nouvelle chaîne en camelCase (ex: ft-tooltip-directive > ftTooltipDirective)
 * @param str Chaîne à modifier
 * @returns Chaîne en camelCase
 */
export function toCamelCase(str: string): string {
  return str.replaceAll(/-([a-z])/g, (m, w) => {
    return w.toUpperCase();
  });
}

// ***** Fonctions génériques *****
/**
 * Génère un identifiant unique dans le contexte de la racine
 * @param prefix Préfixe de l'identifiant
 * @param $root Racine du contexte
 * @returns Identifiant généré
 */
export function generateUID(prefix: string, $root: Document | ShadowRoot = document): string {
  do {
    prefix += Math.floor(Math.random() * 1_000_000);
  } while ($root.querySelector("#" + prefix));
  return prefix;
}

/**
 * Affiche un warning formatté dans la console avec le nom de l'élément d'où vient le warning
 * @param name Nom de l'élément d'où vient le warning
 * @param message Message
 * @param error Stack d'erreur supplémentaire
 */
export function warn(name: string, message: string, error?: Error) {
  if (error) console.warn(`${name} - ${message}`, error);
  else console.warn(`${name} - ${message}`);
}

/**
 * Affiche une erreur formattée dans la console avec le nom de l'élément d'où vient l'erreur
 * @param name Nom de l'élément d'où vient l'erreur
 * @param message Message
 * @param error Stack d'erreur supplémentaire
 */
export function error(name: string, message: string, error?: Error) {
  if (error) console.error(`${name} - ${message}`, error);
  else console.error(`${name} - ${message}`);
}

/**
 * Permet d'indiquer qu'une fonctionnalité est devenue obsolète, et par quoi la remplacer.
 * @param name Nom du webcomposant / de la directive affectée
 * @param deprecated Fonctionnalité devenue obsolète
 * @param replacement Par quoi remplacer la fonctionnalité
 * @param startDate Date de démarrage de l'obsolescence
 */
export function deprecate(name: string, deprecated: string, replacement: string, startDate: Date) {
  /** Date à partir de laquelle on affiche une erreur en console plutôt qu'un warning */
  const errorDate = new Date(startDate);
  errorDate.setMonth(startDate.getMonth() + 3);

  const finalMessage = `La fonctionnalité suivante n'est plus recommandée : ${deprecated}.
  Merci de modifier comme ceci : ${replacement}.
  Si nécessaire, contactez l'équipe DSFT (designsystem@francetravail.fr) pour plus d'informations.`;

  let dynatraceType;
  // Pendant 3 mois : warnings dans la console + logs dynatrace
  if (new Date() < errorDate) {
    warn(name, finalMessage);
    dynatraceType = "deprecated_warning";

    // A partir de 6 mois : alerts dans la console + logs dynatrace
  } else {
    error(name, finalMessage);
    dynatraceType = "deprecated_error";
  }

  (globalThis as any)["dynatrace"]?.sendEvent({
    duration: 50,
    "event_properties.webcomponent": name,
    "event_properties.url": globalThis.location.href,
    "event_properties.type": dynatraceType,
  });
}

// ***** Parcours du DOM *****
/**
 * Parcours l'arbre du DOM vers le haut pour trouver si un élément est contenu dans un autre élément. Traverse les ShadowRoot.
 * Note: ne fonctionne pas pour les slots
 * @param $element Elément à chercher
 * @param $container Conteneur dans lequel on souhaite savoir si l'élément existe
 * @returns Vrai si l'élément est dans le conteneur, faux sinon
 */
export function isInContainer($element: Element, $container: Node): boolean {
  if ($container.contains($element)) return true;

  const $root = $element.getRootNode();
  if ($root === document) return false;
  else {
    const $host = ($root as ShadowRoot).host;
    if ($host) return isInContainer($host, $container);
    else return true; // Cas très spécifique d'un élément qui a été supprimé entre temps du DOM
  }
}

/**
 * Vérifie si le focus est dans un conteneur spécifique
 * @param $container Conteneur dans lequel on souhaite savoir si le focus est actif
 * @returns Vrai si le focus est dans le conteneur, faux sinon
 */
export function isFocusInContainer($container: Node): boolean {
  const $root = $container.getRootNode() as any as Document | ShadowRoot;
  const activeElement = $root.activeElement;
  return activeElement ? isInContainer(activeElement, $container) : false;
}

/**
 * Test si un élément est dans un des contenus slotté d'un ShadowRoot
 * @param $element Elément à chercher
 * @param $container Elément contenant les slots dans lesquels chercher l'élément
 * @returns Vrai si l'élément est dans un des slots du conteneur, faux sinon
 */
export function isInSlot($element: Element, $container: ShadowRoot | Element): boolean {
  const $slots = $container.querySelectorAll("slot");
  if (!$slots.length) return false;
  for (const $slot of $slots) {
    for (const elem of $slot.assignedElements()) {
      if (elem.contains($element)) return true;
    }
  }
  return false;
}

/**
 * Vérifie si le focus est dans la racine du contenu slotté d'un ShadowRoot.
 * On récupère le premier slot disponible, on prend la racine du premier élément assigné à ce slot, et on vérifie si le focus est dans cette racine.
 * Note : s'il existe plusieurs slots, la racine est identique à tous les slots.
 *
 * @param $container Elément contenant un slot dans lequel on souhaite savoir si le focus est actif
 * @returns Vrai si le focus est dans la racine du contenu slotté, faux sinon
 */
export function isFocusInSlot($container: ShadowRoot | Element): boolean {
  const $slot = $container.querySelector("slot");
  if (!$slot) return false;

  const $root = $slot?.assignedElements()[0].getRootNode();
  const slotActiveElement = ($root as any as DocumentOrShadowRoot).activeElement;
  return slotActiveElement ? isInSlot(slotActiveElement, $container) : false;
}

/**
 * Retourne un élément à partir de son id dans un Document ou dans des ShadowRoot ouverts imbriqués.
 * @param id Identifiant de l'élément recherché
 * @param $root Racine du contexte
 * @returns Elément trouvé ou null
 */
export function getElementByIdDeep(id: string, $root: Document | ShadowRoot = document): HTMLElement | null {
  const $directMatch = $root.getElementById(id) as HTMLElement | null;
  if ($directMatch) return $directMatch;

  for (const $element of $root.querySelectorAll("*")) {
    if ($element instanceof HTMLElement && $element.shadowRoot) {
      const $nestedMatch = getElementByIdDeep(id, $element.shadowRoot);
      if ($nestedMatch) return $nestedMatch;
    }
  }

  return null;
}

// ***** Alertes et status pour les TAs *****
/**
 * Retourne ou crée un élément de notification pour les TAs.
 * Si un élément n'existe pas déjà, crée :
 * - A la fin du <body> si l'élément qui l'envoie n'est pas dans un contexte de dialog
 * - A la fin de l'élément <dialog> sinon
 * Dans une dialog ouverte, le reste du document est inerte et donc la notification dans body n'existe pas pour les lecteurs.
 * @param $element Elément à partir duquel le message doit être envoyé
 * @param type Type de la notification
 * @returns Référence vers l'élément de notification
 */
export function getNotificationContainer($element: HTMLElement, type: "alert" | "status"): HTMLElement {
  const $dialog = $element.closest("ft-dialog, ft-modal, ft-modalside") as HTMLElement;
  const id = $dialog ? `${$dialog.id}-ft-dialog-${type}` : `ft-global-${type}`;
  const $container = $dialog || document.body;

  let $notif = $container.querySelector("#" + id) as HTMLElement;
  if (!$notif) $notif = _createNotificationElement(id, $container, type);
  return $notif;
}

/**
 * Crée l'alerte
 * @param id Identifiant de l'alerte
 * @param $container Elément où insérer l'alerte
 * @param type Type de la notification
 * @returns L'alerte créée
 */
function _createNotificationElement(id: string, $container: HTMLElement, type: "alert" | "status"): HTMLElement {
  let $notif = document.createElement("div");
  $notif.id = id;
  $notif.role = type;
  $notif.classList.add("sr-only");
  $container.appendChild($notif);
  return $notif;
}

export const FTUtils = {
  checkInt,
  checkBoolean,
  checkEnum,
  checkJSON,
  toCamelCase,
  generateUID,
  warn,
  error,
  deprecate,
  isInContainer,
  isInSlot,
  isFocusInContainer,
  isFocusInSlot,
  getElementByIdDeep,
  getNotificationContainer,
};
