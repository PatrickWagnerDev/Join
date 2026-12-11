import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Contacts } from '../../services/contacts';
import { ContactDetail } from './contact-detail';

const TEST_CONTACT = { id: 1, name: 'Anton Mayer', email: 'anton@test.de', phone: '123', color: '#ff7a00' };

/**
 * Creates the detail view for the test contact.
 * @returns The rendered fixture.
 */
function createDetail() {
  const CONTACT_MOCK = {
    selectedContact: signal(TEST_CONTACT),
    selectedContactId: signal(1),
    selectContact: vi.fn(),
  };
  TestBed.configureTestingModule({ providers: [{ provide: Contacts, useValue: CONTACT_MOCK }] });
  const DETAIL_FIXTURE = TestBed.createComponent(ContactDetail);
  DETAIL_FIXTURE.detectChanges();
  return DETAIL_FIXTURE;
}

describe('ContactDetail', () => {
  it('shows name, email and phone of the selected contact', () => {
    const PAGE_TEXT = createDetail().nativeElement.textContent;
    expect(PAGE_TEXT).toContain('Anton Mayer');
    expect(PAGE_TEXT).toContain('anton@test.de');
    expect(PAGE_TEXT).toContain('123');
  });

  it('asks to edit and delete the contact', () => {
    const DETAIL_FIXTURE = createDetail();
    const EDIT_SPY = vi.fn();
    const DELETE_SPY = vi.fn();
    DETAIL_FIXTURE.componentInstance.editClicked.subscribe(EDIT_SPY);
    DETAIL_FIXTURE.componentInstance.deleteClicked.subscribe(DELETE_SPY);
    const ACTION_BUTTONS = DETAIL_FIXTURE.nativeElement.querySelectorAll('.action-button');
    ACTION_BUTTONS[0].click();
    ACTION_BUTTONS[1].click();
    expect(EDIT_SPY).toHaveBeenCalledTimes(1);
    expect(DELETE_SPY).toHaveBeenCalledTimes(1);
  });
});
