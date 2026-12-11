import { ContactData } from '../models/contact-data';

/**
 * Filters contacts by a part of their name, ignoring case.
 * @param contacts - Contacts to filter.
 * @param searchText - Typed search text.
 * @returns Matching contacts.
 */
export function filterContactsByName(contacts: ContactData[], searchText: string): ContactData[] {
  const SEARCH_TERM = searchText.trim().toLowerCase();
  if (!SEARCH_TERM) return contacts;
  return contacts.filter((contact) => contact.name.toLowerCase().includes(SEARCH_TERM));
}

/**
 * Adds an id to the list or removes it if it is already there.
 * @param contactIds - Selected contact ids.
 * @param contactId - Id to add or remove.
 * @returns New list of ids.
 */
export function toggleContactId(contactIds: number[], contactId: number): number[] {
  if (contactIds.includes(contactId)) return contactIds.filter((selectedId) => selectedId !== contactId);
  return [...contactIds, contactId];
}
