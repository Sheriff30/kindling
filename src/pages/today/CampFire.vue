<script setup lang="ts">
import FlameArt from '@/components/shared/FlameArt.vue';

type Props = {
  /** How much of the day is done, from 0 to 1. */
  share: number;
};

const { share } = defineProps<Props>();
</script>

<template>
  <div aria-hidden="true" class="relative h-32 w-44">
    <span
      class="absolute inset-x-4 bottom-0 h-24 rounded-full bg-accent/25 blur-2xl transition-opacity duration-500"
      :style="{ opacity: share }"
    />
    <FlameArt :heat="share * 0.7" class="absolute bottom-3 left-6 size-20 text-chart-4" />
    <FlameArt :heat="share * 0.7" class="absolute right-6 bottom-3 size-20 text-chart-4" />
    <FlameArt :heat="share" class="absolute bottom-2 left-1/2 size-28 -translate-x-1/2 text-accent" />
    <svg
      viewBox="0 0 176 40"
      class="absolute inset-x-0 bottom-0 text-fg-muted"
      stroke="currentColor"
      stroke-width="11"
      stroke-linecap="round"
    >
      <path d="M34 32 142 18M34 18l108 14" />
    </svg>
  </div>
</template>
