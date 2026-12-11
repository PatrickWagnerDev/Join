import { Component, inject, signal, viewChild } from '@angular/core';
import { Contacts } from '../services/contacts';
import { Toasts } from '../services/toasts';
import { ContactData } from '../models/contact-data';
import { Dialog } from '../shared/dialog';
import { ContactList } from './contact-list/contact-list';
import { ContactDetail } from './contact-detail/contact-detail';
import { ContactForm } from './contact-form/contact-form';
import { ContactDelete } from './contact-delete/contact-delete';

type OverlayKind = 'add' | 'edit' | 'delete';

@Component({
  imports: [ContactList, ContactDetail, ContactForm, ContactDelete],
  selector: 'app-contact',
  styleUrl: './contact.scss',
  templateUrl: './contact.html',
})
export class Contact {
  private readonly contactsService = inject(Contacts);
  private readonly toastsService = inject(Toasts);
  readonly activeOverlay = signal<OverlayKind | null>(null);
  readonly targetContact = signal<ContactData | null>(null);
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
}
