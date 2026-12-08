import { ContactData } from '../models/contact-data';

export function filterContactsByName(contacts: ContactData[], searchText: string): ContactData[] {
  const SEARCH_TERM = searchText.trim().toLowerCase();
  if (!SEARCH_TERM) return contacts;
  return contacts.filter((contact) => contact.name.toLowerCase().includes(SEARCH_TERM));
}

export function toggleContactId(contactIds: number[], contactId: number): number[] {
  if (contactIds.includes(contactId)) return contactIds.filter((selectedId) => selectedId !== contactId);
  return [...contactIds, contactId];
}
