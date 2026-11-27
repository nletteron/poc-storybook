import css from "./ft-breacrumb.css";

export const htmlTemplate = document.createElement("template");
htmlTemplate.innerHTML = /*html*/ `<style>${css}</style>
<nav class="breadcrumb-container" role="navigation" aria-labelledby="breadcrumb-label">
  <p id="breadcrumb-label" class="sr-only">Vous êtes ici</p>
</nav>`;
