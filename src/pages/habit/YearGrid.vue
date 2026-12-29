<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useTemplateRef } from 'vue';
import { useI18n } from 'vue-i18n';

import type { Habit } from '@/api/habits';
import { useToday } from '@/composables/useHabits';
import { colourOf } from '@/lib/colours';
import { addDays, weekOf } from '@/lib/streaks';

type Props = { habit: Habit };

const { habit } = defineProps<Props>();
const emit = defineEmits<{ mark: [day: string] }>();

const WEEKS = 53;

const { t, d } = useI18n();
const { today, firstWeekday } = useToday();
const box = useTemplateRef('box');
const weeks = computed(() => {
  const last = weekOf(today.value, firstWeekday.value);
  return Array.from({ length: WEEKS }, (_, index) => {
    const start = addDays(last, (index - WEEKS + 1) * 7);
    const days = Array.from({ length: 7 }, (_day, place) => addDays(start, place));
    const first = days.find((day) => day.endsWith('-01'));
    return { start, days, month: first && first <= today.value && d(new Date(`${first}T12:00`), { month: 'short' }) };
  });
});
const nameOf = (day: string) =>
  d(new Date(`${day}T12:00`), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

/** One stop for the Tab key; the arrows move between the days. */
const active = ref(today.value);
const handleKey = async (event: KeyboardEvent) => {
  const isRtl = document.documentElement.dir === 'rtl';
  const steps: Record<string, number> = {
    ArrowUp: -1,
    ArrowDown: 1,
    ArrowLeft: isRtl ? 7 : -7,
    ArrowRight: isRtl ? -7 : 7,
  };
  const step = steps[event.key];
  if (!step) return;
  event.preventDefault();
  const next = addDays(active.value, step);
  if (next > today.value || next < (weeks.value[0]?.start ?? next)) return;
  active.value = next;
  await nextTick();
  box.value?.querySelector<HTMLElement>(`[data-day="${next}"]`)?.focus();
};
// The latest weeks are at the end: that is where it opens.
onMounted(() =>
  box.value?.scrollTo({
    left: document.documentElement.dir === 'rtl' ? -box.value.scrollWidth : box.value.scrollWidth,
  }),
);
</script>

<template>
  <section class="rounded-lg bg-surface p-4 sm:p-6">
    <h2 class="mb-4 text-md font-semibold text-fg">{{ t('stats.year') }}</h2>
    <div ref="box" class="overflow-x-auto pb-2" :class="colourOf(habit.colour).text">
      <div role="group" :aria-label="t('stats.year')" class="flex w-max gap-1 p-1" @keydown="handleKey">
        <div v-for="{ start, days, month } in weeks" :key="start" class="flex w-3.5 flex-col gap-1">
          <span class="h-4 text-2xs whitespace-nowrap text-fg-muted">{{ month || '' }}</span>
          <template v-for="day in days" :key="day">
            <button
              v-if="day <= today"
              type="button"
              :data-day="day"
              :tabindex="day === active ? 0 : -1"
              :aria-pressed="habit.days.has(day)"
              :aria-label="nameOf(day)"
              :title="nameOf(day)"
              class="size-3.5 cursor-pointer rounded-sm bg-surface-sunken focus-ring transition-colors aria-pressed:bg-current"
              @focus="active = day"
              @click="emit('mark', day)"
            />
          </template>
        </div>
      </div>
    </div>
    <p class="mt-3 text-sm text-fg-muted">{{ t('stats.hint') }}</p>
  </section>
</template>
