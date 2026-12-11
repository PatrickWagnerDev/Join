import { TestBed } from '@angular/core/testing';
import { DeleteDialog } from './delete-dialog';

/**
 * Creates the delete dialog with a mocked delete action.
 * @param isDeleted - Result of the delete action.
 * @returns The fixture, the delete spy and the component.
 */
function createDialog(isDeleted = true) {
  const DELETE_SPY = vi.fn().mockResolvedValue(isDeleted);
  const DELETE_FIXTURE = TestBed.createComponent(DeleteDialog);
  DELETE_FIXTURE.componentRef.setInput('dialogTitle', 'Delete task');
  DELETE_FIXTURE.componentRef.setInput('itemName', 'Kochwelt Page');
  DELETE_FIXTURE.componentRef.setInput('failureText', 'Task could not be deleted');
  DELETE_FIXTURE.componentRef.setInput('deleteItem', DELETE_SPY);
  DELETE_FIXTURE.detectChanges();
  return { DELETE_FIXTURE, DELETE_SPY, DELETE_DIALOG: DELETE_FIXTURE.componentInstance };
}

describe('DeleteDialog', () => {
  it('asks for confirmation with the item name', () => {
    const { DELETE_FIXTURE } = createDialog();
    expect(DELETE_FIXTURE.nativeElement.textContent).toContain('Kochwelt Page');
  });

  it('deletes the item and starts closing', async () => {
    const { DELETE_DIALOG, DELETE_SPY } = createDialog();
    const DELETED_SPY = vi.fn();
    DELETE_DIALOG.itemDeleted.subscribe(DELETED_SPY);
    await DELETE_DIALOG.confirmDelete();
    DELETE_DIALOG.finishClosing();
    expect(DELETE_SPY).toHaveBeenCalledTimes(1);
    expect(DELETED_SPY).toHaveBeenCalledTimes(1);
  });

  it('shows an error and stays open if deleting fails', async () => {
    const { DELETE_DIALOG, DELETE_FIXTURE } = createDialog(false);
    await DELETE_DIALOG.confirmDelete();
    DELETE_FIXTURE.detectChanges();
    expect(DELETE_DIALOG.isClosing()).toBe(false);
    expect(DELETE_FIXTURE.nativeElement.textContent).toContain('Task could not be deleted');
  });

  it('focuses the close button when it opens', async () => {
    const { DELETE_FIXTURE } = createDialog();
    await DELETE_FIXTURE.whenStable();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Close');
  });

  it('closes on escape without deleting', () => {
    const { DELETE_DIALOG, DELETE_FIXTURE, DELETE_SPY } = createDialog();
    const SECTION_ELEMENT: HTMLElement = DELETE_FIXTURE.nativeElement.querySelector('.delete-dialog');
    SECTION_ELEMENT.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(DELETE_DIALOG.isClosing()).toBe(true);
    expect(DELETE_SPY).not.toHaveBeenCalled();
  });

  it('closes without deleting on cancel', () => {
    const { DELETE_DIALOG, DELETE_SPY } = createDialog();
    const CLOSED_SPY = vi.fn();
    DELETE_DIALOG.dialogClosed.subscribe(CLOSED_SPY);
    DELETE_DIALOG.closeDialog();
    DELETE_DIALOG.finishClosing();
    expect(CLOSED_SPY).toHaveBeenCalledTimes(1);
    expect(DELETE_SPY).not.toHaveBeenCalled();
  });
});
