# Autocomplétion — FTAutocomplete

Suggestions associées à un champ, avec callback de recherche.

Source : [ft-autocomplete 1.0.4](https://github.com/France-Travail/webco-design-system/tree/c4ad1bc34e07afce2d420fd5edc4eef550581758/webcomponents/FTAutocomplete). Révision : `c4ad1bc34e07afce2d420fd5edc4eef550581758`. Licence MIT conservée dans `taskbox/vendor/dsft/`.

## Livrables et état

- Sources officielles : `taskbox/vendor/dsft/FTAutocomplete/src/`.
- Stories : `taskbox/src/design-system/stories/FTAutocomplete.stories.tsx`.
- Dossier Storybook : France Travail / Formulaires / Autocomplétion.
- Variantes intégrées : Recherche, SansResultat, Erreur.
- Balises enregistrées : `ft-autocomplete`.

## Tâches de construction et d’intégration

1. Associer input-id au champ étiqueté.
2. Brancher searchCallback sur les données du projet.
3. Vérifier les résultats vides, les erreurs et la sélection au clavier.
4. Compiler les sources avec `npm run build:dsft`, puis vérifier la story dans Storybook.
5. Faire varier les attributs avec Controls ; conserver les objets complexes au format du modèle officiel.
6. Vérifier la navigation au clavier, les noms accessibles, les états et le rendu à 390 px et à 1440 px.

## Exemple intégré

```html
<div class="autocomplete"><label class="form-label" for="ville">Rechercher une ville</label><div class="form-control-wrapper"><input class="form-control autocomplete-input" id="ville" name="ville" type="text" autocomplete="off" placeholder=" " /><ft-autocomplete></ft-autocomplete></div></div>
```

Attributs de la première story :

```json
{
  "input-id": "ville",
  "label-property": "label",
  "debounce": 100
}
```

## Configuration issue des sources

### FTAutocompleteConfig

```ts
export interface FTAutocompleteConfig {
  /** Identifiant du champ où positionner l'autocomplétion */
  inputId: string;
  /** Nom de la propriété qui contient le label à afficher */
  labelProperty: string;
  /**
   * Temps en ms pendant lequel la fonction de recherche ne doit pas être réappellée tant que l'utilisateur continue de saisir.
   * A utiliser en cas d'appel à une API après chaque saisie.
   */
  debounce?: number;
}
```

## Événements et vérification

- `ft-autocomplete-change`

Le panneau « Dernier événement émis » de chaque démonstration affiche le nom et le détail reçu. Les liens métier sont neutralisés dans la démonstration. L’isolation dans une iframe évite les collisions d’identifiants et de styles entre stories.

Validation automatisée : `npm run test:dsft` vérifie le chargement de toutes les stories du catalogue, les balises et les erreurs JavaScript ; des interactions ciblées couvrent les principaux parcours. Une validation d’accessibilité exhaustive avec technologies d’assistance reste une tâche de recette du produit.

## Implémentations sur une même page

La page Docs de ce composant compare Angular, React, JavaScript et Nunjucks. Le sélecteur de variante et les attributs JSON s’appliquent aux quatre aperçus. Chaque panneau permet de lire et copier les fichiers réellement exécutés.

| Environnement | Source principale | Complément |
| --- | --- | --- |
| Angular | `taskbox/src/design-system/components/FTAutocomplete/angular.component.ts` | `angular.html` et base AngularComposition |
| React | `taskbox/src/design-system/components/FTAutocomplete/react.tsx` | Adaptateur ReactComposition |
| JavaScript | `taskbox/src/design-system/components/FTAutocomplete/javascript.js` | Montage DOM partagé |
| Nunjucks | `taskbox/src/design-system/components/FTAutocomplete/component.njk` | `nunjucks.js` pour les interactions |

Données communes : `components/FTAutocomplete/composition.json`. Les styles, comportements, composants et stories sont séparés. Lire le [guide des implémentations](../05-implementations-multiframework.md) pour les contrats d’API, les prérequis et les tests.
