# Angular, React, JavaScript et Nunjucks sur la même page

Chaque page Docs de composant présente quatre onglets Angular, React, JavaScript et Nunjucks. L’onglet actif affiche son aperçu, les sources à lire ou copier et un sélecteur de fichiers. Seul cet aperçu est monté ; changer d’onglet conserve la variante commune et les attributs JSON. Les flèches gauche/droite, Début et Fin permettent de naviguer au clavier. Dans les 92 stories individuelles, le Control « Implémentation » choisit le moteur.

Les 32 composants sont consommés à travers quatre intégrations du même cœur officiel. Le comportement interne du Design System n’est pas réécrit quatre fois : chaque environnement fournit son mode de montage, son cycle de vie et sa syntaxe de template.

## Répartition des responsabilités

| Dossier | Responsabilité | Dépend de Storybook ? |
| --- | --- | --- |
| `vendor/dsft` | Cœur officiel et licences, sources intactes | Non |
| `src/design-system/components/<module>` | Implémentations et composition du composant | Non |
| `src/design-system/adapters` | Cycles de vie et moteurs de rendu communs | Non |
| `src/design-system/compositions` | Variantes, DOM, callbacks, fixtures et événements | Non |
| `src/design-system/core` | Types et contrat des attributs | Non |
| `src/design-system/styles/preview.css` | Présentation des exemples | Non |
| `src/design-system/preview` | Iframes et points d’entrée de démonstration | Non |
| `src/design-system/stories` | Métadonnées, args et variantes CSF | Oui |
| `src/design-system/docs` | Composition de la page commune et lecture des sources | Oui |
| `src/design-system/styles/implementations.css` | Présentation de la page Docs | Oui |

Les intégrations n’importent aucun fichier `.stories`, composant Docs ou addon Storybook. Les règles de présentation des iframes sont dans un fichier CSS chargé par `<link>`, avec un attribut `data-theme` pour le contraste. Les styles internes et les styles globaux officiels restent dans le cœur DSFT.

## Fichiers d’un composant

Exemple pour FTDatepicker :

```text
components/FTDatepicker/
  composition.json       # variantes, markup, données et événements communs
  angular.component.ts   # composant Angular standalone
  angular.html           # vrai template Angular et bindings d’attributs
  react.tsx              # composant React et contrat de props
  javascript.js          # fonction de montage DOM native
  component.njk          # macro Nunjucks
  nunjucks.js            # montage du HTML rendu et interactions
```

Le catalogue source reste `scripts/dsft-catalogue.mjs`. `npm run generate:dsft` produit ces fichiers, les registres, les stories et les fiches de tâches. Les builds déclenchent cette génération afin de garder les sources affichées en phase avec celles exécutées. Pour changer le markup ou les variantes, modifier le catalogue ; pour changer un cycle de vie, modifier l’adaptateur ; pour changer un comportement commun, modifier `compositions/behaviors.js`.

## Préparer une application consommatrice

Les exemples ci-dessous supposent un projet avec bundler et les sources `src/design-system/` disponibles. Charger une fois `dsft/runtime.js` et les styles/polices officiels avant de monter une composition. Copier aussi les ressources locales `public/dsft/studio/`. Les registres de composants n’importent pas Storybook.

Les exemples de composition neutralisent les liens métier et utilisent des données locales. `behaviors.js` contient explicitement ces conventions de démonstration ; pour une application métier, adapter ce fichier et brancher ses callbacks, son routeur et ses API.

## Angular

Angular 21.2.26 est installé, avec les versions correspondantes de compiler, common et platform-browser. Cette branche fonctionne avec le Node.js 24.14.0 du projet. Les aperçus compilent les templates en JIT ; une application Angular avec compilation AOT peut remplacer l’import `?raw` du template par `templateUrl: './angular.html'` dans son build Angular habituel.

Le composant standalone hérite de `AngularComposition`, qui expose l’input `config`, l’output `dsftEvent`, initialise les comportements et les nettoie à la destruction. `CUSTOM_ELEMENTS_SCHEMA` autorise les balises du cœur officiel.

```ts
import { Component } from '@angular/core';
import { FTDatepickerAngularComponent } from './design-system/components/FTDatepicker/angular.component';
import { getComposition } from './design-system/compositions/config';

@Component({
  selector: 'app-rendez-vous',
  standalone: true,
  imports: [FTDatepickerAngularComponent],
  template: `<dsft-ftdatepicker [config]="config" (dsftEvent)="onDateEvent($event)"></dsft-ftdatepicker>`,
})
export class RendezVousPage {
  readonly config = getComposition('FTDatepicker', {
    example: 'Renseigne',
    attributes: { value: '30/11/2026' },
  });
  onDateEvent(event: CustomEvent) {
    console.log(event.type, event.detail);
  }
}
```

Le montage programmatique de démonstration est `adapters/angular/mount-angular.ts`. Il construit le DOM détaché avant de le connecter, afin que les composants officiels reçoivent leurs attributs initiaux dans le bon ordre. Pour changer de composition complète, démonter puis remonter l’instance ; les pages Docs font cela via leur iframe.

Références : [CUSTOM_ELEMENTS_SCHEMA](https://angular.dev/api/core/CUSTOM_ELEMENTS_SCHEMA), [createApplication](https://angular.dev/api/platform-browser/createApplication), [createComponent](https://angular.dev/api/core/createComponent).

## React

Le composant expose `example`, `attributes`, `onEvent` et `onReady`. L’adaptateur `ReactComposition` utilise `useLayoutEffect` et retourne le nettoyage. Il prépare les attributs sur un fragment détaché avant connexion pour respecter les setters des composants historiques.

```tsx
import { FTDatepickerReact } from './design-system/components/FTDatepicker/react';

<FTDatepickerReact
  example="Renseigne"
  attributes={{ value: '30/11/2026' }}
  onEvent={event => console.log(event.type, event.detail)}
/>
```

React gère le cycle de vie ; le DOM interne appartient au Web Component. Les attributs ne sont pas passés aveuglément en propriétés React, ce qui évite les différences entre attributs booléens, propriétés et tableaux sérialisés. [Référence React sur les Custom Elements](https://react.dev/reference/react-dom/components#custom-html-elements).

## JavaScript

L’entrée par composant est un vrai fichier `.js`, sans dépendance à React ou Angular. Les modules partagés TypeScript sont compilés par le bundler.

```js
import { mountFTDatepicker } from './design-system/components/FTDatepicker/javascript.js';

const instance = mountFTDatepicker(document.getElementById('date-container'), {
  example: 'Renseigne',
  attributes: { value: '30/11/2026' },
  onEvent: event => console.log(event.type, event.detail),
});
await instance.ready;
// À la fermeture de la vue : instance.destroy();
```

La même forme d’API existe pour les 32 modules : `mountFTAlert`, `mountFTBooking`, etc.

## Nunjucks

Chaque `component.njk` définit une macro `render(example, attributes)`. Le HTML est échappé. Les attributs complexes sont sérialisés avec le filtre commun `attributeValue`. Les templates sont précompilés au build ; les aperçus ne chargent que `nunjucks-slim`.

Le template produit le HTML. Le fichier `nunjucks.js` relie ce rendu aux comportements JavaScript communs, notamment le calendrier, la recherche, les fenêtres et les événements.

```js
import { createNunjucksEnvironment } from './design-system/adapters/nunjucks/environment';
import { templates } from './design-system/components/nunjucks-precompiled';
import { mountFTDatepickerNunjucks } from './design-system/components/FTDatepicker/nunjucks.js';

const environment = createNunjucksEnvironment(templates);
const instance = mountFTDatepickerNunjucks(document.getElementById('date-container'), environment, {
  example: 'Renseigne',
  attributes: { value: '30/11/2026' },
});
await instance.ready;
// À la fermeture de la vue : instance.destroy();
```

Sur un serveur Nunjucks, utiliser le même template avec `autoescape: true`, le filtre `attributeValue` et le contexte de `composition.json`. Après injection du HTML dans le navigateur, initialiser les comportements du cœur DSFT. Un template seul n’exécute pas les interactions du navigateur. [API et précompilation Nunjucks](https://mozilla.github.io/nunjucks/api.html).

## Validation et limites du POC

`npm run typecheck` vérifie les sources d’intégration. `npm run build-storybook` compile les quatre moteurs et les pages Docs. `npm run test:implementations` teste 368 rendus, les interactions principales dans les quatre environnements et la synchronisation sur une page commune.

L’interface du captcha distant reste une simulation explicite et le lecteur vocal dépend des voix disponibles. Les préférences d’accessibilité restent partagées sur le domaine local de Storybook. Les iframes isolent les identifiants, les styles, les dialogues et les moteurs de rendu.
