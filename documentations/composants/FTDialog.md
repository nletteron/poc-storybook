# Dialogue — FTDialog

Dialogue natif au centre ou en volet latéral.

Source : [ft-dialog 1.0.3](https://github.com/France-Travail/webco-design-system/tree/c4ad1bc34e07afce2d420fd5edc4eef550581758/webcomponents/FTDialog). Révision : `c4ad1bc34e07afce2d420fd5edc4eef550581758`. Licence MIT conservée dans `taskbox/vendor/dsft/`.

## Livrables et état

- Sources officielles : `taskbox/vendor/dsft/FTDialog/src/`.
- Stories : `taskbox/src/design-system/stories/FTDialog.stories.tsx`.
- Dossier Storybook : France Travail / Fenêtres / Dialogue.
- Variantes intégrées : Centre, Lateral, FondStatique.
- Balises enregistrées : `ft-dialog`.

## Tâches de construction et d’intégration

1. Fournir un titre et le contenu des slots.
2. Raccorder les méthodes open et close.
3. Vérifier le focus, Échap et le backdrop statique.
4. Compiler les sources avec `npm run build:dsft`, puis vérifier la story dans Storybook.
5. Faire varier les attributs avec Controls ; conserver les objets complexes au format du modèle officiel.
6. Vérifier la navigation au clavier, les noms accessibles, les états et le rendu à 390 px et à 1440 px.

## Exemple intégré

```html
<button type="button" class="btn btn-primary" data-action="open"><span class="btn-content">Ouvrir la fenêtre</span></button><ft-dialog><h2 slot="title">Confirmer votre choix</h2><p>Les informations de votre dossier sont prêtes à être enregistrées.</p></ft-dialog>
```

Attributs de la première story :

```json
{
  "type": "center",
  "static-backdrop": false
}
```

## Configuration issue des sources

### FTDialogConfig

```ts
export interface FTDialogConfig {
  /** Type de la modale : au centre ou sur le côté comme un volet */
  type?: FTDialogType;
  /** Vrai pour afficher la modale, faux sinon */
  opened?: boolean;
  /** Si vrai, la modale ne se ferme pas quand l'utilisateur click sur le fond grisé */
  staticBackdrop?: boolean;
}
```

## Événements et vérification

- `ft-dialog-show`
- `ft-dialog-shown`
- `ft-dialog-hide`
- `ft-dialog-hidden`
- `ft-dialog-dismissed`
- `ft-dialog-accepted`

Le panneau « Dernier événement émis » de chaque démonstration affiche le nom et le détail reçu. Les liens métier sont neutralisés dans la démonstration. L’isolation dans une iframe évite les collisions d’identifiants et de styles entre stories.

Validation automatisée : `npm run test:dsft` vérifie le chargement de toutes les stories du catalogue, les balises et les erreurs JavaScript ; des interactions ciblées couvrent les principaux parcours. Une validation d’accessibilité exhaustive avec technologies d’assistance reste une tâche de recette du produit.

## Implémentations sur une même page

La page Docs de ce composant compare Angular, React, JavaScript et Nunjucks. Le sélecteur de variante et les attributs JSON s’appliquent aux quatre aperçus. Chaque panneau permet de lire et copier les fichiers réellement exécutés.

| Environnement | Source principale | Complément |
| --- | --- | --- |
| Angular | `taskbox/src/design-system/components/FTDialog/angular.component.ts` | `angular.html` et base AngularComposition |
| React | `taskbox/src/design-system/components/FTDialog/react.tsx` | Adaptateur ReactComposition |
| JavaScript | `taskbox/src/design-system/components/FTDialog/javascript.js` | Montage DOM partagé |
| Nunjucks | `taskbox/src/design-system/components/FTDialog/component.njk` | `nunjucks.js` pour les interactions |

Données communes : `components/FTDialog/composition.json`. Les styles, comportements, composants et stories sont séparés. Lire le [guide des implémentations](../05-implementations-multiframework.md) pour les contrats d’API, les prérequis et les tests.
