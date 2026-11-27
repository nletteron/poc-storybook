const sharedCSS = /*css*/ `
@keyframes showBackdrop {
    from { opacity: 0; }
    to { opacity: .5; }
}

@media (prefers-reduced-motion: reduce) {
    :host dialog,
    :host dialog::backdrop,
    :host([open]) dialog[open]::backdrop {
        transition: none;
        animation: none;
    }
}

:host dialog::backdrop {
    background: black;
    opacity: 0;
    transition: opacity linear .4s;
}

:host(.loading) {
  display: none;
}

.modal-header .close,
.modal-header ::slotted(.close) {
    margin: 0;
    padding: 0
}
`;

const dialogCenteredCSS = /*css*/ `
/* Animation de l'apparition */
@keyframes showDialog {
  from { transform: translate(0, -50px); opacity: 0; }
  to { transform: translate(0, 0); opacity: 1; }
}
@keyframes hideDialog {
  from { transform: translate(0, 0); opacity: 1; }
  to { transform: translate(0, -50px); opacity: 0; }
}

:host dialog.closing::backdrop {
  opacity: 0;
}
:host dialog:not(.closing)[open] {
  animation: showDialog 0.4s;
}
:host dialog[open].closing {
  opacity: 0;
  animation: hideDialog 0.4s;
}
:host dialog:where(:not(.closing))[open]::backdrop {
    opacity: .5;
    animation: showBackdrop .4s;
}

:host dialog {
  border: none;
  background: none;
  padding: 0;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.5);
}
.modal-dialog {
  margin: 0 !important;
}
.modal-content {
  max-height: calc(100vh - 3.5rem);
}

.modal-header {
  -moz-column-gap: 0.75rem;
  column-gap: 0.75rem;
}
.modal-header .close,
.modal-header::slotted(.close) {
  ms-flex-item-align: start;
  align-self: flex-start;
  min-height: 2.5rem; /* @EvolutionDesign: On force la taille temporairement tant qu'on a pas migré sur la nouvelle charte pour s'assurer d'un bouton en 40x40 */
}

.modal-body {
  overflow-y: auto;
}

@media (min-width: 1200px) {
  :host(.xl) .modal-dialog {
    max-width: 1168px;
    min-width: 1168px;
  }
}

@media (min-width: 992px) {
  :host(.lg) .modal-dialog {
    max-width: 640px;
    min-width: 640px;
  }
  :host(.xl) .modal-dialog {
    max-width: 800px;
    min-width: 800px;
  }
}

@media (min-width: 576px) {
  :host(.sm) .modal-dialog {
    max-width: 300px;
    min-width: 300px;
  }
}
`;

const dialogSideCSS = `@keyframes showBackdrop {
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

// export const dialogSideCSS = /*css*/ `
// :host {
//     display: block;
//     width: 100%;
//     background-color: #ffffff;
//     z-index: 10;
// }

// :host([hidden]) {
//     display: none;
// }

// :host dialog {
//     all: unset;

//     width: inherit;
//     max-width: inherit;

//     position: fixed;
//     top: 0;
//     bottom: 0;
//     right: 0;
//     height: 100%;
//     user-select: text;

//     transform: translateX(105%);
//     transition: transform 0.3s ease-out;
// }
// /* putting this here in case this is ever fixed:
// https://github.com/whatwg/html/issues/7732 */
// :host dialog,
// :host dialog::backdrop {
//     overscroll-behavior: contain;
// }
// :host dialog:modal {
//     background-color: inherit;
//     box-shadow: 0 0 -15px rgba(0, 0, 0, 0.5);
//     border-radius: inherit;
// }

// :host(.left) dialog {
//     right: unset;
//     left: 0;
//     transform: translateX(-105%);
// }

// :host([open]) dialog[open],
// :host([open]) dialog[open]::backdrop {
//     transition-delay: 0s;
// }
// :host([open]) dialog[open] {
//     transform: none;
// }
// :host([open]) dialog[open]:modal {
//     box-shadow: 0 0 15px rgba(0, 0, 0, 0.5);
// }
// :host([open]) dialog[open]::backdrop {
//     opacity: .5;
//     animation: showBackdrop 0.5s;
// }

// .modal-dialog {
//   max-width: initial;
//   min-width: initial;
//   margin: 0;
// }

// .modal-content {
//   height: auto;
// }

// ::slotted(.modal-title) {
//   font-weight: 700;
// }
// :host(.sr-only-title) .modal-title,
// :host(.modal-readonly) .modal-title,
// :host(.sr-only-title) ::slotted(.modal-title),
// :host(.modal-readonly) ::slotted(.modal-title) {
//     width: 1px;
//     height: 1px;
//     padding: 0;
//     margin: -1px;
//     overflow: hidden;
//     clip: rect(0, 0, 0, 0);
//     white-space: nowrap;
//     border: 0;
// }

// .modal-header ::slotted(.btn[data-dismiss=modal]) {
//     -webkit-box-ordinal-group: 2;
//     -ms-flex-order: 1;
//     order: 1
//     -ms-flex-item-align: start;
//     align-self: flex-start
// }
// .modal-header ::slotted(.btn[data-dismiss=modal]:only-child) {
//     margin-left: auto
// }

// :host(.modal-readonly) ::slotted(.modal-header-right),
// :host(.modal-readonly) ::slotted(.modal-header-right .btn) {
//     display: none;
// }
// :host(.modal-readonly) ::slotted(.modal-header-left) {
//     display: flex;
// }
// ::slotted(.modal-header-left) {
//     -webkit-box-ordinal-group: 2;
//     -ms-flex-order: 1;
//     order: 1;
//     -webkit-box-flex: 1;
//     -ms-flex-positive: 1;
//     flex-grow: 1
// }
// ::slotted(.has-pagination-mini) {
//     margin: -1rem 0;
//     padding: 1rem 0
// }
// ::slotted(.has-pagination-mini .pagination-count) {
//     -webkit-box-ordinal-group: 3;
//     -ms-flex-order: 2;
//     order: 2;
//     padding-left: .625rem
// }
// ::slotted(.pagination-count) {
//     margin-bottom: 0!important
// }
// ::slotted(.page-item) {
//     margin: -1rem 0;
//     padding: 1rem 0;
//     width: 4rem;
//     display: -webkit-box;
//     display: -ms-flexbox;
//     display: flex;
//     -webkit-box-pack: center;
//     -ms-flex-pack: center;
//     justify-content: center
// }

// @media (min-width: 360px) {
//   :host(.sm),
//   :host(.sm) dialog {
//       max-width: 360px;
//   }

//   :host(:not(.sm,.lg,.xl)),
//   :host(:not(.sm,.lg,.xl)) .dialog
//   :host(.md),
//   :host(.md) dialog {
//       max-width: 720px;
//   }

//   :host(.lg),
//   :host(.lg) dialog {
//       max-width: 960px;
//   }

//   :host(.xl),
//   :host(.xl) dialog {
//       max-width: 1440px;
//   }
// }

// @media (min-width: 992px) {
//     :host(.modal-readonly) ::slotted(.modal-header-right) {
//         display:inline-flex;
//     }
//     :host(.modal-readonly) ::slotted(.modal-header-right .btn) {
//         display:-webkit-inline-box;
//         display: -ms-inline-flexbox;
//         display: inline-flex
//     }
//     :host(.modal-readonly) ::slotted(.modal-header-left) {
//         -webkit-box-flex: initial;
//         -ms-flex-positive: initial;
//         flex-grow: initial;
//     }

//     ::slotted(.has-pagination-mini) {
//         margin:-1rem -1px -1rem auto;
//     }
//     ::slotted(.has-pagination-mini .pagination-count) {
//         -webkit-box-ordinal-group: initial;
//         -ms-flex-order: initial;
//         order: 0;
//     }

//     :host(.modal-readonly) .modal-footer{
//         display: none;
//     }
// }`;

export const sharedStyleSheet = new CSSStyleSheet();
sharedStyleSheet.replaceSync(sharedCSS);

export const centeredStyleSheet = new CSSStyleSheet();
centeredStyleSheet.replaceSync(dialogCenteredCSS);

export const sideStyleSheet = new CSSStyleSheet();
sideStyleSheet.replaceSync(dialogSideCSS);
