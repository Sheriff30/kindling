<script setup lang="ts">
import FlameArt from '@/components/shared/FlameArt.vue';

type Props = { heat: number };

const { heat } = defineProps<Props>();

const SPARKS = Array.from({ length: 14 }, (_, index) => ({
  left: `${22 + ((index * 37) % 57)}%`,
  delay: `${(index * 0.61) % 4}s`,
  duration: `${3 + ((index * 7) % 5) / 2}s`,
}));
</script>

<template>
  <div aria-hidden="true" class="relative h-72 w-full max-w-xl sm:h-96">
    <span
      class="absolute inset-x-10 bottom-0 h-56 rounded-full bg-accent/30 blur-3xl transition-opacity duration-700"
      :style="{ opacity: 0.25 + heat * 0.75 }"
    />
    <span
      v-for="(spark, index) in SPARKS"
      :key="index"
      class="absolute bottom-24 size-1.5 spark rounded-full bg-chart-4"
      :class="index / SPARKS.length > heat && 'hidden'"
      :style="{ left: spark.left, animationDelay: spark.delay, animationDuration: spark.duration }"
    />
    <FlameArt :heat="heat * 0.8" class="absolute bottom-8 left-[14%] size-[42%] text-chart-5" />
    <FlameArt :heat="heat * 0.8" class="absolute right-[14%] bottom-8 size-[46%] text-chart-4" />
    <FlameArt :heat="heat" class="absolute bottom-6 left-1/2 h-[92%] w-[60%] -translate-x-1/2 text-accent" />
    <svg
      viewBox="0 0 400 70"
      class="absolute inset-x-[12%] bottom-0 text-fg-muted"
      stroke="currentColor"
      stroke-width="22"
      stroke-linecap="round"
    >
      <path d="M50 56 350 26M50 26l300 30" />
    </svg>
  </div>
</template>
