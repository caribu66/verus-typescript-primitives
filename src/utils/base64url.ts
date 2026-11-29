import { Buffer } from 'buffer';

export function encodeBase64Url(bytes: Buffer): string {
  return bytes.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

export function decodeBase64Url(encoded: string): Buffer {
  const remainder = encoded.length % 4;
  if (remainder) {
    // The wallet codec pads at the JS string length in a UTF-8 byte buffer.
    const padded = Buffer.alloc(encoded.length + 4 - remainder);
    padded.write(encoded);
    padded.fill('=', encoded.length);
    encoded = padded.toString();
  }
  return Buffer.from(encoded.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
}
