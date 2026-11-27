# POC Storybook — France Travail

Le catalogue intègre les 32 modules du dépôt public [webco-design-system](https://github.com/France-Travail/webco-design-system), avec 92 stories et les sources officielles sous licence MIT. Chaque page Docs réunit les implémentations **Angular, React, JavaScript et Nunjucks**, avec quatre aperçus exécutables et leurs fichiers sources.

```powershell
cd taskbox
npm.cmd ci
npm.cmd run storybook
```

Ouvrir http://localhost:6006, puis **France Travail** et la page **Docs** d’un composant. Un sélecteur de variante et une configuration d’attributs communs permettent de comparer les quatre implémentations. Dans les stories, le Control **Implémentation** choisit le moteur de rendu.

[Documentation et tâches par composant](documentations/README.md) · [Architecture](documentations/02-architecture.md) · [Quatre implémentations](documentations/05-implementations-multiframework.md) · [Recette](documentations/03-plan-et-recette.md)
