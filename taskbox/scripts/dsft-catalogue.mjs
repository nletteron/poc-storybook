// Reviewed demonstrations for every module in the pinned public repository.
// This file drives CSF stories, the coverage manifest and component task sheets.
const v = (name, html, attributes = {}, extra = {}) => ({ name, html, attributes, ...extra });
const element = (tag, content = '') => `<${tag} data-demo>${content}</${tag}>`;
const btn = (text, action) => `<button type="button" class="btn btn-primary" data-action="${action}"><span class="btn-content">${text}</span></button>`;
const links = [{ label: 'Accueil', href: '#accueil' }, { label: 'Mes démarches', href: '#demarches' }, { label: 'Mon dossier' }];
const steps = [{ label: 'Informations', path: 'informations', substepAsPages: true }, { label: 'Documents', path: 'documents', substepAsPages: true }, { label: 'Confirmation', path: 'confirmation', substepAsPages: true }];
const dates = [{ label: 'Lundi 30 novembre', hours: [{ label: '09:00', data: { id: 1 } }, { label: '10:30', data: { id: 2 } }] }, { label: 'Mardi 1 décembre', hours: [{ label: '14:00 - 15:00', data: { id: 3 } }] }];
const headerConfig = { logo: { marianne: true, href: '#accueil', title: 'Mon application', src: './dsft/studio/logos/marque/Logo_France_Travail_RVB_Horizontal_Coul_Positif.svg', width: '120', height: '60', isApplication: true, description: 'Espace de travail' }, menu: [{ content: 'Accueil', href: '#accueil', current: true }, { content: 'Mes démarches', href: '#demarches' }] };
const modal = tag => btn('Ouvrir la fenêtre', 'open') + element(tag, '<h2 slot="title">Confirmer votre choix</h2><p>Les informations de votre dossier sont prêtes à être enregistrées.</p>');
const sortTable = '<table class="table"><caption>Offres à trier</caption><thead><tr><th scope="col"><ft-tablesort data-demo></ft-tablesort></th><th scope="col">Ville</th></tr></thead><tbody><tr><td>Développeur</td><td>Paris</td></tr><tr><td>Comptable</td><td>Lyon</td></tr><tr><td>Architecte</td><td>Lille</td></tr></tbody></table>';
const definition = (module, group, title, summary, tasks, variants, extra = {}) => ({ module, group, title, summary, tasks, variants, ...extra });

export const catalogue = [
  definition('FTAccessibilityCenter', 'Accessibilité', 'Centre d’accessibilité', 'Préférences de lecture et de police, intégrées dans une modale.', ['Placer le centre dans FTModal.', 'Vérifier la lecture, les polices et la persistance des préférences.', 'Vérifier validation, annulation et retour du focus.'], [
    v('Preferences', btn('Préférences d’accessibilité', 'open') + '<ft-modal data-demo><h2 slot="title">Accessibilité</h2><ft-accessibility-center></ft-accessibility-center></ft-modal>'),
  ], { note: 'Les préférences sont mémorisées sur le domaine local de Storybook. La synthèse vocale dépend des voix du navigateur.' }),
  definition('FTAlert', 'Feedback', 'Alerte', 'Messages contextuels avec annonce et fermeture facultative.', ['Configurer les quatre niveaux de message.', 'Associer la fermeture à un élément de reprise du focus.', 'Vérifier l’annonce et l’événement de fermeture.'], [
    ...['info', 'success', 'warning', 'error'].map(version => v(version, element('ft-alert', '<p>Votre dossier a été mis à jour.</p>'), { version, notify: false })),
    v('Fermeture', '<button id="retour" class="btn btn-secondary">Reprendre ma démarche</button>' + element('ft-alert', '<p>Votre demande est enregistrée.</p>'), { version: 'success', nextfocus: 'retour' }),
  ]),
  definition('FTAutocomplete', 'Formulaires', 'Autocomplétion', 'Suggestions associées à un champ, avec callback de recherche.', ['Associer input-id au champ étiqueté.', 'Brancher searchCallback sur les données du projet.', 'Vérifier les résultats vides, les erreurs et la sélection au clavier.'], [
    ...['Recherche', 'SansResultat', 'Erreur'].map(name => v(name, '<div class="autocomplete"><label class="form-label" for="ville">Rechercher une ville</label><div class="form-control-wrapper"><input class="form-control autocomplete-input" id="ville" name="ville" type="text" autocomplete="off" placeholder=" " />' + element('ft-autocomplete') + '</div></div>', { 'input-id': 'ville', 'label-property': 'label', debounce: 100 }, { setup: name })),
  ]),
  definition('FTAutoloader', 'Infrastructure', 'Chargement automatique', 'Découverte des balises et directives par observation du DOM.', ['Compiler le chargeur officiel et configurer ses URL.', 'Vérifier la découverte après insertion dynamique.', 'Choisir entre chargement explicite et chargement à la demande.'], [
    v('Decouverte', '<p>Insérer un composant pour vérifier la découverte du DOM.</p>' + btn('Ajouter un spinner', 'add-spinner') + '<div id="dynamic-components"></div><output id="loader-state"></output>', {}, { setup: 'autoloader' }),
  ], { note: 'Le bundle local préenregistre les composants. Cette story exécute le vrai chargeur et son observer ; elle ne mesure pas un téléchargement différé depuis le CDN.' }),
  definition('FTBooking', 'Formulaires', 'Réservation de rendez-vous', 'Choix d’une date et d’un créneau dans une liste structurée.', ['Renseigner dates avec des jours contenant au moins un créneau.', 'Brancher la sélection et la remise à zéro.', 'Vérifier les panneaux et l’affichage de dates supplémentaires.'], [
    v('Creneaux', element('ft-booking'), { dates }),
    v('Preselection', element('ft-booking'), { dates, value: 'Lundi 30 novembre - 10:30' }),
    v('PlusDeDates', element('ft-booking'), { dates: Array.from({ length: 12 }, (_, i) => ({ label: `Jour ${i + 1}`, hours: [{ label: '09:00', data: i }] })) }),
  ]),
  definition('FTBreadcrumb', 'Navigation', 'Fil d’Ariane', 'Hiérarchie de navigation avec adaptation à la largeur disponible.', ['Renseigner les liens et la page courante sans href.', 'Vérifier le repli sur mobile.', 'Vérifier l’intitulé de navigation accessible.'], [
    v('Standard', element('ft-breadcrumb'), { links }),
    v('CheminLong', element('ft-breadcrumb'), { links: [...links.slice(0, 2), { label: 'Mes candidatures', href: '#candidatures' }, { label: 'Pièces justificatives' }] }),
  ]),
  definition('FTCaptcha', 'Formulaires', 'Captcha', 'Captcha local textuel ou calcul et variante distante à challenge.', ['Configurer le mode local et le délai minimal.', 'Traiter ft-captcha-validation dans le formulaire.', 'Brancher le challenge distant sur un serveur autorisé et vérifier les échecs.'], [
    v('Texte', element('ft-captcha') + btn('Vérifier', 'validate'), { mode: 'text', length: 5, timer: 0 }),
    v('Calcul', element('ft-captcha') + btn('Vérifier', 'validate'), { mode: 'calcul', timer: 0 }),
    v('DistantSimule', '<p class="alert alert-info">Service de challenge simulé dans cette démonstration.</p>' + element('ft-captcha-distant'), {}, { setup: 'captcha-success' }),
    v('DistantRefuse', '<p class="alert alert-info">Simulation d’un refus du serveur.</p>' + element('ft-captcha-distant'), {}, { setup: 'captcha-rejected' }),
  ], { note: 'Les stories distantes remplacent uniquement le transport et le calcul du challenge par une fixture ; elles n’apportent aucune protection antirobot réelle.' }),
  definition('FTCardError', 'Feedback', 'Page d’erreur', 'Présentation des erreurs 403, 404 et 503.', ['Choisir le code et le lien de retour.', 'Vérifier illustration, titre et action.', 'Conserver l’adaptateur FTElement v1 tant que la source utilise cette API.'], ['404', '403', '503'].map(code => v('Erreur' + code, element('ft-carderror'), { code, 'home-url': '#accueil' }))),
  definition('FTCharcounterDirective', 'Directives', 'Compteur de caractères', 'Compteur visible et annonces de seuil sur un champ limité.', ['Associer id, label et maxlength au champ.', 'Activer data-ft-charcounter.', 'Vérifier saisie, collage, seuil et limite.'], [
    v('Textarea', '<label class="form-label" for="message">Votre message</label><textarea data-demo id="message" class="form-control" data-ft-charcounter maxlength="140"></textarea>'),
    v('PresDeLaLimite', '<label class="form-label" for="message">Votre message</label><textarea data-demo id="message" class="form-control" data-ft-charcounter maxlength="30">Un message presque complet.</textarea>'),
  ]),
  definition('FTCollapse', 'Navigation', 'Déplier un contenu', 'Web Component historique de contenu dépliable.', ['Fournir les slots trigger et bottom-content.', 'Configurer le texte alternatif et l’état initial.', 'Vérifier l’animation et le clavier.'], [false, true].map(open => v(open ? 'Ouvert' : 'Ferme', element('ft-collapse', '<div slot="trigger"><button class="btn btn-secondary"><span class="btn-content">Afficher les détails</span></button></div><div slot="bottom-content"><p>Informations complémentaires sur votre démarche.</p></div>'), { open, 'data-alternative-text': 'Masquer les détails' }))),
  definition('FTCollapseDirective', 'Directives', 'Déplier par directive', 'Déclencheur associé à un panneau par son identifiant.', ['Lier data-ft-collapse à un panneau unique.', 'Vérifier aria-expanded et aria-controls.', 'Vérifier les groupes et le texte alternatif.'], [
    v('Standard', '<button data-demo class="btn btn-secondary" data-ft-collapse="details"><span class="btn-content">Détails</span></button><div id="details"><p>Votre conseiller vous accompagne.</p></div>'),
    v('TexteAlternatif', '<button data-demo class="btn btn-secondary" data-ft-collapse="details" data-ft-collapse-alternative-txt="Masquer"><span class="btn-content">Afficher</span></button><div id="details"><p>Liste des pièces à fournir.</p></div>'),
  ]),
  definition('FTConnect', 'Formulaires', 'Connexion France Travail', 'Bouton de connexion dans les espaces candidat et professionnel.', ['Choisir espace et contraste.', 'Raccorder l’événement à l’authentification de l’application.', 'Vérifier le libellé accessible et les logos.'], ['candidat', 'pro'].flatMap(espace => ['light', 'dark'].map(mode => v(espace + '_' + mode, element('ft-connect'), { espace, mode }, { dark: mode === 'dark' })))),
  definition('FTDatepicker', 'Formulaires', 'Sélecteur de date', 'Saisie masquée et calendrier accessible officiel.', ['Fournir les slots label, label-append et error.', 'Configurer les états requis, lecture seule, désactivé et invalide.', 'Traiter les événements et vérifier le calendrier au clavier.'], [
    v('Standard', element('ft-datepicker', '<span slot="label">Date du rendez-vous</span>'), { value: '', required: false, disabled: false, readonly: false, valid: true }),
    v('Renseigne', element('ft-datepicker', '<span slot="label">Date du rendez-vous</span>'), { value: '30/11/2026' }),
    v('Obligatoire', element('ft-datepicker', '<span slot="label">Date du rendez-vous</span><span slot="label-append">Obligatoire</span>'), { required: true }),
    v('Invalide', element('ft-datepicker', '<span slot="label">Date du rendez-vous</span><span slot="error">Saisissez une date valide.</span>'), { value: '32/13/2026', valid: false }),
    v('Desactive', element('ft-datepicker', '<span slot="label">Date du rendez-vous</span>'), { disabled: true }),
    v('LectureSeule', element('ft-datepicker', '<span slot="label">Date du rendez-vous</span>'), { value: '30/11/2026', readonly: true }),
    v('DialogueCalendrier', element('ft-datepicker', '<span slot="label">Date du rendez-vous</span>'), {}, { setup: 'calendar-open', note: 'Calendrier interne ft-datepicker-dialog ouvert dans son FTDatepicker parent.' }),
  ]),
  definition('FTDialog', 'Fenêtres', 'Dialogue', 'Dialogue natif au centre ou en volet latéral.', ['Fournir un titre et le contenu des slots.', 'Raccorder les méthodes open et close.', 'Vérifier le focus, Échap et le backdrop statique.'], [
    v('Centre', modal('ft-dialog'), { type: 'center', 'static-backdrop': false }),
    v('Lateral', modal('ft-dialog'), { type: 'side' }),
    v('FondStatique', modal('ft-dialog'), { type: 'center', 'static-backdrop': true }),
  ]),
  definition('FTDirective', 'Infrastructure', 'Base des directives', 'Classe abstraite et gestionnaire de découverte des directives.', ['Créer une classe héritant de FTDirective.', 'Définir son manager et son attribut data.', 'Vérifier l’initialisation unique après insertion dynamique.'], [v('DirectivePersonnalisee', '<button class="btn btn-secondary" data-demo data-poc-toggle><span class="btn-content">Activer</span></button><p id="directive-result">Inactif</p>', {}, { setup: 'directive' })]),
  definition('FTDropdown', 'Navigation', 'Menu déroulant', 'Web Component historique avec bouton et contenu projeté.', ['Définir le label et btnclass.', 'Fournir les liens dans le contenu.', 'Vérifier l’ouverture, Échap et le clic extérieur.'], [
    v('Standard', element('ft-dropdown', '<a class="dropdown-item" href="#profil">Mon profil</a><a class="dropdown-item" href="#dossier">Mon dossier</a>'), { label: 'Mon espace', btnclass: 'btn-secondary' }),
    v('Primaire', element('ft-dropdown', '<button class="dropdown-item">Télécharger</button><button class="dropdown-item">Imprimer</button>'), { label: 'Actions', btnclass: 'btn-primary' }),
  ]),
  definition('FTDropdownDirective', 'Directives', 'Menu par directive', 'Menu positionné à partir d’un déclencheur et de son contenu.', ['Relier data-ft-dropdown à la zone du menu.', 'Appliquer les classes dropdown-menu et dropdown-item.', 'Vérifier le positionnement, Échap et le clic extérieur.'], [v('Actions', '<div class="dropdown"><button class="btn btn-secondary" data-demo data-ft-dropdown="actions"><span class="btn-content">Actions</span></button><div id="actions" class="dropdown-menu"><button class="dropdown-item">Télécharger</button><button class="dropdown-item">Imprimer</button></div></div>')]),
  definition('FTElement', 'Infrastructure', 'Base des composants', 'Base du Shadow DOM, chargement des styles et attributs observés.', ['Hériter de FTElement avec un HTMLTemplateElement.', 'Implémenter l’initialisation, les attributs et le nettoyage.', 'Vérifier la configuration avant et après connexion.'], [
    v('ShadowDom', '<poc-element data-demo label="Bonjour depuis FTElement"></poc-element>', { label: 'Bonjour depuis FTElement' }, { setup: 'element' }),
    v('SansShadowDom', '<poc-light-element data-demo></poc-light-element>', {}, { setup: 'light-element' }),
  ]),
  definition('FTFooter', 'Structure', 'Pied de page', 'Pied de page candidat, professionnel et maintenance.', ['Choisir l’espace.', 'Vérifier les liens et les groupes dépliables sur mobile.', 'Vérifier la variante maintenance.'], [
    v('Candidat', element('ft-footer'), { espace: 'candidat' }),
    v('Professionnel', element('ft-footer'), { espace: 'pro' }),
    v('Maintenance', element('ft-footer-maintenance'), { espace: 'candidat' }),
  ], { height: 1050 }),
  definition('FTFooterConseiller', 'Structure', 'Pied de page conseiller', 'Identité de l’application et liens complémentaires.', ['Configurer src, name et links.', 'Vérifier les liens dans le modèle officiel.', 'Vérifier l’affichage étroit.'], [v('Application', element('ft-footer-conseiller'), { src: './dsft/studio/logos/marque/Logo_France_Travail_RVB_Horizontal_Coul_Positif.svg', name: 'Mon application', links: [{ label: 'Aide', href: '#aide' }, { label: 'Accessibilité', href: '#accessibilite' }] })]),
  definition('FTHeader', 'Structure', 'En-têtes', 'En-têtes France Travail, génériques web, agent et maintenance.', ['Configurer espace, connexion, identité et notifications.', 'Fournir config aux en-têtes génériques.', 'Vérifier sous-menus, recherche, mobile et liens d’évitement.'], [
    v('Candidat', element('ft-header'), { espace: 'candidat', connecte: false }),
    v('Professionnel', element('ft-header'), { espace: 'pro', connecte: false }),
    v('Connecte', element('ft-header'), { espace: 'candidat', connecte: true, utilisateur: 'Camille Martin', notifications: 3 }),
    v('Web', element('ft-header-web'), { config: headerConfig }),
    v('Agent', element('ft-header-agent'), { config: headerConfig }),
    v('Maintenance', element('ft-header-maintenance'), { espace: 'candidat', connecte: false }),
  ], { height: 800, note: 'Les sous-composants internes sont enregistrés et exercés par les en-têtes. Les liens métier externes sont neutralisés dans les démonstrations.' }),
  definition('FTMaskDirective', 'Directives', 'Masque de saisie', 'Formatage des dates et heures pendant la saisie et le collage.', ['Choisir le masque date ou hour.', 'Fournir label et indication de format.', 'Vérifier collage, suppression et déplacement du curseur.'], ['date', 'hour'].map(type => v(type, `<label class="form-label" for="masque">${type === 'date' ? 'Date (JJ/MM/AAAA)' : 'Heure (HH:MM)'}</label><input data-demo id="masque" class="form-control" data-ft-mask="${type}" type="text" inputmode="numeric" />`))),
  definition('FTModal', 'Fenêtres', 'Modale', 'Modale avec boutons de validation et de fermeture configurables.', ['Fournir le titre et la configuration des boutons.', 'Vérifier les tailles et le fond statique.', 'Traiter validation, annulation et retour du focus.'], ['default', 'sm', 'lg', 'xl'].map(size => v(size, modal('ft-modal'), { size, configuration: { acceptBtnTxt: 'Confirmer', closeBtnTxt: 'Annuler' } }))),
  definition('FTModalSide', 'Fenêtres', 'Volet latéral', 'Volet avec en-tête, contenu et pied de page.', ['Renseigner label et slots.', 'Raccorder show et hide.', 'Vérifier fermeture et focus.'], [
    v('Standard', modal('ft-modalside'), { label: 'Détails du dossier' }),
    v('AvecPied', btn('Ouvrir le volet', 'open') + element('ft-modalside', '<p>Filtres de recherche</p><button slot="footer" class="btn btn-primary" data-action="close">Appliquer</button>'), { label: 'Filtres' }),
  ]),
  definition('FTPagination', 'Navigation', 'Pagination', 'Choix de la page courante et navigation précédente/suivante.', ['Renseigner total, current et variant.', 'Mettre à jour les résultats à la réception de l’événement.', 'Vérifier première, dernière page et grand total.'], [
    v('Standard', element('ft-pagination'), { total: 10, current: 1, variant: 'light' }),
    v('Intermediaire', element('ft-pagination'), { total: 25, current: 12, variant: 'light' }),
    v('DernierePage', element('ft-pagination'), { total: 10, current: 10, variant: 'light' }),
    v('UnePage', element('ft-pagination'), { total: 1, current: 1, variant: 'light' }),
    v('Sombre', element('ft-pagination'), { total: 10, current: 3, variant: 'dark' }, { dark: true }),
  ]),
  definition('FTProgressbar', 'Feedback', 'Barre de progression', 'Progression bornée de 0 à 100 avec libellé.', ['Configurer percent et le contenu projeté.', 'Vérifier les bornes et aria-valuenow.', 'Conserver la compatibilité FTElement v1.'], [0, 45, 100].map(percent => v('Progression' + percent, element('ft-progressbar', 'Complétude de votre profil'), { percent }))),
  definition('FTSpinner', 'Feedback', 'Chargement', 'Indicateur de chargement avec taille et état terminé.', ['Fournir un libellé utile aux technologies d’assistance.', 'Définir taille et état done.', 'Vérifier le passage du chargement à terminé.'], [
    ...['xs', 'sm', 'default', 'lg'].map(size => v(size, element('ft-spinner'), { size, done: false, label: 'Chargement de votre dossier' })),
    v('Termine', element('ft-spinner'), { done: true, label: 'Chargement terminé' }),
  ]),
  definition('FTStepper', 'Navigation', 'Étapes', 'Parcours à étapes, version mobile et édition.', ['Construire steps et current-path.', 'Raccorder les changements d’étape au routeur du projet.', 'Vérifier sous-étapes et mode édition.'], [
    v('Bureau', element('ft-stepper'), { steps, 'current-path': 'documents', version: 'desktop' }),
    v('Mobile', element('ft-stepper'), { steps, 'current-path': 'documents', version: 'mobile' }),
    v('SousEtapes', element('ft-stepper'), { steps: [{ ...steps[0], subSteps: [{ label: 'Identité', path: 'identite' }, { label: 'Coordonnées', path: 'coordonnees' }] }, ...steps.slice(1)], 'current-path': 'coordonnees', version: 'desktop' }),
    v('Edition', element('ft-stepper-edition'), { steps, 'current-path': 'documents', version: 'desktop' }),
  ]),
  definition('FTTablesort', 'Données', 'Tri de tableau', 'Bouton de tri avec type et direction accessibles.', ['Placer le composant dans un th de tableau.', 'Raccorder l’événement au tri des données.', 'Vérifier directions, type alpha et type chrono.'], ['default', 'alpha', 'chrono'].map(type => v(type, sortTable, { type, label: 'Métier', direction: 'none' }))),
  definition('FTTooltipDirective', 'Directives', 'Infobulle', 'Aide contextuelle positionnée au survol et au focus.', ['Fournir data-ft-tooltip et data-ft-placement.', 'Vérifier focus, survol et fermeture Échap.', 'Réserver le contenu aux informations complémentaires.'], ['top', 'right', 'bottom', 'left'].map(placement => v(placement, '<button data-demo class="btn btn-secondary"><span class="btn-content">Informations</span></button>', { 'data-ft-tooltip': 'Votre conseiller reste disponible pour vous accompagner.', 'data-ft-placement': placement }))),
  definition('FTUtils', 'Infrastructure', 'Utilitaires', 'Fonctions communes de conversion, identifiants et recherche du DOM.', ['Importer les fonctions nécessaires.', 'Vérifier les valeurs converties et les fallbacks.', 'Utiliser les fonctions de recherche adaptées au Shadow DOM.'], [v('Conversions', '<label for="boolean-value" class="form-label">Valeur booléenne</label><select id="boolean-value" class="form-control"><option>true</option><option>false</option></select><pre id="utils-result"></pre>', {}, { setup: 'utils' })]),
  definition('FTWebreader', 'Accessibilité', 'Lecture vocale', 'Barre de lecture utilisant la synthèse vocale du navigateur.', ['Définir le texte à lire dans le contenu de la page.', 'Vérifier lecture, arrêt, vitesse et navigation.', 'Tester avec les voix disponibles sur les navigateurs cibles.'], [v('Lecture', '<main id="main" data-ft-webreader><h1>Bienvenue dans votre espace</h1><p>Retrouvez vos démarches et préparez votre prochain rendez-vous avec France Travail.</p></main>' + element('ft-webreader'))], { height: 600, note: 'L’audio nécessite une action de l’utilisateur et une voix installée dans le navigateur.' }),
];
