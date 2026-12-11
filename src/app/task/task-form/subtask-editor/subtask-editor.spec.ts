import { TestBed } from '@angular/core/testing';
import { SubtaskEditor } from './subtask-editor';

/**
 * Creates the subtask editor.
 * @returns The component.
 */
function createEditor(): SubtaskEditor {
  const EDITOR_FIXTURE = TestBed.createComponent(SubtaskEditor);
  EDITOR_FIXTURE.detectChanges();
  return EDITOR_FIXTURE.componentInstance;
}

describe('SubtaskEditor', () => {
  it('adds a trimmed subtask and clears the input', () => {
    const SUBTASK_EDITOR_COMPONENT = createEditor();
    SUBTASK_EDITOR_COMPONENT.draftTitle.set('  Contact Form  ');
    SUBTASK_EDITOR_COMPONENT.addSubtask();
    expect(SUBTASK_EDITOR_COMPONENT.value()).toEqual([{ title: 'Contact Form', done: false }]);
    expect(SUBTASK_EDITOR_COMPONENT.draftTitle()).toBe('');
  });

  it('ignores an empty subtask', () => {
    const SUBTASK_EDITOR_COMPONENT = createEditor();
    SUBTASK_EDITOR_COMPONENT.draftTitle.set('   ');
    SUBTASK_EDITOR_COMPONENT.addSubtask();
    expect(SUBTASK_EDITOR_COMPONENT.value()).toEqual([]);
  });

  it('prevents the form submit on enter and adds the subtask', () => {
    const SUBTASK_EDITOR_COMPONENT = createEditor();
    const ENTER_EVENT = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true });
    SUBTASK_EDITOR_COMPONENT.draftTitle.set('Write Legal Imprint');
    SUBTASK_EDITOR_COMPONENT.addOnEnter(ENTER_EVENT);
    expect(ENTER_EVENT.defaultPrevented).toBe(true);
    expect(SUBTASK_EDITOR_COMPONENT.value().length).toBe(1);
  });

  it('edits the title of a subtask', () => {
    const SUBTASK_EDITOR_COMPONENT = createEditor();
    SUBTASK_EDITOR_COMPONENT.value.set([{ title: 'Old', done: false }]);
    SUBTASK_EDITOR_COMPONENT.startEdit(0);
    SUBTASK_EDITOR_COMPONENT.editTitle.set('New');
    SUBTASK_EDITOR_COMPONENT.saveEdit();
    expect(SUBTASK_EDITOR_COMPONENT.value()).toEqual([{ title: 'New', done: false }]);
    expect(SUBTASK_EDITOR_COMPONENT.editingIndex()).toBeNull();
  });

  it('deletes a subtask that is saved with an empty title', () => {
    const SUBTASK_EDITOR_COMPONENT = createEditor();
    SUBTASK_EDITOR_COMPONENT.value.set([{ title: 'Old', done: false }]);
    SUBTASK_EDITOR_COMPONENT.startEdit(0);
    SUBTASK_EDITOR_COMPONENT.editTitle.set('  ');
    SUBTASK_EDITOR_COMPONENT.saveEdit();
    expect(SUBTASK_EDITOR_COMPONENT.value()).toEqual([]);
  });

  it('deletes a subtask', () => {
    const SUBTASK_EDITOR_COMPONENT = createEditor();
    SUBTASK_EDITOR_COMPONENT.value.set([{ title: 'First', done: false }, { title: 'Second', done: false }]);
    SUBTASK_EDITOR_COMPONENT.deleteSubtask(0);
    expect(SUBTASK_EDITOR_COMPONENT.value()).toEqual([{ title: 'Second', done: false }]);
  });
});
