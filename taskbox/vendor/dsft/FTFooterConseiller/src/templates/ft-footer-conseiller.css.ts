const css = /*css*/ `.footer {
  font-family: system-ui, sans-serif;
}

.footer .btn {
  color: #fff;
}

.footer .footer-top {
  text-align: center;
  background-color: #152651;
}

.footer .footer-bottom {
  padding: 3rem 0;
  background-color: #262527;
}

@media (max-width: 1268px) {
  .footer .footer-bottom {
    padding: 1.5rem 0;
  }
}

.footer .footer-wrapper {
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  -webkit-box-pack: justify;
  -ms-flex-pack: justify;
  justify-content: space-between;
  -webkit-box-align: center;
  -ms-flex-align: center;
  align-items: center;
  max-width: 90rem;
  margin: 0 auto;
}

@media (max-width: 1268px) {
  .footer .footer-wrapper {
    -webkit-box-orient: vertical;
    -webkit-box-direction: normal;
    -ms-flex-direction: column;
    flex-direction: column;
    row-gap: 2.5rem;
  }
}

@media (max-width: 1268px) {
  .footer .footer-wrapper-left {
    text-align: center;
  }
}

.footer .footer-logo {
  margin-bottom: 0.375rem;
}

.footer .footer-logo-img {
  margin-right: 0.3125rem;
  border-radius: 0.25rem;
}

.footer .footer-logo-label {
  text-transform: uppercase;
}

.footer .footer-copyright {
  margin-bottom: 0;
}

.footer .footer-nav {
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  margin-top: 2.5rem;
}

@media (max-width: 1268px) {
  .footer .footer-nav {
    -webkit-box-pack: center;
    -ms-flex-pack: center;
    justify-content: center;
  }
}

.footer .footer-nav-list {
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  -webkit-box-orient: horizontal;
  -webkit-box-direction: normal;
  -ms-flex-direction: row;
  flex-direction: row;
  margin-bottom: 0;
}

.footer .footer-nav-item {
  padding-left: 0.75rem;
  padding-right: 0.75rem;
  border-right: 1px solid #fff;
}

.footer .footer-nav-item:first-child {
  padding-left: 0;
}

.footer .footer-nav-item:last-child {
  border-right: none;
}

.footer .footer-nav-link,
.footer .footer-nav-link:focus,
.footer .footer-nav-link:hover {
  color: #fff;
}`;

const cssStylesheet = new CSSStyleSheet();
cssStylesheet.replaceSync(css);
export default cssStylesheet;
