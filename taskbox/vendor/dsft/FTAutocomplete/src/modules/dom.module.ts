import { FTAutocompleteDisplayState } from "../ft-autocomplete.model";

/**
 * Ajoute les attributs dédiés à l'autocomplétion et nécessaires à l'accessibilité
 * @param $input Champ d'autocomplétion
 * @param $resultList Liste des résultats
 */
function setInputAttributes($input: HTMLInputElement, $resultList: HTMLUListElement) {
  $input.setAttribute("autocomplete", "off");
  $input.setAttribute("autocapitalize", "off");
  $input.setAttribute("spellcheck", "false");

  $input.setAttribute("role", "combobox");
  $input.setAttribute("aria-autocomplete", "list");
  $input.setAttribute("aria-haspopup", "listbox");
  $input.setAttribute("aria-expanded", "false");
  $input.setAttribute("aria-controls", $resultList.id);
}

/**
 * Met à jour le style de la liste pour la rendre visible ou non
 * @param $formRoot Elément parent du champ, de son label et de ses boutons
 * @param $resultList Liste des résultats
 * @param displayState Propriétés dictant l'affichage de la liste
 */
function updateStyle($formRoot: HTMLElement, $resultList: HTMLUListElement, displayState: FTAutocompleteDisplayState) {
  // Permet de changer l'affichage
  $formRoot.dataset["expanded"] = String(displayState.expanded);
  $formRoot.dataset["loading"] = String(displayState.loading);
  $formRoot.dataset["position"] = String(displayState.position);

  $resultList.style.visibility = displayState.expanded ? "visible" : "hidden";
  $resultList.style.pointerEvents = displayState.expanded ? "auto" : "none";
  if (displayState.position === "below") {
    $resultList.style.removeProperty("bottom");
    $resultList.style.top = "100%";
  } else {
    $resultList.style.removeProperty("top");
    $resultList.style.bottom = "100%";
  }
}

/**
 * Permet de toujours afficher l'élément en cours de sélection au clavier
 * @param $resultList Liste des résultats
 * @param highlightedIndex Index de l'élément en surbrillance
 */
function scrollItemInView($resultList: HTMLUListElement, highlightedIndex: number) {
  const $selectedResultElement = $resultList.querySelector(`[data-index="${highlightedIndex}"]`);
  if ($selectedResultElement) $selectedResultElement.scrollIntoView({ block: "nearest" });
}

/**
 * Pour un élément, retourne tous les attributs utiles au fonctionnement de l'autocomplétion et à l'accessibilité.
 * Si l'élément est en surbrillance, l'indique comme sélectionné.
 * @param elemIndex Index de l'élément
 * @param highlightedIndex Index de l'élément en surbrillance
 * @returns Une chaîne contenant tous les attributs à mettre sur l'élément
 */
function getListItemAttributes(elemIndex: number, highlightedIndex: number): string {
  const selectedAttr = highlightedIndex === elemIndex ? " aria-selected='true'" : "";
  return `id="ft-autocomplete-item-${elemIndex}" class="autocomplete-result" role="option" data-index="${elemIndex}"${selectedAttr}`;
}

/**
 * Calculates whether element2 should be above or below element1. Always
 * places element2 below unless all of the following:
 * 1. There isn't enough visible viewport below to fit element2
 * 2. There is more room above element1 than there is below
 * 3. Placing elemen2 above 1 won't overflow window
 * @param $input Champ d'autocomplétion
 * @param $resultList Liste des résultats
 */
function getRelativePosition($input: HTMLInputElement, $resultList: HTMLUListElement) {
  const position1 = $input.getBoundingClientRect();
  const position2 = $resultList.getBoundingClientRect();

  const positionAbove =
    /* 1 */ position1.bottom + position2.height > window.innerHeight &&
    /* 2 */ window.innerHeight - position1.bottom < position1.top &&
    /* 3 */ window.pageYOffset + position1.top - position2.height > 0;

  return positionAbove ? "above" : "below";
}

/**
 * Alerte les utilisateurs de TAs du nombre de résultats trouvés pour leur recherche
 * @param input Saisie utilisateur
 * @param $alert Elément contenant le div avec role alerte
 * @param items Résultats
 */
function alertSRResultLength(input: string, $alert: HTMLDivElement, items: any[]) {
  const itemsLength = items[0] === "empty" ? 0 : items.length;

  if (input) {
    let msg;

    switch (itemsLength) {
      case 0:
        msg = `<p>Aucun résultat pour cette saisie.</p>`;
        break;

      case 1:
        msg = `<p>${itemsLength} résultat correspond à la saisie.</p>`;
        break;

      default:
        msg = `<p>${itemsLength} résultats correspondent à la saisie.</p>`;
        break;
    }
    $alert.innerHTML = msg;
  } else {
    // Vide l'alerte quand il n'y a aucune saisie utilisateur
    $alert.innerHTML = "";
  }
}

/**
 * Alerte les utilisateurs de TAs de la validation de l'élément sélectionné
 * @param $alert Elément contenant le div avec role alerte
 * @param label Label de l'élément sélectionné
 */
function alertSRItemSelected($alert: HTMLDivElement, label: string) {
  let msg = `<p>Vous avez sélectionné ${label}</p>`;
  $alert.innerHTML = msg;
}

export const AutocompleteDomModule = {
  alertSRResultLength: alertSRResultLength,
  alertSRItemSelected: alertSRItemSelected,
  getRelativePosition: getRelativePosition,
  getListItemAttributes: getListItemAttributes,
  scrollItemInView: scrollItemInView,
  setInputAttributes: setInputAttributes,
  updateStyle: updateStyle,
};
