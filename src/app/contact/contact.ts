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
  readonly isToastClosing = signal(false);
  private toastTimer?: ReturnType<typeof setTimeout>;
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
    clearTimeout(this.toastTimer);
    this.isToastClosing.set(false);
    this.toastMessage.set(message);
    this.toastTimer = setTimeout(() => this.isToastClosing.set(true), TOAST_DURATION);
  }

  finishToast(): void {
    if (this.isToastClosing()) this.toastMessage.set(null);
  }
}
