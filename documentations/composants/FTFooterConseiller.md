# Pied de page conseiller — FTFooterConseiller

Identité de l’application et liens complémentaires.

Source : [ft-footer-conseiller 1.3.3](https://github.com/France-Travail/webco-design-system/tree/c4ad1bc34e07afce2d420fd5edc4eef550581758/webcomponents/FTFooterConseiller). Révision : `c4ad1bc34e07afce2d420fd5edc4eef550581758`. Licence MIT conservée dans `taskbox/vendor/dsft/`.

## Livrables et état

- Sources officielles : `taskbox/vendor/dsft/FTFooterConseiller/src/`.
- Stories : `taskbox/src/design-system/stories/FTFooterConseiller.stories.tsx`.
- Dossier Storybook : France Travail / Structure / Pied de page conseiller.
- Variantes intégrées : Application.
- Balises enregistrées : `ft-footer-conseiller`.

## Tâches de construction et d’intégration

1. Configurer src, name et links.
2. Vérifier les liens dans le modèle officiel.
3. Vérifier l’affichage étroit.
4. Compiler les sources avec `npm run build:dsft`, puis vérifier la story dans Storybook.
5. Faire varier les attributs avec Controls ; conserver les objets complexes au format du modèle officiel.
6. Vérifier la navigation au clavier, les noms accessibles, les états et le rendu à 390 px et à 1440 px.

## Exemple intégré

```html
<ft-footer-conseiller></ft-footer-conseiller>
```

Attributs de la première story :

```json
{
  "src": "./dsft/studio/logos/marque/Logo_France_Travail_RVB_Horizontal_Coul_Positif.svg",
  "name": "Mon application",
  "links": [
    {
      "label": "Aide",
      "href": "#aide"
    },
    {
      "label": "Accessibilité",
      "href": "#accessibilite"
    }
  ]
}
```

## Configuration issue des sources

### FTFooterConseillerConfig

```ts
export interface FTFooterConseillerConfig {
  /** URL du logo de l'application */
  src: string;
  /** Nom de l'application */
  name: string;
  /** Liens du footer */
  links?: FTFooterConseillerLinks[];
}
```

## Événements et vérification

- `ft-footer-conseiller-contrast`

Le panneau « Dernier événement émis » de chaque démonstration affiche le nom et le détail reçu. Les liens métier sont neutralisés dans la démonstration. L’isolation dans une iframe évite les collisions d’identifiants et de styles entre stories.

Validation automatisée : `npm run test:dsft` vérifie le chargement de toutes les stories du catalogue, les balises et les erreurs JavaScript ; des interactions ciblées couvrent les principaux parcours. Une validation d’accessibilité exhaustive avec technologies d’assistance reste une tâche de recette du produit.

## Implémentations sur une même page

La page Docs de ce composant compare Angular, React, JavaScript et Nunjucks. Le sélecteur de variante et les attributs JSON s’appliquent aux quatre aperçus. Chaque panneau permet de lire et copier les fichiers réellement exécutés.

| Environnement | Source principale | Complément |
| --- | --- | --- |
| Angular | `taskbox/src/design-system/components/FTFooterConseiller/angular.component.ts` | `angular.html` et base AngularComposition |
| React | `taskbox/src/design-system/components/FTFooterConseiller/react.tsx` | Adaptateur ReactComposition |
| JavaScript | `taskbox/src/design-system/components/FTFooterConseiller/javascript.js` | Montage DOM partagé |
| Nunjucks | `taskbox/src/design-system/components/FTFooterConseiller/component.njk` | `nunjucks.js` pour les interactions |

Données communes : `components/FTFooterConseiller/composition.json`. Les styles, comportements, composants et stories sont séparés. Lire le [guide des implémentations](../05-implementations-multiframework.md) pour les contrats d’API, les prérequis et les tests.
