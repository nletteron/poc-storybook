const htmlTemplate = document.createElement("template");
htmlTemplate.innerHTML = /*html*/ `
<div
  id="dialog"
  class="datepicker-dialog"
  role="dialog"
  popover="manual"
  aria-modal="true"
  aria-labelledby="datepicker-dialog-title"
  aria-describedby="datepicker-dialog-description"
  tabindex="-1">

  <p id="datepicker-dialog-title" class="sr-only">Sélectionner une date</p>
  <p id="datepicker-dialog-description" class="sr-only">
    Avec la touche "tabulation", positionnez-vous sur la date sélectionnée et changez de date avec les flèches du clavier.
    Les touches "entrer" ou "espace" permettent de valider votre sélection.
  </p>

  <div class="datepicker-dialog-content">
    <div class="datepicker-dialog-header">
      <div class="datepicker-control-buttons">
        <button
          id="prev-year-btn"
          type="button"
          id="previous-year"
          class="btn btn-tertiary light btn-ratio-square btn-sm datepicker-dialog-prev-year"
          title="Année précédente">
          <span aria-hidden="true" class="icon icon-double-chevron-l"></span>
          <span class="btn-content sr-only">Année précédente</span>
        </button>
        <button
          id="prev-month-btn"
          type="button"
          id="previous-month"
          class="btn btn-tertiary light btn-ratio-square btn-sm datepicker-dialog-prev-month"
          title="Mois précédent">
          <span aria-hidden="true" class="icon icon-chevron-l"></span>
          <span class="btn-content sr-only">Mois précédent</span>
        </button>
      </div>
      <h2 id="year-month-label" class="datepicker-dialog-month-year" aria-live="polite"></h2>
      <div class="datepicker-control-buttons">
        <button
          id="next-month-btn"
          type="button"
          id="next-month"
          class="btn btn-tertiary light btn-ratio-square btn-sm datepicker-dialog-next-month"
          title="Mois suivant">
          <span aria-hidden="true" class="icon icon-chevron-r"></span>
          <span class="btn-content sr-only">Mois suivant</span>
        </button>
        <button
          id="next-year-btn"
          type="button"
          id="next-year"
          class="btn btn-tertiary light btn-ratio-square btn-sm datepicker-dialog-next-year"
          title="Année suivante">
          <span aria-hidden="true" class="icon icon-double-chevron-r"></span>
          <span class="btn-content sr-only">Année suivante</span>
        </button>
      </div>
    </div>

    <div class="datepicker-dialog-body">
      <table class="datepicker-dialog-table table" role="grid" aria-labelledby="year-month-label">
        <thead>
          <tr>
            <th scope="col">
              <span aria-hidden="true">Lun</span>
              <span class="sr-only">Lundi</span>
            </th>
            <th scope="col">
              <span aria-hidden="true">Mar</span>
              <span class="sr-only">Mardi</span>
            </th>
            <th scope="col">
              <span aria-hidden="true">Mer</span>
              <span class="sr-only">Mercredi</span>
            </th>
            <th scope="col">
              <span aria-hidden="true">Jeu</span>
              <span class="sr-only">Jeudi</span>
            </th>
            <th scope="col">
              <span aria-hidden="true">Ven</span>
              <span class="sr-only">Vendredi</span>
            </th>
            <th scope="col">
              <span aria-hidden="true">Sam</span>
              <span class="sr-only">Samedi</span>
            </th>
            <th scope="col">
              <span aria-hidden="true">Dim</span>
              <span class="sr-only">Dimanche</span>
            </th>
          </tr>
        </thead>
        <tbody></tbody>
      </table>
    </div>
    <div class="datepicker-dialog-footer">
      <button
        id="dialog-cancel-btn"
        class="datepicker-dialog-cancel btn btn-secondary"
        value="cancel">
        Annuler
      </button>
      <button id="dialog-submit-btn" class="datepicker-dialog-submit btn btn-primary" value="ok">
        Valider
      </button>
    </div>
  </div>
  <div id="dialog-sr-message" class="datepicker-dialog-message sr-only" role="alert"></div>
</div>`;

export default htmlTemplate;
