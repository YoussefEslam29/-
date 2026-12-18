/** How far a slide is from the middle, the short way round: 0 is the middle, 1 is the next one, -1 the one before. */
export function offset(index: number, active: number, count: number): number {
  const ahead = (((index - active) % count) + count) % count;
  return ahead > count / 2 ? ahead - count : ahead;
}

/** With seven places a slide goes round the back where nobody sees it: from three places away it is invisible. */
const MIN_ROW = 7;

/** Repeats a short list, so no slide jumps from one side to the other in sight. One slide stays alone. */
export function repeated<T>(slides: T[]): T[] {
  if (slides.length < 2 || slides.length >= MIN_ROW) return slides;
  return Array.from({ length: Math.ceil(MIN_ROW / slides.length) }, () => slides).flat();
}
