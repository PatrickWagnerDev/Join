import { TestBed } from '@angular/core/testing';
import { StartAnimation } from './start-animation';

/**
 * Renders the start animation.
 * @returns The root element of the animation.
 */
function renderAnimation(): HTMLElement {
  const ANIMATION_FIXTURE = TestBed.createComponent(StartAnimation);
  ANIMATION_FIXTURE.detectChanges();
  return ANIMATION_FIXTURE.nativeElement;
}

/**
 * Ends the backdrop animation of a rendered start animation.
 * @param element - Root element of the animation.
 */
function endAnimation(element: HTMLElement): void {
  element.querySelector('.intro-backdrop')?.dispatchEvent(new Event('animationend'));
  TestBed.tick();
}

describe('StartAnimation', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('shows the logo on the first visit', () => {
    const ELEMENT = renderAnimation();
    expect(ELEMENT.querySelector('.intro-backdrop')).not.toBeNull();
    expect(ELEMENT.querySelectorAll('.intro-logo img').length).toBe(2);
  });

  it('removes itself when the backdrop animation has ended', () => {
    const ELEMENT = renderAnimation();
    endAnimation(ELEMENT);
    expect(ELEMENT.querySelector('.intro-backdrop')).toBeNull();
  });

  it('ignores the end of the logo animations', () => {
    const ELEMENT = renderAnimation();
    ELEMENT.querySelector('.intro-logo')?.dispatchEvent(new Event('animationend', { bubbles: true }));
    TestBed.tick();
    expect(ELEMENT.querySelector('.intro-backdrop')).not.toBeNull();
  });

  it('plays only once per page load', () => {
    renderAnimation();
    const SECOND_VISIT = renderAnimation();
    expect(SECOND_VISIT.querySelector('.intro-backdrop')).toBeNull();
  });

  it('does not play for users who prefer reduced motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const ELEMENT = renderAnimation();
    expect(ELEMENT.querySelector('.intro-backdrop')).toBeNull();
  });
});
