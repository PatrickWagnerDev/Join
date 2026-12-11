import { CATEGORY_LABELS, PRIORITY_LABELS } from './task-labels';

describe('task labels', () => {
  it('names both categories', () => {
    expect(Object.values(CATEGORY_LABELS)).toEqual(['Technical Task', 'User Story']);
  });

  it('names the three priorities', () => {
    expect(Object.values(PRIORITY_LABELS)).toEqual(['Urgent', 'Medium', 'Low']);
  });
});
