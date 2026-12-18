import { describe, expect, it } from 'vitest';
import { offset, repeated } from './row';

const numbers = (count: number) => Array.from({ length: count }, (_, i) => i);

describe('repeated', () => {
  it('leaves 0, 1, 7 and 8 slides as they are', () => {
    for (const count of [0, 1, 7, 8]) {
      expect(repeated(numbers(count))).toEqual(numbers(count));
    }
  });
});

describe('a short row never sends a slide round the back where it can be seen', () => {
  it('holds for 2 to 8 slides, moving one step either way', () => {
    for (let count = 2; count <= 8; count++) {
      for (const step of [1, -1]) {
        const row = repeated(numbers(count));
        for (let index = 0; index < row.length; index++) {
          const before = offset(index, 0, row.length);
          const after = offset(index, step, row.length);
          if (after !== before - step) {
            expect(Math.abs(before), `${count} slides, step ${step}, index ${index}`).toBeGreaterThan(2);
            expect(Math.abs(after), `${count} slides, step ${step}, index ${index}`).toBeGreaterThan(2);
          }
        }
      }
    }
  });
});
