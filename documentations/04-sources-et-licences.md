# Sources, licences et maintenance

Sources : [France-Travail/webco-design-system](https://github.com/France-Travail/webco-design-system), révision `c4ad1bc34e07afce2d420fd5edc4eef550581758`. Le snapshot comporte 32 dossiers sous `webcomponents/`. Le manifeste complet est dans `taskbox/vendor/dsft/PROVENANCE.json`.

La licence MIT France Travail et les notices de chaque module sont conservées dans `taskbox/vendor/dsft`. Les notices `THIRD_PARTY_LICENCE.TXT` présentes dans le dépôt sont également conservées. L’en-tête Bootstrap reste dans la feuille CSS officielle.

Les ressources graphiques viennent du CDN `https://cdn.francetravail.fr/studio/`. Leur liste, la date de récupération et les anciens formats de polices introuvables sont consignés dans `taskbox/public/dsft/assets-provenance.json`. Les polices WOFF2 existantes sont utilisées ; les références de repli WOFF retournant 404 ont été retirées de la copie CSS locale.

L’illustration `mail.svg`, référencée par les notifications du dépôt mais absente du CDN, utilise localement l’illustration officielle `letter.svg`. Cette substitution de ressource est enregistrée dans la provenance. Les logos candidat et professionnel sont ceux résolus par le bundle officiel publié sur le CDN.

## Mise à jour

1. Examiner une nouvelle révision du dépôt public et ses changements d’API.
2. Remplacer les dossiers sources concernés dans `taskbox/vendor/dsft` en conservant les notices. Le clone d’inspection `.upstream/` n’est pas nécessaire aux builds.
3. Mettre à jour la révision dans `scripts/generate-dsft.mjs` et compléter `scripts/dsft-catalogue.mjs` pour les nouveaux modules ou états.
4. Réexaminer l’adaptateur FTElement v1 si les trois modules historiques évoluent vers v2.
5. Exécuter `npm run generate:dsft`, qui refuse un inventaire incomplet.
6. Si nécessaire, lancer explicitement `npm run sync:dsft-assets` et examiner les ressources modifiées.
7. Exécuter les builds, le contrôle TypeScript et les tests du catalogue.

Les fichiers générés de stories et de documentation par composant doivent être régénérés à partir du catalogue. Le bundle JavaScript et ses sourcemaps sont reconstruits par les scripts npm et ne sont pas versionnés.
