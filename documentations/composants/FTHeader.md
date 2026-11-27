# En-têtes — FTHeader

En-têtes France Travail, génériques web, agent et maintenance.

Source : [ft-header 2.0.0](https://github.com/France-Travail/webco-design-system/tree/c4ad1bc34e07afce2d420fd5edc4eef550581758/webcomponents/FTHeader). Révision : `c4ad1bc34e07afce2d420fd5edc4eef550581758`. Licence MIT conservée dans `taskbox/vendor/dsft/`.

## Livrables et état

- Sources officielles : `taskbox/vendor/dsft/FTHeader/src/`.
- Stories : `taskbox/src/design-system/stories/FTHeader.stories.tsx`.
- Dossier Storybook : France Travail / Structure / En-têtes.
- Variantes intégrées : Candidat, Professionnel, Connecte, Web, Agent, Maintenance.
- Balises enregistrées : `ft-header-agent`, `ft-header-maintenance`, `ft-header`, `ft-header-actions-connexion`, `ft-header-actions-notifications`, `ft-header-actions-search`, `ft-header-actions-user`, `ft-header-actions`, `ft-header-actualites-thematiques-candidat`, `ft-header-actualites-une`, `ft-header-actualites-difficultes-pro`, `ft-header-actualites-diversite-pro`, `ft-header-deconnexion-btn`, `ft-header-menu-actualites`, `ft-header-menu-services`, `ft-header-mobile`, `ft-header-mobile-modales`, `ft-header-mobile-notifs`, `ft-header-notifications`, `ft-header-search`, `ft-header-services-connecte`, `ft-header-subnav-connecte`, `ft-header-services`, `ft-header-plus-services`, `ft-header-related-candidat`, `ft-header-related-pro`, `ft-header-web`, `ft-header-mobile-menu`, `ft-header-skiplinks`.

Les sous-composants internes sont enregistrés et exercés par les en-têtes. Les liens métier externes sont neutralisés dans les démonstrations.

## Tâches de construction et d’intégration

1. Configurer espace, connexion, identité et notifications.
2. Fournir config aux en-têtes génériques.
3. Vérifier sous-menus, recherche, mobile et liens d’évitement.
4. Compiler les sources avec `npm run build:dsft`, puis vérifier la story dans Storybook.
5. Faire varier les attributs avec Controls ; conserver les objets complexes au format du modèle officiel.
6. Vérifier la navigation au clavier, les noms accessibles, les états et le rendu à 390 px et à 1440 px.

## Exemple intégré

```html
<ft-header></ft-header>
```

Attributs de la première story :

```json
{
  "espace": "candidat",
  "connecte": false
}
```

## Configuration issue des sources

### FTHeaderGenericConfig

```ts
export interface FTHeaderGenericConfig {
  logo: FTHeaderGenericLogo | FTHeaderGenericLogoAgent;
  menu?: (FTHeaderGenericMenuLink | FTHeaderGenericMenuSubnav | FTHeaderGenericMenuCustom)[];
}
```

### FTHeaderMaintenanceConfig

```ts
export interface FTHeaderMaintenanceConfig {
  /** Affiche le mode connecté ou déconnecté */
  connecte?: boolean;
  /** Espace de la page affichée */
  espace?: FTHeaderMaintenanceEspace;
  /** **Mode connecté** - Nom de l'utilisateur connecté */
  utilisateur?: string;
}
```

### FTHeaderConfig

```ts
export interface FTHeaderConfig {
  /** Affiche le mode connecté ou déconnecté */
  connecte?: boolean;
  /** Espace de la page affichée */
  espace?: FTHeaderEspace;
  /** **Mode connecté** - Nom de l'utilisateur connecté */
  utilisateur?: string;
  /** **Mode connecté** - Nombre de courriers reçus pour un utilisateur connecté ou liste des notifications reçues */
  notifications?: number | FTHeaderNotification[];
  /** **Mode connecté & espace candidat** - Menu des services connectés sur l'espace candidat */
  services?: FTHeaderThematique[];
}
```

## Événements et vérification

- `ft-header-skiplink`
- `ft-modal-accepted`
- `ft-modal-hidden`
- `ft-header-alert-click`

Le panneau « Dernier événement émis » de chaque démonstration affiche le nom et le détail reçu. Les liens métier sont neutralisés dans la démonstration. L’isolation dans une iframe évite les collisions d’identifiants et de styles entre stories.

Validation automatisée : `npm run test:dsft` vérifie le chargement de toutes les stories du catalogue, les balises et les erreurs JavaScript ; des interactions ciblées couvrent les principaux parcours. Une validation d’accessibilité exhaustive avec technologies d’assistance reste une tâche de recette du produit.

## Implémentations sur une même page

La page Docs de ce composant compare Angular, React, JavaScript et Nunjucks. Le sélecteur de variante et les attributs JSON s’appliquent aux quatre aperçus. Chaque panneau permet de lire et copier les fichiers réellement exécutés.

| Environnement | Source principale | Complément |
| --- | --- | --- |
| Angular | `taskbox/src/design-system/components/FTHeader/angular.component.ts` | `angular.html` et base AngularComposition |
| React | `taskbox/src/design-system/components/FTHeader/react.tsx` | Adaptateur ReactComposition |
| JavaScript | `taskbox/src/design-system/components/FTHeader/javascript.js` | Montage DOM partagé |
| Nunjucks | `taskbox/src/design-system/components/FTHeader/component.njk` | `nunjucks.js` pour les interactions |

Données communes : `components/FTHeader/composition.json`. Les styles, comportements, composants et stories sont séparés. Lire le [guide des implémentations](../05-implementations-multiframework.md) pour les contrats d’API, les prérequis et les tests.
