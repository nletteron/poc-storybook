export const checkingState = /*html*/ `<div class="form-check with-checked-bg mb-0">
  <input type="checkbox" id="ft-captcha-answer" class="form-check-input" required />
  <label for="ft-captcha-answer" class="form-check-label">Je ne suis pas un robot</label>
</div>`;

export const waitingState = /*html*/ `<p class="d-flex align-items-center mb-0">
  <svg class="spinner spinner-xs mr-2" viewBox="25 25 50 50" aria-hidden="true" focusable="false">
    <circle class="spinner-path" cx="50" cy="50" r="20" fill="none" stroke-width="4" stroke-miterlimit="10"></circle>
  </svg>
  <span>Vérification en cours</span>
</p>`;

export const validState = /*html*/ `<p class="d-flex align-items-center valid-feedback">
  <span aria-hidden="true" class="icon icon-check-round mr-2"></span>
  <span>La vérification a réussi</span>
</p>`;

export const invalidState = /*html*/ `<p class="d-flex align-items-center invalid-feedback mb-0">
  <span aria-hidden="true" class="icon icon-error mr-2"></span>
  <span>La vérification a échoué</span>
</p>`;

export const invalidStateBtn = /*html*/ `<button type="button" class="btn btn-secondary mt-2">
  <span aria-hidden="true" class="icon icon-reload"></span>
  <span class="btn-content">Recommencer</span>
</button>`;
