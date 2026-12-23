import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { toDisplayDate } from '../due-date';
import { TaskFormModel, taskSchema } from './task-validators';

const VALID_MODEL: TaskFormModel = {
  title: 'Build add task page',
  description: '',
  dueDate: '31/12/2999',
  priority: 'medium',
  category: 'user-story',
  assignedContactIds: [],
  subtasks: [],
  attachments: [],
};

/**
 * Validates one field of the task form.
 * @param field - Field to check.
 * @param value - Value of the field.
 * @param isEditing - True to validate like the edit dialog.
 * @returns Kinds of the errors.
 */
function getErrorKinds(field: 'title' | 'dueDate' | 'category', value: string, isEditing = false): string[] {
  const MODEL_SIGNAL = signal<TaskFormModel>({ ...VALID_MODEL, [field]: value });
  const TEST_FORM = TestBed.runInInjectionContext(() => form(MODEL_SIGNAL, (path) => taskSchema(path, () => isEditing)));
  return TEST_FORM[field]().errors().map((error) => error.kind);
}

/**
 * Builds a date relative to today.
 * @param dayOffset - Days to add, negative for the past.
 * @returns Date as dd/mm/yyyy.
 */
function shiftedDisplayDate(dayOffset: number): string {
  const SHIFTED_DATE = new Date();
  SHIFTED_DATE.setDate(SHIFTED_DATE.getDate() + dayOffset);
  const MONTH_PART = String(SHIFTED_DATE.getMonth() + 1).padStart(2, '0');
  const DAY_PART = String(SHIFTED_DATE.getDate()).padStart(2, '0');
  return toDisplayDate(`${SHIFTED_DATE.getFullYear()}-${MONTH_PART}-${DAY_PART}`);
}

describe('taskSchema', () => {
  it.each(['title', 'dueDate', 'category'] as const)('requires the %s field', (field) => {
    expect(getErrorKinds(field, '')).toEqual(['requiredField']);
    expect(getErrorKinds(field, '   ')).toEqual(['requiredField']);
  });

  it('accepts a valid model', () => {
    expect(getErrorKinds('title', VALID_MODEL.title)).toEqual([]);
  });

  it.each(['32/01/2027', '2027-01-01', '1/1/2027'])('rejects the invalid date %s', (dueDate) => {
    expect(getErrorKinds('dueDate', dueDate)).toEqual(['invalidDate']);
  });

  it('rejects a date in the past', () => {
    expect(getErrorKinds('dueDate', shiftedDisplayDate(-1))).toEqual(['pastDate']);
  });

  it('accepts a date in the past while editing a task', () => {
    expect(getErrorKinds('dueDate', shiftedDisplayDate(-1), true)).toEqual([]);
  });

  it('still rejects an invalid or empty date while editing a task', () => {
    expect(getErrorKinds('dueDate', '32/01/2027', true)).toEqual(['invalidDate']);
    expect(getErrorKinds('dueDate', '', true)).toEqual(['requiredField']);
  });

  it.each([0, 1])('accepts a date %i days from today', (dayOffset) => {
    expect(getErrorKinds('dueDate', shiftedDisplayDate(dayOffset))).toEqual([]);
  });
});
