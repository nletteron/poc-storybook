# Chargement automatique — FTAutoloader

Découverte des balises et directives par observation du DOM.

Source : [ft-autoloader 2.18.0](https://github.com/France-Travail/webco-design-system/tree/c4ad1bc34e07afce2d420fd5edc4eef550581758/webcomponents/FTAutoloader). Révision : `c4ad1bc34e07afce2d420fd5edc4eef550581758`. Licence MIT conservée dans `taskbox/vendor/dsft/`.

## Livrables et état

- Sources officielles : `taskbox/vendor/dsft/FTAutoloader/src/`.
- Stories : `taskbox/src/design-system/stories/FTAutoloader.stories.tsx`.
- Dossier Storybook : France Travail / Infrastructure / Chargement automatique.
- Variantes intégrées : Decouverte.
- Balises enregistrées : module technique sans balise visuelle propre.

Le bundle local préenregistre les composants. Cette story exécute le vrai chargeur et son observer ; elle ne mesure pas un téléchargement différé depuis le CDN.

## Tâches de construction et d’intégration

1. Compiler le chargeur officiel et configurer ses URL.
2. Vérifier la découverte après insertion dynamique.
3. Choisir entre chargement explicite et chargement à la demande.
4. Compiler les sources avec `npm run build:dsft`, puis vérifier la story dans Storybook.
5. Faire varier les attributs avec Controls ; conserver les objets complexes au format du modèle officiel.
6. Vérifier la navigation au clavier, les noms accessibles, les états et le rendu à 390 px et à 1440 px.

## Exemple intégré

```html
<p>Insérer un composant pour vérifier la découverte du DOM.</p><button type="button" class="btn btn-primary" data-action="add-spinner"><span class="btn-content">Ajouter un spinner</span></button><div id="dynamic-components"></div><output id="loader-state"></output>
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
| Angular | `taskbox/src/design-system/components/FTAutoloader/angular.component.ts` | `angular.html` et base AngularComposition |
| React | `taskbox/src/design-system/components/FTAutoloader/react.tsx` | Adaptateur ReactComposition |
| JavaScript | `taskbox/src/design-system/components/FTAutoloader/javascript.js` | Montage DOM partagé |
| Nunjucks | `taskbox/src/design-system/components/FTAutoloader/component.njk` | `nunjucks.js` pour les interactions |

Données communes : `components/FTAutoloader/composition.json`. Les styles, comportements, composants et stories sont séparés. Lire le [guide des implémentations](../05-implementations-multiframework.md) pour les contrats d’API, les prérequis et les tests.
