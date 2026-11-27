# FTAutoloader

## Description

FTAutoloader est un script léger qui charge automatiquement tout webcomposant du Design System commençant par `<ft->` ou `<pe->`.

Il suffit d'importer le fichier Javascript de `FTAutoloader` dans vos pages **dans la balise `head`**, exemple :

```html
<html>
  <head>
    ...
    <script fetchpriority="high" src="https://cdn[-r].[ft-qvr||francetravail].fr/webco/v1/ft-autoloader.js"></script>
    ...
  </head>
  ...
</html>
```

## Paramètres et fonctionnalités

Une fois le script chargé, il initialise tout composant détecté dans la page mais aussi tout composant rajouté plus tard dans le cycle de vie de la page. Il ajoute aussi automatiquement les bonnes fonts et fonticons.

### API

| **Fonction**                                             | **Description**                                                                                                                                                         |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `registerDirective(directiveName: string): Promise<any>` | Charge le fichier d'une directive par son nom (exemple: "ft-dropdown-directive") et retourne une promesse contenant le module quand le chargement est effectué.         |
| `registerWebcomponent(element: HTMLElement)`             | Enregistre un webcomposant via son conteneur HTML (exemple: élément `ft-header`).                                                                                       |
| `registerFile(name: string): Promise<any>`               | Charge un fichier disponible sur l'environnement des webcomposants (exemple: "ft-utils") et retourne une promesse contenant le module quand le chargement est effectué. |
| `observe(root: Node)`                                    | Observe les ajouts et suppressions d'éléments depuis un noeud.                                                                                                          |

Il est possible de tester les composants en local via un attribut :

```html
<script fetchpriority="high" data-local="true" src="https://cdn[-r].[ft-qvr||francetravail].fr/webco/v1/ft-autoloader.js"></script>
```
