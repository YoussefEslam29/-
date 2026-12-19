// What the browser may load and who may put the site in a frame. Cloudinary is the only other company on the list.
const CLOUDINARY_FILES = 'https://res.cloudinary.com';
const CLOUDINARY_UPLOAD = 'https://api.cloudinary.com';

export function securityHeaders(dev: boolean): { key: string; value: string }[] {
  const policy = {
    'default-src': "'self'",
    // Pages are made once and kept, so they cannot carry a new secret word for each visit. That is why inline scripts are allowed.
    'script-src': `'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`,
    'style-src': "'self' 'unsafe-inline'",
    'img-src': `'self' data: blob: ${CLOUDINARY_FILES}`,
    'media-src': `'self' ${CLOUDINARY_FILES}`,
    'connect-src': `'self' ${CLOUDINARY_UPLOAD}${dev ? ' ws:' : ''}`,
    'object-src': "'none'",
    'base-uri': "'self'",
    'form-action': "'self'",
    'frame-ancestors': "'none'",
  };

  return [
    { key: 'Content-Security-Policy', value: Object.entries(policy).map((rule) => rule.join(' ')).join('; ') },
    { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  ];
}
