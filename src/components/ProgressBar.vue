<script setup lang="ts">
defineProps<{ current: number; total: number }>()
</script>

<template>
  <div class="progress-wrap">
    <div class="progress-label"><span>Question {{ current }} / {{ total }}</span><span>{{ Math.round((current / total) * 100) }}%</span></div>
    <div class="progress-track" role="progressbar" :aria-valuenow="current" aria-valuemin="0" :aria-valuemax="total">
      <span :style="{ width: `${(current / total) * 100}%` }"></span>
    </div>
  </div>
</template>
