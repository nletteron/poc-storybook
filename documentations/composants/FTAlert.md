# Alerte — FTAlert

Messages contextuels avec annonce et fermeture facultative.

Source : [ft-alert 1.8.2](https://github.com/France-Travail/webco-design-system/tree/c4ad1bc34e07afce2d420fd5edc4eef550581758/webcomponents/FTAlert). Révision : `c4ad1bc34e07afce2d420fd5edc4eef550581758`. Licence MIT conservée dans `taskbox/vendor/dsft/`.

## Livrables et état

- Sources officielles : `taskbox/vendor/dsft/FTAlert/src/`.
- Stories : `taskbox/src/design-system/stories/FTAlert.stories.tsx`.
- Dossier Storybook : France Travail / Feedback / Alerte.
- Variantes intégrées : info, success, warning, error, Fermeture.
- Balises enregistrées : `ft-alert`.

## Tâches de construction et d’intégration

1. Configurer les quatre niveaux de message.
2. Associer la fermeture à un élément de reprise du focus.
3. Vérifier l’annonce et l’événement de fermeture.
4. Compiler les sources avec `npm run build:dsft`, puis vérifier la story dans Storybook.
5. Faire varier les attributs avec Controls ; conserver les objets complexes au format du modèle officiel.
6. Vérifier la navigation au clavier, les noms accessibles, les états et le rendu à 390 px et à 1440 px.

## Exemple intégré

```html
<ft-alert><p>Votre dossier a été mis à jour.</p></ft-alert>
```

Attributs de la première story :

```json
{
  "version": "info",
  "notify": false
}
```

## Configuration issue des sources

### FTAlertConfig

```ts
export interface FTAlertConfig {
  /** Permet de spécifier le type d'alerte */
  version?: FTAlertVersion;
  /** Permet d'afficher ou non la croix de fermeture sur l'alerte. La valeur attendue est l'ID d'un élément pouvant prendre le focus */
  nextfocus?: string;
  /** Permet aux lecteurs d'écran de notifier l'utilisateur de l'apparition d'une alerte */
  notify?: boolean;
}
```

## Événements et vérification

- `ft-alert-close`

Le panneau « Dernier événement émis » de chaque démonstration affiche le nom et le détail reçu. Les liens métier sont neutralisés dans la démonstration. L’isolation dans une iframe évite les collisions d’identifiants et de styles entre stories.

Validation automatisée : `npm run test:dsft` vérifie le chargement de toutes les stories du catalogue, les balises et les erreurs JavaScript ; des interactions ciblées couvrent les principaux parcours. Une validation d’accessibilité exhaustive avec technologies d’assistance reste une tâche de recette du produit.

## Implémentations sur une même page

La page Docs de ce composant compare Angular, React, JavaScript et Nunjucks. Le sélecteur de variante et les attributs JSON s’appliquent aux quatre aperçus. Chaque panneau permet de lire et copier les fichiers réellement exécutés.

| Environnement | Source principale | Complément |
| --- | --- | --- |
| Angular | `taskbox/src/design-system/components/FTAlert/angular.component.ts` | `angular.html` et base AngularComposition |
| React | `taskbox/src/design-system/components/FTAlert/react.tsx` | Adaptateur ReactComposition |
| JavaScript | `taskbox/src/design-system/components/FTAlert/javascript.js` | Montage DOM partagé |
| Nunjucks | `taskbox/src/design-system/components/FTAlert/component.njk` | `nunjucks.js` pour les interactions |

Données communes : `components/FTAlert/composition.json`. Les styles, comportements, composants et stories sont séparés. Lire le [guide des implémentations](../05-implementations-multiframework.md) pour les contrats d’API, les prérequis et les tests.
