import { TestBed } from '@angular/core/testing';
import { SubtaskEditor } from './subtask-editor';

function createEditor(): SubtaskEditor {
  const EDITOR_FIXTURE = TestBed.createComponent(SubtaskEditor);
  EDITOR_FIXTURE.detectChanges();
  return EDITOR_FIXTURE.componentInstance;
}

describe('SubtaskEditor', () => {
  it('adds a trimmed subtask and clears the input', () => {
    const EDITOR = createEditor();
    EDITOR.draftTitle.set('  Contact Form  ');
    EDITOR.addSubtask();
    expect(EDITOR.value()).toEqual([{ title: 'Contact Form', done: false }]);
    expect(EDITOR.draftTitle()).toBe('');
  });

  it('ignores an empty subtask', () => {
    const EDITOR = createEditor();
    EDITOR.draftTitle.set('   ');
    EDITOR.addSubtask();
    expect(EDITOR.value()).toEqual([]);
  });

  it('prevents the form submit on enter and adds the subtask', () => {
    const EDITOR = createEditor();
    const ENTER_EVENT = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true });
    EDITOR.draftTitle.set('Write Legal Imprint');
    EDITOR.addOnEnter(ENTER_EVENT);
    expect(ENTER_EVENT.defaultPrevented).toBe(true);
    expect(EDITOR.value().length).toBe(1);
  });

  it('edits the title of a subtask', () => {
    const EDITOR = createEditor();
    EDITOR.value.set([{ title: 'Old', done: false }]);
    EDITOR.startEdit(0);
    EDITOR.editTitle.set('New');
    EDITOR.saveEdit();
    expect(EDITOR.value()).toEqual([{ title: 'New', done: false }]);
    expect(EDITOR.editingIndex()).toBeNull();
  });

  it('deletes a subtask that is saved with an empty title', () => {
    const EDITOR = createEditor();
    EDITOR.value.set([{ title: 'Old', done: false }]);
    EDITOR.startEdit(0);
    EDITOR.editTitle.set('  ');
    EDITOR.saveEdit();
    expect(EDITOR.value()).toEqual([]);
  });

  it('deletes a subtask', () => {
    const EDITOR = createEditor();
    EDITOR.value.set([{ title: 'First', done: false }, { title: 'Second', done: false }]);
    EDITOR.deleteSubtask(0);
    expect(EDITOR.value()).toEqual([{ title: 'Second', done: false }]);
  });
});
