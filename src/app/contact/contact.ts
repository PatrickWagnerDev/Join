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
  private readonly openDialog = viewChild<Dialog>('openDialog');

  /**
   * Opens a dialog for the selected contact.
   * @param overlayKind - Dialog to open.
   */
  openOverlay(overlayKind: OverlayKind): void {
    this.targetContact.set(this.contactsService.selectedContact());
    this.activeOverlay.set(overlayKind);
  }

  /** Removes the open dialog. */
  closeOverlay(): void {
    this.activeOverlay.set(null);
  }

  /**
   * Starts closing the open dialog when the click hits the backdrop, not the dialog itself.
   * @param pointerEvent - Mouse down event of the backdrop.
   */
  closeOnBackdrop(pointerEvent: MouseEvent): void {
    if (pointerEvent.target !== pointerEvent.currentTarget) return;
    this.openDialog()?.closeDialog();
  }

  /** Closes the delete dialog and moves the focus to the add button. */
  finishDelete(): void {
    this.showToast('Contact successfully deleted');
    this.contactList().focusAddButton();
  }

  /**
   * Closes the dialog and shows a success message.
   * @param message - Text of the toast.
   */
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
