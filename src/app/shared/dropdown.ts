import { Directive, ElementRef, inject, signal } from '@angular/core';

@Directive()
export abstract class Dropdown {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly isOpen = signal(false);

  /** Resets the state that only exists while the list is open. */
  protected abstract handleClosed(): void;

  /** Opens the closed list or closes the open one. */
  toggleList(): void {
    if (this.isOpen()) this.closeList();
    else this.openList();
  }

  /** Opens the list. */
  openList(): void {
    this.isOpen.set(true);
  }

  /** Closes the open list. */
  closeList(): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.handleClosed();
  }

  /**
   * Closes the open list and marks the escape key as used.
   * @param keyEvent - Escape key event of the dropdown.
   */
  protected closeListOnEscape(keyEvent: Event): void {
    if (!this.isOpen()) return;
    keyEvent.preventDefault();
    this.closeList();
  }

  /**
   * Closes the list on a click outside of the dropdown.
   * @param clickEvent - Click event of the document.
   */
  closeOnOutsideClick(clickEvent: MouseEvent): void {
    const CLICK_TARGET = clickEvent.target;
    if (CLICK_TARGET instanceof Node && this.hostElement.nativeElement.contains(CLICK_TARGET)) return;
    this.closeList();
  }
}
