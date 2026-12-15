export const AVATAR_COLORS = ['#FF7A00', '#FF5EB3', '#6E52FF', '#9327FF', '#00BEE8', '#1FD7C1',
  '#FF745E', '#FFA35E', '#FC71FF', '#FFC701', '#0038FF', '#FF4646'];

/**
 * Picks a random avatar color.
 * @returns Hex color.
 */
export function pickAvatarColor(): string {
  return AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
}
