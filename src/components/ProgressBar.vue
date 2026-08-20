<script setup lang="ts">
defineProps<{ current: number; total: number }>()
</script>

<template>
  <div class="progress-wrap" aria-live="polite" aria-atomic="true">
    <div class="progress-label">
      <span class="progress-count"><small>Question</small><strong>{{ current }}</strong><i>of</i><strong>{{ total }}</strong></span>
      <span class="progress-percent">{{ Math.round((current / total) * 100) }}% complete</span>
    </div>
    <div class="progress-track" role="progressbar" :aria-label="`Question ${current} of ${total}`" :aria-valuenow="current" aria-valuemin="1" :aria-valuemax="total">
      <span :style="{ width: `${(current / total) * 100}%` }"></span>
    </div>
  </div>
</template>
