import { TestBed } from '@angular/core/testing';
import { Contacts } from './contacts';
import { GuestStorage } from './guest-storage';
import { Supabase } from './supabase';
import { ContactData } from '../models/contact-data';

const TEST_CONTACTS: ContactData[] = [
  { id: 2, name: 'Zoe Weber', email: 'zoe.weber@join-demo.test', phone: '0170222', color: '#ff7a00' },
  { id: 1, name: 'Anton Mayer', email: 'anton.mayer@join-demo.test', phone: '0170111', color: '#6e52ff' },
];

/**
 * Builds a database client that answers every query.
 * @param error - Error every query returns, or null.
 * @param saveError - Error of insert and update, the same as error by default.
 * @returns The mocked client.
 */
function createMockClient(error: object | null, saveError = error) {
  const QUERY_MOCK = {
    select: () => Promise.resolve({ data: TEST_CONTACTS, error }),
    insert: (newContact: object) => ({
      select: () => ({ single: () => Promise.resolve({ data: { ...newContact, id: 3 }, error: saveError }) }),
    }),
    update: () => ({ eq: () => Promise.resolve({ error: saveError }) }),
    delete: () => ({ eq: () => Promise.resolve({ error }) }),
  };
  return { from: () => QUERY_MOCK };
}

/**
 * Creates the contact service with a mocked database.
 * @param error - Error every query returns, or null.
 * @param saveError - Error of insert and update, the same as error by default.
 * @returns The contact service.
 */
function setupService(error: object | null = null, saveError = error): Contacts {
  TestBed.configureTestingModule({
    providers: [{ provide: Supabase, useValue: { client: createMockClient(error, saveError) } }],
  });
  return TestBed.inject(Contacts);
}

/**
 * Creates the contact service in a guest session with a spy on every write.
 * @param writeSpy - Spy that must stay unused for a guest.
 * @param selectSpy - Spy that counts the loads from the database.
 * @returns The contact service and the guest storage.
 */
function setupGuestService(writeSpy: () => void, selectSpy: () => void) {
  const SELECT_MOCK = () => { selectSpy(); return Promise.resolve({ data: TEST_CONTACTS, error: null }); };
  const QUERY_MOCK = { select: SELECT_MOCK, insert: writeSpy, update: writeSpy, delete: writeSpy };
  localStorage.clear();
  TestBed.configureTestingModule({
    providers: [{ provide: Supabase, useValue: { client: { from: () => QUERY_MOCK } } }],
  });
  const GUEST_STORAGE = TestBed.inject(GuestStorage);
  GUEST_STORAGE.startSession();
  return { service: TestBed.inject(Contacts), storage: GUEST_STORAGE };
}

describe('Contacts', () => {
  beforeEach(() => localStorage.clear());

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

  it('sorts a new contact into the list, also with an umlaut', async () => {
    const CONTACT_SERVICE = setupService();
    await CONTACT_SERVICE.loadContacts();
    await CONTACT_SERVICE.createContact({ name: 'Ömer Kaya', email: 'oemer.kaya@join-demo.test', phone: '0170333', color: '#1fd7c1' });
    expect(CONTACT_SERVICE.allContacts().map((contact) => contact.name)).toEqual(['Anton Mayer', 'Ömer Kaya', 'Zoe Weber']);
  });

  it('sorts the list again after a contact is renamed', async () => {
    const CONTACT_SERVICE = setupService();
    await CONTACT_SERVICE.loadContacts();
    await CONTACT_SERVICE.updateContact({ ...TEST_CONTACTS[1], name: 'Zacharias Abel' });
    expect(CONTACT_SERVICE.allContacts().map((contact) => contact.name)).toEqual(['Zacharias Abel', 'Zoe Weber']);
  });

  it('keeps the list unchanged when saving fails', async () => {
    const CONTACT_SERVICE = setupService(null, { message: 'failed' });
    await CONTACT_SERVICE.loadContacts();
    const LOADED_CONTACTS = CONTACT_SERVICE.allContacts();
    expect(await CONTACT_SERVICE.createContact({ ...TEST_CONTACTS[0], name: 'New Person' })).toBeNull();
    expect(await CONTACT_SERVICE.updateContact({ ...TEST_CONTACTS[0], name: 'Changed Name' })).toBe(false);
    expect(CONTACT_SERVICE.allContacts()).toEqual(LOADED_CONTACTS);
  });

  it('creates, edits and deletes contacts only locally for a guest', async () => {
    const WRITE_SPY = vi.fn();
    const { service } = setupGuestService(WRITE_SPY, vi.fn());
    await service.loadContacts();
    const CREATED = await service.createContact({ name: 'Local Lea', email: 'lea@join-demo.test', phone: '+491', color: '#000000' });
    await service.updateContact({ ...TEST_CONTACTS[0], name: 'Zoe Changed' });
    await service.deleteContact(1);
    expect(CREATED?.id).toBe(-1);
    expect(service.allContacts().map((contact) => contact.name)).toEqual(['Local Lea', 'Zoe Changed']);
    expect(WRITE_SPY).not.toHaveBeenCalled();
  });

  it('keeps the guest contacts in the local storage and reloads them from there', async () => {
    const SELECT_SPY = vi.fn();
    const { service, storage } = setupGuestService(vi.fn(), SELECT_SPY);
    await service.loadContacts();
    await service.deleteContact(1);
    expect(storage.loadValue<{ id: number }[]>('contacts')?.map((contact) => contact.id)).toEqual([2]);
    await service.loadContacts();
    expect(SELECT_SPY).toHaveBeenCalledTimes(1);
    expect(service.allContacts().map((contact) => contact.id)).toEqual([2]);
  });
});
