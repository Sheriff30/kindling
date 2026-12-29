<script setup lang="ts">
import { ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { z } from 'zod';

import type { Habit } from '@/api/habits';
import FlameArt from '@/components/shared/FlameArt.vue';
import { AppAlert, AppButton, AppDialog, AppField, AppInput } from '@/components/ui';
import { useHabitChange } from '@/composables/useHabits';
import { useZodForm } from '@/composables/useZodForm';
import { COLOURS } from '@/lib/colours';

type Props = { habit?: Habit };

const { habit } = defineProps<Props>();
const isOpen = defineModel<boolean>('open', { default: false });

const { t } = useI18n();
const hasFailed = ref(false);
const { save } = useHabitChange();
const { values, errors, isSubmitting, submit, reset } = useZodForm({
  schema: () =>
    z.object({
      name: z.string().trim().min(1, t('habit.noName')).max(60),
      colour: z.number(),
      goal: z.number(),
    }),
  initial: { name: '', colour: 1, goal: 7 },
  onSubmit: async (draft) => {
    hasFailed.value = false;
    try {
      await save.mutateAsync({ ...draft, id: habit?.id });
      isOpen.value = false;
    } catch {
      hasFailed.value = true;
    }
  },
});

watch(isOpen, (opened) => {
  if (!opened) return;
  reset();
  hasFailed.value = false;
  if (habit) Object.assign(values, { name: habit.name, colour: habit.colour, goal: habit.goal });
});
</script>

<template>
  <AppDialog v-model:open="isOpen" :title="t(habit ? 'habit.edit' : 'habit.add')">
    <form novalidate class="flex flex-col gap-5" @submit="submit">
      <AppAlert v-if="hasFailed" tone="danger">{{ t('common.failed') }}</AppAlert>
      <AppField v-slot="control" is-required :label="t('habit.name')" :error="errors.name">
        <AppInput v-model="values.name" v-bind="control" maxlength="60" :placeholder="t('habit.example')" />
      </AppField>
      <fieldset>
        <legend class="mb-2 text-sm font-medium text-fg">{{ t('habit.goal') }}</legend>
        <div class="flex gap-1.5">
          <label
            v-for="goal in 7"
            :key="goal"
            class="flex h-10 grow cursor-pointer items-center justify-center rounded-md bg-surface-sunken font-semibold text-fg-muted has-checked:bg-accent has-checked:text-accent-fg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
          >
            <input v-model="values.goal" type="radio" name="goal" :value="goal" class="sr-only" />
            {{ goal }}
          </label>
        </div>
        <p class="mt-2 text-sm text-fg-muted">
          {{ values.goal === 7 ? t('habit.daily') : t('habit.weekly', values.goal) }}
        </p>
      </fieldset>
      <fieldset>
        <legend class="mb-2 text-sm font-medium text-fg">{{ t('habit.colour') }}</legend>
        <div class="flex gap-1.5">
          <label
            v-for="(colour, index) in COLOURS"
            :key="colour.text"
            class="flex cursor-pointer rounded-md border-2 border-transparent p-1.5 has-checked:border-fg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
            :class="colour.text"
          >
            <input
              v-model="values.colour"
              type="radio"
              name="colour"
              :value="index + 1"
              class="sr-only"
              :aria-label="t('habit.colourOf', { n: index + 1 })"
            />
            <FlameArt :heat="0.8" class="size-8" />
          </label>
        </div>
      </fieldset>
      <AppButton type="submit" size="lg" :is-loading="isSubmitting">{{ t('habit.save') }}</AppButton>
    </form>
  </AppDialog>
</template>
