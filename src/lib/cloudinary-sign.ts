import { createHash } from 'node:crypto';

/** Cloudinary's upload signature: the fields in alphabetical order, then the secret. Server only. */
export function signature(fields: Record<string, string>, secret: string): string {
  const text = Object.keys(fields).sort().map((key) => `${key}=${fields[key]}`).join('&');
  return createHash('sha1').update(text + secret).digest('hex');
}
