# Centre d’accessibilité — FTAccessibilityCenter

Préférences de lecture et de police, intégrées dans une modale.

Source : [ft-accessibility-center 1.1.0](https://github.com/France-Travail/webco-design-system/tree/c4ad1bc34e07afce2d420fd5edc4eef550581758/webcomponents/FTAccessibilityCenter). Révision : `c4ad1bc34e07afce2d420fd5edc4eef550581758`. Licence MIT conservée dans `taskbox/vendor/dsft/`.

## Livrables et état

- Sources officielles : `taskbox/vendor/dsft/FTAccessibilityCenter/src/`.
- Stories : `taskbox/src/design-system/stories/FTAccessibilityCenter.stories.tsx`.
- Dossier Storybook : France Travail / Accessibilité / Centre d’accessibilité.
- Variantes intégrées : Preferences.
- Balises enregistrées : `ft-accessibility-center`.

Les préférences sont mémorisées sur le domaine local de Storybook. La synthèse vocale dépend des voix du navigateur.

## Tâches de construction et d’intégration

1. Placer le centre dans FTModal.
2. Vérifier la lecture, les polices et la persistance des préférences.
3. Vérifier validation, annulation et retour du focus.
4. Compiler les sources avec `npm run build:dsft`, puis vérifier la story dans Storybook.
5. Faire varier les attributs avec Controls ; conserver les objets complexes au format du modèle officiel.
6. Vérifier la navigation au clavier, les noms accessibles, les états et le rendu à 390 px et à 1440 px.

## Exemple intégré

```html
<button type="button" class="btn btn-primary" data-action="open"><span class="btn-content">Préférences d’accessibilité</span></button><ft-modal><h2 slot="title">Accessibilité</h2><ft-accessibility-center></ft-accessibility-center></ft-modal>
```

Attributs de la première story :

```json
{}
```

## Événements et vérification

- `ft-modal-accepted`
- `ft-modal-dismissed`

Le panneau « Dernier événement émis » de chaque démonstration affiche le nom et le détail reçu. Les liens métier sont neutralisés dans la démonstration. L’isolation dans une iframe évite les collisions d’identifiants et de styles entre stories.

Validation automatisée : `npm run test:dsft` vérifie le chargement de toutes les stories du catalogue, les balises et les erreurs JavaScript ; des interactions ciblées couvrent les principaux parcours. Une validation d’accessibilité exhaustive avec technologies d’assistance reste une tâche de recette du produit.

## Implémentations sur une même page

La page Docs de ce composant compare Angular, React, JavaScript et Nunjucks. Le sélecteur de variante et les attributs JSON s’appliquent aux quatre aperçus. Chaque panneau permet de lire et copier les fichiers réellement exécutés.

| Environnement | Source principale | Complément |
| --- | --- | --- |
| Angular | `taskbox/src/design-system/components/FTAccessibilityCenter/angular.component.ts` | `angular.html` et base AngularComposition |
| React | `taskbox/src/design-system/components/FTAccessibilityCenter/react.tsx` | Adaptateur ReactComposition |
| JavaScript | `taskbox/src/design-system/components/FTAccessibilityCenter/javascript.js` | Montage DOM partagé |
| Nunjucks | `taskbox/src/design-system/components/FTAccessibilityCenter/component.njk` | `nunjucks.js` pour les interactions |

Données communes : `components/FTAccessibilityCenter/composition.json`. Les styles, comportements, composants et stories sont séparés. Lire le [guide des implémentations](../05-implementations-multiframework.md) pour les contrats d’API, les prérequis et les tests.
