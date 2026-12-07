import { getContactInitials } from './contact-initials';

describe('getContactInitials', () => {
  it('returns the first letters of first and last name', () => {
    expect(getContactInitials('Anton Mayer')).toBe('AM');
  });

  it('uses the first and the last part for names with several parts', () => {
    expect(getContactInitials('Anna Maria Müller')).toBe('AM');
  });

  it('returns one letter for a single word', () => {
    expect(getContactInitials('Anton')).toBe('A');
  });

  it('returns uppercase letters and ignores surrounding spaces', () => {
    expect(getContactInitials('  anton mayer ')).toBe('AM');
  });
});
