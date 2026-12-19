/** Adds 1 to the site's anonymous numbers. It survives leaving the page for WhatsApp, and never gets in the way. */
export function countHit(hit: { event: 'visit' | 'occasion' } | { event: 'send'; products: string[] }) {
  try {
    navigator.sendBeacon('/api/count', JSON.stringify(hit));
  } catch {
    // Counting is never worth an error.
  }
}
