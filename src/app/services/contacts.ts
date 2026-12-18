import { Service, computed, inject, signal } from '@angular/core';
import { GuestStorage } from './guest-storage';
import { Supabase } from './supabase';
import { ContactData } from '../models/contact-data';

@Service()
export class Contacts {
  private readonly database = inject(Supabase).client;
  private readonly guest = inject(GuestStorage);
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
   * Loads all contacts into allContacts, sorted by name; a guest gets the saved local list.
   * @returns True if loading succeeded.
   */
  async loadContacts(): Promise<boolean> {
    const SAVED_CONTACTS = this.guest.isActive() ? this.guest.loadValue<ContactData[]>('contacts') : null;
    if (SAVED_CONTACTS) return this.changeContacts(() => SAVED_CONTACTS);
    const { data: LOADED_CONTACTS, error: LOAD_ERROR } = await this.database
      .from('contacts').select('id, name, email, phone, color');
    if (LOAD_ERROR) return false;
    return this.changeContacts(() => this.sortByName(LOADED_CONTACTS));
  }

  /**
   * Saves a new contact and adds it to allContacts.
   * @param newContact - Contact without id.
   * @returns The saved contact or null on error.
   */
  async createContact(newContact: Omit<ContactData, 'id'>): Promise<ContactData | null> {
    if (this.guest.isActive()) return this.createLocalContact(newContact);
    const { data: SAVED_CONTACT, error: INSERT_ERROR } = await this.database
      .from('contacts').insert(newContact).select('id, name, email, phone, color').single();
    if (INSERT_ERROR) return null;
    this.changeContacts((contacts) => this.sortByName([...contacts, SAVED_CONTACT]));
    return SAVED_CONTACT;
  }

  /**
   * Saves the changed fields of a contact and updates allContacts.
   * @param changedContact - Contact with its id and new values.
   * @returns True if saving succeeded.
   */
  async updateContact(changedContact: ContactData): Promise<boolean> {
    const { id: CONTACT_ID, ...CHANGED_FIELDS } = changedContact;
    const IS_SAVED = await this.guest.writeRemote(() =>
      this.database.from('contacts').update(CHANGED_FIELDS).eq('id', CONTACT_ID));
    if (!IS_SAVED) return false;
    return this.changeContacts((contacts) =>
      this.sortByName(contacts.map((contact) => (contact.id === CONTACT_ID ? changedContact : contact))));
  }

  /**
   * Deletes a contact permanently and removes it from allContacts.
   * @param contactId - Id of the contact to delete.
   * @returns True if deleting succeeded.
   */
  async deleteContact(contactId: number): Promise<boolean> {
    const IS_DELETED = await this.guest.writeRemote(() =>
      this.database.from('contacts').delete().eq('id', contactId));
    if (!IS_DELETED) return false;
    return this.changeContacts((contacts) => contacts.filter((contact) => contact.id !== contactId));
  }

  /**
   * Returns a copy of the contacts sorted alphabetically by name.
   * @param contacts - Contacts to sort.
   * @returns Sorted copy.
   */
  private sortByName(contacts: ContactData[]): ContactData[] {
    return [...contacts].sort((first, second) => first.name.localeCompare(second.name));
  }

  /**
   * Creates a contact only in the local guest storage.
   * @param newContact - Contact without id.
   * @returns The new contact with a local id.
   */
  private createLocalContact(newContact: Omit<ContactData, 'id'>): ContactData {
    const LOCAL_CONTACT = { ...newContact, id: this.guest.nextId() };
    this.changeContacts((contacts) => this.sortByName([...contacts, LOCAL_CONTACT]));
    return LOCAL_CONTACT;
  }

  /**
   * Applies a change to allContacts and mirrors it to the guest storage.
   * @param change - Returns the new contact list.
   * @returns Always true, so callers can return it directly.
   */
  private changeContacts(change: (contacts: ContactData[]) => ContactData[]): boolean {
    this.allContacts.update(change);
    if (this.guest.isActive()) this.guest.saveValue('contacts', this.allContacts());
    return true;
  }
}
