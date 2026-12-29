import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query';
import { computed, ref } from 'vue';

import { type Habit, type HabitDraft, habitsApi, type Mark } from '@/api/habits';
import { useLanguage } from '@/composables/useLanguage';
import { addDays, dayOf, firstWeekdayOf } from '@/lib/streaks';

const KEY = ['habits'] as const;
/** Two years, so that a long streak is counted whole. */
const DAYS_BACK = 730;

/** Today, and the weekday this language's weeks start on. A page left open overnight wakes up on the right day. */
const today = ref(dayOf(new Date()));
if (typeof document !== 'undefined')
  document.addEventListener('visibilitychange', () => {
    today.value = dayOf(new Date());
  });

export function useToday() {
  const { language } = useLanguage();
  return { today, firstWeekday: computed(() => firstWeekdayOf(language.value)) };
}

export function useHabits() {
  return useQuery({ queryKey: KEY, queryFn: () => habitsApi.list(addDays(today.value, -DAYS_BACK)) });
}

/** Marks a day at once, and takes it back if it couldn't be saved. */
export function useMark(onFailed: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (mark: Mark) => habitsApi.mark(mark),
    onMutate: async ({ habit, day, isDone }) => {
      await queryClient.cancelQueries({ queryKey: KEY });
      const before = queryClient.getQueryData<Habit[]>(KEY);
      queryClient.setQueryData<Habit[]>(KEY, (habits) =>
        habits?.map((each) => {
          if (each.id !== habit) return each;
          const days = new Set(each.days);
          if (isDone) days.add(day);
          else days.delete(day);
          return { ...each, days };
        }),
      );
      return { before };
    },
    onError: (_error, _mark, context) => {
      queryClient.setQueryData(KEY, context?.before);
      onFailed();
    },
  });
}

export function useHabitChange() {
  const queryClient = useQueryClient();
  const onSuccess = () => queryClient.invalidateQueries({ queryKey: KEY });
  const save = useMutation({ mutationFn: (habit: HabitDraft) => habitsApi.save(habit), onSuccess });
  const remove = useMutation({ mutationFn: (id: string) => habitsApi.remove(id), onSuccess });
  return { save, remove };
}
