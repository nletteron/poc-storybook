# Utilitaires — FTUtils

Fonctions communes de conversion, identifiants et recherche du DOM.

Source : [@dsft/ft-utils 1.10.2](https://github.com/France-Travail/webco-design-system/tree/c4ad1bc34e07afce2d420fd5edc4eef550581758/webcomponents/FTUtils). Révision : `c4ad1bc34e07afce2d420fd5edc4eef550581758`. Licence MIT conservée dans `taskbox/vendor/dsft/`.

## Livrables et état

- Sources officielles : `taskbox/vendor/dsft/FTUtils/src/`.
- Stories : `taskbox/src/design-system/stories/FTUtils.stories.tsx`.
- Dossier Storybook : France Travail / Infrastructure / Utilitaires.
- Variantes intégrées : Conversions.
- Balises enregistrées : module technique sans balise visuelle propre.

## Tâches de construction et d’intégration

1. Importer les fonctions nécessaires.
2. Vérifier les valeurs converties et les fallbacks.
3. Utiliser les fonctions de recherche adaptées au Shadow DOM.
4. Compiler les sources avec `npm run build:dsft`, puis vérifier la story dans Storybook.
5. Faire varier les attributs avec Controls ; conserver les objets complexes au format du modèle officiel.
6. Vérifier la navigation au clavier, les noms accessibles, les états et le rendu à 390 px et à 1440 px.

## Exemple intégré

```html
<label for="boolean-value" class="form-label">Valeur booléenne</label><select id="boolean-value" class="form-control"><option>true</option><option>false</option></select><pre id="utils-result"></pre>
```

Attributs de la première story :

```json
{}
```

## Événements et vérification

Pas d’événement public dédié recensé : vérifier les interactions natives ou les méthodes exposées.

Le panneau « Dernier événement émis » de chaque démonstration affiche le nom et le détail reçu. Les liens métier sont neutralisés dans la démonstration. L’isolation dans une iframe évite les collisions d’identifiants et de styles entre stories.

Validation automatisée : `npm run test:dsft` vérifie le chargement de toutes les stories du catalogue, les balises et les erreurs JavaScript ; des interactions ciblées couvrent les principaux parcours. Une validation d’accessibilité exhaustive avec technologies d’assistance reste une tâche de recette du produit.

## Implémentations sur une même page

La page Docs de ce composant compare Angular, React, JavaScript et Nunjucks. Le sélecteur de variante et les attributs JSON s’appliquent aux quatre aperçus. Chaque panneau permet de lire et copier les fichiers réellement exécutés.

| Environnement | Source principale | Complément |
| --- | --- | --- |
| Angular | `taskbox/src/design-system/components/FTUtils/angular.component.ts` | `angular.html` et base AngularComposition |
| React | `taskbox/src/design-system/components/FTUtils/react.tsx` | Adaptateur ReactComposition |
| JavaScript | `taskbox/src/design-system/components/FTUtils/javascript.js` | Montage DOM partagé |
| Nunjucks | `taskbox/src/design-system/components/FTUtils/component.njk` | `nunjucks.js` pour les interactions |

Données communes : `components/FTUtils/composition.json`. Les styles, comportements, composants et stories sont séparés. Lire le [guide des implémentations](../05-implementations-multiframework.md) pour les contrats d’API, les prérequis et les tests.
