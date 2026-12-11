import { TestBed } from '@angular/core/testing';
import { CategorySelect } from './category-select';

/**
 * Creates the category select.
 * @returns The fixture and the component.
 */
function createSelect() {
  const SELECT_FIXTURE = TestBed.createComponent(CategorySelect);
  SELECT_FIXTURE.detectChanges();
  return { SELECT_FIXTURE, CATEGORY_SELECT: SELECT_FIXTURE.componentInstance };
}

describe('CategorySelect', () => {
  it('sets the chosen category and closes the list', () => {
    const { CATEGORY_SELECT } = createSelect();
    CATEGORY_SELECT.toggleList();
    CATEGORY_SELECT.selectCategory('user-story');
    expect(CATEGORY_SELECT.value()).toBe('user-story');
    expect(CATEGORY_SELECT.isOpen()).toBe(false);
  });

  it('closes on a click outside', () => {
    const { CATEGORY_SELECT } = createSelect();
    CATEGORY_SELECT.toggleList();
    document.body.click();
    expect(CATEGORY_SELECT.isOpen()).toBe(false);
  });
});
