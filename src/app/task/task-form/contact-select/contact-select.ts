import { Component, ElementRef, computed, inject, model, signal } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { Contacts } from '../../../services/contacts';
import { filterContactsByName, toggleContactId } from '../../../shared/contact-filter';
import { getContactInitials } from '../../../shared/contact-initials';

const MAX_VISIBLE_AVATARS = 4;

@Component({
  selector: 'app-contact-select',
  styleUrl: './contact-select.scss',
  templateUrl: './contact-select.html',
  host: { '(document:click)': 'closeOnOutsideClick($event)', '(keydown.escape)': 'closeListOnEscape($event)' },
})
export class ContactSelect implements FormValueControl<number[]> {
  private readonly contactsService = inject(Contacts);
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly value = model<number[]>([]);
  readonly isOpen = signal(false);
  readonly searchText = signal('');
  readonly filteredContacts = computed(() =>
    filterContactsByName(this.contactsService.allContacts(), this.searchText()));
  readonly selectedContacts = computed(() =>
    this.contactsService.allContacts().filter((contact) => this.value().includes(contact.id)));
  readonly visibleAvatars = computed(() => this.selectedContacts().slice(0, MAX_VISIBLE_AVATARS));
  readonly hiddenCount = computed(() => Math.max(0, this.selectedContacts().length - MAX_VISIBLE_AVATARS));
  protected readonly getContactInitials = getContactInitials;

  constructor() {
    if (this.contactsService.allContacts().length === 0) this.contactsService.loadContacts();
  }

  toggleList(): void {
    if (this.isOpen()) this.closeList();
    else this.isOpen.set(true);
  }

  openList(): void {
    this.isOpen.set(true);
  }

  closeList(): void {
    this.isOpen.set(false);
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

  /**
   * Closes the open list and marks the escape key as used.
   * @param keyEvent - Escape key event of the dropdown.
   */
  protected closeListOnEscape(keyEvent: Event): void {
    if (!this.isOpen()) return;
    keyEvent.preventDefault();
    this.closeList();
  }

  closeOnOutsideClick(clickEvent: MouseEvent): void {
    if (!this.isOpen() || this.hostElement.nativeElement.contains(clickEvent.target as Node)) return;
    this.closeList();
  }
}
