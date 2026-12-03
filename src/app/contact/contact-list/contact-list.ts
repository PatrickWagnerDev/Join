import { Component, computed, inject } from '@angular/core';
import { Contacts } from '../../services/contacts';
import { ContactData } from '../../models/contact-data';

interface ContactGroup {
  letter: string;
  contacts: ContactData[];
}

@Component({
  selector: 'app-contact-list',
  templateUrl: './contact-list.html',
  styleUrl: './contact-list.scss',
})
export class ContactList {
  protected readonly contactsService = inject(Contacts);
  protected readonly contactGroups = computed(() =>
    this.groupByLetter(this.contactsService.allContacts()));

  constructor() {
    this.contactsService.loadContacts();
  }

  /**
   * Builds the initials from the first and last name.
   * @param fullName - Name of the contact.
   * @returns Up to two uppercase letters.
   */
  protected initialsOf(fullName: string): string {
    const NAME_PARTS = fullName.trim().split(/\s+/);
    const LAST_PART = NAME_PARTS.length > 1 ? NAME_PARTS[NAME_PARTS.length - 1] : '';
    return (NAME_PARTS[0].charAt(0) + LAST_PART.charAt(0)).toUpperCase();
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
