const DISPLAY_DATE_PATTERN = /^(\d{2})\/(\d{2})\/(\d{4})$/;

export function toIsoDate(displayDate: string): string | null {
  const DATE_PARTS = DISPLAY_DATE_PATTERN.exec(displayDate.trim());
  if (!DATE_PARTS) return null;
  const [, DAY_PART, MONTH_PART, YEAR_PART] = DATE_PARTS;
  const ISO_DATE = `${YEAR_PART}-${MONTH_PART}-${DAY_PART}`;
  return isRealDate(ISO_DATE) ? ISO_DATE : null;
}

export function toDisplayDate(isoDate: string): string {
  const [YEAR_PART, MONTH_PART, DAY_PART] = isoDate.split('-');
  return `${DAY_PART}/${MONTH_PART}/${YEAR_PART}`;
}

export function getTodayIso(): string {
  const TODAY_DATE = new Date();
  const MONTH_PART = String(TODAY_DATE.getMonth() + 1).padStart(2, '0');
  const DAY_PART = String(TODAY_DATE.getDate()).padStart(2, '0');
  return `${TODAY_DATE.getFullYear()}-${MONTH_PART}-${DAY_PART}`;
}

function isRealDate(isoDate: string): boolean {
  const PARSED_DATE = new Date(`${isoDate}T00:00:00Z`);
  return !Number.isNaN(PARSED_DATE.getTime()) && PARSED_DATE.toISOString().startsWith(isoDate);
}
