const html = /*html*/ `
  <button
    type="button"
    class="btn btn-table"
    part="button"
    data-ft-tooltip="">
    <span class="btn-content"></span>
    <span aria-hidden="true" class="icon"></span>
  </button>
`;

export const htmlTemplate = document.createElement("template");
htmlTemplate.innerHTML = html;
