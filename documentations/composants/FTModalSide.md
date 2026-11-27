# Volet latéral — FTModalSide

Volet avec en-tête, contenu et pied de page.

Source : [ft-modalside 1.5.2](https://github.com/France-Travail/webco-design-system/tree/c4ad1bc34e07afce2d420fd5edc4eef550581758/webcomponents/FTModalSide). Révision : `c4ad1bc34e07afce2d420fd5edc4eef550581758`. Licence MIT conservée dans `taskbox/vendor/dsft/`.

## Livrables et état

- Sources officielles : `taskbox/vendor/dsft/FTModalSide/src/`.
- Stories : `taskbox/src/design-system/stories/FTModalSide.stories.tsx`.
- Dossier Storybook : France Travail / Fenêtres / Volet latéral.
- Variantes intégrées : Standard, AvecPied.
- Balises enregistrées : `ft-modalside`.

## Tâches de construction et d’intégration

1. Renseigner label et slots.
2. Raccorder show et hide.
3. Vérifier fermeture et focus.
4. Compiler les sources avec `npm run build:dsft`, puis vérifier la story dans Storybook.
5. Faire varier les attributs avec Controls ; conserver les objets complexes au format du modèle officiel.
6. Vérifier la navigation au clavier, les noms accessibles, les états et le rendu à 390 px et à 1440 px.

## Exemple intégré

```html
<button type="button" class="btn btn-primary" data-action="open"><span class="btn-content">Ouvrir la fenêtre</span></button><ft-modalside><h2 slot="title">Confirmer votre choix</h2><p>Les informations de votre dossier sont prêtes à être enregistrées.</p></ft-modalside>
```

Attributs de la première story :

```json
{
  "label": "Détails du dossier"
}
```

## Configuration issue des sources

### FTModalSideConfig

```ts
export interface FTModalSideConfig {
  /** Vrai pour afficher la modale, faux sinon */
  open?: boolean;
  /** Titre de la modale, il est affiché dans le header et en rappel dans le label caché du bouton de fermeture */
  label: string;
}
```

## Événements et vérification

- `ft-modal-show`
- `ft-modal-shown`
- `ft-modal-hide`
- `ft-modal-hide-prevented`
- `ft-modal-hidden`
- `ft-modal-dismissed`
- `ft-modal-dismissed-prevented`
- `ft-modal-accepted`
- `ft-modal-accepted-prevented`

Le panneau « Dernier événement émis » de chaque démonstration affiche le nom et le détail reçu. Les liens métier sont neutralisés dans la démonstration. L’isolation dans une iframe évite les collisions d’identifiants et de styles entre stories.

Validation automatisée : `npm run test:dsft` vérifie le chargement de toutes les stories du catalogue, les balises et les erreurs JavaScript ; des interactions ciblées couvrent les principaux parcours. Une validation d’accessibilité exhaustive avec technologies d’assistance reste une tâche de recette du produit.

## Implémentations sur une même page

La page Docs de ce composant compare Angular, React, JavaScript et Nunjucks. Le sélecteur de variante et les attributs JSON s’appliquent aux quatre aperçus. Chaque panneau permet de lire et copier les fichiers réellement exécutés.

| Environnement | Source principale | Complément |
| --- | --- | --- |
| Angular | `taskbox/src/design-system/components/FTModalSide/angular.component.ts` | `angular.html` et base AngularComposition |
| React | `taskbox/src/design-system/components/FTModalSide/react.tsx` | Adaptateur ReactComposition |
| JavaScript | `taskbox/src/design-system/components/FTModalSide/javascript.js` | Montage DOM partagé |
| Nunjucks | `taskbox/src/design-system/components/FTModalSide/component.njk` | `nunjucks.js` pour les interactions |

Données communes : `components/FTModalSide/composition.json`. Les styles, comportements, composants et stories sont séparés. Lire le [guide des implémentations](../05-implementations-multiframework.md) pour les contrats d’API, les prérequis et les tests.
