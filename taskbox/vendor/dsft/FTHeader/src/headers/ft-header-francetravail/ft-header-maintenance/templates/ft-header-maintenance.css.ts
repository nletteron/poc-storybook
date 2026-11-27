const css = /*css*/ `:host(.loading) header {
  display: none;
}`;

const cssStylesheet = new CSSStyleSheet();
cssStylesheet.replaceSync(css);
export default cssStylesheet;
