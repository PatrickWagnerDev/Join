import { Service, computed, inject, signal } from '@angular/core';
import { Supabase } from './supabase';
import { ContactData } from '../models/contact-data';

@Service()
export class Contacts {
  private readonly database = inject(Supabase).client;
  readonly allContacts = signal<ContactData[]>([]);
  readonly selectedContactId = signal<number | null>(null);
  readonly selectedContact = computed(() =>
    this.allContacts().find((contact) => contact.id === this.selectedContactId()) ?? null);

  /**
   * Marks a contact as selected.
   * @param contactId - Id of the contact, or null to clear the selection.
   */
  selectContact(contactId: number | null): void {
    this.selectedContactId.set(contactId);
  }

  /**
   * Loads all contacts from the database into allContacts, sorted by name.
   * @returns True if loading succeeded.
   */
  async loadContacts(): Promise<boolean> {
    const { data: LOADED_CONTACTS, error: LOAD_ERROR } = await this.database
      .from('contacts').select('id, name, email, phone, color');
    if (LOAD_ERROR) return false;
    this.allContacts.set(this.sortByName(LOADED_CONTACTS));
    return true;
  }

  /**
   * Saves a new contact and adds it to allContacts.
   * @param newContact - Contact without id.
   * @returns The saved contact or null on error.
   */
  async createContact(newContact: Omit<ContactData, 'id'>): Promise<ContactData | null> {
    const { data: SAVED_CONTACT, error: INSERT_ERROR } = await this.database
      .from('contacts').insert(newContact).select('id, name, email, phone, color').single();
    if (INSERT_ERROR) return null;
    this.allContacts.update((contacts) => this.sortByName([...contacts, SAVED_CONTACT]));
    return SAVED_CONTACT;
  }

  /**
   * Saves the changed fields of a contact and updates allContacts.
   * @param changedContact - Contact with its id and new values.
   * @returns True if saving succeeded.
   */
  async updateContact(changedContact: ContactData): Promise<boolean> {
    const { id: CONTACT_ID, ...CHANGED_FIELDS } = changedContact;
    const { error: UPDATE_ERROR } = await this.database
      .from('contacts').update(CHANGED_FIELDS).eq('id', CONTACT_ID);
    if (UPDATE_ERROR) return false;
    this.allContacts.update((contacts) =>
      this.sortByName(contacts.map((contact) => (contact.id === CONTACT_ID ? changedContact : contact))));
    return true;
  }

  /**
   * Deletes a contact permanently and removes it from allContacts.
   * @param contactId - Id of the contact to delete.
   * @returns True if deleting succeeded.
   */
  async deleteContact(contactId: number): Promise<boolean> {
    const { error: DELETE_ERROR } = await this.database.from('contacts').delete().eq('id', contactId);
    if (DELETE_ERROR) return false;
    this.allContacts.update((contacts) => contacts.filter((contact) => contact.id !== contactId));
    return true;
  }

  /**
   * Returns a copy of the contacts sorted alphabetically by name.
   * @param contacts - Contacts to sort.
   * @returns Sorted copy.
   */
  private sortByName(contacts: ContactData[]): ContactData[] {
    return [...contacts].sort((first, second) => first.name.localeCompare(second.name));
  }
}
