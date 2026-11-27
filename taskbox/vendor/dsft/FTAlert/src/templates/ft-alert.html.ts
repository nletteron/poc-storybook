export const htmlTemplate = document.createElement("template");
htmlTemplate.innerHTML = /*html*/ `<div class="alert" part="alert">
  <div class="alert-icon-container has-icon-top"></div>
  <div class="alert-body">
    <slot></slot>
  </div>
</div>`;
