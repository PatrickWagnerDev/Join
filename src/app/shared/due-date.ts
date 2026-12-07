const DISPLAY_DATE_PATTERN = /^(\d{2})\/(\d{2})\/(\d{4})$/;

export function toIsoDate(displayDate: string): string | null {
  const DATE_PARTS = DISPLAY_DATE_PATTERN.exec(displayDate.trim());
  if (!DATE_PARTS) return null;
  const [, DAY, MONTH, YEAR] = DATE_PARTS;
  const ISO_DATE = `${YEAR}-${MONTH}-${DAY}`;
  return isRealDate(ISO_DATE) ? ISO_DATE : null;
}

export function toDisplayDate(isoDate: string): string {
  const [YEAR, MONTH, DAY] = isoDate.split('-');
  return `${DAY}/${MONTH}/${YEAR}`;
}

export function getTodayIso(): string {
  const TODAY = new Date();
  const MONTH = String(TODAY.getMonth() + 1).padStart(2, '0');
  const DAY = String(TODAY.getDate()).padStart(2, '0');
  return `${TODAY.getFullYear()}-${MONTH}-${DAY}`;
}

function isRealDate(isoDate: string): boolean {
  const PARSED_DATE = new Date(`${isoDate}T00:00:00Z`);
  return !Number.isNaN(PARSED_DATE.getTime()) && PARSED_DATE.toISOString().startsWith(isoDate);
}
