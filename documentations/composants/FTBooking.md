# Réservation de rendez-vous — FTBooking

Choix d’une date et d’un créneau dans une liste structurée.

Source : [ft-booking 1.1.2](https://github.com/France-Travail/webco-design-system/tree/c4ad1bc34e07afce2d420fd5edc4eef550581758/webcomponents/FTBooking). Révision : `c4ad1bc34e07afce2d420fd5edc4eef550581758`. Licence MIT conservée dans `taskbox/vendor/dsft/`.

## Livrables et état

- Sources officielles : `taskbox/vendor/dsft/FTBooking/src/`.
- Stories : `taskbox/src/design-system/stories/FTBooking.stories.tsx`.
- Dossier Storybook : France Travail / Formulaires / Réservation de rendez-vous.
- Variantes intégrées : Creneaux, Preselection, PlusDeDates.
- Balises enregistrées : `ft-booking`.

Compatibilité nécessaire : cette source utilise encore le contrat FTElement v1. Le build la relie à `taskbox/scripts/compat/ft-element-v1.ts` (templates texte, configuration initiale, setters et contrôle CSS), sans modifier les fichiers tiers.

## Tâches de construction et d’intégration

1. Renseigner dates avec des jours contenant au moins un créneau.
2. Brancher la sélection et la remise à zéro.
3. Vérifier les panneaux et l’affichage de dates supplémentaires.
4. Compiler les sources avec `npm run build:dsft`, puis vérifier la story dans Storybook.
5. Faire varier les attributs avec Controls ; conserver les objets complexes au format du modèle officiel.
6. Vérifier la navigation au clavier, les noms accessibles, les états et le rendu à 390 px et à 1440 px.

## Exemple intégré

```html
<ft-booking></ft-booking>
```

Attributs de la première story :

```json
{
  "dates": [
    {
      "label": "Lundi 30 novembre",
      "hours": [
        {
          "label": "09:00",
          "data": {
            "id": 1
          }
        },
        {
          "label": "10:30",
          "data": {
            "id": 2
          }
        }
      ]
    },
    {
      "label": "Mardi 1 décembre",
      "hours": [
        {
          "label": "14:00 - 15:00",
          "data": {
            "id": 3
          }
        }
      ]
    }
  ]
}
```

## Configuration issue des sources

### FTBookingConfig

```ts
export interface FTBookingConfig {
  /** Dates de rendez-vous disponibles */
  dates: FTBookingDateMeeting[];
  /** Date sélectionnée au format "FTBookingDateMeeting.label - FTBookingMeeting.label" */
  value?: string | null;
}
```

## Événements et vérification

- `ft-booking-change`

Le panneau « Dernier événement émis » de chaque démonstration affiche le nom et le détail reçu. Les liens métier sont neutralisés dans la démonstration. L’isolation dans une iframe évite les collisions d’identifiants et de styles entre stories.

Validation automatisée : `npm run test:dsft` vérifie le chargement de toutes les stories du catalogue, les balises et les erreurs JavaScript ; des interactions ciblées couvrent les principaux parcours. Une validation d’accessibilité exhaustive avec technologies d’assistance reste une tâche de recette du produit.

## Implémentations sur une même page

La page Docs de ce composant compare Angular, React, JavaScript et Nunjucks. Le sélecteur de variante et les attributs JSON s’appliquent aux quatre aperçus. Chaque panneau permet de lire et copier les fichiers réellement exécutés.

| Environnement | Source principale | Complément |
| --- | --- | --- |
| Angular | `taskbox/src/design-system/components/FTBooking/angular.component.ts` | `angular.html` et base AngularComposition |
| React | `taskbox/src/design-system/components/FTBooking/react.tsx` | Adaptateur ReactComposition |
| JavaScript | `taskbox/src/design-system/components/FTBooking/javascript.js` | Montage DOM partagé |
| Nunjucks | `taskbox/src/design-system/components/FTBooking/component.njk` | `nunjucks.js` pour les interactions |

Données communes : `components/FTBooking/composition.json`. Les styles, comportements, composants et stories sont séparés. Lire le [guide des implémentations](../05-implementations-multiframework.md) pour les contrats d’API, les prérequis et les tests.
