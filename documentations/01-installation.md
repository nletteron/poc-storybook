# Installation et commandes

Prérequis : Node.js 22.12+ ou 24 et npm. Environnement de réalisation : Node.js 24.14.0 sous Windows. Le POC utilise React 19, Vite et Storybook 10. Les versions effectivement résolues sont fixées dans `taskbox/package-lock.json`.

```powershell
cd D:/DATA/poc-storybook/taskbox
npm.cmd ci
npm.cmd run storybook
```

Le catalogue est disponible sur http://localhost:6006 sous **France Travail**. Les exemples du POC, dont son DatePicker React, restent disponibles. Sur Windows, utiliser `npm.cmd` si PowerShell interdit `npm.ps1`.

| Commande dans taskbox | Résultat |
| --- | --- |
| `npm.cmd run storybook` | Compile DSFT et démarre Storybook sur le port 6006 |
| `npm.cmd run build-storybook` | Produit le catalogue statique dans storybook-static |
| `npm.cmd run build` | Compile DSFT, vérifie TypeScript et produit l’application Vite |
| `npm.cmd run typecheck` | Vérifie les sources React et les stories |
| `npm.cmd run build:dsft` | Compile les sources officielles et le code de démonstration |
| `npm.cmd run generate:dsft` | Régénère les stories, l’inventaire et les fiches par composant |
| `npm.cmd run sync:dsft-assets` | Actualise styles, polices, logos et illustrations depuis le CDN officiel |
| `npx.cmd playwright install chromium` | Installe le navigateur des tests automatisés |
| `npm.cmd run test:dsft` | Teste le build Storybook existant, ses ressources et ses interactions |
| `npm.cmd run test:implementations` | Teste les 92 variantes dans les quatre environnements et la page Docs commune |

Pour une recette complète :

```powershell
npm.cmd run generate:dsft
npm.cmd run build
npm.cmd run build-storybook
npx.cmd playwright install chromium
npm.cmd run test:dsft
npm.cmd run test:implementations
```

La synchronisation du CDN nécessite le réseau et est volontairement explicite. Les ressources déjà copiées sont versionnables ; les builds ordinaires ne les téléchargent pas. `esbuild` et `@floating-ui/dom` compilent et positionnent les composants officiels. Les aperçus utilisent Angular 21.2.26 (compatible avec le Node.js 24.14.0 disponible), React 19 et Nunjucks 3.2.4. Chaque iframe charge son propre moteur : l’aperçu JavaScript n’exécute ni Angular ni React. Angular reste une dépendance des intégrations Angular, pas des Web Components eux-mêmes.

Le fichier npm est la référence pour ce travail. Le dépôt contenait déjà une configuration Yarn et un yarn.lock ; ils ne sont pas utilisés par les commandes ci-dessus.
