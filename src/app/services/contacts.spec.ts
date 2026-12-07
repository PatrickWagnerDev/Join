import { TestBed } from '@angular/core/testing';
import { Contacts } from './contacts';
import { Supabase } from './supabase';
import { ContactData } from '../models/contact-data';

const TEST_CONTACTS: ContactData[] = [
  { id: 2, name: 'Zoe Weber', email: 'zoe.weber@join-demo.test', phone: '0170222', color: '#ff7a00' },
  { id: 1, name: 'Anton Mayer', email: 'anton.mayer@join-demo.test', phone: '0170111', color: '#6e52ff' },
];

function createMockClient(error: object | null) {
  const QUERY = {
    select: () => Promise.resolve({ data: TEST_CONTACTS, error }),
    delete: () => ({ eq: () => Promise.resolve({ error }) }),
  };
  return { from: () => QUERY };
}

function setupService(error: object | null = null): Contacts {
  TestBed.configureTestingModule({
    providers: [{ provide: Supabase, useValue: { client: createMockClient(error) } }],
  });
  return TestBed.inject(Contacts);
}

describe('Contacts', () => {
  it('loads the contacts sorted by name', async () => {
    const SERVICE = setupService();
    expect(await SERVICE.loadContacts()).toBe(true);
    expect(SERVICE.allContacts().map((contact) => contact.name)).toEqual(['Anton Mayer', 'Zoe Weber']);
  });

  it('returns false and keeps the list empty when loading fails', async () => {
    const SERVICE = setupService({ message: 'failed' });
    expect(await SERVICE.loadContacts()).toBe(false);
    expect(SERVICE.allContacts()).toEqual([]);
  });

  it('selects a contact and clears the selection', async () => {
    const SERVICE = setupService();
    await SERVICE.loadContacts();
    SERVICE.selectContact(2);
    expect(SERVICE.selectedContact()?.name).toBe('Zoe Weber');
    SERVICE.selectContact(null);
    expect(SERVICE.selectedContact()).toBeNull();
  });

  it('removes a deleted contact from the list', async () => {
    const SERVICE = setupService();
    await SERVICE.loadContacts();
    expect(await SERVICE.deleteContact(1)).toBe(true);
    expect(SERVICE.allContacts().map((contact) => contact.id)).toEqual([2]);
  });
});
