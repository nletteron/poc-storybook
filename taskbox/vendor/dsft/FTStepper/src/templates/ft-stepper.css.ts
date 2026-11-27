export default /*css*/ `
  :host(.loading) {
    display: none !important;
  }
  :host(:not(.align-left, [version="mobile"])) {
    .stepper-list {
      .stepper-item::after {
        width: 2.25rem;
        height: 1.5rem;
        background-image: -webkit-gradient(linear, left top, left bottom, color-stop(25%, #CDCFD8), color-stop(25%, transparent));
        background-image: linear-gradient(#CDCFD8 25%, transparent 25%);
        background-size: 2px 8px;
        background-position: center 3px;
        background-repeat: repeat-y;
      }
      .stepper-item {
        -webkit-box-align: end;
            -ms-flex-align: end;
                align-items: flex-end;
        text-align: right;
      }
      .stepper-item::after {
        margin-left: auto;
      }
      .stepper-item-inner {
        -webkit-box-pack: end;
            -ms-flex-pack: end;
                justify-content: flex-end;
        margin-left: auto;
        text-align: right;
      }
      .stepper-item-bullet {
        -webkit-box-ordinal-group: 3;
            -ms-flex-order: 2;
                order: 2;
        margin-right: 0;
        margin-left: 0.5rem;
      }
      .stepper-list .stepper-item-bullet {
        margin-left: 1.25rem;
        margin-right: 0.75rem;
      }
    }
  }
`;
