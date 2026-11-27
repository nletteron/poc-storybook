// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { Component, CUSTOM_ELEMENTS_SCHEMA, ViewEncapsulation } from '@angular/core';
import { AngularComposition } from '../../adapters/angular/AngularComposition';
import template from './angular.html?raw';

@Component({
  selector: 'dsft-ftheader',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  encapsulation: ViewEncapsulation.None,
  template,
})
export class FTHeaderAngularComponent extends AngularComposition {
  protected override readonly templateAttributes = new Set<string>(["espace","connecte","utilisateur","notifications","config"]);
}
