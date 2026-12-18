import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Contacts } from '../services/contacts';
import { Tasks } from '../services/tasks';
import { Contact } from './contact';

const TEST_CONTACT = { id: 1, name: 'Anton Mayer', email: 'anton@test.de', phone: '123', color: '#ff7a00' };

/**
 * Creates the contacts page with mocked services.
 * @returns The fixture and the component.
 */
function createPage() {
  const CONTACT_MOCK = {
    allContacts: signal([TEST_CONTACT]),
    selectedContact: signal(TEST_CONTACT),
    selectedContactId: signal(1),
    selectContact: vi.fn(),
    loadContacts: vi.fn(),
  };
  TestBed.configureTestingModule({
    providers: [{ provide: Contacts, useValue: CONTACT_MOCK }, { provide: Tasks, useValue: {} }],
  });
  const PAGE_FIXTURE = TestBed.createComponent(Contact);
  PAGE_FIXTURE.detectChanges();
  return { PAGE_FIXTURE, CONTACT_PAGE: PAGE_FIXTURE.componentInstance };
}

describe('Contact', () => {
  it('opens the delete dialog for the selected contact', () => {
    const { PAGE_FIXTURE, CONTACT_PAGE } = createPage();
    CONTACT_PAGE.openOverlay('delete');
    PAGE_FIXTURE.detectChanges();
    expect(PAGE_FIXTURE.nativeElement.querySelector('.delete-dialog').textContent).toContain('Anton Mayer');
  });

  it('removes the dialog again', () => {
    const { PAGE_FIXTURE, CONTACT_PAGE } = createPage();
    CONTACT_PAGE.openOverlay('add');
    CONTACT_PAGE.closeOverlay();
    PAGE_FIXTURE.detectChanges();
    expect(PAGE_FIXTURE.nativeElement.querySelector('.contact-overlay')).toBeNull();
  });

  it.each(['add', 'edit', 'delete'] as const)('starts closing the %s dialog on a backdrop click', (overlayKind) => {
    const { PAGE_FIXTURE, CONTACT_PAGE } = createPage();
    CONTACT_PAGE.openOverlay(overlayKind);
    PAGE_FIXTURE.detectChanges();
    PAGE_FIXTURE.nativeElement.querySelector('.contact-overlay').dispatchEvent(new MouseEvent('mousedown'));
    PAGE_FIXTURE.detectChanges();
    expect(PAGE_FIXTURE.nativeElement.querySelector('.is-closing')).not.toBeNull();
  });
});
