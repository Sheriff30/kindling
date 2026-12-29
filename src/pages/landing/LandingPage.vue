<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { RouterLink } from 'vue-router';

import AppLogo from '@/components/shared/AppLogo.vue';
import FlameArt from '@/components/shared/FlameArt.vue';
import LanguageToggle from '@/components/shared/LanguageToggle.vue';
import MadeBy from '@/components/shared/MadeBy.vue';
import ThemeToggle from '@/components/shared/ThemeToggle.vue';
import { AppButton } from '@/components/ui';
import { useTitle } from '@/composables/useTitle';
import { COLOURS } from '@/lib/colours';
import { heatOf } from '@/lib/streaks';

import BigFire from './BigFire.vue';

const STAGES = [1, 7, 21, 60] as const;

const { t, d } = useI18n();
useTitle(() => t('landing.title'));

/** The week under the fire: press a day and feed it. */
const week = ref([true, true, true, false, false, false, false]);
const done = computed(() => week.value.filter(Boolean).length);
</script>

<template>
  <div class="overflow-x-clip">
    <header class="relative z-10 mx-auto flex max-w-6xl items-center justify-between gap-2 px-5 py-4">
      <AppLogo />
      <div class="flex items-center gap-1">
        <LanguageToggle />
        <ThemeToggle />
        <AppButton as-child variant="ghost" class="max-sm:hidden">
          <RouterLink :to="{ name: 'login' }">{{ t('auth.login.title') }}</RouterLink>
        </AppButton>
      </div>
    </header>
    <main>
      <section class="mx-auto flex max-w-6xl flex-col items-center gap-8 px-5 pt-8 text-center lg:pt-12">
        <h1 class="max-w-4xl text-5xl font-semibold text-balance text-fg sm:text-7xl rtl:leading-tight">
          {{ t('landing.title') }}
        </h1>
        <p class="max-w-xl text-lg text-pretty text-fg-muted">{{ t('landing.text') }}</p>
        <div class="flex flex-wrap justify-center gap-3">
          <AppButton as-child size="lg" class="h-12 px-7 text-md">
            <RouterLink :to="{ name: 'demo' }">{{ t('landing.try') }}</RouterLink>
          </AppButton>
          <AppButton as-child size="lg" variant="outline" class="h-12 px-7 text-md">
            <RouterLink :to="{ name: 'sign-up' }">{{ t('auth.signUp.title') }}</RouterLink>
          </AppButton>
        </div>
        <BigFire :heat="done / 7" />
        <fieldset class="-mt-4 flex flex-col items-center gap-4">
          <legend class="mb-4 text-center text-md text-fg-muted">{{ t('landing.feed') }}</legend>
          <div class="flex gap-2 sm:gap-3">
            <label
              v-for="(isDone, index) in week"
              :key="index"
              class="flex size-10 cursor-pointer items-center justify-center rounded-full bg-surface font-semibold text-fg-muted transition-[background-color,transform] active:scale-90 has-checked:bg-accent has-checked:text-accent-fg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring sm:size-14 sm:text-lg"
            >
              <input
                type="checkbox"
                class="sr-only"
                :checked="isDone"
                :aria-label="d(new Date(2026, 0, 5 + index), { weekday: 'long' })"
                @change="week[index] = !isDone"
              />
              <span aria-hidden="true">{{ d(new Date(2026, 0, 5 + index), { weekday: 'narrow' }) }}</span>
            </label>
          </div>
        </fieldset>
      </section>

      <section class="mx-auto max-w-6xl px-5 py-24">
        <h2 class="max-w-2xl text-4xl font-semibold text-balance text-fg">{{ t('landing.grow.title') }}</h2>
        <ol class="mt-12 grid grid-cols-2 items-end gap-x-6 gap-y-12 md:grid-cols-4">
          <li v-for="(days, index) in STAGES" :key="days" class="flex flex-col items-center gap-4 text-center">
            <FlameArt :heat="heatOf(days, 7)" class="size-32 md:size-40" :class="COLOURS[index]?.text" />
            <p>
              <span class="block text-lg font-semibold text-fg">{{ t('streak.days', days) }}</span>
              <span class="text-md text-fg-muted">{{ t(`landing.grow.d${days}`) }}</span>
            </p>
          </li>
        </ol>
      </section>

      <section class="bg-surface">
        <div class="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-3">
          <div v-for="point in ['weeks', 'late', 'year']" :key="point">
            <h2 class="text-xl font-semibold text-fg">{{ t(`landing.points.${point}.title`) }}</h2>
            <p class="mt-2 text-md text-pretty text-fg-muted">{{ t(`landing.points.${point}.text`) }}</p>
          </div>
        </div>
      </section>

      <section class="mx-auto flex max-w-6xl flex-col items-center gap-6 px-5 py-24 text-center">
        <h2 class="text-4xl font-semibold text-balance text-fg">{{ t('landing.end') }}</h2>
        <AppButton as-child size="lg" class="h-12 px-7 text-md">
          <RouterLink :to="{ name: 'demo' }">{{ t('landing.try') }}</RouterLink>
        </AppButton>
      </section>
    </main>
    <MadeBy />
  </div>
</template>
