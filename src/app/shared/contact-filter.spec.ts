import { ContactData } from '../models/contact-data';
import { filterContactsByName, toggleContactId } from './contact-filter';

const TEST_CONTACTS: ContactData[] = [
  { id: 1, name: 'Anton Mayer', email: 'anton@test.de', phone: '123', color: '#FF7A00' },
  { id: 2, name: 'Anja Schulz', email: 'anja@test.de', phone: '456', color: '#9327FF' },
  { id: 3, name: 'Benedikt Ziegler', email: 'bene@test.de', phone: '789', color: '#6E52FF' },
];

describe('filterContactsByName', () => {
  it('returns all contacts for an empty search', () => {
    expect(filterContactsByName(TEST_CONTACTS, '  ')).toEqual(TEST_CONTACTS);
  });

  it('filters by name ignoring case', () => {
    const FOUND_IDS = filterContactsByName(TEST_CONTACTS, 'aN').map((contact) => contact.id);
    expect(FOUND_IDS).toEqual([1, 2]);
  });

  it('returns no contacts if nothing matches', () => {
    expect(filterContactsByName(TEST_CONTACTS, 'xyz')).toEqual([]);
  });
});

describe('toggleContactId', () => {
  it('adds a contact id that is not selected', () => {
    expect(toggleContactId([1], 3)).toEqual([1, 3]);
  });

  it('removes a contact id that is selected', () => {
    expect(toggleContactId([1, 3], 1)).toEqual([3]);
  });
});
