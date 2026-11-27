import { Directive, ElementRef, EventEmitter, Input, Output, inject } from '@angular/core';
import type { AfterViewInit, OnDestroy, OnInit } from '@angular/core';
import { applyAttributes, serializeAttributes } from '../../core/attributes';
import { prepareComposition, connectComposition } from '../../compositions/behaviors';
import type { CompositionConfig, CompositionHandle } from '../../core/types';

@Directive()
export abstract class AngularComposition implements OnInit, AfterViewInit, OnDestroy {
  @Input({ required: true }) config!: CompositionConfig;
  @Output() dsftEvent = new EventEmitter<CustomEvent>();
  protected readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly templateAttributes: ReadonlySet<string> = new Set();
  private environment!: ReturnType<typeof prepareComposition>;
  private connection?: CompositionHandle;
  private disposed = false;
  private resolveReady!: () => void;
  private rejectReady!: (reason: unknown) => void;
  readonly ready = new Promise<void>((resolve, reject) => { this.resolveReady = resolve; this.rejectReady = reject; });
  get values() { return serializeAttributes(this.config.attributes); }

  ngOnInit() { this.environment = prepareComposition(this.config); }
  ngAfterViewInit() {
    // A programmatic mount creates the view detached so initial attributes are
    // bound before native connectedCallback. Connect behaviors after insertion.
    queueMicrotask(() => {
      if (this.disposed) return;
      try {
        // Templates bind the documented defaults. Also support additional
        // native attributes supplied by the shared JSON controls or caller.
        const additionalAttributes = Object.fromEntries(Object.entries(this.config.attributes)
          .filter(([name]) => !this.templateAttributes.has(name)));
        applyAttributes(this.element.nativeElement.querySelector('[data-demo]'), additionalAttributes);
        this.connection = connectComposition(this.element.nativeElement, this.config, this.environment,
          (event: CustomEvent) => this.dsftEvent.emit(event));
        void this.connection.ready.then(this.resolveReady, this.rejectReady);
      } catch (error) { this.rejectReady(error); }
    });
  }
  ngOnDestroy() { this.disposed = true; this.connection?.destroy(); }
}
