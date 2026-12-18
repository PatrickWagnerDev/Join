export const SPLASH_INFO = 'greeting-splash';

/**
 * Gets the greeting for a time of the day. Exactly at noon it wishes a good meal.
 * @param time - Date with the current time.
 * @returns The greeting without punctuation.
 */
export function getGreeting(time: Date): string {
  const CURRENT_HOUR = time.getHours();
  if (CURRENT_HOUR === 12 && time.getMinutes() === 0) return 'Enjoy your meal';
  if (CURRENT_HOUR >= 5 && CURRENT_HOUR < 12) return 'Good morning';
  if (CURRENT_HOUR >= 12 && CURRENT_HOUR < 18) return 'Good afternoon';
  return 'Good evening';
}
