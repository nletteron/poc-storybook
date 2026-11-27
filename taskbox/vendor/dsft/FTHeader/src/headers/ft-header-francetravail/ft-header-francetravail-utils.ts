import { FTHeaderEspace, FTHeaderFranceTravail, FTHeaderNotification, FTHeaderThematique } from "./ft-header";

// ***** API *****
/** Récupère l'espace courant du header (candidat / pro), valeur par défaut si le header n'existe pas. */
function getEspace(): FTHeaderEspace {
  return (globalThis as any)["ftHeaderFranceTravail"]?.espace || FTHeaderFranceTravail.DEFAULT_ESPACE;
}

/** Récupère les thématiques de services configurées sur l'instance courante. */
function getServices(): FTHeaderThematique[] {
  return (globalThis as any)["ftHeaderFranceTravail"]?.services || FTHeaderFranceTravail.DEFAULT_SERVICES;
}

/** Récupère la liste de notifications de l'instance courante. */
function getNotifications(): FTHeaderNotification[] {
  return (globalThis as any)["ftHeaderFranceTravail"]?.notifications || FTHeaderFranceTravail.DEFAULT_NOTIFICATIONS;
}

/** Récupère le nombre de courriers de l'instance courante. */
function getCourriers(): number {
  return (globalThis as any)["ftHeaderFranceTravail"]?.courriers || FTHeaderFranceTravail.DEFAULT_COURRIERS;
}

/** Récupère le nom de l'utilisateur connecté. */
function getUtilisateur(): string {
  return (globalThis as any)["ftHeaderFranceTravail"]?.utilisateur || FTHeaderFranceTravail.DEFAULT_UTILISATEUR;
}

/** Indique si le header est en mode connecté. */
function isConnected(): boolean {
  return (globalThis as any)["ftHeaderFranceTravail"]?.connecte || FTHeaderFranceTravail.DEFAULT_CONNECTE;
}

/**
 * Initialise un bouton dropdown et rempli son contenu au premier affichage
 * @param $btn Bouton qui ouvre/ferme le dropdown
 * @param dropdownContent Contenu du dropdown
 * @param lockScrollWhenOpened Vrai si le scroll doit être bloqué à l'ouverture du dropdown, faux sinon
 */
function initDropdown($btn: HTMLButtonElement, dropdownContent: string, lockScrollWhenOpened: boolean = true) {
  const $btnDropdown = $btn as any;
  const $root = $btnDropdown.getRootNode() as ShadowRoot;
  const $dropdownContent = $root.querySelector(`#${$btnDropdown.dataset["ftDropdown"]}`) as HTMLElement;
  if ($dropdownContent) _onDropdownToggle($dropdownContent, dropdownContent, lockScrollWhenOpened);
}

// ***** FONCTIONS PRIVEES *****
/**
 * Pour le RSE : permet en observant la 1ère ouverture d'un dropdown d'ajouter son contenu.
 * Evite d'avoir des contenus générés qui ne seront jamais affichés si pas ouverts.
 * De plus, gère le bloquage du scroll arrière pour les menus plus imposants
 * @param $dropdownContent Elément HTML qui contient le contenu
 * @param dropdownContent Contenu à insérer
 * @param lockScrollWhenOpened Vrai si le scroll doit être bloqué à l'ouverture du dropdown, faux sinon
 */
function _onDropdownToggle($dropdownContent: HTMLElement, dropdownContent: string, lockScrollWhenOpened: boolean = true) {
  const mutationObserver = new MutationObserver((mutationList) => {
    const dropdownOpened = $dropdownContent.classList.contains("show");

    if (lockScrollWhenOpened) {
      if (dropdownOpened) _lockScroll($dropdownContent);
      else _unlockScroll($dropdownContent);
    }

    if (dropdownOpened && !$dropdownContent.dataset["dropdownHydrated"]) {
      $dropdownContent.innerHTML = dropdownContent;
      $dropdownContent.dataset["dropdownHydrated"] = "true";
      // Les dropdowns sans gestion de scrolls n'ont plus besoin de l'observer
      if (!lockScrollWhenOpened) mutationObserver.disconnect();
    }
  });
  mutationObserver.observe($dropdownContent, { attributeFilter: ["class"] });
}

/** Permet de vérouiller le scroll derrière le header quand un menu est ouvert. */
function _lockScroll($dropdownContent: HTMLElement) {
  const event = new CustomEvent("ft-header-lock-scroll");
  $dropdownContent.dispatchEvent(event);
}

/** Supprime le verouillage du scroll derrière le header quand un menu est fermé. */
function _unlockScroll($dropdownContent: HTMLElement) {
  const event = new CustomEvent("ft-header-unlock-scroll");
  $dropdownContent.dispatchEvent(event);
}

export const ftHeaderUtils = {
  getEspace,
  getServices,
  getNotifications,
  getCourriers,
  isConnected,
  initDropdown,
  getUtilisateur,
};
