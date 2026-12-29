<script setup lang="ts">
import { ArrowLeft, Pencil, Trash2 } from '@lucide/vue';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { RouterLink, useRoute, useRouter } from 'vue-router';

import FlameArt from '@/components/shared/FlameArt.vue';
import { AppAlert, AppButton, AppConfirm, AppEmpty, AppSkeleton } from '@/components/ui';
import { useHabitChange, useHabits, useMark, useToday } from '@/composables/useHabits';
import { useTitle } from '@/composables/useTitle';
import { useToast } from '@/composables/useToast';
import { colourOf } from '@/lib/colours';
import { bestOf, heatOf, streakOf } from '@/lib/streaks';
import HabitDialog from '@/pages/today/HabitDialog.vue';

import YearGrid from './YearGrid.vue';

const { t } = useI18n();
const { toast } = useToast();
const route = useRoute();
const router = useRouter();
const { today, firstWeekday } = useToday();
const { data: habits, isError, refetch } = useHabits();
const habit = computed(() => habits.value && (habits.value.find(({ id }) => id === route.params.id) ?? null));
useTitle(() => habit.value?.name ?? t('nav.today'));

const handleFailed = () => toast(t('common.failed'), 'danger');
const { mutate: mark } = useMark(handleFailed);
const { remove } = useHabitChange();
const streak = computed(() => (habit.value ? streakOf(habit.value, today.value, firstWeekday.value) : 0));
const best = computed(() => (habit.value ? bestOf(habit.value, today.value, firstWeekday.value) : 0));
const unit = computed(() => (habit.value?.goal === 7 ? 'streak.days' : 'streak.weeks'));

const isEditing = ref(false);
const isAsking = ref(false);
const handleRemove = async () => {
  if (!habit.value) return;
  try {
    await remove.mutateAsync(habit.value.id);
    await router.push({ name: 'today' });
  } catch {
    handleFailed();
  }
  isAsking.value = false;
};
</script>

<template>
  <div class="flex flex-col gap-8">
    <RouterLink
      :to="{ name: 'today' }"
      class="flex items-center gap-1.5 self-start rounded-sm text-sm text-fg-muted focus-ring hover:text-fg"
    >
      <ArrowLeft aria-hidden="true" class="size-4 rtl:-scale-x-100" />
      {{ t('nav.today') }}
    </RouterLink>
    <AppAlert v-if="isError" tone="danger">
      {{ t('common.loadFailed') }}
      <button type="button" class="cursor-pointer rounded-sm font-medium underline focus-ring" @click="refetch()">
        {{ t('common.retry') }}
      </button>
    </AppAlert>
    <AppSkeleton v-else-if="habit === undefined" class="h-80 rounded-lg" />
    <AppEmpty v-else-if="habit === null" :title="t('habit.goneTitle')" />
    <template v-else>
      <header class="flex flex-wrap items-center gap-6">
        <FlameArt :heat="heatOf(streak, habit.goal)" class="size-28" :class="colourOf(habit.colour).text" />
        <div class="min-w-56 grow">
          <h1 class="text-3xl font-semibold break-words text-fg">
            <bdi>{{ habit.name }}</bdi>
          </h1>
          <p class="text-md text-fg-muted">{{ habit.goal === 7 ? t('habit.daily') : t('habit.weekly', habit.goal) }}</p>
        </div>
        <div class="flex gap-1">
          <AppButton variant="ghost" size="icon" :aria-label="t('habit.edit')" @click="isEditing = true">
            <Pencil aria-hidden="true" />
          </AppButton>
          <AppButton variant="ghost" size="icon" :aria-label="t('habit.remove')" @click="isAsking = true">
            <Trash2 aria-hidden="true" />
          </AppButton>
        </div>
      </header>
      <dl class="grid grid-cols-3 gap-3">
        <div
          v-for="{ label, value } in [
            { label: 'now', value: t(unit, streak) },
            { label: 'best', value: t(unit, best) },
            { label: 'total', value: t('streak.times', habit.days.size) },
          ]"
          :key="label"
          class="flex flex-col-reverse justify-end rounded-lg bg-surface p-4"
        >
          <dt class="text-sm text-fg-muted">{{ t(`stats.${label}`) }}</dt>
          <dd class="text-lg font-semibold text-fg sm:text-2xl">{{ value }}</dd>
        </div>
      </dl>
      <YearGrid :habit="habit" @mark="(day) => habit && mark({ habit: habit.id, day, isDone: !habit.days.has(day) })" />
      <HabitDialog v-model:open="isEditing" :habit="habit" />
      <AppConfirm
        v-model:open="isAsking"
        :title="t('habit.ask', { name: habit.name })"
        :description="t('habit.askText')"
        :confirm-label="t('habit.confirm')"
        :is-loading="remove.isPending.value"
        @confirm="handleRemove"
      />
    </template>
  </div>
</template>
