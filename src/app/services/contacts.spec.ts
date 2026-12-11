import { TestBed } from '@angular/core/testing';
import { Contacts } from './contacts';
import { Supabase } from './supabase';
import { ContactData } from '../models/contact-data';

const TEST_CONTACTS: ContactData[] = [
  { id: 2, name: 'Zoe Weber', email: 'zoe.weber@join-demo.test', phone: '0170222', color: '#ff7a00' },
  { id: 1, name: 'Anton Mayer', email: 'anton.mayer@join-demo.test', phone: '0170111', color: '#6e52ff' },
];

/**
 * Builds a database client that answers every query.
 * @param error - Error every query returns, or null.
 * @returns The mocked client.
 */
function createMockClient(error: object | null) {
  const QUERY_MOCK = {
    select: () => Promise.resolve({ data: TEST_CONTACTS, error }),
    delete: () => ({ eq: () => Promise.resolve({ error }) }),
  };
  return { from: () => QUERY_MOCK };
}

/**
 * Creates the contact service with a mocked database.
 * @param error - Error every query returns, or null.
 * @returns The contact service.
 */
function setupService(error: object | null = null): Contacts {
  TestBed.configureTestingModule({
    providers: [{ provide: Supabase, useValue: { client: createMockClient(error) } }],
  });
  return TestBed.inject(Contacts);
}

describe('Contacts', () => {
  it('loads the contacts sorted by name', async () => {
    const CONTACT_SERVICE = setupService();
    expect(await CONTACT_SERVICE.loadContacts()).toBe(true);
    expect(CONTACT_SERVICE.allContacts().map((contact) => contact.name)).toEqual(['Anton Mayer', 'Zoe Weber']);
  });

  it('returns false and keeps the list empty when loading fails', async () => {
    const CONTACT_SERVICE = setupService({ message: 'failed' });
    expect(await CONTACT_SERVICE.loadContacts()).toBe(false);
    expect(CONTACT_SERVICE.allContacts()).toEqual([]);
  });

  it('selects a contact and clears the selection', async () => {
    const CONTACT_SERVICE = setupService();
    await CONTACT_SERVICE.loadContacts();
    CONTACT_SERVICE.selectContact(2);
    expect(CONTACT_SERVICE.selectedContact()?.name).toBe('Zoe Weber');
    CONTACT_SERVICE.selectContact(null);
    expect(CONTACT_SERVICE.selectedContact()).toBeNull();
  });

  it('removes a deleted contact from the list', async () => {
    const CONTACT_SERVICE = setupService();
    await CONTACT_SERVICE.loadContacts();
    expect(await CONTACT_SERVICE.deleteContact(1)).toBe(true);
    expect(CONTACT_SERVICE.allContacts().map((contact) => contact.id)).toEqual([2]);
  });
});
