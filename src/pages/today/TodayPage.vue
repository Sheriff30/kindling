<script setup lang="ts">
import { Flame, Plus } from '@lucide/vue';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';

import type { Habit } from '@/api/habits';
import { AppAlert, AppButton, AppEmpty, AppSkeleton } from '@/components/ui';
import { useHabits, useMark, useToday } from '@/composables/useHabits';
import { useTitle } from '@/composables/useTitle';
import { useToast } from '@/composables/useToast';
import { addDays } from '@/lib/streaks';

import CampFire from './CampFire.vue';
import HabitDialog from './HabitDialog.vue';
import HabitRow from './HabitRow.vue';

const DAYS_SHOWN = 7;

const { t, d } = useI18n();
const { toast } = useToast();
const { today } = useToday();
useTitle(() => t('nav.today'));

const { data: habits, isError, refetch } = useHabits();
const { mutate: mark } = useMark(() => toast(t('common.failed'), 'danger'));

/** The day being marked: today, until someone remembers something from earlier in the week. */
const chosen = ref<string>();
const day = computed(() => chosen.value ?? today.value);
const days = computed(() =>
  Array.from({ length: DAYS_SHOWN }, (_, index) => addDays(today.value, index - DAYS_SHOWN + 1)),
);
const doneOn = (each: string) => habits.value?.filter((habit) => habit.days.has(each)).length ?? 0;
const share = computed(() => (habits.value?.length ? doneOn(day.value) / habits.value.length : 0));
const nameOf = (each: string, options: Intl.DateTimeFormatOptions) => d(new Date(`${each}T12:00`), options);

const isAdding = ref(false);
const handleMark = ({ id, days: done }: Habit) => mark({ habit: id, day: day.value, isDone: !done.has(day.value) });
</script>

<template>
  <div class="flex flex-col gap-8">
    <header class="grid items-end gap-6 sm:grid-cols-[1fr_auto]">
      <div>
        <h1 class="font-semibold text-fg">
          <span class="block text-md text-fg-muted">{{ nameOf(day, { weekday: 'long' }) }}</span>
          <span class="block text-4xl">{{ nameOf(day, { day: 'numeric', month: 'long' }) }}</span>
        </h1>
        <p v-if="habits?.length" role="status" class="mt-1 text-md text-fg-muted">
          {{ share === 1 ? t('today.all') : t('today.done', { done: doneOn(day), all: habits.length }) }}
        </p>
      </div>
      <CampFire :share="share" class="max-sm:order-first" />
    </header>

    <div class="flex items-center justify-between gap-4">
      <div role="group" :aria-label="t('today.days')" class="flex gap-1 overflow-x-auto p-1 sm:gap-2">
        <button
          v-for="each in days"
          :key="each"
          type="button"
          :aria-pressed="each === day"
          :aria-label="nameOf(each, { weekday: 'long', day: 'numeric', month: 'long' })"
          class="flex h-14 w-10 cursor-pointer flex-col items-center justify-center rounded-lg text-fg-muted focus-ring transition-colors hover:bg-hover aria-pressed:bg-accent aria-pressed:text-accent-fg sm:w-12"
          @click="chosen = each"
        >
          <span class="text-xs">{{ nameOf(each, { weekday: 'narrow' }) }}</span>
          <span class="text-md font-semibold tabular-nums">{{ nameOf(each, { day: 'numeric' }) }}</span>
        </button>
      </div>
      <AppButton class="max-sm:size-10 max-sm:px-0" @click="isAdding = true">
        <Plus aria-hidden="true" />
        <span class="max-sm:sr-only">{{ t('habit.add') }}</span>
      </AppButton>
    </div>

    <AppAlert v-if="isError" tone="danger">
      {{ t('common.loadFailed') }}
      <button type="button" class="cursor-pointer rounded-sm font-medium underline focus-ring" @click="refetch()">
        {{ t('common.retry') }}
      </button>
    </AppAlert>
    <div v-else-if="!habits" class="flex flex-col gap-3">
      <AppSkeleton v-for="row in 4" :key="row" class="h-20 rounded-lg" />
    </div>
    <AppEmpty
      v-else-if="habits.length === 0"
      :icon="Flame"
      :title="t('today.emptyTitle')"
      :description="t('today.emptyText')"
    >
      <AppButton @click="isAdding = true">{{ t('habit.add') }}</AppButton>
    </AppEmpty>
    <ul v-else class="flex flex-col gap-3">
      <li v-for="habit in habits" :key="habit.id"><HabitRow :habit="habit" :day="day" @mark="handleMark(habit)" /></li>
    </ul>
    <HabitDialog v-model:open="isAdding" />
  </div>
</template>
