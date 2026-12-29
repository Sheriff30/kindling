<script setup lang="ts">
type Props = {
  /** From an ember (0) to a bonfire (1). */
  heat: number;
};

const { heat } = defineProps<Props>();
</script>

<template>
  <svg aria-hidden="true" viewBox="0 0 64 64" class="overflow-visible">
    <g class="flame-grow" :style="{ transform: `scale(${0.42 + heat * 0.58})` }">
      <path
        class="flame-lick"
        fill="currentColor"
        d="M33 2c3 12 18 17 18 35a19 19 0 0 1-38 0c0-9 7-13 8-21 5 3 7 7 7 12 5-6 8-14 5-26z"
      />
      <path class="flame-lick fill-canvas/35 flame-heart" d="M32 32c3 7 9 9 9 15a9 9 0 0 1-18 0c0-6 6-8 9-15z" />
    </g>
  </svg>
</template>
