import { Service } from '@angular/core';

/** Remembers whether the start animation already played since the app was opened. */
@Service()
export class StartAnimationState {
  hasPlayed = false;
}
