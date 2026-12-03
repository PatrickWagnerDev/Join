import { Component, inject } from '@angular/core';
import { Contacts } from '../../services/contacts';
import { getContactInitials } from '../../shared/contact-initials';

@Component({
  selector: 'app-contact-detail',
  templateUrl: './contact-detail.html',
  styleUrl: './contact-detail.scss',
})
export class ContactDetail {
  protected readonly contactsService = inject(Contacts);
  protected readonly getContactInitials = getContactInitials;
}
