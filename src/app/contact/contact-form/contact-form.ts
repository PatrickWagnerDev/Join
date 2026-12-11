import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Component, OutputEmitterRef, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { TreeValidationResult, form, submit } from '@angular/forms/signals';
import { ContactData } from '../../models/contact-data';
import { Contacts } from '../../services/contacts';
import { getContactInitials } from '../../shared/contact-initials';
import { Dialog } from '../../shared/dialog';
import { FormField } from '../../shared/form-field/form-field';
import { ContactFormModel, contactSchema, createError } from '../../shared/validators/contact-validators';

const AVATAR_COLORS = ['#FF7A00', '#FF5EB3', '#6E52FF', '#9327FF', '#00BEE8', '#1FD7C1',
  '#FF745E', '#FFA35E', '#FC71FF', '#FFC701', '#0038FF', '#FF4646'];

@Component({
  host: { '(document:keydown.escape)': 'closeOnEscape($event)' },
  imports: [CdkTrapFocus, FormField],
  selector: 'app-contact-form',
  styleUrl: './contact-form.scss',
  templateUrl: './contact-form.html',
})
export class ContactForm extends Dialog {
  private readonly contactService = inject(Contacts);
  readonly editedContact = input<ContactData | null>(null);
  readonly formClosed = output<void>();
  readonly contactSaved = output<void>();
  readonly deleteClicked = output<void>();
  readonly isEditMode = computed(() => this.editedContact() !== null);
  readonly contactModel = linkedSignal<ContactFormModel>(() => this.toFormModel(this.editedContact()));
  readonly contactForm = form(this.contactModel, contactSchema);
  protected readonly getContactInitials = getContactInitials;

  async saveContact(submitEvent: Event): Promise<void> {
    submitEvent.preventDefault();
    const IS_SAVED = await submit(this.contactForm, () => this.persistContact());
    if (IS_SAVED) this.startClosing(this.contactSaved);
  }

  closeDialog(): void {
    if (this.contactForm().submitting()) return;
    this.startClosing(this.formClosed);
  }

  requestDelete(): void {
    this.startClosing(this.deleteClicked);
  }

  private async persistContact(): Promise<TreeValidationResult> {
    const CONTACT_DATA = this.buildContact();
    if (this.isEmailTaken(CONTACT_DATA.email)) {
      return { ...createError('emailTaken'), fieldTree: this.contactForm.email };
    }
    const IS_STORED = await this.storeContact(CONTACT_DATA);
    return IS_STORED ? null : createError('saveFailed');
  }

  private async storeContact(contactData: Omit<ContactData, 'id'>): Promise<boolean> {
    const EDITED_CONTACT = this.editedContact();
    if (EDITED_CONTACT) return this.contactService.updateContact({ ...contactData, id: EDITED_CONTACT.id });
    return (await this.contactService.createContact(contactData)) !== null;
  }

  private buildContact(): Omit<ContactData, 'id'> {
    const { name: RAW_NAME, email: RAW_EMAIL, phone: RAW_PHONE } = this.contactModel();
    const CONTACT_COLOR = this.editedContact()?.color ?? this.pickColor();
    return { name: RAW_NAME.trim(), email: RAW_EMAIL.trim().toLowerCase(), phone: RAW_PHONE.trim(), color: CONTACT_COLOR };
  }

  private isEmailTaken(email: string): boolean {
    const OWN_ID = this.editedContact()?.id;
    return this.contactService.allContacts().some((contact) => contact.email === email && contact.id !== OWN_ID);
  }

  private toFormModel(contact: ContactData | null): ContactFormModel {
    return { name: contact?.name ?? '', email: contact?.email ?? '', phone: contact?.phone ?? '' };
  }

  private pickColor(): string {
    return AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
  }
}
