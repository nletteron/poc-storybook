export const htmlTemplate = document.createElement("template");
htmlTemplate.innerHTML = /*html*/ `
<footer role="contentinfo" class="footer-ft">
  <div class="content-container top-section">
    <div id="ftfooter-categories" class="link-section"></div>
  </div>
  <div class="middle-container">
    <div id="ftfooter-apps-socials" class="content-container app-section"></div>
  </div>
  <div class="bottom-container">
    <div class="content-container bottom-section">
      <p role="heading" aria-level="2" class="section-title">France Travail ${new Date(Date.now()).getFullYear()} ©</p>
      <ul id="ftfooter-mentions" class="list-unstyled mentions"></ul>
    </div>
  </div>
</footer>`;
