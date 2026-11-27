// Generated from scripts/dsft-catalogue.mjs. Regenerate with npm run generate:dsft.
import { Component, CUSTOM_ELEMENTS_SCHEMA, ViewEncapsulation } from '@angular/core';
import { AngularComposition } from '../../adapters/angular/AngularComposition';
import template from './angular.html?raw';

@Component({
  selector: 'dsft-ftpagination',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  encapsulation: ViewEncapsulation.None,
  template,
})
export class FTPaginationAngularComponent extends AngularComposition {
  protected override readonly templateAttributes = new Set<string>(["total","current","variant"]);
}
