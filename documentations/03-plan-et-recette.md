# Plan de construction et recette

Les fiches de `composants/` décrivent les tâches propres à chacun des 32 modules. Elles indiquent les sources, les variantes intégrées, les configurations extraites du TypeScript et les événements à traiter.

## Ordre de travail

1. Préparer FTUtils, FTElement et FTDirective et la compilation commune.
2. Installer les styles, polices, logos et illustrations officiels.
3. Intégrer les directives de collapse, dropdown, masque, compteur et tooltip.
4. Intégrer formulaires et navigation : datepicker, autocomplete, booking, captcha, pagination, breadcrumb et stepper.
5. Ajouter feedback et fenêtres : alert, spinner, progressbar, carderror, dialog, modal et modalside.
6. Assembler les structures : headers, footers et leurs variantes.
7. Vérifier le centre d’accessibilité, le lecteur vocal et le chargeur.
8. Documenter, construire et tester l’ensemble.

Ces livrables sont présents dans le POC. Les tâches des fiches servent aussi de guide de reconstruction ou d’intégration dans une application métier.

## Vérifications automatisées

`npm run test:dsft` démarre un serveur statique temporaire sur un port libre et ouvre le build Storybook avec Chromium. Il vérifie :

- Le nombre de stories indexées par rapport à l’inventaire.
- Le chargement de chaque démonstration et de ses ressources.
- L’enregistrement des balises officielles de chaque module.
- L’absence d’erreur JavaScript dans les iframes.
- La fin du chargement des styles avant les captures.
- Des interactions de saisie, calendrier, recherche, masque, compteur, pagination, tri, fenêtres, captcha simulé et menus.
- Des rendus mobiles représentatifs à 390 px, dont les modes du header.

Le rapport JSON et les captures sont écrits dans `taskbox/test-results/dsft/`. Ce répertoire est ignoré par Git. Les échecs font sortir la commande avec un code non nul. Le test ne doit pas masquer une exception du composant : corriger l’intégration ou documenter une incompatibilité réelle.

`npm run test:implementations` vérifie les 92 variantes avec Angular, React, JavaScript et Nunjucks, soit 368 rendus. Il teste aussi les interactions des calendriers, recherches, fenêtres, paginations et captchas simulés dans chaque environnement. Il contrôle que les fichiers affichés correspondent aux sources exécutées, puis les quatre aperçus d’une même page Docs, le changement de variante, les attributs synchronisés, le choix du fichier source et l’absence de débordement mobile. Le rapport dédié est dans `taskbox/test-results/implementations/`.

Pour cibler une intégration : `npm.cmd run test:dsft -- --module=FTDatepicker --framework=angular`. Pour cibler la comparaison d’un composant : `npm.cmd run test:implementations -- --module=FTDatepicker`. Pour contrôler uniquement la page Docs commune : `npm.cmd run test:implementations -- --docs-only`.

Après modification du catalogue ou des sources, reconstruire Storybook avant de relancer les tests. Pour diagnostiquer une seule famille : `npm.cmd run test:dsft -- --module=FTDatepicker`.

## Recette produit complémentaire

Vérifier les lecteurs d’écran, l’ordre de tabulation, les retours de focus, les messages d’erreur, le contraste et le zoom. Les tests automatisés du POC ne constituent pas un audit RGAA ni une certification d’accessibilité.

Pour une intégration réelle, raccorder les événements au routeur, au stockage et aux API métier. Les liens externes sont neutralisés dans les exemples. L’autocomplétion utilise une liste locale et couvre succès, absence de résultat et erreur. Le captcha distant utilise une fixture explicitement signalée ; sa validation serveur réelle reste à raccorder. La synthèse vocale dépend du navigateur et nécessite une action de l’utilisateur.
