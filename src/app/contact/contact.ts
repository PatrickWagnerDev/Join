import { Component, signal } from '@angular/core';
import { ContactList } from './contact-list/contact-list';
import { ContactDetail } from './contact-detail/contact-detail';
import { ContactAdd } from './contact-add/contact-add';

const TOAST_DURATION = 2000;

@Component({
  imports: [ContactList, ContactDetail, ContactAdd],
  selector: 'app-contact',
  styleUrl: './contact.scss',
  templateUrl: './contact.html',
})
export class Contact {
  readonly isFormOpen = signal(false);
  readonly isToastVisible = signal(false);

  openForm(): void {
    this.isFormOpen.set(true);
  }

  closeForm(): void {
    this.isFormOpen.set(false);
  }

  handleCreated(): void {
    this.closeForm();
    this.isToastVisible.set(true);
    setTimeout(() => this.isToastVisible.set(false), TOAST_DURATION);
  }
}
