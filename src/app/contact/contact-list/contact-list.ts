import { Component, ElementRef, computed, inject, output, viewChild } from '@angular/core';
import { Contacts } from '../../services/contacts';
import { ContactData } from '../../models/contact-data';
import { getContactInitials } from '../../shared/contact-initials';

interface ContactGroup {
  letter: string;
  contacts: ContactData[];
}

@Component({
  selector: 'app-contact-list',
  templateUrl: './contact-list.html',
  styleUrl: './contact-list.scss',
  host: { '[class.is-detail-open]': 'contactsService.selectedContactId() !== null' },
})
export class ContactList {
  protected readonly contactsService = inject(Contacts);
  protected readonly contactGroups = computed(() =>
    this.groupByLetter(this.contactsService.allContacts()));
  protected readonly getContactInitials = getContactInitials;
  readonly addClicked = output<void>();
  private readonly addButton = viewChild.required<ElementRef<HTMLButtonElement>>('addButton');

  /** Loads the contacts. */
  constructor() {
    this.contactsService.loadContacts();
  }

  /** Moves the focus to the add button. */
  focusAddButton(): void {
    this.addButton().nativeElement.focus({ preventScroll: true });
  }

  /**
   * Groups alphabetically sorted contacts by their first letter.
   * @param contacts - Contacts sorted by name.
   * @returns One group per first letter.
   */
  private groupByLetter(contacts: ContactData[]): ContactGroup[] {
    const CONTACT_GROUPS: ContactGroup[] = [];
    for (const CURRENT_CONTACT of contacts) {
      const FIRST_LETTER = CURRENT_CONTACT.name.charAt(0).toUpperCase();
      const LAST_GROUP = CONTACT_GROUPS.at(-1);
      if (LAST_GROUP?.letter === FIRST_LETTER) LAST_GROUP.contacts.push(CURRENT_CONTACT);
      else CONTACT_GROUPS.push({ letter: FIRST_LETTER, contacts: [CURRENT_CONTACT] });
    }
    return CONTACT_GROUPS;
  }
}
