import { describe, expect, it } from 'vitest';
import { orderedDishes, parseHit, summary, type DayCount } from './rules';

const known = new Set(['peas', 'okra']);

describe('parseHit', () => {
  it('reads a visit and an occasion request', () => {
    expect(parseHit('{"event":"visit"}', known)).toEqual([{ event: 'visit' }]);
    expect(parseHit('{"event":"occasion"}', known)).toEqual([{ event: 'occasion' }]);
  });

  it('counts a sent order once, and each dish in it once', () => {
    expect(parseHit('{"event":"send","products":["peas","okra","peas"]}', known)).toEqual([
      { event: 'send' }, { event: 'order', product: 'peas' }, { event: 'order', product: 'okra' },
    ]);
  });

  it('never stores a dish that is not on the menu', () => {
    expect(parseHit('{"event":"send","products":["peas","<script>",5,null]}', known)).toEqual([{ event: 'send' }, { event: 'order', product: 'peas' }]);
  });

  it.each(['', 'x', 'null', '[]', '{"event":"order"}', '{"event":"drop"}', '{"event":"send"}', '{"event":"send","products":"peas"}', '{"event":"send","products":["x"]}'])('ignores %j', (body) => {
    expect(parseHit(body, known)).toEqual([]);
  });
});

const day = (date: string, event: DayCount['event'], count: number, product?: string): DayCount => ({ day: date, event, count, ...(product ? { product } : {}) });

it('adds up the orders of each dish', () => {
  expect(orderedDishes([day('2026-12-01', 'order', 2, 'peas'), day('2026-12-02', 'order', 3, 'peas'), day('2026-12-02', 'order', 1, 'okra'), day('2026-12-02', 'visit', 9)]))
    .toEqual({ peas: 5, okra: 1 });
});

describe('summary', () => {
  it('splits today, the last 7 days and the last 30 days, today included', () => {
    const counts = [
      day('2026-12-30', 'visit', 5), day('2026-12-24', 'visit', 10), day('2026-12-23', 'visit', 100), day('2026-12-01', 'visit', 1000), day('2026-11-30', 'visit', 9999),
      day('2026-12-30', 'send', 1), day('2026-12-29', 'occasion', 2), day('2026-12-29', 'order', 7, 'okra'), day('2026-12-30', 'order', 8, 'peas'),
    ];
    expect(summary(counts, '2026-12-30')).toEqual({
      visit: [5, 15, 1115], send: [1, 1, 1], occasion: [0, 2, 2], dishes: [{ id: 'peas', count: 8 }, { id: 'okra', count: 7 }],
    });
  });

  it('shows the five most ordered dishes', () => {
    const counts = Array.from({ length: 8 }, (_, i) => day('2026-12-30', 'order', i + 1, `d${i}`));
    expect(summary(counts, '2026-12-30').dishes.map(({ id }) => id)).toEqual(['d7', 'd6', 'd5', 'd4', 'd3']);
  });
});
