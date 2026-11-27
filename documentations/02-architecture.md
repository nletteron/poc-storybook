# Architecture et intégration des quatre environnements

Le dépôt officiel fournit des Web Components TypeScript et des directives JavaScript. Le POC conserve ce cœur commun et ajoute des intégrations Angular, React, JavaScript et Nunjucks. Storybook reste hébergé par React ; les aperçus utilisent réellement le moteur sélectionné dans leur iframe.

## Organisation

| Chemin | Rôle |
| --- | --- |
| `taskbox/vendor/dsft` | Copie des sources publiques, modèles, templates et licences |
| `taskbox/vendor/dsft/PROVENANCE.json` | Révision exacte, versions et balises des 32 modules |
| `taskbox/scripts/build-dsft.mjs` | Compilation partagée et substitution des variables d’environnement |
| `taskbox/scripts/compat/ft-element-v1.ts` | Compatibilité des trois composants restés sur FTElement v1 |
| `taskbox/scripts/dsft-catalogue.mjs` | Définition maintenable des exemples, états et tâches |
| `taskbox/scripts/generate-dsft.mjs` | Contrôle d’exhaustivité, génération CSF et documentation |
| `taskbox/src/design-system/stories` | Une famille de stories par module |
| `taskbox/src/design-system/components/<module>` | Implémentations par environnement et composition JSON du composant |
| `taskbox/src/design-system/adapters` | Cycles de vie Angular/React et environnement Nunjucks communs |
| `taskbox/src/design-system/compositions` | Résolution des variantes, montage DOM et comportements partagés |
| `taskbox/src/design-system/core` | Contrats TypeScript, métadonnées et sérialisation des attributs |
| `taskbox/src/design-system/preview` | Hôte iframe et entrées de compilation des quatre moteurs |
| `taskbox/src/design-system/docs` | Page commune, sélecteurs et fichiers sources affichés |
| `taskbox/src/design-system/styles` | CSS de la page Docs, de l’hôte et des aperçus |
| `taskbox/public/dsft/studio` | Styles, polices et ressources graphiques locales |
| `documentations/composants` | Une fiche de construction et de recette par module |

Chaque story s’affiche dans une iframe avec les styles officiels. Les dialogues natifs, identifiants, listeners globaux et styles du body restent ainsi isolés des autres stories. Les cookies d’accessibilité sont partagés sur le domaine local de Storybook, conformément au fonctionnement du composant. Le contenu est le véritable Web Component, et les Controls sont appliqués à ses attributs via `setAttribute`. Les attributs booléens natifs comme disabled, readonly et required sont absents quand leur contrôle vaut false ; les booléens de configuration comme valid ou done utilisent les chaînes attendues par l’API. Les objets sont sérialisés en JSON selon les interfaces officielles. Une modification des Controls recrée l’exemple dans son état initial.

La page Docs de chaque composant affiche les quatre implémentations sur une même page, avec une variante et des attributs synchronisés. Les sources présentées sont lues dans les fichiers d’implémentation au build. Les stories ne contiennent que métadonnées, args et descriptions ; elles ne portent ni CSS ni markup de composant.

Les directives sont initialisées dans le DOM et les Shadow DOM avec leurs gestionnaires officiels. Le bridge `ftAutoloader` des démonstrations ordinaires retourne les modules déjà compilés ; il évite de télécharger une seconde version des composants depuis un CDN. Une story spécifique exécute le véritable chargeur officiel et son observation du DOM.

## Particularités du build officiel

FTCollapse, FTConnect, FTDropdown et FTPagination ont des templates `.html` séparés. Leur script officiel les injecte dans `connectedCallback`. Le build du POC reproduit cette étape, ainsi que le CSS séparé de FTConnect.

FTBooking, FTCardError et FTProgressbar déclarent FTElement 1.x, alors que les autres composants utilisent FTElement 2.x. Un adaptateur de base conserve le contrat v1 : templates texte, configuration initiale, transmission des attributs aux setters et détection du CSS. Les sources tierces restent intactes.

Les sous-composants internes du header et les variantes publiques de footer, header, stepper, captcha et calendrier sont tous enregistrés. Les variantes publiques ont leurs stories ; les éléments internes de composition sont exercés par leurs parents.

## Utilisation dans Angular

Pour une application Angular distincte, charger le bundle compilé une seule fois et déclarer `CUSTOM_ELEMENTS_SCHEMA` au niveau du composant Angular consommateur. Ne pas recopier le moteur Angular du site de démonstration.

```ts
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

@Component({
  selector: 'app-rendez-vous',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <ft-datepicker
      [attr.value]="date"
      (ft-datepicker-input-change)="onDateChange($event)">
      <span slot="label">Date du rendez-vous</span>
    </ft-datepicker>
  `,
})
export class RendezVousComponent {
  date = '';
  onDateChange(event: Event) {
    this.date = (event as CustomEvent<{ value: string }>).detail.value;
  }
}
```

Ce snippet illustre la consommation directe d’un Web Component. Le POC contient désormais aussi une implémentation Angular standalone pour chaque module, exécutée et testée via ses templates Angular. Voir le [guide des implémentations](05-implementations-multiframework.md). Pour Reactive Forms, ajouter un `ControlValueAccessor` si nécessaire : ce contrat n’est pas fourni automatiquement par les Web Components.
