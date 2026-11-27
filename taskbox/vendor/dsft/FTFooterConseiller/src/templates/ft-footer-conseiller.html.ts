const htmlTemplate = document.createElement("template");
htmlTemplate.innerHTML = /*html*/ `<footer id="footer" role="contentinfo" class="footer">
  <div class="footer-top">
    <div class="container-fluid">
      <button type="button" id="back-to-top" class="btn btn-reset btn-link">
        <span aria-hidden="true" class="icon icon-arrow-up-round"></span> <span class="btn-content">Retour en haut</span>
      </button>
    </div>
  </div>
  <div class="footer-bottom">
    <div class="container-fluid px-4">
      <div class="footer-wrapper">
        <div class="footer-wrapper-left">
          <p class="footer-logo">
            <img loading="lazy" id="logo" class="footer-logo-img" src="" alt="" width="20" height="20" />
            <span id="app-name" class="footer-logo-label"></span>
          </p>
          <p id="copyright" class="footer-copyright">© Tous droits réservés France Travail</p>
        </div>
        <div class="footer-wrapper-right">
          <button type="button" id="contrast-btn" class="btn btn-tertiary dark btn-lg">
            <span aria-hidden="true" class="icon icon-eye"></span> <span class="btn-content">Activer le contraste renforcé</span>
          </button>
        </div>
      </div>
    </div>
  </div>
  <div id="contrast-status" role="status" class="sr-only"></div>
</footer>`;
export default htmlTemplate;
