import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { Contacts } from '../services/contacts';
import { Tasks } from '../services/tasks';
import { Toasts } from '../services/toasts';
import { ContactData } from '../models/contact-data';
import { DeleteDialog } from '../shared/delete-dialog/delete-dialog';
import { Dialog } from '../shared/dialog';
import { ContactList } from './contact-list/contact-list';
import { ContactDetail } from './contact-detail/contact-detail';
import { ContactForm } from './contact-form/contact-form';

type OverlayKind = 'add' | 'edit' | 'delete';

@Component({
  imports: [ContactList, ContactDetail, ContactForm, DeleteDialog],
  selector: 'app-contact',
  styleUrl: './contact.scss',
  templateUrl: './contact.html',
})
export class Contact {
  private readonly contactsService = inject(Contacts);
  private readonly toastsService = inject(Toasts);
  private readonly tasksService = inject(Tasks);
  readonly activeOverlay = signal<OverlayKind | null>(null);
  readonly targetContact = signal<ContactData | null>(null);
  protected readonly deleteTargetContact = computed(() => {
    const TARGET_CONTACT = this.targetContact();
    return async () => !!TARGET_CONTACT && this.removeContact(TARGET_CONTACT.id);
  });
  private readonly contactList = viewChild.required(ContactList);

  openOverlay(overlayKind: OverlayKind): void {
    this.targetContact.set(this.contactsService.selectedContact());
    this.activeOverlay.set(overlayKind);
  }

  closeOverlay(): void {
    this.activeOverlay.set(null);
  }

  closeOnBackdrop(pointerEvent: MouseEvent, openDialog?: Dialog): void {
    if (pointerEvent.target !== pointerEvent.currentTarget) return;
    openDialog?.closeDialog();
  }

  finishDelete(): void {
    this.showToast('Contact successfully deleted');
    this.contactList().focusAddButton();
  }

  showToast(message: string): void {
    this.closeOverlay();
    this.toastsService.showToast(message);
  }

  /**
   * Deletes a contact, reloads the tasks it was assigned to and clears the selection.
   * @param contactId - Id of the contact to delete.
   * @returns True if the contact was deleted.
   */
  private async removeContact(contactId: number): Promise<boolean> {
    const IS_DELETED = await this.contactsService.deleteContact(contactId);
    if (!IS_DELETED) return false;
    await this.tasksService.loadTasks();
    this.contactsService.selectContact(null);
    return true;
  }
}
