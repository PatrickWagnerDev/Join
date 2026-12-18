import { Component, DestroyRef, ElementRef, afterNextRender, inject, signal } from '@angular/core';
import { StartAnimationState } from '../../services/start-animation-state';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

@Component({
  host: { 'aria-hidden': 'true' },
  selector: 'app-start-animation',
  templateUrl: './start-animation.html',
  styleUrl: './start-animation.scss',
})
export class StartAnimation {
  private readonly hostElement: HTMLElement = inject(ElementRef).nativeElement;
  private loginLogo?: HTMLElement | null;
  protected readonly isPlaying = signal(this.shouldPlay(inject(StartAnimationState)));
  protected readonly isRunning = signal(false);

  /** Aims the logo at the login logo after the first render and starts the animation. */
  constructor() {
    afterNextRender(() => {
      if (!this.isPlaying()) return;
      this.aimAtLoginLogo();
      this.isRunning.set(true);
    });
    inject(DestroyRef).onDestroy(() => this.showLoginLogo());
  }

  /**
   * Removes the animation and shows the login logo again when the backdrop has faded out.
   * @param animationEvent - Animation event of the backdrop or one of its logos.
   */
  protected finishAnimation(animationEvent: AnimationEvent): void {
    if (animationEvent.target !== animationEvent.currentTarget) return;
    this.showLoginLogo();
    this.isPlaying.set(false);
  }

  /**
   * Plays the animation once per page load and never for users who prefer reduced motion.
   * @param animationState - Shared state that knows whether the animation already played.
   * @returns True if the animation should play now.
   */
  private shouldPlay(animationState: StartAnimationState): boolean {
    const PREFERS_REDUCED_MOTION = typeof matchMedia === 'function' && matchMedia(REDUCED_MOTION_QUERY).matches;
    if (animationState.hasPlayed || PREFERS_REDUCED_MOTION) return false;
    animationState.hasPlayed = true;
    return true;
  }

  /** Stores the move from the start logo to the login logo as CSS variables and hides the login logo meanwhile. */
  private aimAtLoginLogo(): void {
    this.loginLogo = this.hostElement.parentElement?.querySelector<HTMLElement>('.login-logo');
    const START_RECT = this.hostElement.querySelector('.intro-logo')?.getBoundingClientRect();
    const TARGET_RECT = this.loginLogo?.getBoundingClientRect();
    if (!START_RECT?.width || !TARGET_RECT) return;
    this.hostElement.style.setProperty('--move-x', `${TARGET_RECT.left - START_RECT.left}px`);
    this.hostElement.style.setProperty('--move-y', `${TARGET_RECT.top - START_RECT.top}px`);
    this.hostElement.style.setProperty('--move-scale', `${TARGET_RECT.width / START_RECT.width}`);
    this.loginLogo?.style.setProperty('visibility', 'hidden');
  }

  /** Shows the login logo again after the animation. */
  private showLoginLogo(): void {
    this.loginLogo?.style.removeProperty('visibility');
  }
}
