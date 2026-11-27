import css from "./ft-stepper.css";

export const baseTemplate = document.createElement("template");
baseTemplate.innerHTML = /*html*/ `<style>${css}</style>
<nav class="stepper-nav" role="navigation" aria-labelledby="label-nav"></nav>`;
