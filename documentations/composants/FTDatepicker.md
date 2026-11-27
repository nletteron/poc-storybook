# Sélecteur de date — FTDatepicker

Saisie masquée et calendrier accessible officiel.

Source : [ft-datepicker 1.7.0](https://github.com/France-Travail/webco-design-system/tree/c4ad1bc34e07afce2d420fd5edc4eef550581758/webcomponents/FTDatepicker). Révision : `c4ad1bc34e07afce2d420fd5edc4eef550581758`. Licence MIT conservée dans `taskbox/vendor/dsft/`.

## Livrables et état

- Sources officielles : `taskbox/vendor/dsft/FTDatepicker/src/`.
- Stories : `taskbox/src/design-system/stories/FTDatepicker.stories.tsx`.
- Dossier Storybook : France Travail / Formulaires / Sélecteur de date.
- Variantes intégrées : Standard, Renseigne, Obligatoire, Invalide, Desactive, LectureSeule, DialogueCalendrier.
- Balises enregistrées : `ft-datepicker`, `ft-datepicker-dialog`.

## Tâches de construction et d’intégration

1. Fournir les slots label, label-append et error.
2. Configurer les états requis, lecture seule, désactivé et invalide.
3. Traiter les événements et vérifier le calendrier au clavier.
4. Compiler les sources avec `npm run build:dsft`, puis vérifier la story dans Storybook.
5. Faire varier les attributs avec Controls ; conserver les objets complexes au format du modèle officiel.
6. Vérifier la navigation au clavier, les noms accessibles, les états et le rendu à 390 px et à 1440 px.

## Exemple intégré

```html
<ft-datepicker><span slot="label">Date du rendez-vous</span></ft-datepicker>
```

Attributs de la première story :

```json
{
  "value": "",
  "required": false,
  "disabled": false,
  "readonly": false,
  "valid": true
}
```

## Configuration issue des sources

### FTDatepickerConfig

```ts
export interface FTDatepickerConfig {
  /** Valeur du champ de texte au format JJ/MM/AAAA */
  value?: string;
  /** Date de focus initial dans la dialog (JJ/MM/AAAA) */
  firstAvailableDate?: string;
  /** Valeur de l'attribut autocomplete pour le champ date */
  autocomplete?: string;
  /** Indique que le champ est obligatoire */
  required?: boolean;
  /** Empêche la modification et la lecture de la date */
  disabled?: boolean;
  /** Empêche la modification de la date quand une valeur est déjà renseignée */
  readonly?: boolean;
  /** Vrai si le champ doit être affiché comme valide, faux sinon */
  valid?: boolean;
}
```

## Événements et vérification

- `ft-datepicker-input-change`
- `ft-datepicker-input-complete`

Le panneau « Dernier événement émis » de chaque démonstration affiche le nom et le détail reçu. Les liens métier sont neutralisés dans la démonstration. L’isolation dans une iframe évite les collisions d’identifiants et de styles entre stories.

Validation automatisée : `npm run test:dsft` vérifie le chargement de toutes les stories du catalogue, les balises et les erreurs JavaScript ; des interactions ciblées couvrent les principaux parcours. Une validation d’accessibilité exhaustive avec technologies d’assistance reste une tâche de recette du produit.

## Implémentations sur une même page

La page Docs de ce composant compare Angular, React, JavaScript et Nunjucks. Le sélecteur de variante et les attributs JSON s’appliquent aux quatre aperçus. Chaque panneau permet de lire et copier les fichiers réellement exécutés.

| Environnement | Source principale | Complément |
| --- | --- | --- |
| Angular | `taskbox/src/design-system/components/FTDatepicker/angular.component.ts` | `angular.html` et base AngularComposition |
| React | `taskbox/src/design-system/components/FTDatepicker/react.tsx` | Adaptateur ReactComposition |
| JavaScript | `taskbox/src/design-system/components/FTDatepicker/javascript.js` | Montage DOM partagé |
| Nunjucks | `taskbox/src/design-system/components/FTDatepicker/component.njk` | `nunjucks.js` pour les interactions |

Données communes : `components/FTDatepicker/composition.json`. Les styles, comportements, composants et stories sont séparés. Lire le [guide des implémentations](../05-implementations-multiframework.md) pour les contrats d’API, les prérequis et les tests.
