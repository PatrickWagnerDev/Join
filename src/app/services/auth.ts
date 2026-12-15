import { Service, computed, inject, signal } from '@angular/core';
import { User } from '@supabase/supabase-js';
import { UserData } from '../models/user-data';
import { pickAvatarColor } from '../shared/avatar-colors';
import { Contacts } from './contacts';
import { Supabase } from './supabase';

const DEFAULT_PHONE = '+491';

@Service()
export class Auth {
  private readonly database = inject(Supabase).client;
  private readonly contacts = inject(Contacts);
  private sessionRestore?: Promise<void>;
  readonly currentUser = signal<UserData | null>(null);
  readonly isLoggedIn = computed(() => this.currentUser() !== null);

  /**
   * Restores the saved session once, so a reload keeps the user logged in.
   * @returns Promise that resolves when the session is known.
   */
  restoreSession(): Promise<void> {
    this.sessionRestore ??= this.database.auth.getSession().then(({ data: SESSION_DATA }) => {
      this.currentUser.set(this.toUser(SESSION_DATA.session?.user ?? null));
    });
    return this.sessionRestore;
  }

  /**
   * Logs a user in with email and password.
   * @param email - Email of the account.
   * @param password - Password of the account.
   * @returns True if the login succeeded.
   */
  async signIn(email: string, password: string): Promise<boolean> {
    const { data: LOGIN_DATA, error: LOGIN_ERROR } = await this.database.auth
      .signInWithPassword({ email, password });
    if (LOGIN_ERROR) return false;
    this.currentUser.set(this.toUser(LOGIN_DATA.user));
    return true;
  }

  /**
   * Creates an account and logs the user in. Keeps a contact with the same email, otherwise creates one.
   * @param name - Full name.
   * @param email - Email of the account.
   * @param password - Password of the account.
   * @returns True if the account and the contact were created.
   */
  async signUp(name: string, email: string, password: string): Promise<boolean> {
    if (!(await this.contacts.loadContacts())) return false;
    const OWN_CONTACT = this.contacts.allContacts().find((contact) => contact.email === email);
    const COLOR = OWN_CONTACT?.color ?? pickAvatarColor();
    const { data: SIGNUP_DATA, error: SIGNUP_ERROR } = await this.database.auth
      .signUp({ email, password, options: { data: { name, color: COLOR } } });
    if (SIGNUP_ERROR || !SIGNUP_DATA.user) return false;
    this.currentUser.set(this.toUser(SIGNUP_DATA.user));
    if (OWN_CONTACT) return true;
    return (await this.contacts.createContact({ name, email, phone: DEFAULT_PHONE, color: COLOR })) !== null;
  }

  /** Logs the current user out and clears the user. */
  async signOut(): Promise<void> {
    await this.database.auth.signOut();
    this.currentUser.set(null);
  }

  /**
   * Maps a Supabase user to the app user.
   * @param authUser - User from Supabase Auth, or null.
   * @returns The app user or null.
   */
  private toUser(authUser: User | null): UserData | null {
    if (!authUser) return null;
    const { name, color } = authUser.user_metadata;
    return { id: authUser.id, name, email: authUser.email ?? '', color };
  }
}
