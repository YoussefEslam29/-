const letters = 'abcdefghijkmnpqrstuvwxyz23456789'; // no l, o, 0 or 1, which look alike

/** A short address for something new. It never changes, so shared links keep working. */
export function newId(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => letters[byte % letters.length]).join('');
}
