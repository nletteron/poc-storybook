const css = /*css*/ `:host(.loading) header {
  display: none;
}
ft-header-actions,
ft-header-notifications /** Garder pour avoir le scroll */,
ft-header-mobile,
ft-header-mobile-search,
ft-header-deconnexion-btn,
ft-header-actualites-difficultes-pro,
ft-header-actualites-diversite-pro,
ft-header-actualites-thematiques-candidat {
  display: contents;
}`;

const cssStylesheet = new CSSStyleSheet();
cssStylesheet.replaceSync(css);
export default cssStylesheet;
