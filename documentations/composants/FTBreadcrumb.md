# Fil d’Ariane — FTBreadcrumb

Hiérarchie de navigation avec adaptation à la largeur disponible.

Source : [ft-breadcrumb 1.2.0](https://github.com/France-Travail/webco-design-system/tree/c4ad1bc34e07afce2d420fd5edc4eef550581758/webcomponents/FTBreadcrumb). Révision : `c4ad1bc34e07afce2d420fd5edc4eef550581758`. Licence MIT conservée dans `taskbox/vendor/dsft/`.

## Livrables et état

- Sources officielles : `taskbox/vendor/dsft/FTBreadcrumb/src/`.
- Stories : `taskbox/src/design-system/stories/FTBreadcrumb.stories.tsx`.
- Dossier Storybook : France Travail / Navigation / Fil d’Ariane.
- Variantes intégrées : Standard, CheminLong.
- Balises enregistrées : `ft-breadcrumb`.

## Tâches de construction et d’intégration

1. Renseigner les liens et la page courante sans href.
2. Vérifier le repli sur mobile.
3. Vérifier l’intitulé de navigation accessible.
4. Compiler les sources avec `npm run build:dsft`, puis vérifier la story dans Storybook.
5. Faire varier les attributs avec Controls ; conserver les objets complexes au format du modèle officiel.
6. Vérifier la navigation au clavier, les noms accessibles, les états et le rendu à 390 px et à 1440 px.

## Exemple intégré

```html
<ft-breadcrumb></ft-breadcrumb>
```

Attributs de la première story :

```json
{
  "links": [
    {
      "label": "Accueil",
      "href": "#accueil"
    },
    {
      "label": "Mes démarches",
      "href": "#demarches"
    },
    {
      "label": "Mon dossier"
    }
  ]
}
```

## Configuration issue des sources

### FTBreadcrumbConfig

```ts
export interface FTBreadcrumbConfig {
  /** Liens du fil d'ariane */
  links: FTBreadcrumbLinks[];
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
| Angular | `taskbox/src/design-system/components/FTBreadcrumb/angular.component.ts` | `angular.html` et base AngularComposition |
| React | `taskbox/src/design-system/components/FTBreadcrumb/react.tsx` | Adaptateur ReactComposition |
| JavaScript | `taskbox/src/design-system/components/FTBreadcrumb/javascript.js` | Montage DOM partagé |
| Nunjucks | `taskbox/src/design-system/components/FTBreadcrumb/component.njk` | `nunjucks.js` pour les interactions |

Données communes : `components/FTBreadcrumb/composition.json`. Les styles, comportements, composants et stories sont séparés. Lire le [guide des implémentations](../05-implementations-multiframework.md) pour les contrats d’API, les prérequis et les tests.
