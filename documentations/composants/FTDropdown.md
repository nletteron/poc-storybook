# Menu déroulant — FTDropdown

Web Component historique avec bouton et contenu projeté.

Source : [ft-dropdown 1.5.0](https://github.com/France-Travail/webco-design-system/tree/c4ad1bc34e07afce2d420fd5edc4eef550581758/webcomponents/FTDropdown). Révision : `c4ad1bc34e07afce2d420fd5edc4eef550581758`. Licence MIT conservée dans `taskbox/vendor/dsft/`.

## Livrables et état

- Sources officielles : `taskbox/vendor/dsft/FTDropdown/src/`.
- Stories : `taskbox/src/design-system/stories/FTDropdown.stories.tsx`.
- Dossier Storybook : France Travail / Navigation / Menu déroulant.
- Variantes intégrées : Standard, Primaire.
- Balises enregistrées : `ft-dropdown`.

## Tâches de construction et d’intégration

1. Définir le label et btnclass.
2. Fournir les liens dans le contenu.
3. Vérifier l’ouverture, Échap et le clic extérieur.
4. Compiler les sources avec `npm run build:dsft`, puis vérifier la story dans Storybook.
5. Faire varier les attributs avec Controls ; conserver les objets complexes au format du modèle officiel.
6. Vérifier la navigation au clavier, les noms accessibles, les états et le rendu à 390 px et à 1440 px.

## Exemple intégré

```html
<ft-dropdown><a class="dropdown-item" href="#profil">Mon profil</a><a class="dropdown-item" href="#dossier">Mon dossier</a></ft-dropdown>
```

Attributs de la première story :

```json
{
  "label": "Mon espace",
  "btnclass": "btn-secondary"
}
```

## Configuration issue des sources

### FTDropdownConfig

```ts
export interface FTDropdownConfig {
  /** Label visible du bouton */
  label: string;
  /** Permet d'ajouter des classes au bouton en remplacant les précédentes s'il y en avait */
  btnclass?: string;
}
```

## Événements et vérification

- `ft-dropdown-close`
- `ft-dropdown-show`

Le panneau « Dernier événement émis » de chaque démonstration affiche le nom et le détail reçu. Les liens métier sont neutralisés dans la démonstration. L’isolation dans une iframe évite les collisions d’identifiants et de styles entre stories.

Validation automatisée : `npm run test:dsft` vérifie le chargement de toutes les stories du catalogue, les balises et les erreurs JavaScript ; des interactions ciblées couvrent les principaux parcours. Une validation d’accessibilité exhaustive avec technologies d’assistance reste une tâche de recette du produit.

## Implémentations sur une même page

La page Docs de ce composant compare Angular, React, JavaScript et Nunjucks. Le sélecteur de variante et les attributs JSON s’appliquent aux quatre aperçus. Chaque panneau permet de lire et copier les fichiers réellement exécutés.

| Environnement | Source principale | Complément |
| --- | --- | --- |
| Angular | `taskbox/src/design-system/components/FTDropdown/angular.component.ts` | `angular.html` et base AngularComposition |
| React | `taskbox/src/design-system/components/FTDropdown/react.tsx` | Adaptateur ReactComposition |
| JavaScript | `taskbox/src/design-system/components/FTDropdown/javascript.js` | Montage DOM partagé |
| Nunjucks | `taskbox/src/design-system/components/FTDropdown/component.njk` | `nunjucks.js` pour les interactions |

Données communes : `components/FTDropdown/composition.json`. Les styles, comportements, composants et stories sont séparés. Lire le [guide des implémentations](../05-implementations-multiframework.md) pour les contrats d’API, les prérequis et les tests.
