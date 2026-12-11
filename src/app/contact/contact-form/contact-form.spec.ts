import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Contacts } from '../../services/contacts';
import { ContactForm } from './contact-form';

const TEST_CONTACT = { id: 1, name: 'Anton Mayer', email: 'anton@test.de', phone: '123', color: '#ff7a00' };

/**
 * Creates the contact form with a mocked contact service.
 * @returns The fixture, the create spy and the component.
 */
function createForm() {
  const CREATE_SPY = vi.fn().mockResolvedValue(TEST_CONTACT);
  const CONTACT_MOCK = { allContacts: signal([TEST_CONTACT]), createContact: CREATE_SPY };
  TestBed.configureTestingModule({ providers: [{ provide: Contacts, useValue: CONTACT_MOCK }] });
  const FORM_FIXTURE = TestBed.createComponent(ContactForm);
  FORM_FIXTURE.detectChanges();
  return { FORM_FIXTURE, CREATE_SPY, CONTACT_FORM: FORM_FIXTURE.componentInstance };
}

describe('ContactForm', () => {
  it('saves trimmed values with a lower case email', async () => {
    const { CONTACT_FORM, CREATE_SPY } = createForm();
    CONTACT_FORM.contactModel.set({ name: ' Eva Fischer ', email: ' Eva@Test.de ', phone: ' 456 ' });
    await CONTACT_FORM.saveContact(new Event('submit'));
    expect(CREATE_SPY.mock.calls[0][0]).toMatchObject({ name: 'Eva Fischer', email: 'eva@test.de', phone: '456' });
    expect(CONTACT_FORM.isClosing()).toBe(true);
  });

  it('rejects an email that already exists', async () => {
    const { CONTACT_FORM, CREATE_SPY } = createForm();
    CONTACT_FORM.contactModel.set({ name: 'Eva Fischer', email: 'anton@test.de', phone: '456' });
    await CONTACT_FORM.saveContact(new Event('submit'));
    expect(CREATE_SPY).not.toHaveBeenCalled();
    expect(CONTACT_FORM.isClosing()).toBe(false);
  });

  it('closes on escape', () => {
    const { CONTACT_FORM } = createForm();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(CONTACT_FORM.isClosing()).toBe(true);
  });
});
