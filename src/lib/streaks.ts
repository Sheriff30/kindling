import type { Habit } from '@/api/habits';

/** A day as "2026-01-31", by the reader's calendar. */
export const dayOf = (moment: Date) => moment.toLocaleDateString('en-CA');

export const addDays = (day: string, days: number) => {
  const moment = new Date(`${day}T12:00:00Z`);
  moment.setUTCDate(moment.getUTCDate() + days);
  return moment.toISOString().slice(0, 10);
};

/** Saturday where Arabic is read, Monday elsewhere. */
export const firstWeekdayOf = (language: string) => (language === 'ar' ? 6 : 1);

/** The first day of the week a day is in. */
export const weekOf = (day: string, firstWeekday: number) =>
  addDays(day, -((new Date(`${day}T12:00:00Z`).getUTCDay() - firstWeekday + 7) % 7));

export const doneInWeek = ({ days }: Pick<Habit, 'days'>, weekStart: string) =>
  Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)).filter((day) => days.has(day)).length;

/**
 * How long it has been kept up: days for an everyday habit, weeks that reached the goal for the others. Today, or this
 * week, only counts once it is done, and doesn't break anything until it is over.
 */
export const streakOf = (habit: Pick<Habit, 'days' | 'goal'>, today: string, firstWeekday: number): number => {
  const isDaily = habit.goal === 7;
  const step = isDaily ? -1 : -7;
  const wasKept = (start: string) => (isDaily ? habit.days.has(start) : doneInWeek(habit, start) >= habit.goal);
  let start = isDaily ? today : weekOf(today, firstWeekday);
  let streak = wasKept(start) ? 1 : 0;
  for (start = addDays(start, step); wasKept(start); start = addDays(start, step)) streak += 1;
  return streak;
};

/** The longest it was ever kept up, counted the same way. */
export const bestOf = (habit: Pick<Habit, 'days' | 'goal'>, today: string, firstWeekday: number): number => {
  const first = [...habit.days].sort()[0];
  if (!first) return 0;
  const isDaily = habit.goal === 7;
  let [best, run] = [0, 0];
  for (
    let start = isDaily ? first : weekOf(first, firstWeekday);
    start <= today;
    start = addDays(start, isDaily ? 1 : 7)
  ) {
    run = (isDaily ? habit.days.has(start) : doneInWeek(habit, start) >= habit.goal) ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
};

/** How big the flame is, from an ember (0) to a bonfire (1): quick at first, then slower and slower. */
export const heatOf = (streak: number, goal: number) => {
  const days = goal === 7 ? streak : streak * 7;
  return days ? 1 - 1 / (1 + days / 14) : 0;
};
