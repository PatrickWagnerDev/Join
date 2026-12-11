const DISPLAY_DATE_PATTERN = /^(\d{2})\/(\d{2})\/(\d{4})$/;

/**
 * Converts a dd/mm/yyyy date to yyyy-mm-dd.
 * @param displayDate - Typed date.
 * @returns The ISO date, or null if the date does not exist.
 */
export function toIsoDate(displayDate: string): string | null {
  const DATE_PARTS = DISPLAY_DATE_PATTERN.exec(displayDate.trim());
  if (!DATE_PARTS) return null;
  const [, DAY_PART, MONTH_PART, YEAR_PART] = DATE_PARTS;
  const ISO_DATE = `${YEAR_PART}-${MONTH_PART}-${DAY_PART}`;
  return isRealDate(ISO_DATE) ? ISO_DATE : null;
}

/**
 * Converts a yyyy-mm-dd date to dd/mm/yyyy.
 * @param isoDate - ISO date.
 * @returns The date for display.
 */
export function toDisplayDate(isoDate: string): string {
  const [YEAR_PART, MONTH_PART, DAY_PART] = isoDate.split('-');
  return `${DAY_PART}/${MONTH_PART}/${YEAR_PART}`;
}

/**
 * Gets the local date of today.
 * @returns Date as yyyy-mm-dd.
 */
export function getTodayIso(): string {
  const TODAY_DATE = new Date();
  const MONTH_PART = String(TODAY_DATE.getMonth() + 1).padStart(2, '0');
  const DAY_PART = String(TODAY_DATE.getDate()).padStart(2, '0');
  return `${TODAY_DATE.getFullYear()}-${MONTH_PART}-${DAY_PART}`;
}

/**
 * Checks whether an ISO date exists in the calendar.
 * @param isoDate - Date as yyyy-mm-dd.
 * @returns True if the date exists.
 */
function isRealDate(isoDate: string): boolean {
  const PARSED_DATE = new Date(`${isoDate}T00:00:00Z`);
  return !Number.isNaN(PARSED_DATE.getTime()) && PARSED_DATE.toISOString().startsWith(isoDate);
}
