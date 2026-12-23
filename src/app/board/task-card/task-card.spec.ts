import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TaskData } from '../../models/task-data';
import { Contacts } from '../../services/contacts';
import { TaskCard } from './task-card';

const TEST_TASK: TaskData = {
  id: 7,
  title: 'Kochwelt Page',
  description: 'Build start page',
  dueDate: '2026-12-20',
  priority: 'urgent',
  category: 'user-story',
  status: 'todo',
  position: 1,
  assignedContactIds: [1, 2, 3, 4, 5],
  attachmentCount: 0,
  subtasks: [{ id: 1, title: 'First', done: true }, { id: 2, title: 'Second', done: false }],
};

const TEST_CONTACTS = [1, 2, 3, 4, 5].map((id) =>
  ({ id, name: `Contact ${id}`, email: '', phone: '', color: '#ff7a00' }));

/**
 * Creates a task card with five assigned contacts.
 * @returns The rendered card element.
 */
function createCard(): HTMLElement {
  TestBed.configureTestingModule({
    providers: [{ provide: Contacts, useValue: { allContacts: signal(TEST_CONTACTS) } }],
  });
  const CARD_FIXTURE = TestBed.createComponent(TaskCard);
  CARD_FIXTURE.componentRef.setInput('task', TEST_TASK);
  CARD_FIXTURE.detectChanges();
  return CARD_FIXTURE.nativeElement;
}

describe('TaskCard', () => {
  it('shows category, title and subtask progress', () => {
    const CARD_ELEMENT = createCard();
    expect(CARD_ELEMENT.textContent).toContain('User Story');
    expect(CARD_ELEMENT.textContent).toContain('Kochwelt Page');
    expect(CARD_ELEMENT.textContent).toContain('1/2 Subtasks');
  });

  it('shows four avatars and the number of the others', () => {
    const AVATAR_ELEMENTS = createCard().querySelectorAll('.contact-avatar');
    expect(AVATAR_ELEMENTS.length).toBe(5);
    expect(AVATAR_ELEMENTS[4].textContent).toContain('+1');
  });
});
