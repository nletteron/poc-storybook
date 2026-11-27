const css = /*css*/ `
:host(.loading) button {
  display: none;
}
`;

const cssStylesheet = new CSSStyleSheet();
cssStylesheet.replaceSync(css);
export default cssStylesheet;
