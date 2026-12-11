import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Component, input, output, signal } from '@angular/core';
import { Dialog } from '../dialog';

@Component({
  host: { '(document:keydown.escape)': 'closeOnEscape($event)' },
  imports: [CdkTrapFocus],
  selector: 'app-delete-dialog',
  styleUrl: './delete-dialog.scss',
  templateUrl: './delete-dialog.html',
})
export class DeleteDialog extends Dialog {
  readonly dialogTitle = input.required<string>();
  readonly itemName = input.required<string>();
  readonly failureText = input.required<string>();
  readonly deleteItem = input.required<() => Promise<boolean>>();
  readonly dialogClosed = output<void>();
  readonly itemDeleted = output<void>();
  readonly isDeleting = signal(false);
  readonly hasError = signal(false);

  /** Deletes the item and closes the dialog, or shows an error if deleting fails. */
  async confirmDelete(): Promise<void> {
    this.isDeleting.set(true);
    const IS_DELETED = await this.deleteItem()();
    this.isDeleting.set(false);
    if (!IS_DELETED) return this.hasError.set(true);
    this.startClosing(this.itemDeleted);
  }

  /** Starts closing the dialog without deleting, unless the item is being deleted. */
  closeDialog(): void {
    if (this.isDeleting()) return;
    this.startClosing(this.dialogClosed);
  }
}
