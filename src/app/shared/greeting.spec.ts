import { getGreeting } from './greeting';

describe('getGreeting', () => {
  it.each([
    [4, 59, 'Good evening'],
    [5, 0, 'Good morning'],
    [11, 59, 'Good morning'],
    [12, 0, 'Enjoy your meal'],
    [12, 1, 'Good afternoon'],
    [17, 59, 'Good afternoon'],
    [18, 0, 'Good evening'],
  ])('greets at %i:%i with "%s"', (hour, minute, greeting) => {
    expect(getGreeting(new Date(2026, 0, 1, hour, minute))).toBe(greeting);
  });
});
