import { Component, inject, signal, viewChild } from '@angular/core';
import { Contacts } from '../services/contacts';
import { ContactData } from '../models/contact-data';
import { ContactList } from './contact-list/contact-list';
import { ContactDetail } from './contact-detail/contact-detail';
import { ContactForm } from './contact-form/contact-form';
import { ContactDelete } from './contact-delete/contact-delete';

const TOAST_DURATION = 2000;

type OverlayKind = 'add' | 'edit' | 'delete';

@Component({
  imports: [ContactList, ContactDetail, ContactForm, ContactDelete],
  selector: 'app-contact',
  styleUrl: './contact.scss',
  templateUrl: './contact.html',
})
export class Contact {
  private readonly contactsService = inject(Contacts);
  readonly activeOverlay = signal<OverlayKind | null>(null);
  readonly toastMessage = signal<string | null>(null);
  readonly targetContact = signal<ContactData | null>(null);
  private readonly contactForm = viewChild(ContactForm);
  private readonly contactDelete = viewChild(ContactDelete);

  openOverlay(overlayKind: OverlayKind): void {
    this.targetContact.set(this.contactsService.selectedContact());
    this.activeOverlay.set(overlayKind);
  }

  closeOverlay(): void {
    this.activeOverlay.set(null);
  }

  closeOnBackdrop(pointerEvent: MouseEvent): void {
    if (pointerEvent.target !== pointerEvent.currentTarget) return;
    this.contactForm()?.closeForm();
    this.contactDelete()?.closeDialog();
  }

  showToast(message: string): void {
    this.closeOverlay();
    this.toastMessage.set(message);
    setTimeout(() => this.toastMessage.set(null), TOAST_DURATION);
  }
}
