import { supabase } from './supabase';

export type Habit = {
  id: string;
  name: string;
  /** One of the six chart colours. */
  colour: number;
  /** How many days a week. Seven is every day. */
  goal: number;
  /** The days it was done, "2026-01-31". */
  days: ReadonlySet<string>;
};
export type HabitDraft = Pick<Habit, 'name' | 'colour' | 'goal'> & { id?: string };
export type Mark = { habit: string; day: string; isDone: boolean };

const PAGE = 1000;

export const habitsApi = {
  /** The habits, and what was done since a day. */
  async list(since: string): Promise<Habit[]> {
    const client = await supabase();
    const { data: habits, error } = await client.from('habits').select('id, name, colour, goal').order('created_at');
    if (error) throw error;
    const days = new Map<string, Set<string>>(habits.map(({ id }) => [id, new Set()]));
    // The API answers a thousand rows at a time.
    for (let from = 0; ; from += PAGE) {
      const { data, error: failure } = await client
        .from('marks')
        .select('habit_id, day')
        .gte('day', since)
        .order('day')
        .order('habit_id')
        .range(from, from + PAGE - 1);
      if (failure) throw failure;
      for (const { habit_id, day } of data) days.get(habit_id)?.add(day);
      if (data.length < PAGE) break;
    }
    return habits.map((habit) => ({ ...habit, days: days.get(habit.id) ?? new Set() }));
  },

  async save({ id, ...habit }: HabitDraft): Promise<void> {
    const habits = (await supabase()).from('habits');
    const { error } = await (id ? habits.update(habit).eq('id', id) : habits.insert(habit));
    if (error) throw error;
  },

  async remove(id: string): Promise<void> {
    const { error } = await (await supabase()).from('habits').delete().eq('id', id);
    if (error) throw error;
  },

  async mark({ habit: habit_id, day, isDone }: Mark): Promise<void> {
    const marks = (await supabase()).from('marks');
    const { error } = await (isDone
      ? marks.upsert({ habit_id, day }, { ignoreDuplicates: true })
      : marks.delete().eq('habit_id', habit_id).eq('day', day));
    if (error) throw error;
  },
};
