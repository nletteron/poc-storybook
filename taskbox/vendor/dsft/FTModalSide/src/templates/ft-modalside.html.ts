import css from "./ft-modalside.css";

export const htmlTemplate = document.createElement("template");
htmlTemplate.innerHTML = /*html*/ `<style>${css}</style>
<dialog part="dialog" aria-labelledby="ftmodal-heading" class="modal-side" aria-modal="true" role="dialog" inert>
  <div class="modal-dialog modal-dialog-scrollable">
    <div class="modal-content">
        <header part="header" class="modal-header">
            <div part="header-left" class="modal-header-left repel">
                <slot name="header-left"></slot>
                <button part="close_button" id="ftmodal-dismiss" type="button" class="btn btn-tertiary light btn-ratio-square" data-dismiss="modal">
                    <span aria-hidden="true" class="icon icon-close"></span>
                    <span class="btn-content sr-only">Fermer la modale <span class="modal-title">Titre de la modale</span></span>
                </button>
            </div>
            <div part="header-right" class="modal-header-right">
                <h1 part="title" class="modal-title" id="ftmodal-heading">Titre de la modale</h1>
                <slot name="header-right"></slot>
            </div>
        </header>

        <div part="body" class="modal-body">
            <slot></slot>
        </div>

        <footer part="footer" class="modal-footer" hidden>
            <slot name="footer"></slot>
        </footer>
    </div>
  </div>
</dialog>
`;
