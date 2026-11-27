interface CDNS {
  distant: string;
  local: string;
}

// Hostname des CDNs
const CDNS: CDNS = {
  distant: "%WEBCO_URL%/webco/v1",
  local: ".",
};
const CDNS_STUDIO: CDNS = {
  distant: "%CDN_URL%/studio",
  local: "https://cdn.francetravail.fr/studio",
};

let _webcoHostname = "";
let _studioHostname = "";
let _environnement: keyof CDNS = "distant";

// ***** API *****
/** Calcule l'adresse à utiliser selon le paramètre passé ou l'adresse utilisée pour le chargement */
function calculateHostname() {
  const loaderSrc = document.querySelector('script[src*="ft-autoloader.js"]') as HTMLScriptElement;
  if (loaderSrc) {
    _environnement = loaderSrc.dataset["local"] === "true" ? "local" : "distant";
  }
  _webcoHostname = CDNS[_environnement];
  _studioHostname = CDNS_STUDIO[_environnement];
}

/** Récupère le hostname du CDN des webcomposants */
function getWebcoHostname() {
  return _webcoHostname;
}

/** Récupère le hostname du CDN du Studio */
function getStudioHostname() {
  return _studioHostname;
}

// ***** FONCTIONS PRIVEES *****
export const HostnameModule = {
  calculateHostname: calculateHostname,
  getWebcoHostname: getWebcoHostname,
  getStudioHostname: getStudioHostname,
  CDNS: CDNS,
  CDNS_STUDIO: CDNS_STUDIO,
};
