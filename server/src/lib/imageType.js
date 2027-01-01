const JPEG_START = [0xff, 0xd8, 0xff];
const PNG_START = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const startsWith = (buffer, bytes) => bytes.every((byte, index) => buffer[index] === byte);

// Looks at the file's own bytes, not its name.
export function detectImageType(buffer) {
  if (startsWith(buffer, JPEG_START)) return 'image/jpeg';
  if (startsWith(buffer, PNG_START)) return 'image/png';
  const isWebp =
    buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
  return isWebp ? 'image/webp' : null;
}