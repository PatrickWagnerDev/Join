import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Contacts } from '../../../services/contacts';
import { ContactSelect } from './contact-select';

const TEST_CONTACTS = [
  { id: 1, name: 'Anton Mayer', email: '', phone: '', color: '#ff7a00' },
  { id: 2, name: 'Eva Fischer', email: '', phone: '', color: '#9327ff' },
];

/**
 * Creates the contact select with two contacts.
 * @returns The component.
 */
function createSelect(): ContactSelect {
  TestBed.configureTestingModule({
    providers: [{ provide: Contacts, useValue: { allContacts: signal(TEST_CONTACTS) } }],
  });
  const SELECT_FIXTURE = TestBed.createComponent(ContactSelect);
  SELECT_FIXTURE.detectChanges();
  return SELECT_FIXTURE.componentInstance;
}

describe('ContactSelect', () => {
  it('assigns a contact and removes it again', () => {
    const CONTACT_SELECT = createSelect();
    CONTACT_SELECT.toggleContact(2);
    expect(CONTACT_SELECT.isSelected(2)).toBe(true);
    CONTACT_SELECT.toggleContact(2);
    expect(CONTACT_SELECT.value()).toEqual([]);
  });

  it('clears the search when the list closes', () => {
    const CONTACT_SELECT = createSelect();
    CONTACT_SELECT.openList();
    CONTACT_SELECT.searchText.set('eva');
    expect(CONTACT_SELECT.filteredContacts().length).toBe(1);
    CONTACT_SELECT.closeList();
    expect(CONTACT_SELECT.searchText()).toBe('');
  });
});
