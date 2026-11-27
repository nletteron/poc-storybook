import css from "./ft-modal.css";

export const htmlTemplate = document.createElement("template");
htmlTemplate.innerHTML = /*html*/ `<style>${css}</style>
<dialog aria-labelledby="ftmodal-heading" part="dialog" role="dialog" aria-modal="true">
  <div id="ftmodal" class="modal-dialog" role="document">
    <div class="modal-content">
      <div part="header" class="modal-header">
        <h1 class="modal-title" id="ftmodal-heading"><slot name="title">Titre de la modale</slot></h1>
        <button
          id="ftmodal-cross"
          type="button"
          class="btn btn-tertiary light close btn-ratio-square"
          data-dismiss="modal"
          aria-describedby="ftmodal-heading"
          part="close_button"
        >
          <span aria-hidden="true" class="icon icon-close"></span>
          <span class="btn-content sr-only">Fermer la modale</span>
        </button>
      </div>

      <div part="body" class="modal-body">
        <slot></slot>
      </div>

      <div part="footer" class="modal-footer">
        <button type="button" data-dismiss="modal" id="ftmodal-close" class="btn btn-secondary" aria-describedby="ftmodal-heading">
          <span class="btn-content">Fermer<span class="sr-only">&nbsp;la modale</span></span>
        </button>
        <button type="button" id="ftmodal-accept" data-accept="modal" class="btn btn-primary">
          <span class="btn-content">Valider</span>
        </button>
      </div>
    </div>
  </div>
</dialog>
`;
