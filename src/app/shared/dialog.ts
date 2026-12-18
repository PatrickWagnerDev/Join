import { Directive, ElementRef, OutputEmitterRef, afterNextRender, signal, viewChild } from '@angular/core';

@Directive({ host: { '(document:keydown.escape)': 'closeOnEscape($event)' } })
export abstract class Dialog {
  readonly isClosing = signal(false);
  protected readonly closeButton = viewChild.required<ElementRef<HTMLButtonElement>>('closeButton');
  private pendingOutput?: OutputEmitterRef<void>;

  /** Moves the focus into the dialog once it is rendered. */
  constructor() {
    afterNextRender(() => this.focusInitialButton());
  }

  /** Closes the dialog without saving. */
  abstract closeDialog(): void;

  /**
   * Closes the dialog on escape, unless a field inside has already used the key.
   * @param keyEvent - Escape key event of the document.
   */
  closeOnEscape(keyEvent: Event): void {
    if (keyEvent.defaultPrevented) return;
    this.closeDialog();
  }

  /** Emits the pending output once the closing animation has ended. */
  finishClosing(): void {
    if (this.isClosing()) this.pendingOutput?.emit();
  }

  /**
   * Starts the closing animation.
   * @param closeOutput - Output to emit once the animation has ended.
   */
  protected startClosing(closeOutput: OutputEmitterRef<void>): void {
    this.pendingOutput = closeOutput;
    this.isClosing.set(true);
  }

  /** Focuses the close button. */
  protected focusInitialButton(): void {
    this.closeButton().nativeElement.focus({ preventScroll: true });
  }
}
