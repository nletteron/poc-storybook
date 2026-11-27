const css = /*css*/ `
:host(.loading) footer {
    display: none;
}

:host(.loading-error),
:host(.loading-error) a {
    color: #fff !important;
}`;

const cssStylesheet = new CSSStyleSheet();
cssStylesheet.replaceSync(css);
export default cssStylesheet;
