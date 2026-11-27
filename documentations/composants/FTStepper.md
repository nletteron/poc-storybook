# Étapes — FTStepper

Parcours à étapes, version mobile et édition.

Source : [ft-stepper 1.5.1](https://github.com/France-Travail/webco-design-system/tree/c4ad1bc34e07afce2d420fd5edc4eef550581758/webcomponents/FTStepper). Révision : `c4ad1bc34e07afce2d420fd5edc4eef550581758`. Licence MIT conservée dans `taskbox/vendor/dsft/`.

## Livrables et état

- Sources officielles : `taskbox/vendor/dsft/FTStepper/src/`.
- Stories : `taskbox/src/design-system/stories/FTStepper.stories.tsx`.
- Dossier Storybook : France Travail / Navigation / Étapes.
- Variantes intégrées : Bureau, Mobile, SousEtapes, Edition.
- Balises enregistrées : `ft-stepper-edition`, `ft-stepper`.

## Tâches de construction et d’intégration

1. Construire steps et current-path.
2. Raccorder les changements d’étape au routeur du projet.
3. Vérifier sous-étapes et mode édition.
4. Compiler les sources avec `npm run build:dsft`, puis vérifier la story dans Storybook.
5. Faire varier les attributs avec Controls ; conserver les objets complexes au format du modèle officiel.
6. Vérifier la navigation au clavier, les noms accessibles, les états et le rendu à 390 px et à 1440 px.

## Exemple intégré

```html
<ft-stepper></ft-stepper>
```

Attributs de la première story :

```json
{
  "steps": [
    {
      "label": "Informations",
      "path": "informations",
      "substepAsPages": true
    },
    {
      "label": "Documents",
      "path": "documents",
      "substepAsPages": true
    },
    {
      "label": "Confirmation",
      "path": "confirmation",
      "substepAsPages": true
    }
  ],
  "current-path": "documents",
  "version": "desktop"
}
```

## Configuration issue des sources

### FTStepperConfig

```ts
export interface FTStepperConfig {
  /** Tableau des étapes et sous-étapes */
  steps: FTStepperStepModel[];
  /** Etape ou sous-étape en cours */
  currentPath?: string;
  /** Version du composant */
  version?: FTStepperVersion;
}
```

## Événements et vérification

Pas d’événement public dédié recensé : vérifier les interactions natives ou les méthodes exposées.

Le panneau « Dernier événement émis » de chaque démonstration affiche le nom et le détail reçu. Les liens métier sont neutralisés dans la démonstration. L’isolation dans une iframe évite les collisions d’identifiants et de styles entre stories.

Validation automatisée : `npm run test:dsft` vérifie le chargement de toutes les stories du catalogue, les balises et les erreurs JavaScript ; des interactions ciblées couvrent les principaux parcours. Une validation d’accessibilité exhaustive avec technologies d’assistance reste une tâche de recette du produit.

## Implémentations sur une même page

La page Docs de ce composant compare Angular, React, JavaScript et Nunjucks. Le sélecteur de variante et les attributs JSON s’appliquent aux quatre aperçus. Chaque panneau permet de lire et copier les fichiers réellement exécutés.

| Environnement | Source principale | Complément |
| --- | --- | --- |
| Angular | `taskbox/src/design-system/components/FTStepper/angular.component.ts` | `angular.html` et base AngularComposition |
| React | `taskbox/src/design-system/components/FTStepper/react.tsx` | Adaptateur ReactComposition |
| JavaScript | `taskbox/src/design-system/components/FTStepper/javascript.js` | Montage DOM partagé |
| Nunjucks | `taskbox/src/design-system/components/FTStepper/component.njk` | `nunjucks.js` pour les interactions |

Données communes : `components/FTStepper/composition.json`. Les styles, comportements, composants et stories sont séparés. Lire le [guide des implémentations](../05-implementations-multiframework.md) pour les contrats d’API, les prérequis et les tests.
