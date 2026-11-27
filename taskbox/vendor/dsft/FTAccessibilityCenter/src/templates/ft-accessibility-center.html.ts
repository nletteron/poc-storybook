import css from "./ft-accessibility-center.css";

export const htmlTemplate = document.createElement("template");
htmlTemplate.innerHTML = /*html*/ `<style>${css}</style>
<button
  class="btn btn-tertiary light btn-ratio-square"
  id="access-btn"
  data-ft-modal-toggle="access-modal"
  type="button"
  data-ft-tooltip="Aide à la lecture"
  data-ft-vocalize="false"
  part="accessibility-center-button">
  <span aria-hidden="true" class="icon icon-accessibility" part="accessibility-center-button-icon"></span>
  <span class="btn-content sr-only" part="accessibility-center-button-content">Aide à la lecture</span>
</button>

<ft-modal
  class="ds-modal-accessibility-center"
  configuration='{"acceptBtnTxt":"Appliquer&lt;span class=&#39;sr-only&#39;&gt;&amp;nbsp;les réglages&lt;/span&gt;","closeBtnTxt":"Fermer&lt;span class=&#39;sr-only&#39;&gt;&amp;nbsp;la modale&lt;/span&gt;"}'
  id="access-modal">
  <span slot="title">Aide à la lecture</span>

  <div class="form-group form-group-webreader">
    <div class="custom-control custom-switch">
      <input
        class="custom-control-input form-switch-input"
        id="toggle-webreader"
        name="toggle-webreader"
        role="switch"
        type="checkbox"
        value="" />
      <label class="custom-control-label" for="toggle-webreader">
        Activer le lecteur vocal
      </label>
    </div>
  </div>

  <div class="form-group form-group-dyslexia">
    <div>
      <div class="custom-control custom-switch">
        <input
          class="custom-control-input form-switch-input"
          id="toggle-dyslexia-font"
          name="toggle-dyslexia-font"
          role="switch"
          type="checkbox"
          value="" />
        <label class="custom-control-label" for="toggle-dyslexia-font">
          Activer la police dyslexie
        </label>
      </div>
    </div>

    <div>
      <label class="form-label sr-only" for="select-dyslexia-font">Style de la police</label>
      <select
        class="form-control"
        id="select-dyslexia-font"
        name="select-dyslexia-font"
        data-ft-tooltip="Style de la police"
        data-ft-vocalize="false">
        <option value="OpenDyslexic-Regular">Standard</option>
        <option value="OpenDyslexic-Bold">Gras</option>
        <option value="OpenDyslexicAlta-Regular">Alta standard</option>
        <option value="OpenDyslexicMono-Regular">Mono standard</option>
      </select>
    </div>
  </div>
</ft-modal>
`;
