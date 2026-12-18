import { TestBed } from '@angular/core/testing';
import { TaskStatus } from '../../models/task-data';
import { MoveMenu } from './move-menu';

/**
 * Creates the menu for a task in progress and opens it.
 * @returns The fixture and the menu element.
 */
function createMenu() {
  const MENU_FIXTURE = TestBed.createComponent(MoveMenu);
  MENU_FIXTURE.componentRef.setInput('currentStatus', 'in-progress');
  MENU_FIXTURE.detectChanges();
  const MENU_ELEMENT: HTMLElement = MENU_FIXTURE.nativeElement;
  MENU_ELEMENT.querySelector<HTMLButtonElement>('.move-button')?.click();
  MENU_FIXTURE.detectChanges();
  return { MENU_FIXTURE, MENU_ELEMENT };
}

describe('MoveMenu', () => {
  it('lists every column except the current one', () => {
    const { MENU_ELEMENT } = createMenu();
    const OPTION_TEXTS = [...MENU_ELEMENT.querySelectorAll('.move-option')].map((option) => option.textContent?.trim());
    expect(OPTION_TEXTS).toEqual(['To do', 'Await feedback', 'Done']);
  });

  it('emits the chosen column and closes', () => {
    const { MENU_FIXTURE, MENU_ELEMENT } = createMenu();
    const CHOSEN_STATUSES: TaskStatus[] = [];
    MENU_FIXTURE.componentInstance.statusSelected.subscribe((status) => CHOSEN_STATUSES.push(status));
    MENU_ELEMENT.querySelectorAll<HTMLButtonElement>('.move-option')[2].click();
    MENU_FIXTURE.detectChanges();
    expect(CHOSEN_STATUSES).toEqual(['done']);
    expect(MENU_ELEMENT.querySelector('.move-panel')).toBeNull();
  });

  it('does not pass clicks on to the task card', () => {
    const { MENU_ELEMENT } = createMenu();
    const CLICK_EVENT = new MouseEvent('click', { bubbles: true });
    const STOP_SPY = vi.spyOn(CLICK_EVENT, 'stopPropagation');
    MENU_ELEMENT.dispatchEvent(CLICK_EVENT);
    expect(STOP_SPY).toHaveBeenCalled();
  });
});
