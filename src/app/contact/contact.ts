import { Component, OnInit, inject, signal } from '@angular/core';
import { Contacts } from '../services/contacts';
import { ContactAdd } from './contact-add/contact-add';

const TOAST_DURATION = 2000;

@Component({
  imports: [ContactAdd],
  selector: 'app-contact',
  styleUrl: './contact.scss',
  templateUrl: './contact.html',
})
export class Contact implements OnInit {
  readonly contactService = inject(Contacts);
  readonly isFormOpen = signal(false);
  readonly isToastVisible = signal(false);

  ngOnInit(): void {
    this.contactService.loadContacts();
  }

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
