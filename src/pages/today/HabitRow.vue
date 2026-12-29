<script setup lang="ts">
import { Check } from '@lucide/vue';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { RouterLink } from 'vue-router';

import type { Habit } from '@/api/habits';
import FlameArt from '@/components/shared/FlameArt.vue';
import { useToday } from '@/composables/useHabits';
import { colourOf } from '@/lib/colours';
import { doneInWeek, heatOf, streakOf, weekOf } from '@/lib/streaks';

type Props = { habit: Habit; day: string };

const { habit, day } = defineProps<Props>();
const emit = defineEmits<{ mark: [] }>();

const { t } = useI18n();
const { today, firstWeekday } = useToday();
const streak = computed(() => streakOf(habit, today.value, firstWeekday.value));
const thisWeek = computed(() => doneInWeek(habit, weekOf(day, firstWeekday.value)));
const isDone = computed(() => habit.days.has(day));
const colour = computed(() => colourOf(habit.colour));
</script>

<template>
  <div class="flex items-center gap-4 rounded-lg bg-surface p-3 pe-4 sm:gap-5 sm:p-4 sm:pe-5" :class="colour.text">
    <FlameArt :heat="heatOf(streak, habit.goal)" class="size-12 shrink-0" />
    <RouterLink :to="{ name: 'habit', params: { id: habit.id } }" class="min-w-0 grow rounded-md focus-ring">
      <span class="block truncate text-lg font-semibold text-fg">
        <bdi>{{ habit.name }}</bdi>
      </span>
      <span class="block text-sm text-fg-muted">
        {{ streak ? t(habit.goal === 7 ? 'streak.days' : 'streak.weeks', streak) : t('streak.none') }}
        <template v-if="habit.goal < 7"> · {{ t('streak.week', { done: thisWeek, goal: habit.goal }) }}</template>
      </span>
    </RouterLink>
    <button
      type="button"
      role="checkbox"
      :aria-checked="isDone"
      :aria-label="habit.name"
      class="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full border-3 border-current focus-ring transition-transform active:scale-90"
      :class="isDone && colour.fill"
      @click="emit('mark')"
    >
      <Check v-if="isDone" aria-hidden="true" stroke-width="3.5" class="size-6 animate-in text-surface zoom-in-50" />
    </button>
  </div>
</template>
