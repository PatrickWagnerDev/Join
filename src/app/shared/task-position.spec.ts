import { calculatePosition } from './task-position';

describe('calculatePosition', () => {
  it('returns 1 for an empty column', () => {
    expect(calculatePosition(null, null)).toBe(1);
  });

  it('places a task before the first one', () => {
    expect(calculatePosition(null, 1)).toBe(0);
  });

  it('places a task after the last one', () => {
    expect(calculatePosition(3, null)).toBe(4);
  });

  it('places a task between two neighbours', () => {
    expect(calculatePosition(1, 2)).toBe(1.5);
  });

  it('stays strictly between neighbours after repeated inserts', () => {
    const FIRST_MIDDLE = calculatePosition(1, 2);
    const SECOND_MIDDLE = calculatePosition(1, FIRST_MIDDLE);
    expect(SECOND_MIDDLE).toBeGreaterThan(1);
    expect(SECOND_MIDDLE).toBeLessThan(FIRST_MIDDLE);
  });
});
