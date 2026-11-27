const css = /*css*/ `:host(.loading) * {
  display: none;
}`;

const ftHeaderStylesheet = new CSSStyleSheet();
ftHeaderStylesheet.replaceSync(css);
export default ftHeaderStylesheet;
