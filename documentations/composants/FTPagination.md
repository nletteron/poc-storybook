# Pagination — FTPagination

Choix de la page courante et navigation précédente/suivante.

Source : [ft-pagination 1.1.4](https://github.com/France-Travail/webco-design-system/tree/c4ad1bc34e07afce2d420fd5edc4eef550581758/webcomponents/FTPagination). Révision : `c4ad1bc34e07afce2d420fd5edc4eef550581758`. Licence MIT conservée dans `taskbox/vendor/dsft/`.

## Livrables et état

- Sources officielles : `taskbox/vendor/dsft/FTPagination/src/`.
- Stories : `taskbox/src/design-system/stories/FTPagination.stories.tsx`.
- Dossier Storybook : France Travail / Navigation / Pagination.
- Variantes intégrées : Standard, Intermediaire, DernierePage, UnePage, Sombre.
- Balises enregistrées : `ft-pagination`.

## Tâches de construction et d’intégration

1. Renseigner total, current et variant.
2. Mettre à jour les résultats à la réception de l’événement.
3. Vérifier première, dernière page et grand total.
4. Compiler les sources avec `npm run build:dsft`, puis vérifier la story dans Storybook.
5. Faire varier les attributs avec Controls ; conserver les objets complexes au format du modèle officiel.
6. Vérifier la navigation au clavier, les noms accessibles, les états et le rendu à 390 px et à 1440 px.

## Exemple intégré

```html
<ft-pagination></ft-pagination>
```

Attributs de la première story :

```json
{
  "total": 10,
  "current": 1,
  "variant": "light"
}
```

## Configuration issue des sources

### FTPaginationConfig

```ts
export interface FTPaginationConfig {
  /** Nombre de pages au total */
  total: number;
  /** Page courante */
  current?: number;
  /** Affichage clair ou sombre */
  variant?: FTPaginationVariant;
}
```

## Événements et vérification

- `ft-pagination-page-change`

Le panneau « Dernier événement émis » de chaque démonstration affiche le nom et le détail reçu. Les liens métier sont neutralisés dans la démonstration. L’isolation dans une iframe évite les collisions d’identifiants et de styles entre stories.

Validation automatisée : `npm run test:dsft` vérifie le chargement de toutes les stories du catalogue, les balises et les erreurs JavaScript ; des interactions ciblées couvrent les principaux parcours. Une validation d’accessibilité exhaustive avec technologies d’assistance reste une tâche de recette du produit.

## Implémentations sur une même page

La page Docs de ce composant compare Angular, React, JavaScript et Nunjucks. Le sélecteur de variante et les attributs JSON s’appliquent aux quatre aperçus. Chaque panneau permet de lire et copier les fichiers réellement exécutés.

| Environnement | Source principale | Complément |
| --- | --- | --- |
| Angular | `taskbox/src/design-system/components/FTPagination/angular.component.ts` | `angular.html` et base AngularComposition |
| React | `taskbox/src/design-system/components/FTPagination/react.tsx` | Adaptateur ReactComposition |
| JavaScript | `taskbox/src/design-system/components/FTPagination/javascript.js` | Montage DOM partagé |
| Nunjucks | `taskbox/src/design-system/components/FTPagination/component.njk` | `nunjucks.js` pour les interactions |

Données communes : `components/FTPagination/composition.json`. Les styles, comportements, composants et stories sont séparés. Lire le [guide des implémentations](../05-implementations-multiframework.md) pour les contrats d’API, les prérequis et les tests.
