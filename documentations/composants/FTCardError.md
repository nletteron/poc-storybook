# Page d’erreur — FTCardError

Présentation des erreurs 403, 404 et 503.

Source : [ft-carderror 1.2.2](https://github.com/France-Travail/webco-design-system/tree/c4ad1bc34e07afce2d420fd5edc4eef550581758/webcomponents/FTCardError). Révision : `c4ad1bc34e07afce2d420fd5edc4eef550581758`. Licence MIT conservée dans `taskbox/vendor/dsft/`.

## Livrables et état

- Sources officielles : `taskbox/vendor/dsft/FTCardError/src/`.
- Stories : `taskbox/src/design-system/stories/FTCardError.stories.tsx`.
- Dossier Storybook : France Travail / Feedback / Page d’erreur.
- Variantes intégrées : Erreur404, Erreur403, Erreur503.
- Balises enregistrées : `ft-carderror`.

Compatibilité nécessaire : cette source utilise encore le contrat FTElement v1. Le build la relie à `taskbox/scripts/compat/ft-element-v1.ts` (templates texte, configuration initiale, setters et contrôle CSS), sans modifier les fichiers tiers.

## Tâches de construction et d’intégration

1. Choisir le code et le lien de retour.
2. Vérifier illustration, titre et action.
3. Conserver l’adaptateur FTElement v1 tant que la source utilise cette API.
4. Compiler les sources avec `npm run build:dsft`, puis vérifier la story dans Storybook.
5. Faire varier les attributs avec Controls ; conserver les objets complexes au format du modèle officiel.
6. Vérifier la navigation au clavier, les noms accessibles, les états et le rendu à 390 px et à 1440 px.

## Exemple intégré

```html
<ft-carderror></ft-carderror>
```

Attributs de la première story :

```json
{
  "code": "404",
  "home-url": "#accueil"
}
```

## Configuration issue des sources

### FTCardErrorConfig

```ts
export interface FTCardErrorConfig {
  /** Code de l'erreur à afficher */
  code?: FTCardErrorCode;
  /** URL de la page d'accueil */
  homeUrl?: string;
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
| Angular | `taskbox/src/design-system/components/FTCardError/angular.component.ts` | `angular.html` et base AngularComposition |
| React | `taskbox/src/design-system/components/FTCardError/react.tsx` | Adaptateur ReactComposition |
| JavaScript | `taskbox/src/design-system/components/FTCardError/javascript.js` | Montage DOM partagé |
| Nunjucks | `taskbox/src/design-system/components/FTCardError/component.njk` | `nunjucks.js` pour les interactions |

Données communes : `components/FTCardError/composition.json`. Les styles, comportements, composants et stories sont séparés. Lire le [guide des implémentations](../05-implementations-multiframework.md) pour les contrats d’API, les prérequis et les tests.
