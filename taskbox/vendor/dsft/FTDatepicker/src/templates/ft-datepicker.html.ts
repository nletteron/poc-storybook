const htmlTemplate = document.createElement("template");
htmlTemplate.innerHTML = /*html*/ `<div class="datepicker">
  <div class="label-container">
    <label for="input" class="form-label">
      <slot name="label">Date du rendez-vous</slot>
    </label>
    <slot name="label-append"></slot>
  </div>
  <div>
    <div class="input-group">
      <input id="input" class="form-control" type="text" name="datepicker" maxlength="10" aria-describedby="help-message">
      <div class="input-group-append">
        <button type="button" id="dialog-toggle-button" data-ft-vocalize="false" class="btn btn-secondary datepicker-btn btn-icon-only" data-ft-placement="top">
          <span aria-hidden="true" class="icon icon-calendar"></span>
          <span class="btn-content sr-only">Sélectionner une date</span>
        </button>
      </div>
    </div>
    <p id="error-message" class="help-block invalid-feedback">
      <span class="sr-only">Erreur :&nbsp;</span><slot name="error"></slot>
    </p>
    <p id="help-message" class="help-block">
      <span class="sr-only">Format : J J / M M / A A A A</span><span aria-hidden="true">JJ/MM/AAAA</span> 
    </p>
  </div>
</div>`;

export default htmlTemplate;
