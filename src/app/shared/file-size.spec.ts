import { describeAttachment, formatFileSize } from './file-size';

describe('formatFileSize', () => {
  it('shows small sizes in bytes', () => {
    expect(formatFileSize(0)).toBe('0B');
    expect(formatFileSize(1023)).toBe('1023B');
  });

  it('shows kilobytes without decimals and never reaches 1024KB', () => {
    expect(formatFileSize(1024)).toBe('1KB');
    expect(formatFileSize(467968)).toBe('457KB');
    expect(formatFileSize(1048575)).toBe('1023KB');
  });

  it('shows megabytes with one decimal', () => {
    expect(formatFileSize(1048576)).toBe('1.0MB');
    expect(formatFileSize(1572864)).toBe('1.5MB');
  });
});

describe('describeAttachment', () => {
  it('joins name, type and size', () => {
    const JPEG = { name: 'Checklist.jpeg', type: 'image/jpeg' as const, size: 467968, data: '' };
    expect(describeAttachment(JPEG)).toBe('Checklist.jpeg · JPEG · 457KB');
    expect(describeAttachment({ ...JPEG, name: 'a.png', type: 'image/png' })).toBe('a.png · PNG · 457KB');
  });
});
