import { describe, expect, it } from 'vitest';

import { addDays, bestOf, heatOf, streakOf, weekOf } from './streaks';

const TODAY = '2026-03-04'; // A Wednesday.
const ago = (...days: number[]) => new Set(days.map((each) => addDays(TODAY, -each)));

describe('a streak', () => {
  it('waits for today without breaking', () => {
    expect(streakOf({ goal: 7, days: ago(1, 2, 3) }, TODAY, 1)).toBe(3);
    expect(streakOf({ goal: 7, days: ago(0, 1, 2, 3) }, TODAY, 1)).toBe(4);
    expect(streakOf({ goal: 7, days: ago(2, 3) }, TODAY, 1)).toBe(0);
  });

  it('counts weeks for a habit that isn’t for every day', () => {
    // Two last week, two the week before, one so far in this one.
    const days = ago(0, 4, 6, 10, 12);
    expect(streakOf({ goal: 2, days }, TODAY, 1)).toBe(2);
    expect(streakOf({ goal: 2, days: new Set([...days, addDays(TODAY, -1)]) }, TODAY, 1)).toBe(3);
  });

  it('depends on the day a week starts', () => {
    expect(weekOf(TODAY, 1)).toBe('2026-03-02');
    expect(weekOf(TODAY, 6)).toBe('2026-02-28');
  });

  it('remembers its best', () => {
    expect(bestOf({ goal: 7, days: ago(0, 5, 6, 7, 8, 20) }, TODAY, 1)).toBe(4);
    expect(bestOf({ goal: 7, days: new Set() }, TODAY, 1)).toBe(0);
  });

  it('warms up quickly, then slowly', () => {
    expect(heatOf(0, 7)).toBe(0);
    expect(heatOf(14, 7)).toBe(0.5);
    expect(heatOf(2, 3)).toBe(0.5);
    expect(heatOf(1000, 7)).toBeLessThan(1);
  });
});
