import { Component, OutputEmitterRef, inject, output, signal } from '@angular/core';
import { TreeValidationResult, form, submit } from '@angular/forms/signals';
import { ContactData } from '../../models/contact-data';
import { Contacts } from '../../services/contacts';
import { FormField } from '../../shared/form-field/form-field';
import { ContactFormModel, contactSchema, createError } from '../../shared/validators/contact-validators';

const AVATAR_COLORS = ['#FF7A00', '#FF5EB3', '#6E52FF', '#9327FF', '#00BEE8', '#1FD7C1',
  '#FF745E', '#FFA35E', '#FC71FF', '#FFC701', '#0038FF', '#FF4646'];

@Component({
  imports: [FormField],
  selector: 'app-contact-add',
  styleUrl: './contact-add.scss',
  templateUrl: './contact-add.html',
})
export class ContactAdd {
  private readonly contactService = inject(Contacts);
  readonly formClosed = output<void>();
  readonly contactCreated = output<void>();
  readonly contactModel = signal<ContactFormModel>({ name: '', email: '', phone: '' });
  readonly contactForm = form(this.contactModel, contactSchema);
  readonly isClosing = signal(false);
  private pendingOutput: OutputEmitterRef<void> = this.formClosed;

  async saveContact(submitEvent: Event): Promise<void> {
    submitEvent.preventDefault();
    const isSaved = await submit(this.contactForm, () => this.createContact());
    if (isSaved) this.startClosing(this.contactCreated);
  }

  closeForm(): void {
    this.startClosing(this.formClosed);
  }

  finishClosing(): void {
    if (this.isClosing()) this.pendingOutput.emit();
  }

  private startClosing(closeOutput: OutputEmitterRef<void>): void {
    this.pendingOutput = closeOutput;
    this.isClosing.set(true);
  }

  private async createContact(): Promise<TreeValidationResult> {
    const newContact = this.buildContact();
    if (this.isEmailTaken(newContact.email)) {
      return { ...createError('emailTaken'), fieldTree: this.contactForm.email };
    }
    const savedContact = await this.contactService.createContact(newContact);
    return savedContact ? null : createError('saveFailed');
  }

  private buildContact(): Omit<ContactData, 'id'> {
    const { name, email, phone } = this.contactModel();
    return { name: name.trim(), email: email.trim().toLowerCase(), phone: phone.trim(), color: this.pickColor() };
  }

  private isEmailTaken(email: string): boolean {
    return this.contactService.allContacts().some((contact) => contact.email === email);
  }

  private pickColor(): string {
    return AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
  }
}
