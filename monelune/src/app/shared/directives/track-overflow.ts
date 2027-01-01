import { AfterViewInit, Directive, ElementRef, OnDestroy, inject, output, OutputEmitterRef } from '@angular/core';

@Directive({
  selector: '[trackOverflow]',
  standalone: true,
})
export class TrackOverflow implements AfterViewInit, OnDestroy {

  private readonly element: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly overflowChange: OutputEmitterRef<boolean> = output<boolean>();

  private resize?: ResizeObserver;
  private mutations?: MutationObserver;
  private previous?: boolean;

  ngAfterViewInit(): void {
    const measure: () => void = (): void => {
      const overflowing: boolean = this.element.scrollWidth > this.element.clientWidth + 1;
      if (overflowing !== this.previous) {
        this.previous = overflowing;
        this.overflowChange.emit(overflowing);
      }
    };

    this.resize = new ResizeObserver(measure);
    this.resize.observe(this.element);
    this.mutations = new MutationObserver(measure);
    this.mutations.observe(this.element, { childList: true, subtree: true });
    queueMicrotask(measure);
  }

  ngOnDestroy(): void {
    this.resize?.disconnect();
    this.mutations?.disconnect();
  }
}
