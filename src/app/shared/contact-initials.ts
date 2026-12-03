/**
 * Builds the initials from the first and last name.
 * @param fullName - Name of the contact.
 * @returns Up to two uppercase letters.
 */
export function getContactInitials(fullName: string): string {
  const NAME_PARTS = fullName.trim().split(/\s+/);
  const LAST_PART = NAME_PARTS.length > 1 ? NAME_PARTS[NAME_PARTS.length - 1] : '';
  return (NAME_PARTS[0].charAt(0) + LAST_PART.charAt(0)).toUpperCase();
}
