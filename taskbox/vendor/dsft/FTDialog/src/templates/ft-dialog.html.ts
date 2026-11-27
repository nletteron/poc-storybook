export const htmlTemplate = document.createElement("template");
htmlTemplate.innerHTML = /*html*/ `
<dialog part="dialog" aria-labelledby="ftmodal-heading" aria-modal="true" role="dialog" inert>
  <div class="modal-dialog" role="document">
    <div class="modal-content">

      <header part="header" class="modal-header">
        <slot name="header">
          <h1 part="title" class="modal-title" id="ftmodal-heading">
            <slot name="title">Titre de la modale</slot>
          </h1>

          <button
            id="ftmodal-cross"
            type="button"
            class="btn btn-tertiary light close btn-ratio-square"
            data-dismiss="dialog"
            aria-describedby="ftmodal-heading"
          >
            <span aria-hidden="true" class="icon icon-close"></span>
            <span class="btn-content sr-only">Fermer la modale</span>
          </button>
        </slot>
      </header>

        <div part="body" class="modal-body">
            <slot></slot>
        </div>

        <footer part="footer" class="modal-footer">
            <slot name="footer"></slot>
        </footer>
    </div>
  </div>
</dialog>`;
