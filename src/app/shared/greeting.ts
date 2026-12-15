export const SPLASH_INFO = 'greeting-splash';

/**
 * Gets the greeting for an hour of the day.
 * @param hour - Hour from 0 to 23.
 * @returns The greeting without punctuation.
 */
export function getGreeting(hour: number): string {
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 18) return 'Good afternoon';
  return 'Good evening';
}
