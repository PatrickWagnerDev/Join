import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Auth } from './auth';
import { Contacts } from './contacts';
import { GuestStorage } from './guest-storage';
import { Supabase } from './supabase';

const TEST_USER = { id: 'user-1', email: 'zoe.weber@join-demo.test', user_metadata: { name: 'Zoe Weber', color: '#FF7A00' } };

/**
 * Creates the mocked auth client of the database.
 * @param error - Error every auth call returns, or null.
 * @param session - Saved session the database returns, or null.
 * @returns The mocked auth client.
 */
function createAuthMock(error: object | null, session: object | null) {
  return {
    getSession: vi.fn().mockResolvedValue({ data: { session } }),
    signInWithPassword: vi.fn().mockResolvedValue({ data: { user: TEST_USER }, error }),
    signUp: vi.fn().mockResolvedValue({ data: { user: error ? null : TEST_USER }, error }),
    signOut: vi.fn().mockResolvedValue({ error: null }),
    onAuthStateChange: vi.fn(),
  };
}

/**
 * Creates the mocked contact service.
 * @param contacts - Contacts that already exist.
 * @returns The mocked contact service.
 */
function createContactsMock(contacts: object[]) {
  return {
    allContacts: signal(contacts),
    loadContacts: vi.fn().mockResolvedValue(true),
    createContact: vi.fn().mockResolvedValue({ id: 1 }),
  };
}

/**
 * Creates the auth service with a mocked database and contact service.
 * @param error - Error every auth call returns, or null.
 * @param session - Saved session the database returns, or null.
 * @param contacts - Contacts that already exist.
 * @returns The auth service and the mocked parts.
 */
function setupService(error: object | null = null, session: object | null = null, contacts: object[] = []) {
  const AUTH_MOCK = createAuthMock(error, session);
  const CONTACTS_MOCK = createContactsMock(contacts);
  TestBed.configureTestingModule({
    providers: [
      { provide: Supabase, useValue: { client: { auth: AUTH_MOCK } } },
      { provide: Contacts, useValue: CONTACTS_MOCK },
    ],
  });
  return { service: TestBed.inject(Auth), authMock: AUTH_MOCK, contactsMock: CONTACTS_MOCK };
}

describe('Auth', () => {
  beforeEach(() => localStorage.clear());

  it('starts without a user', () => {
    const { service } = setupService();
    expect(service.isLoggedIn()).toBe(false);
  });

  it('restores the user of a saved session', async () => {
    const { service } = setupService(null, { user: TEST_USER });
    await service.restoreSession();
    expect(service.currentUser()?.name).toBe('Zoe Weber');
  });

  it('asks for the saved session only once', async () => {
    const { service, authMock } = setupService();
    await service.restoreSession();
    await service.restoreSession();
    expect(authMock.getSession).toHaveBeenCalledTimes(1);
  });

  it('logs in and maps the user', async () => {
    const { service } = setupService();
    expect(await service.signIn('zoe.weber@join-demo.test', 'testtest')).toBe(true);
    expect(service.currentUser()).toEqual({ id: 'user-1', name: 'Zoe Weber', email: 'zoe.weber@join-demo.test', color: '#FF7A00' });
  });

  it('stays logged out when the login fails', async () => {
    const { service } = setupService({ message: 'invalid' });
    expect(await service.signIn('zoe.weber@join-demo.test', 'wrong')).toBe(false);
    expect(service.isLoggedIn()).toBe(false);
  });

  it('creates the contact with the same color when signing up', async () => {
    const { service, authMock, contactsMock } = setupService();
    expect(await service.signUp('Zoe Weber', 'zoe.weber@join-demo.test', 'testtest')).toBe(true);
    const COLOR = authMock.signUp.mock.calls[0][0].options.data.color;
    expect(contactsMock.createContact).toHaveBeenCalledWith(
      { name: 'Zoe Weber', email: 'zoe.weber@join-demo.test', phone: '+491', color: COLOR });
    expect(authMock.signOut).toHaveBeenCalledWith({ scope: 'local' });
    expect(service.isLoggedIn()).toBe(false);
  });

  it('keeps an existing contact with the same email when signing up', async () => {
    const OWN_CONTACT = { id: 7, email: 'zoe.weber@join-demo.test', color: '#00BEE8' };
    const { service, authMock, contactsMock } = setupService(null, null, [OWN_CONTACT]);
    expect(await service.signUp('Zoe Weber', 'zoe.weber@join-demo.test', 'testtest')).toBe(true);
    expect(authMock.signUp.mock.calls[0][0].options.data.color).toBe('#00BEE8');
    expect(contactsMock.createContact).not.toHaveBeenCalled();
  });

  it('signs up even when the contact cannot be saved', async () => {
    const { service, contactsMock } = setupService();
    contactsMock.createContact.mockResolvedValue(null);
    expect(await service.signUp('Zoe Weber', 'zoe.weber@join-demo.test', 'testtest')).toBe(true);
    expect(service.isLoggedIn()).toBe(false);
  });

  it('creates no contact when the sign up fails', async () => {
    const { service, contactsMock } = setupService({ message: 'taken' });
    expect(await service.signUp('Zoe Weber', 'zoe.weber@join-demo.test', 'testtest')).toBe(false);
    expect(contactsMock.createContact).not.toHaveBeenCalled();
  });

  it('clears the user when logging out', async () => {
    const { service } = setupService();
    await service.signIn('zoe.weber@join-demo.test', 'testtest');
    await service.signOut();
    expect(service.isLoggedIn()).toBe(false);
  });

  it('removes the local session on logout, so it also works offline', async () => {
    const { service, authMock } = setupService();
    await service.signOut();
    expect(authMock.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  it('opens the login when the session ends in another tab', async () => {
    const { service, authMock } = setupService();
    const NAVIGATE_SPY = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    await service.signIn('zoe.weber@join-demo.test', 'testtest');
    authMock.onAuthStateChange.mock.calls[0][0]('SIGNED_OUT');
    expect(service.isLoggedIn()).toBe(false);
    expect(NAVIGATE_SPY).toHaveBeenCalledWith(['/login']);
  });

  it('keeps the guest when another tab logs out', async () => {
    const { service, authMock } = setupService();
    await service.signInAsGuest();
    authMock.onAuthStateChange.mock.calls[0][0]('SIGNED_OUT');
    expect(service.isLoggedIn()).toBe(true);
  });

  it('logs in as guest without a name and ends a real session', async () => {
    const { service, authMock } = setupService();
    await service.signInAsGuest();
    expect(authMock.signOut).toHaveBeenCalled();
    expect(service.isLoggedIn()).toBe(true);
    expect(service.currentUser()?.name).toBe('');
    expect(TestBed.inject(GuestStorage).isActive()).toBe(true);
  });

  it('clears old guest data at every guest login', async () => {
    const { service } = setupService();
    const GUEST_STORAGE = TestBed.inject(GuestStorage);
    GUEST_STORAGE.saveValue('contacts', [{ id: -1 }]);
    await service.signInAsGuest();
    expect(GUEST_STORAGE.loadValue('contacts')).toBeNull();
  });

  it('deletes the guest data and the user on logout', async () => {
    const { service } = setupService();
    const GUEST_STORAGE = TestBed.inject(GuestStorage);
    await service.signInAsGuest();
    GUEST_STORAGE.saveValue('tasks', [{ id: -2 }]);
    await service.signOut();
    expect(service.isLoggedIn()).toBe(false);
    expect(GUEST_STORAGE.isActive()).toBe(false);
    expect(GUEST_STORAGE.loadValue('tasks')).toBeNull();
  });

  it('keeps the guest logged in after a reload', async () => {
    localStorage.setItem('join-guest-active', 'true');
    const { service } = setupService();
    await service.restoreSession();
    expect(service.currentUser()?.id).toBe('guest');
  });

  it('prefers a real session over a saved guest', async () => {
    localStorage.setItem('join-guest-active', 'true');
    const { service } = setupService(null, { user: TEST_USER });
    await service.restoreSession();
    expect(service.currentUser()?.id).toBe('user-1');
    expect(TestBed.inject(GuestStorage).isActive()).toBe(false);
  });

  it('ends the guest session when a real login starts', async () => {
    const { service } = setupService();
    await service.signInAsGuest();
    await service.signIn('zoe.weber@join-demo.test', 'secret1');
    expect(TestBed.inject(GuestStorage).isActive()).toBe(false);
    expect(service.currentUser()?.id).toBe('user-1');
  });
});
