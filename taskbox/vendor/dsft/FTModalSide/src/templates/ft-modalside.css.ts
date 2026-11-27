export default /*css*/ `
@keyframes showBackdrop {
    from { opacity: 0; }
    to { opacity: .5; }
}
:host {
    display: block;
    width: 100%;
    background-color: #ffffff;
    z-index: 10;
}

:host([hidden]) {
    display: none;
}

:host(.sr-only-title) .modal-title,
:host(.modal-readonly) .modal-title{
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
}

:host(.modal-readonly) .modal-title {
    position: absolute;
}

::slotted(*) {
    box-sizing: border-box;
}

:host .modal-side .modal-content {
  height: auto;
}

:host dialog {
    all: unset;

    width: inherit;
    max-width: inherit;

    position: fixed;
    top: 0;
    bottom: 0;
    right: 0;
    height: 100%;
    user-select: text;

    transform: translateX(105%);
    transition: transform 0.3s ease-out;
}

@media (min-width: 360px) {
  :host(.sm),
  :host(.sm) dialog {
      max-width: 360px;
  }

  :host(:not(.sm,.lg,.xl)),
  :host(:not(.sm,.lg,.xl)) .dialog
  :host(.md),
  :host(.md) dialog {
      max-width: 720px;
  }

  :host(.lg),
  :host(.lg) dialog {
      max-width: 960px;
  }

  :host(.xl),
  :host(.xl) dialog {
      max-width: 1440px;
  }
}

:host(.left) dialog {
    right: unset;
    left: 0;
    transform: translateX(-105%);
}

/* putting this here in case this is ever fixed:
https://github.com/whatwg/html/issues/7732 */
dialog,
dialog::backdrop {
    overscroll-behavior: contain;
}

dialog:modal {
    background-color: inherit;
    box-shadow: 0 0 -15px rgba(0, 0, 0, 0.5);
    border-radius: inherit;
}

dialog::backdrop {
    background-color: #000;
    opacity: 0;
    transition: opacity linear .5s;
}

:host([open]) dialog[open],
:host([open]) dialog[open]::backdrop {
    transition-delay: 0s;
}

:host([open]) dialog[open] {
    transform: none;
}

:host([open]) dialog[open]:modal {
    box-shadow: 0 0 15px rgba(0, 0, 0, 0.5);
}

:host([open]) dialog[open]::backdrop {
    opacity: .5;
    animation: showBackdrop 0.5s;
}

@media (prefers-reduced-motion: reduce) {
    dialog,
    :host([open]) dialog[open]::backdrop {
        transition: none;
        animation: none;
    }
}

:host .modal-dialog {
  max-width: initial;
  min-width: initial;
  margin: 0;
}

:host(.modal-readonly) .modal-header-right {
    display: none;
}
:host(.modal-readonly) .modal-header-left {
    display: flex;
}
/* Important pour permettre au contenu slotté d'être pris en compte dans le calcul du flex */
.modal-header-left,
.modal-header-right {
  display: contents;
}

@media (min-width: 992px) {
    :host(.modal-readonly) .modal-header-right {
        display:inline-flex;
    }

    :host(.modal-readonly) .modal-footer{
        display: none;
    }

    :host(.modal-readonly) .modal-header-left {
        -webkit-box-flex: initial;
        -ms-flex-positive: initial;
        flex-grow: initial;
    }
}
`;
