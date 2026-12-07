import { getTodayIso, toDisplayDate, toIsoDate } from './due-date';

describe('due date helpers', () => {
  it('converts a display date to an iso date', () => {
    expect(toIsoDate('24/12/2026')).toBe('2026-12-24');
    expect(toIsoDate(' 01/02/2027 ')).toBe('2027-02-01');
  });

  it.each(['31/02/2027', '00/01/2027', '1/1/2027', '2027-01-01', 'abc', ''])('rejects the date %s', (displayDate) => {
    expect(toIsoDate(displayDate)).toBeNull();
  });

  it('converts an iso date to a display date', () => {
    expect(toDisplayDate('2026-12-24')).toBe('24/12/2026');
  });

  it('returns today as iso date', () => {
    expect(getTodayIso()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
