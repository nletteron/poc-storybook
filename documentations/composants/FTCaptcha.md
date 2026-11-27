# Captcha — FTCaptcha

Captcha local textuel ou calcul et variante distante à challenge.

Source : [ft-captcha 1.9.0](https://github.com/France-Travail/webco-design-system/tree/c4ad1bc34e07afce2d420fd5edc4eef550581758/webcomponents/FTCaptcha). Révision : `c4ad1bc34e07afce2d420fd5edc4eef550581758`. Licence MIT conservée dans `taskbox/vendor/dsft/`.

## Livrables et état

- Sources officielles : `taskbox/vendor/dsft/FTCaptcha/src/`.
- Stories : `taskbox/src/design-system/stories/FTCaptcha.stories.tsx`.
- Dossier Storybook : France Travail / Formulaires / Captcha.
- Variantes intégrées : Texte, Calcul, DistantSimule, DistantRefuse.
- Balises enregistrées : `ft-captcha-distant`, `ft-captcha`.

Les stories distantes remplacent uniquement le transport et le calcul du challenge par une fixture ; elles n’apportent aucune protection antirobot réelle.

## Tâches de construction et d’intégration

1. Configurer le mode local et le délai minimal.
2. Traiter ft-captcha-validation dans le formulaire.
3. Brancher le challenge distant sur un serveur autorisé et vérifier les échecs.
4. Compiler les sources avec `npm run build:dsft`, puis vérifier la story dans Storybook.
5. Faire varier les attributs avec Controls ; conserver les objets complexes au format du modèle officiel.
6. Vérifier la navigation au clavier, les noms accessibles, les états et le rendu à 390 px et à 1440 px.

## Exemple intégré

```html
<ft-captcha></ft-captcha><button type="button" class="btn btn-primary" data-action="validate"><span class="btn-content">Vérifier</span></button>
```

Attributs de la première story :

```json
{
  "mode": "text",
  "length": 5,
  "timer": 0
}
```

## Configuration issue des sources

### FTCaptchaConfig

```ts
export interface FTCaptchaConfig {
  /** Nombre de lettres du captcha textuel */
  length: number;
  /** Temps minimal de complétion du captcha pour que ce soit considéré comme rempli par un humain */
  timer: number;
  /** Mode du captcha : textuel ou calcul */
  mode: FTCaptchaMode;
}
```

## Événements et vérification

- `ft-captcha-validation`

Le panneau « Dernier événement émis » de chaque démonstration affiche le nom et le détail reçu. Les liens métier sont neutralisés dans la démonstration. L’isolation dans une iframe évite les collisions d’identifiants et de styles entre stories.

Validation automatisée : `npm run test:dsft` vérifie le chargement de toutes les stories du catalogue, les balises et les erreurs JavaScript ; des interactions ciblées couvrent les principaux parcours. Une validation d’accessibilité exhaustive avec technologies d’assistance reste une tâche de recette du produit.

## Implémentations sur une même page

La page Docs de ce composant compare Angular, React, JavaScript et Nunjucks. Le sélecteur de variante et les attributs JSON s’appliquent aux quatre aperçus. Chaque panneau permet de lire et copier les fichiers réellement exécutés.

| Environnement | Source principale | Complément |
| --- | --- | --- |
| Angular | `taskbox/src/design-system/components/FTCaptcha/angular.component.ts` | `angular.html` et base AngularComposition |
| React | `taskbox/src/design-system/components/FTCaptcha/react.tsx` | Adaptateur ReactComposition |
| JavaScript | `taskbox/src/design-system/components/FTCaptcha/javascript.js` | Montage DOM partagé |
| Nunjucks | `taskbox/src/design-system/components/FTCaptcha/component.njk` | `nunjucks.js` pour les interactions |

Données communes : `components/FTCaptcha/composition.json`. Les styles, comportements, composants et stories sont séparés. Lire le [guide des implémentations](../05-implementations-multiframework.md) pour les contrats d’API, les prérequis et les tests.
