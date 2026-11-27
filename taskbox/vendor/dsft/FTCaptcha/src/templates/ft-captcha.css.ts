const captchaDistantCSS = /*css*/ `:host(.loading) {
    border-radius: 0.75rem;
    border-radius: var(--ft--button-border-radius, 0.75rem);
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
    max-width: 480px;
}

:host(.loading):before {
    content: "";
    display: block;
    height: 4rem;
    border-radius: var(--ft--button-border-radius, 0.75rem);
    background: 0 0 / 300% 300% linear-gradient(-61deg, rgba(0, 0, 0, 0.05) 40%, rgba(0, 0, 0, 0.01) 50%, rgba(0, 0, 0, 0.05) 60%);
    -webkit-animation: skeletonGradientSlide 2s ease infinite;
    animation: skeletonGradientSlide 2s ease infinite;
}

:host(.loading) * {
    display: none;
}`;

const captchaCSS = /*css*/ `:host(.loading) {
    border-radius: 0.75rem;
    border-radius: var(--ft--button-border-radius, 0.75rem);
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
    max-width: 480px;
}

:host(.loading):before {
    content: "";
    display: block; 
    height: 8rem;
    border-radius: var(--ft--button-border-radius, 0.75rem);
    background: 0 0 / 300% 300% linear-gradient(-61deg, rgba(0, 0, 0, 0.05) 40%, rgba(0, 0, 0, 0.01) 50%, rgba(0, 0, 0, 0.05) 60%);
    -webkit-animation: skeletonGradientSlide 2s ease infinite;
    animation: skeletonGradientSlide 2s ease infinite;
}

:host(.loading) * {
    display: none;
}`;

export const cssStylesheet = new CSSStyleSheet();
cssStylesheet.replaceSync(captchaCSS);

export const cssStylesheetDistant = new CSSStyleSheet();
cssStylesheetDistant.replaceSync(captchaDistantCSS);
