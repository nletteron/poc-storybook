import { HostnameModule } from "./hostnames.module";

/** Fichiers déjà enregistrés */
const loadedFiles: string[] = [];

/**
 * Charge un fichier javascript via le nom du fichier sur le CDN
 * @param fileName Nom du fichier à charger
 * @returns Promesse de résolution du chargement content le module
 */
function load(fileName: string): Promise<any> {
  return new Promise<any>((resolve, reject) => {
    // Si le fichier n'a pas déjà été chargé
    if (!UtilsLoader.loadedFiles.includes(fileName)) {
      // Note : on ajoute avant de savoir si l'appel sera OK, sinon on risque de faire beaucoup de demandes d'imports KOs
      // (par exemple si il y a 20 tooltips dans une page et que l'URL ne répond pas)
      UtilsLoader.loadedFiles.push(fileName);
    }
    const path = `${HostnameModule.getWebcoHostname()}/${fileName}.js`;
    import(path)
      .then((module) => resolve(module))
      .catch((e) => {
        console.warn(loadError(fileName), e);
        reject(e);
      });
  });
}

/**
 * Charge un fichier de style via le nom du fichier sur le CDN
 * @param fileName Nom du fichier à enregistrer
 */
function loadStyle(fileName: string) {
  if (!loadedFiles.includes(fileName)) {
    const path = `${HostnameModule.getStudioHostname()}/${fileName}.css`;
    loadedFiles.push(fileName);
    document.head.insertAdjacentHTML("beforeend", `<link rel="stylesheet" href="${path}" />`);
  }
}

/**
 * Retourne une chaîne formatée pour une erreur de chargement dans la console
 * @param fileName Nom du fichier
 * @returns La chaîne formatée
 */
function loadError(fileName: string): string {
  return `FTAutoloader - Erreur lors du chargement du fichier ${fileName}`;
}

export const UtilsLoader = {
  load: load,
  loadStyle: loadStyle,
  loadedFiles: loadedFiles,
  loadError: loadError,
};
