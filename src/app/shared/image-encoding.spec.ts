import { blobToBase64, detectImageType, extractBase64, fitDimensions, toDataUrl } from './image-encoding';

describe('image encoding', () => {
  it('detects JPEG and PNG by their signature', () => {
    expect(detectImageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe('image/jpeg');
    expect(detectImageType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe('image/png');
  });

  it('rejects GIF, SVG, empty and too short data', () => {
    expect(detectImageType(new TextEncoder().encode('GIF89a'))).toBeNull();
    expect(detectImageType(new TextEncoder().encode('<svg onload="x">'))).toBeNull();
    expect(detectImageType(new Uint8Array([]))).toBeNull();
    expect(detectImageType(new Uint8Array([0x89, 0x50, 0x4e]))).toBeNull();
  });

  it('scales down the longer side to the maximum', () => {
    expect(fitDimensions(1600, 800, 800)).toEqual({ width: 800, height: 400 });
    expect(fitDimensions(600, 2400, 800)).toEqual({ width: 200, height: 800 });
  });

  it('keeps images that are small enough', () => {
    expect(fitDimensions(300, 200, 800)).toEqual({ width: 300, height: 200 });
  });

  it('never returns a side of zero pixels', () => {
    expect(fitDimensions(10000, 1, 800)).toEqual({ width: 800, height: 1 });
  });

  it('builds a data URL from the verified type', () => {
    expect(toDataUrl({ name: 'a.png', type: 'image/png', size: 3, data: 'QUJD' })).toBe('data:image/png;base64,QUJD');
  });

  it('cuts the prefix off a data URL', () => {
    expect(extractBase64('data:image/png;base64,QUJD')).toBe('QUJD');
  });

  it('converts a blob into Base64 text without prefix', async () => {
    expect(await blobToBase64(new Blob(['ABC'], { type: 'image/png' }))).toBe('QUJD');
  });
});
