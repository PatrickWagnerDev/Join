import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Component, OutputEmitterRef, inject, input, output, signal } from '@angular/core';
import { ContactData } from '../../models/contact-data';
import { Contacts } from '../../services/contacts';
import { Tasks } from '../../services/tasks';
import { Dialog } from '../../shared/dialog';

@Component({
  host: { '(document:keydown.escape)': 'closeOnEscape($event)' },
  imports: [CdkTrapFocus],
  selector: 'app-contact-delete',
  styleUrl: './contact-delete.scss',
  templateUrl: './contact-delete.html',
})
export class ContactDelete extends Dialog {
  private readonly contactService = inject(Contacts);
  private readonly taskService = inject(Tasks);
  readonly contactToDelete = input.required<ContactData>();
  readonly dialogClosed = output<void>();
  readonly contactDeleted = output<void>();
  readonly isDeleting = signal(false);
  readonly hasError = signal(false);

  async confirmDelete(): Promise<void> {
    this.isDeleting.set(true);
    const IS_DELETED = await this.contactService.deleteContact(this.contactToDelete().id);
    this.isDeleting.set(false);
    if (!IS_DELETED) return this.hasError.set(true);
    await this.taskService.loadTasks();
    this.contactService.selectContact(null);
    this.startClosing(this.contactDeleted);
  }

  closeDialog(): void {
    if (this.isDeleting()) return;
    this.startClosing(this.dialogClosed);
  }
}
