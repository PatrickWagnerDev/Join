import { AVATAR_COLORS, pickAvatarColor } from './avatar-colors';

describe('pickAvatarColor', () => {
  it('returns one of the avatar colors', () => {
    expect(AVATAR_COLORS).toContain(pickAvatarColor());
  });

  it('returns the first color for the lowest random value', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    expect(pickAvatarColor()).toBe(AVATAR_COLORS[0]);
    vi.restoreAllMocks();
  });

  it('returns the last color for the highest random value', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.999);
    expect(pickAvatarColor()).toBe(AVATAR_COLORS[AVATAR_COLORS.length - 1]);
    vi.restoreAllMocks();
  });
});
