import { Component, OutputEmitterRef, inject, input, output, signal } from '@angular/core';
import { ContactData } from '../../models/contact-data';
import { Contacts } from '../../services/contacts';
import { Tasks } from '../../services/tasks';

@Component({
  selector: 'app-contact-delete',
  styleUrl: './contact-delete.scss',
  templateUrl: './contact-delete.html',
})
export class ContactDelete {
  private readonly contactService = inject(Contacts);
  private readonly taskService = inject(Tasks);
  readonly contactToDelete = input.required<ContactData>();
  readonly dialogClosed = output<void>();
  readonly contactDeleted = output<void>();
  readonly isClosing = signal(false);
  readonly isDeleting = signal(false);
  readonly hasError = signal(false);
  private pendingOutput: OutputEmitterRef<void> = this.dialogClosed;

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
    this.startClosing(this.dialogClosed);
  }

  finishClosing(): void {
    if (this.isClosing()) this.pendingOutput.emit();
  }

  private startClosing(closeOutput: OutputEmitterRef<void>): void {
    this.pendingOutput = closeOutput;
    this.isClosing.set(true);
  }
}
