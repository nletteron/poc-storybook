# Lecture vocale — FTWebreader

Barre de lecture utilisant la synthèse vocale du navigateur.

Source : [ft-webreader 1.3.2](https://github.com/France-Travail/webco-design-system/tree/c4ad1bc34e07afce2d420fd5edc4eef550581758/webcomponents/FTWebreader). Révision : `c4ad1bc34e07afce2d420fd5edc4eef550581758`. Licence MIT conservée dans `taskbox/vendor/dsft/`.

## Livrables et état

- Sources officielles : `taskbox/vendor/dsft/FTWebreader/src/`.
- Stories : `taskbox/src/design-system/stories/FTWebreader.stories.tsx`.
- Dossier Storybook : France Travail / Accessibilité / Lecture vocale.
- Variantes intégrées : Lecture.
- Balises enregistrées : `ft-webreader`.

L’audio nécessite une action de l’utilisateur et une voix installée dans le navigateur.

## Tâches de construction et d’intégration

1. Définir le texte à lire dans le contenu de la page.
2. Vérifier lecture, arrêt, vitesse et navigation.
3. Tester avec les voix disponibles sur les navigateurs cibles.
4. Compiler les sources avec `npm run build:dsft`, puis vérifier la story dans Storybook.
5. Faire varier les attributs avec Controls ; conserver les objets complexes au format du modèle officiel.
6. Vérifier la navigation au clavier, les noms accessibles, les états et le rendu à 390 px et à 1440 px.

## Exemple intégré

```html
<main id="main" data-ft-webreader><h1>Bienvenue dans votre espace</h1><p>Retrouvez vos démarches et préparez votre prochain rendez-vous avec France Travail.</p></main><ft-webreader></ft-webreader>
```

Attributs de la première story :

```json
{}
```

## Événements et vérification

- `ft-webreader-speech-ended`

Le panneau « Dernier événement émis » de chaque démonstration affiche le nom et le détail reçu. Les liens métier sont neutralisés dans la démonstration. L’isolation dans une iframe évite les collisions d’identifiants et de styles entre stories.

Validation automatisée : `npm run test:dsft` vérifie le chargement de toutes les stories du catalogue, les balises et les erreurs JavaScript ; des interactions ciblées couvrent les principaux parcours. Une validation d’accessibilité exhaustive avec technologies d’assistance reste une tâche de recette du produit.

## Implémentations sur une même page

La page Docs de ce composant compare Angular, React, JavaScript et Nunjucks. Le sélecteur de variante et les attributs JSON s’appliquent aux quatre aperçus. Chaque panneau permet de lire et copier les fichiers réellement exécutés.

| Environnement | Source principale | Complément |
| --- | --- | --- |
| Angular | `taskbox/src/design-system/components/FTWebreader/angular.component.ts` | `angular.html` et base AngularComposition |
| React | `taskbox/src/design-system/components/FTWebreader/react.tsx` | Adaptateur ReactComposition |
| JavaScript | `taskbox/src/design-system/components/FTWebreader/javascript.js` | Montage DOM partagé |
| Nunjucks | `taskbox/src/design-system/components/FTWebreader/component.njk` | `nunjucks.js` pour les interactions |

Données communes : `components/FTWebreader/composition.json`. Les styles, comportements, composants et stories sont séparés. Lire le [guide des implémentations](../05-implementations-multiframework.md) pour les contrats d’API, les prérequis et les tests.
