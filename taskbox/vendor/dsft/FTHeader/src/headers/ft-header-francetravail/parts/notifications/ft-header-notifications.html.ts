import { FTHeaderNotification } from "../../ft-header";

function getBaseTemplate(): Node {
  const $template = document.createElement("template");
  $template.innerHTML = /*html*/ `<h2 class="dropdown-header flex-row-list">
  <span>Notifications</span>
  <span id="dropdown-notification-badge" class="badge"></span>
</h2>
<div id="dropdown-notification-list" class="notification-list flex-column-list list-unstyled"></div>`;
  return $template.content.cloneNode(true);
}

/**
 * Génère une notification standard, si la notification a le paramètre "event" alors le click n'est pas effectif et enverra un event à la place
 * @param notif Notification
 * @param id Index de la notification
 * @returns HTML de la notification
 */
function getStandardNotifHTML(notif: FTHeaderNotification, id: number): string {
  return `<div class="notification notification-msg">
  <div class="body flex-column-list">
    <div class="notification-detail flex-column-list">
      <div class="title-container">
        <a class="text-link title mb-0${notif.lue ? "" : " unread"}" href="${notif.event ? "javascript:;" : notif.lien}"${notif.event ? `data-id='${id}'` : ""}>${notif.label}</a>
        ${notif.lue ? "" : '<span class="badge badge-sm"><span class="sr-only">&nbsp;non lu</span></span>'}
      </div>
      <p class="item mb-0">${notif.date}</p>
    </div>
  </div>
</div>`;
}

/**
 * Génère une notification de rendez-vous
 * @param notif Notification
 * @returns HTML de la notification
 */
function getRdvNotifHTML(notif: FTHeaderNotification): string {
  return `<div class="notification notification-rdv">
<img class="spot-illustration" src="%CDN_URL%/studio/design-system/illustrations/spots/calendar.svg" width="64" alt="" />
<div class="body flex-column-list">
  <div class="notification-detail flex-column-list">
    <div class="title-container">
      <a class="text-link title mb-0${notif.lue ? "" : " unread"}" href="${notif.lien}">${notif.label}</a>
      <svg class="indicator" aria-hidden="true" width="20" height="24" viewBox="0 0 20 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M0 3.75C0 1.67893 1.67893 0 3.75 0H16.25C18.3211 0 20 1.67893 20 3.75V21.9662C20 23.36 18.5332 24.2666 17.2865 23.6432L11.6771 20.8385C10.6213 20.3107 9.37868 20.3107 8.32295 20.8385L2.71352 23.6432C1.46684 24.2666 0 23.36 0 21.9662V3.75Z"
          fill="#B0BFF0"
        ></path>
      </svg>
    </div>
    <div class="detail-items flex-column-list">
      <p class="item flex-row-list mb-0">
        <span aria-hidden="true" class="icon icon-clock"></span>
        <span>${notif.date}</span>
      </p>
      <p class="item flex-row-list mb-0">
        <span aria-hidden="true" class="icon icon-pinmap"></span>
        <span>${notif.lieu}</span>
      </p>
    </div>
  </div>
  <p class="mb-0">
    <a class="text-link access-link" href="${notif.lienCategorie}">Gérer mes rendez-vous</a>
  </p>
</div>
</div>`;
}

/**
 * Génère une notification de messages
 * @param notif Notification
 * @returns HTML de la notification
 */
function getMessageNotifHTML(notif: FTHeaderNotification): string {
  return `<div class="notification notification-msg">
  <img class="spot-illustration" src="%CDN_URL%/studio/design-system/illustrations/spots/mail.svg" width="64" alt="" />
  <div class="body flex-column-list">
    <div class="notification-detail flex-column-list">
      <div class="title-container">
        <a class="text-link title mb-0${notif.lue ? "" : " unread"}" href="${notif.lien}">${notif.label}</a>
        <span class="badge badge-sm"><span class="sr-only">&nbsp;non lu</span></span>
      </div>
    </div>
    <p class="mb-0">
      <a class="text-link access-link" href="${notif.lienCategorie}">Voir tous mes messages</a>
    </p>
  </div>
</div>`;
}

/**
 * Génère une notification de courriers
 * @param notif Notification
 * @returns HTML de la notification
 */
function getCourrierNotifHTML(notif: FTHeaderNotification): string {
  return `<div class="notification notification-msg">
  <img class="spot-illustration" src="%CDN_URL%/studio/design-system/illustrations/spots/letter.svg" width="64" alt="" />
  <div class="body flex-column-list">
    <div class="notification-detail flex-column-list">
      <div class="title-container">
        <a class="text-link title mb-0${notif.lue ? "" : " unread"}" href="${notif.lien}">${notif.label}</a>
        <span class="badge badge-sm"><span class="sr-only">&nbsp;non lu</span></span>
      </div>
    </div>
    <p class="mb-0">
      <a class="text-link access-link" href="${notif.lienCategorie}" tag-navigation="header/voir_courriers">Voir tous mes courriers</a>
    </p>
  </div>
</div>`;
}

/**
 * Génère une notification d'absence de notifications
 * @param notif Notification
 * @returns HTML de la notification
 */
function getNoNotifHTML(): string {
  return `<div class="notification notification-msg resilience">
    <img class="spot-illustration" src="%CDN_URL%/studio/design-system/illustrations/spots/okay.svg" width="64" alt="">
    <p class="body">Vous n’avez aucune nouvelle notification.</p>
</div>`;
}

/**
 * Génère une notification d'erreur dans la récupération des notifications
 * @param notif Notification
 * @returns HTML de la notification
 */
function getErrorNotifHTML(): string {
  return `<div class="notification notification-msg resilience">
  <img class="spot-illustration" src="%CDN_URL%/studio/design-system/illustrations/spots/warning.svg" width="64" alt="" />
  <p class="body">Une erreur technique est survenue sur les notifications.</p>
</div>
<p class="mb-0 resilience-info">
  Nous mettons actuellement tout en oeuvre pour résoudre ce problème. Veuillez nous excuser pour la gêne occasionnée. Nous vous invitons à réessayer
  plus tard.
</p> `;
}

export const ftHeaderNotificationsTemplate = {
  getBaseTemplate,
  getStandardNotifHTML,
  getRdvNotifHTML,
  getMessageNotifHTML,
  getCourrierNotifHTML,
  getNoNotifHTML,
  getErrorNotifHTML,
};
