import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Auth } from '../../services/auth';
import { Contacts } from '../../services/contacts';
import { Tasks } from '../../services/tasks';
import { UserMenu } from './user-menu';

/**
 * Renders the user menu with mocked services.
 * @param userName - Name of the logged in user, empty for the guest.
 * @returns The element and the mocked parts.
 */
function renderMenu(userName = 'Zoe Weber') {
  const AUTH_MOCK = { currentUser: signal({ id: 'user-1', name: userName, email: '', color: '' }), signOut: vi.fn().mockResolvedValue(undefined) };
  const CONTACTS_MOCK = { allContacts: signal([{ id: 1 }]), selectContact: vi.fn() };
  const TASKS_MOCK = { allTasks: signal([{ id: 1 }]) };
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: Auth, useValue: AUTH_MOCK },
      { provide: Contacts, useValue: CONTACTS_MOCK },
      { provide: Tasks, useValue: TASKS_MOCK },
    ],
  });
  const FIXTURE = TestBed.createComponent(UserMenu);
  FIXTURE.detectChanges();
  return { fixture: FIXTURE, element: FIXTURE.nativeElement as HTMLElement, authMock: AUTH_MOCK, contactsMock: CONTACTS_MOCK, tasksMock: TASKS_MOCK };
}

/**
 * Opens the menu by clicking the avatar.
 * @param menu - Rendered menu from renderMenu.
 */
function openMenu(menu: ReturnType<typeof renderMenu>): void {
  menu.element.querySelector<HTMLButtonElement>('.avatar-button')?.click();
  menu.fixture.detectChanges();
}

describe('UserMenu', () => {
  it('shows the initials of the user', () => {
    expect(renderMenu().element.querySelector('.avatar-button')?.textContent).toBe('ZW');
  });

  it('shows G for the guest', () => {
    expect(renderMenu('').element.querySelector('.avatar-button')?.textContent).toBe('G');
  });

  it('opens and lists all entries', () => {
    const MENU = renderMenu();
    expect(MENU.element.querySelector('.user-panel')).toBeNull();
    openMenu(MENU);
    const ENTRIES = Array.from(MENU.element.querySelectorAll('.menu-item')).map((item) => item.textContent);
    expect(ENTRIES).toEqual(['Help', 'Legal Notice', 'Privacy Policy', 'Log out']);
  });

  it('links help to the help page', () => {
    const MENU = renderMenu();
    openMenu(MENU);
    expect(MENU.element.querySelector('.help-item')?.getAttribute('href')).toBe('/help');
  });

  it('closes on a click outside', () => {
    const MENU = renderMenu();
    openMenu(MENU);
    document.body.click();
    MENU.fixture.detectChanges();
    expect(MENU.element.querySelector('.user-panel')).toBeNull();
  });

  it('closes on escape', () => {
    const MENU = renderMenu();
    openMenu(MENU);
    MENU.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    MENU.fixture.detectChanges();
    expect(MENU.element.querySelector('.user-panel')).toBeNull();
  });

  it('moves the focus back to the avatar after escape', () => {
    const MENU = renderMenu();
    document.body.appendChild(MENU.element);
    openMenu(MENU);
    MENU.element.querySelector<HTMLButtonElement>('.menu-item:last-child')?.focus();
    MENU.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(document.activeElement).toBe(MENU.element.querySelector('.avatar-button'));
    MENU.element.remove();
  });

  it('logs out, opens the login page and clears the loaded data', async () => {
    const MENU = renderMenu();
    const NAVIGATE_SPY = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    openMenu(MENU);
    const LOG_OUT = Array.from(MENU.element.querySelectorAll<HTMLButtonElement>('.menu-item')).find((item) => item.textContent === 'Log out');
    LOG_OUT?.click();
    await MENU.fixture.whenStable();
    expect(MENU.authMock.signOut).toHaveBeenCalled();
    expect(NAVIGATE_SPY).toHaveBeenCalledWith(['/login']);
    expect(MENU.contactsMock.allContacts()).toEqual([]);
    expect(MENU.tasksMock.allTasks()).toEqual([]);
  });
});
