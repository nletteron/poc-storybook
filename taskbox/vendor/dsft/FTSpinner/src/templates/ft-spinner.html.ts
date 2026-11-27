export const htmlTemplate = document.createElement("template");
htmlTemplate.innerHTML = /*html*/ `
<svg class="spinner spinner-default" viewBox="25 25 50 50" aria-hidden="true" focusable="false">
    <circle class="spinner-path" cx="50" cy="50" r="20" fill="none" stroke-width="4" stroke-miterlimit="10"></circle>
</svg>
<div role="alert" class="sr-only"></div>`;
