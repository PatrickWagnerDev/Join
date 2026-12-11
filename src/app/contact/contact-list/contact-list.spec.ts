import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Contacts } from '../../services/contacts';
import { ContactList } from './contact-list';

const TEST_CONTACTS = [
  { id: 1, name: 'Anton Mayer', email: 'anton@test.de', phone: '123', color: '#ff7a00' },
  { id: 2, name: 'Eva Fischer', email: 'eva@test.de', phone: '456', color: '#9327ff' },
];

/**
 * Creates the contact list with a mocked contact service.
 * @returns The fixture and the select spy.
 */
function createList() {
  const SELECT_SPY = vi.fn();
  const CONTACT_MOCK = {
    allContacts: signal(TEST_CONTACTS),
    selectedContactId: signal(2),
    selectContact: SELECT_SPY,
    loadContacts: vi.fn(),
  };
  TestBed.configureTestingModule({ providers: [{ provide: Contacts, useValue: CONTACT_MOCK }] });
  const LIST_FIXTURE = TestBed.createComponent(ContactList);
  LIST_FIXTURE.detectChanges();
  return { LIST_FIXTURE, SELECT_SPY };
}

describe('ContactList', () => {
  it('groups the contacts by their first letter', () => {
    const { LIST_FIXTURE } = createList();
    const LETTER_HEADINGS: HTMLElement[] = Array.from(LIST_FIXTURE.nativeElement.querySelectorAll('h2'));
    expect(LETTER_HEADINGS.map((heading) => heading.textContent?.trim())).toEqual(['A', 'E']);
  });

  it('marks the selected contact and selects another on click', () => {
    const { LIST_FIXTURE, SELECT_SPY } = createList();
    const ENTRY_BUTTONS = LIST_FIXTURE.nativeElement.querySelectorAll('.contact-entry');
    expect(ENTRY_BUTTONS[1].getAttribute('aria-current')).toBe('true');
    ENTRY_BUTTONS[0].click();
    expect(SELECT_SPY).toHaveBeenCalledWith(1);
  });

  it('moves the focus to the add button', () => {
    const { LIST_FIXTURE } = createList();
    document.body.append(LIST_FIXTURE.nativeElement);
    LIST_FIXTURE.componentInstance.focusAddButton();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Add new contact');
  });
});
