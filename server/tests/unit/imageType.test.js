import { describe, expect, it } from 'vitest';
import { detectImageType } from '../../src/lib/imageType.js';

describe('detectImageType', () => {
  it('knows a JPEG', () => {
    expect(detectImageType(Buffer.from([0xff, 0xd8, 0xff, 0xe0]))).toBe('image/jpeg');
  });

  it('knows a PNG', () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    expect(detectImageType(png)).toBe('image/png');
  });

  it('knows a WebP', () => {
    expect(detectImageType(Buffer.from('RIFF0000WEBP'))).toBe('image/webp');
  });

  it('refuses everything else', () => {
    for (const text of ['hello', 'GIF89a', 'RIFF0000WAVE', '']) {
      expect(detectImageType(Buffer.from(text))).toBeNull();
    }
  });
});