import { Component, computed, inject, model, signal } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { Contacts } from '../../../services/contacts';
import { filterContactsByName, toggleContactId } from '../../../shared/contact-filter';
import { getContactInitials } from '../../../shared/contact-initials';
import { Dropdown } from '../../../shared/dropdown';

const MAX_VISIBLE_AVATARS = 4;

@Component({
  selector: 'app-contact-select',
  styleUrl: './contact-select.scss',
  templateUrl: './contact-select.html',
  host: { '(document:click)': 'closeOnOutsideClick($event)', '(keydown.escape)': 'closeListOnEscape($event)' },
})
export class ContactSelect extends Dropdown implements FormValueControl<number[]> {
  private readonly contactsService = inject(Contacts);
  readonly value = model<number[]>([]);
  readonly searchText = signal('');
  readonly filteredContacts = computed(() =>
    filterContactsByName(this.contactsService.allContacts(), this.searchText()));
  readonly selectedContacts = computed(() =>
    this.contactsService.allContacts().filter((contact) => this.value().includes(contact.id)));
  readonly visibleAvatars = computed(() => this.selectedContacts().slice(0, MAX_VISIBLE_AVATARS));
  readonly hiddenCount = computed(() => Math.max(0, this.selectedContacts().length - MAX_VISIBLE_AVATARS));
  protected readonly getContactInitials = getContactInitials;

  constructor() {
    super();
    if (this.contactsService.allContacts().length === 0) this.contactsService.loadContacts();
  }

  /** Clears the search text. */
  protected handleClosed(): void {
    this.searchText.set('');
  }

  updateSearch(searchInput: HTMLInputElement): void {
    this.searchText.set(searchInput.value);
    this.isOpen.set(true);
  }

  toggleContact(contactId: number): void {
    this.value.update((contactIds) => toggleContactId(contactIds, contactId));
  }

  isSelected(contactId: number): boolean {
    return this.value().includes(contactId);
  }
}
