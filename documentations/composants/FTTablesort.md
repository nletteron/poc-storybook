# Tri de tableau — FTTablesort

Bouton de tri avec type et direction accessibles.

Source : [ft-tablesort 1.2.0](https://github.com/France-Travail/webco-design-system/tree/c4ad1bc34e07afce2d420fd5edc4eef550581758/webcomponents/FTTablesort). Révision : `c4ad1bc34e07afce2d420fd5edc4eef550581758`. Licence MIT conservée dans `taskbox/vendor/dsft/`.

## Livrables et état

- Sources officielles : `taskbox/vendor/dsft/FTTablesort/src/`.
- Stories : `taskbox/src/design-system/stories/FTTablesort.stories.tsx`.
- Dossier Storybook : France Travail / Données / Tri de tableau.
- Variantes intégrées : default, alpha, chrono.
- Balises enregistrées : `ft-tablesort`.

## Tâches de construction et d’intégration

1. Placer le composant dans un th de tableau.
2. Raccorder l’événement au tri des données.
3. Vérifier directions, type alpha et type chrono.
4. Compiler les sources avec `npm run build:dsft`, puis vérifier la story dans Storybook.
5. Faire varier les attributs avec Controls ; conserver les objets complexes au format du modèle officiel.
6. Vérifier la navigation au clavier, les noms accessibles, les états et le rendu à 390 px et à 1440 px.

## Exemple intégré

```html
<table class="table"><caption>Offres à trier</caption><thead><tr><th scope="col"><ft-tablesort></ft-tablesort></th><th scope="col">Ville</th></tr></thead><tbody><tr><td>Développeur</td><td>Paris</td></tr><tr><td>Comptable</td><td>Lyon</td></tr><tr><td>Architecte</td><td>Lille</td></tr></tbody></table>
```

Attributs de la première story :

```json
{
  "type": "default",
  "label": "Métier",
  "direction": "none"
}
```

## Configuration issue des sources

### FTTablesortConfig

```ts
export interface FTTablesortConfig {
  /** Type du tri */
  type?: FTTablesortType;
  /** Label HTML du bouton de tri, nettoyé avant injection */
  label?: string;
  /** Ordre initial du tri */
  direction?: FTTablesortDirection;
}
```

## Événements et vérification

- `ft-tablesort-sort-change`

Le panneau « Dernier événement émis » de chaque démonstration affiche le nom et le détail reçu. Les liens métier sont neutralisés dans la démonstration. L’isolation dans une iframe évite les collisions d’identifiants et de styles entre stories.

Validation automatisée : `npm run test:dsft` vérifie le chargement de toutes les stories du catalogue, les balises et les erreurs JavaScript ; des interactions ciblées couvrent les principaux parcours. Une validation d’accessibilité exhaustive avec technologies d’assistance reste une tâche de recette du produit.

## Implémentations sur une même page

La page Docs de ce composant compare Angular, React, JavaScript et Nunjucks. Le sélecteur de variante et les attributs JSON s’appliquent aux quatre aperçus. Chaque panneau permet de lire et copier les fichiers réellement exécutés.

| Environnement | Source principale | Complément |
| --- | --- | --- |
| Angular | `taskbox/src/design-system/components/FTTablesort/angular.component.ts` | `angular.html` et base AngularComposition |
| React | `taskbox/src/design-system/components/FTTablesort/react.tsx` | Adaptateur ReactComposition |
| JavaScript | `taskbox/src/design-system/components/FTTablesort/javascript.js` | Montage DOM partagé |
| Nunjucks | `taskbox/src/design-system/components/FTTablesort/component.njk` | `nunjucks.js` pour les interactions |

Données communes : `components/FTTablesort/composition.json`. Les styles, comportements, composants et stories sont séparés. Lire le [guide des implémentations](../05-implementations-multiframework.md) pour les contrats d’API, les prérequis et les tests.
