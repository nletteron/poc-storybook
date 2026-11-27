export default /*css*/ `
/* Tant qu'on est en loading, on cache tout les éléments au profit du skeleton
   Si on a une erreur de chargement, on affichera les éléments "dans l'état" */
:host(.loading) * {
  display: none;
}

/* Skeleton sur la balise ft-booking */
:host(.loading) {
  border-radius: 0.75rem;
  border-radius: var(--ft--button-border-radius);
  background-color: #f3f3f3;
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  -webkit-box-orient: vertical;
  -webkit-box-direction: normal;
  -ms-flex-direction: column;
  flex-direction: column;
  row-gap: 0.75rem;
  padding: 0.75rem;
}

/* Ajout de 2 skeleton de dates */
:host(.loading):before,
:host(.loading):after {
  content: "";
  display: block;
  height: var(--ft--button-lg-height);
  border-radius: var(--ft--button-border-radius);
  background: 0 0/300% 300% linear-gradient(-61deg, rgba(0, 0, 0, 0.05) 40%, rgba(0, 0, 0, 0.01) 50%, rgba(0, 0, 0, 0.05) 60%);
  -webkit-animation: skeletonGradientSlide 2s ease infinite;
  animation: skeletonGradientSlide 2s ease infinite;
}

:host(.loading-error) {
  .day-btn,
  .hours-container {
    border: none;
  }

  .rdv-booking .hours-btn {
    min-height: 0;
  }

  #see-more {
    border-radius: 0.75rem;
    border: 1px solid;
    padding: .5rem 1rem;
  }
}
.rdv-booking .booking-inner {
  border-radius: 0.75rem;
  padding: 0.75rem;
  background-color: #f3f3f3;
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  -webkit-box-orient: vertical;
  -webkit-box-direction: normal;
      -ms-flex-direction: column;
          flex-direction: column;
  row-gap: 0.75rem;
}
.rdv-booking .days {
  text-transform: uppercase;
  font-size: 0.75rem;
  padding: 10px 0 4px;
  font-weight: bold;
}
.rdv-booking .day {
  background-color: #fff;
  border-radius: 0.75rem;
  overflow: hidden;
}
.rdv-booking .day .empty {
  display: inline-block;
  color: #888B99;
}
.rdv-booking .day-btn {
  position: relative;
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  width: 100%;
  text-transform: inherit;
  border-radius: 0.75rem;
  background-color: #fff;
  font-weight: 700;
  padding: 12px 15px;
}
.rdv-booking .day-btn .icon {
  -webkit-transition: -webkit-transform 0.3s ease-in;
  transition: -webkit-transform 0.3s ease-in;
  transition: transform 0.3s ease-in;
  transition: transform 0.3s ease-in, -webkit-transform 0.3s ease-in;
  -webkit-transform: rotate(0deg);
          transform: rotate(0deg);
}
.rdv-booking .day-btn[aria-expanded="true"] .icon {
  -webkit-transform: rotate(180deg);
          transform: rotate(180deg);
}
.rdv-booking .day-btn[aria-disabled=true] {
  border-color: transparent !important;
  font-style: normal !important;
}
.rdv-booking .day-btn[aria-disabled=true]:not(.today) {
  background-color: #fff !important;
}
.rdv-booking .day-btn[aria-disabled=true]:focus {
  -webkit-box-shadow: none;
          box-shadow: none;
}
.rdv-booking .day-btn.today[aria-disabled=true] {
  background-color: #888B99 !important;
  color: #fff !important;
}
.high-contrast .rdv-booking .day-btn.today[aria-disabled=true] {
  background-color: #5B5D65 !important;
}
.rdv-booking .day-btn .btn-content {
  -webkit-box-flex: 1;
      -ms-flex-positive: 1;
          flex-grow: 1;
  text-align: left;
}
.rdv-booking .hours {
  --gap: 12px;
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  -ms-flex-wrap: wrap;
      flex-wrap: wrap;
  gap: 0.75rem;
  padding: 0.75rem;
  border-radius: 0 0 0.75rem 0.75rem;
  background-color: #fff;
}
.rdv-booking .hours input {
  -webkit-appearance: none;
     -moz-appearance: none;
          appearance: none;
  z-index: -1;
}
.rdv-booking .hours-btn {
  border-radius: 0.75rem;
  background-color: #F3F3F3;
  font-weight: 500;
  font-size: 0.8125rem;
  margin-left: 0 !important;
  margin-bottom: 0;
  padding: 4px 11.8px;
  min-height: 2.625rem;
}
@media only screen and (min-width: 480px) {
  .rdv-booking .hours-btn {
    --columns: 8;
    width: calc(100% / var(--columns) - var(--gap) + var(--gap) / var(--columns));
  }
  .rdv-booking .time-slot .hours-btn {
    --columns: 4;
    width: calc(100% / var(--columns) - var(--gap) + var(--gap) / var(--columns));
  }
}
@media only screen and (max-width: 479px) {
  .rdv-booking .hours-btn {
    --columns: 4;
    width: calc(100% / var(--columns) - var(--gap) + var(--gap) / var(--columns));
  }
  .rdv-booking .time-slot .hours-btn {
    --columns: 2;
    width: calc(100% / var(--columns) - var(--gap) + var(--gap) / var(--columns));
  }
}
.rdv-booking .hours-btn:has(:checked) {
  color: #fff;
  background-color: rgba(18, 20, 55, 0.8);
}
.rdv-booking .hours-btn:focus-within {
  -webkit-box-shadow: 0 0 0 0.125rem #2E2E31 inset, 0 0 0 0.25rem #ffffff inset;
          box-shadow: 0 0 0 0.125rem #2E2E31 inset, 0 0 0 0.25rem #ffffff inset;
}
.rdv-booking .see-more {
  text-align: center;
}
@media only screen and (max-width: 480px) {
  .rdv-booking .see-more .btn {
    width: 100%;
  }
}
`;
