export const template403 = /*html*/ `<section class="block-indispo">
  <img
    class="block-indispo-illu"
    src="%CDN_URL%/studio/design-system/illustrations/spots/lock.svg"
    width="160"
    height="160"
    alt="" />
  <div>
    <h1 class="block-indispo-heading t3">Accès non autorisé</h1>
    <p>Vous ne disposez pas des droits pour afficher ce contenu</p>
  </div>
</section>`;

export const template404 = /*html*/ `<section class="block-indispo">
  <img
    class="block-indispo-illu"
    src="%CDN_URL%/studio/design-system/illustrations/spots/warning.svg"
    width="160"
    height="160"
    alt="" />
  <div>
    <h1 class="block-indispo-heading t3">Page non trouvée</h1>
    <p>
      La page que vous recherchez est introuvable. Excusez-nous pour la gêne occasionnée.<br
        role="none" />Si vous avez tapé l’adresse web dans le navigateur, vérifiez qu’elle est
      correcte.<br role="none" />La page n’est peut-être plus disponible, dans ce cas pour continuer
      votre visite vous pouvez consulter notre page d’accueil.
    </p>
    <a class="btn btn-secondary" id="home-link" href="javascript:;">
      <span class="btn-content">Retour à l'accueil</span>
    </a>
  </div>
</section>`;

export const template503 = /*html*/ `<section class="block-indispo">
  <img
    class="block-indispo-illu"
    src="%CDN_URL%/studio/design-system/illustrations/spots/error.svg"
    width="160"
    height="160"
    alt="" />
  <div>
    <h1 class="block-indispo-heading t3">Service indisponible</h1>
    <p>
      Le service demandé semble actuellement indisponible. Excusez-nous pour la gêne occasionnée.<br
        role="none" />Vous pouvez essayer de rafraîchir la page ou continuer votre visite en
      consultant notre page d’accueil.
    </p>
    <a class="btn btn-primary" href="javascript:;" onclick="location.reload();">
      <span class="btn-content">Rafraîchir la page </span>
    </a>
    <a class="btn btn-secondary" id="home-link" href="javascript:;">
      <span class="btn-content">Retour à l'accueil</span>
    </a>
  </div>
</section>`;
