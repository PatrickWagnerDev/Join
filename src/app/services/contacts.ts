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
    const { data, error } = await this.database
      .from('contacts').select('id, name, email, phone, color');
    if (error) return false;
    this.allContacts.set(this.sortByName(data));
    return true;
  }

  /**
   * Saves a new contact and adds it to allContacts.
   * @param newContact - Contact without id.
   * @returns The saved contact or null on error.
   */
  async createContact(newContact: Omit<ContactData, 'id'>): Promise<ContactData | null> {
    const { data, error } = await this.database
      .from('contacts').insert(newContact).select('id, name, email, phone, color').single();
    if (error) return null;
    this.allContacts.update((contacts) => this.sortByName([...contacts, data]));
    return data;
  }

  /**
   * Saves the changed fields of a contact and updates allContacts.
   * @param changedContact - Contact with its id and new values.
   * @returns True if saving succeeded.
   */
  async updateContact(changedContact: ContactData): Promise<boolean> {
    const { id, ...changedFields } = changedContact;
    const { error } = await this.database.from('contacts').update(changedFields).eq('id', id);
    if (error) return false;
    this.allContacts.update((contacts) =>
      this.sortByName(contacts.map((contact) => (contact.id === id ? changedContact : contact))));
    return true;
  }

  /**
   * Deletes a contact permanently and removes it from allContacts.
   * @param contactId - Id of the contact to delete.
   * @returns True if deleting succeeded.
   */
  async deleteContact(contactId: number): Promise<boolean> {
    const { error } = await this.database.from('contacts').delete().eq('id', contactId);
    if (error) return false;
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
