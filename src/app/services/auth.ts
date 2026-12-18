import { Service, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthChangeEvent, User } from '@supabase/supabase-js';
import { UserData } from '../models/user-data';
import { pickAvatarColor } from '../shared/avatar-colors';
import { Contacts } from './contacts';
import { GuestStorage } from './guest-storage';
import { Supabase } from './supabase';

const DEFAULT_PHONE = '+491';
const GUEST_USER: UserData = { id: 'guest', name: '', email: '', color: '#A8A8A8' };

@Service()
export class Auth {
  private readonly database = inject(Supabase).client;
  private readonly contacts = inject(Contacts);
  private readonly guest = inject(GuestStorage);
  private readonly router = inject(Router);
  private sessionRestore?: Promise<void>;
  readonly currentUser = signal<UserData | null>(null);
  readonly isLoggedIn = computed(() => this.currentUser() !== null);

  /** Watches the session, so a logout in another tab also reaches this one. */
  constructor() {
    this.database.auth.onAuthStateChange((authEvent) => this.handleAuthEvent(authEvent));
  }

  /**
   * Restores the saved session once, so a reload keeps the user logged in.
   * @returns Promise that resolves when the session is known.
   */
  restoreSession(): Promise<void> {
    this.sessionRestore ??= this.database.auth.getSession().then(({ data: SESSION_DATA }) => {
      const SESSION_USER = this.toUser(SESSION_DATA.session?.user ?? null);
      if (SESSION_USER) this.guest.endSession();
      this.currentUser.set(SESSION_USER ?? (this.guest.isActive() ? GUEST_USER : null));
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
    this.leaveGuest();
    const { data: LOGIN_DATA, error: LOGIN_ERROR } = await this.database.auth
      .signInWithPassword({ email, password });
    if (LOGIN_ERROR) return false;
    this.currentUser.set(this.toUser(LOGIN_DATA.user));
    return true;
  }

  /**
   * Creates an account and ends the session again, so the user logs in with the new data.
   * Keeps a contact with the same email, otherwise creates one.
   * @param name - Full name.
   * @param email - Email of the account.
   * @param password - Password of the account.
   * @returns True if the account was created, even when its contact could not be saved.
   */
  async signUp(name: string, email: string, password: string): Promise<boolean> {
    this.leaveGuest();
    if (!(await this.contacts.loadContacts())) return false;
    const OWN_CONTACT = this.contacts.allContacts().find((contact) => contact.email === email);
    const COLOR = OWN_CONTACT?.color ?? pickAvatarColor();
    const { data: SIGNUP_DATA, error: SIGNUP_ERROR } = await this.database.auth
      .signUp({ email, password, options: { data: { name, color: COLOR } } });
    if (SIGNUP_ERROR || !SIGNUP_DATA.user) return false;
    if (!OWN_CONTACT) await this.contacts.createContact({ name, email, phone: DEFAULT_PHONE, color: COLOR });
    await this.database.auth.signOut({ scope: 'local' });
    return true;
  }

  /**
   * Logs in as guest: all data comes from Supabase, changes stay local.
   * @returns Promise that resolves when the guest is logged in.
   */
  async signInAsGuest(): Promise<void> {
    await this.database.auth.signOut({ scope: 'local' });
    this.guest.startSession();
    this.currentUser.set(GUEST_USER);
  }

  /** Logs the current user or guest out and clears the user. */
  async signOut(): Promise<void> {
    await this.database.auth.signOut({ scope: 'local' });
    this.guest.endSession();
    this.currentUser.set(null);
  }

  /**
   * Clears the user and opens the login when the session was ended elsewhere.
   * @param authEvent - Event of Supabase Auth.
   */
  private handleAuthEvent(authEvent: AuthChangeEvent): void {
    if (authEvent !== 'SIGNED_OUT' || this.guest.isActive() || !this.isLoggedIn()) return;
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  /** Ends a running guest session before a real login or sign up starts. */
  private leaveGuest(): void {
    if (!this.guest.isActive()) return;
    this.guest.endSession();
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
