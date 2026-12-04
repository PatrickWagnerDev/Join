import { Component, inject, output } from '@angular/core';
import { Contacts } from '../../services/contacts';
import { getContactInitials } from '../../shared/contact-initials';

@Component({
  selector: 'app-contact-detail',
  templateUrl: './contact-detail.html',
  styleUrl: './contact-detail.scss',
  host: { '[class.has-selection]': 'contactsService.selectedContactId() !== null' },
})
export class ContactDetail {
  protected readonly contactsService = inject(Contacts);
  protected readonly getContactInitials = getContactInitials;
  readonly editClicked = output<void>();
  readonly deleteClicked = output<void>();
}
