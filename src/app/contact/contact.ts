import { Component, ElementRef, afterRenderEffect, inject, signal, viewChild } from '@angular/core';
import { Contacts } from '../services/contacts';
import { Toasts } from '../services/toasts';
import { ContactData } from '../models/contact-data';
import { ContactList } from './contact-list/contact-list';
import { ContactDetail } from './contact-detail/contact-detail';
import { ContactForm } from './contact-form/contact-form';
import { ContactDelete } from './contact-delete/contact-delete';

type OverlayKind = 'add' | 'edit' | 'delete';

const OVERLAY_LABELS: Record<OverlayKind, string> = {
  add: 'Add contact', edit: 'Edit contact', delete: 'Delete contact',
};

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
  protected readonly overlayLabels = OVERLAY_LABELS;
  private readonly overlayDialog = viewChild<ElementRef<HTMLDialogElement>>('overlayDialog');
  private readonly contactForm = viewChild(ContactForm);
  private readonly contactDelete = viewChild(ContactDelete);

  constructor() {
    afterRenderEffect(() => this.showOverlay(this.activeOverlay()));
  }

  openOverlay(overlayKind: OverlayKind): void {
    this.targetContact.set(this.contactsService.selectedContact());
    this.activeOverlay.set(overlayKind);
  }

  closeOverlay(): void {
    this.overlayDialog()?.nativeElement.close();
    this.activeOverlay.set(null);
  }

  closeOnBackdrop(pointerEvent: MouseEvent): void {
    if (pointerEvent.target === pointerEvent.currentTarget) this.startClosing();
  }

  closeOnEscape(escapeEvent: Event): void {
    escapeEvent.preventDefault();
    this.startClosing();
  }

  showToast(message: string): void {
    this.closeOverlay();
    this.toastsService.showToast(message);
  }

  private startClosing(): void {
    this.contactForm()?.closeForm();
    this.contactDelete()?.closeDialog();
  }

  private showOverlay(overlayKind: OverlayKind | null): void {
    const OVERLAY_DIALOG = this.overlayDialog()?.nativeElement;
    if (!overlayKind || !OVERLAY_DIALOG) return;
    OVERLAY_DIALOG.close();
    OVERLAY_DIALOG.showModal();
  }
}
