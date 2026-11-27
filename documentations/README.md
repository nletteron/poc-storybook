# Catalogue France Travail dans le POC Storybook

32 modules officiels sont intégrés avec 92 stories, dont les directives et les bases techniques. Les variantes publiques de header, footer, captcha, calendrier et stepper sont incluses. Les sous-composants internes sont enregistrés avec leurs composants parents.

Source : [dépôt public France Travail](https://github.com/France-Travail/webco-design-system/tree/c4ad1bc34e07afce2d420fd5edc4eef550581758), révision `c4ad1bc34e07afce2d420fd5edc4eef550581758`. Le périmètre correspond aux fichiers présents dans ce dépôt ; les noms seulement référencés par le chargeur (par exemple ft-badge et les anciens pe-*) sans source publique ne sont pas inventés.

## Démarrer

```powershell
cd taskbox
npm.cmd ci
npm.cmd run storybook
```

Ouvrir http://localhost:6006, puis France Travail. `npm.cmd` évite la restriction PowerShell sur les scripts npm.ps1.

- [Installation et commandes](01-installation.md)
- [Architecture et intégration Angular](02-architecture.md)
- [Plan de construction et recette](03-plan-et-recette.md)
- [Sources, licences et mise à jour](04-sources-et-licences.md)

## Fiches par composant

| Module | Famille | Stories | Tâches |
| --- | --- | ---: | --- |
| FTAccessibilityCenter | Accessibilité | 1 | [Centre d’accessibilité](composants/FTAccessibilityCenter.md) |
| FTAlert | Feedback | 5 | [Alerte](composants/FTAlert.md) |
| FTAutocomplete | Formulaires | 3 | [Autocomplétion](composants/FTAutocomplete.md) |
| FTAutoloader | Infrastructure | 1 | [Chargement automatique](composants/FTAutoloader.md) |
| FTBooking | Formulaires | 3 | [Réservation de rendez-vous](composants/FTBooking.md) |
| FTBreadcrumb | Navigation | 2 | [Fil d’Ariane](composants/FTBreadcrumb.md) |
| FTCaptcha | Formulaires | 4 | [Captcha](composants/FTCaptcha.md) |
| FTCardError | Feedback | 3 | [Page d’erreur](composants/FTCardError.md) |
| FTCharcounterDirective | Directives | 2 | [Compteur de caractères](composants/FTCharcounterDirective.md) |
| FTCollapse | Navigation | 2 | [Déplier un contenu](composants/FTCollapse.md) |
| FTCollapseDirective | Directives | 2 | [Déplier par directive](composants/FTCollapseDirective.md) |
| FTConnect | Formulaires | 4 | [Connexion France Travail](composants/FTConnect.md) |
| FTDatepicker | Formulaires | 7 | [Sélecteur de date](composants/FTDatepicker.md) |
| FTDialog | Fenêtres | 3 | [Dialogue](composants/FTDialog.md) |
| FTDirective | Infrastructure | 1 | [Base des directives](composants/FTDirective.md) |
| FTDropdown | Navigation | 2 | [Menu déroulant](composants/FTDropdown.md) |
| FTDropdownDirective | Directives | 1 | [Menu par directive](composants/FTDropdownDirective.md) |
| FTElement | Infrastructure | 2 | [Base des composants](composants/FTElement.md) |
| FTFooter | Structure | 3 | [Pied de page](composants/FTFooter.md) |
| FTFooterConseiller | Structure | 1 | [Pied de page conseiller](composants/FTFooterConseiller.md) |
| FTHeader | Structure | 6 | [En-têtes](composants/FTHeader.md) |
| FTMaskDirective | Directives | 2 | [Masque de saisie](composants/FTMaskDirective.md) |
| FTModal | Fenêtres | 4 | [Modale](composants/FTModal.md) |
| FTModalSide | Fenêtres | 2 | [Volet latéral](composants/FTModalSide.md) |
| FTPagination | Navigation | 5 | [Pagination](composants/FTPagination.md) |
| FTProgressbar | Feedback | 3 | [Barre de progression](composants/FTProgressbar.md) |
| FTSpinner | Feedback | 5 | [Chargement](composants/FTSpinner.md) |
| FTStepper | Navigation | 4 | [Étapes](composants/FTStepper.md) |
| FTTablesort | Données | 3 | [Tri de tableau](composants/FTTablesort.md) |
| FTTooltipDirective | Directives | 4 | [Infobulle](composants/FTTooltipDirective.md) |
| FTUtils | Infrastructure | 1 | [Utilitaires](composants/FTUtils.md) |
| FTWebreader | Accessibilité | 1 | [Lecture vocale](composants/FTWebreader.md) |

## Comparer les quatre implémentations

Chaque page Docs réunit les aperçus Angular, React, JavaScript et Nunjucks, les fichiers sources et les variantes synchronisées. Voir le [guide dédié](05-implementations-multiframework.md) pour la structure, les API et la validation des 368 rendus.
