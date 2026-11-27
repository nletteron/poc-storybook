const css = /*css*/ `:host() {
  display: inline-block;
}

:host(.loading) {
  display: none;
}

:host(.inline) {
  .datepicker {
    display: flex;
    column-gap: .5rem;
  }

  .label-container {
    display: flex;
    align-items: center;
    height: var(--ft--form-control-height);
  }

  .form-label {
    font-weight: normal;
  }
}`;

const cssStylesheet = new CSSStyleSheet();
cssStylesheet.replaceSync(css);
export default cssStylesheet;
