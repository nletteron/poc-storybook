export const mainTemplate = document.createElement("template");
mainTemplate.innerHTML = /*html*/ `<div id="alert" role="alert" class="sr-only"></div>`;

export const insertedTemplate = document.createElement("template");
insertedTemplate.innerHTML = /*html*/ `
<ul id="autocomplete-list"
  class="autocomplete-result-list"
  role="listbox"
  style="position: absolute; z-index: 1; width: 100%;">
</ul>
<button
  class="btn btn-tertiary light btn-ratio-square btn-sm"
  type="button"
  data-ft-tooltip="Réinitialiser"
  data-ft-vocalize="false"
>
  <span aria-hidden="true" class="icon icon-close"></span>
  <span class="sr-only">Réinitialiser le champ</span>
</button>
<p class="sr-only">(saisissez au moins 1 caractère, utilisez les flèches haut et bas pour naviguer au sein de la liste de suggestions puis appuyer sur entrée pour sélectionner une option)</p>`;
