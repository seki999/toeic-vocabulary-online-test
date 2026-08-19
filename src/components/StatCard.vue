<script setup lang="ts">
defineProps<{ label: string; value: string | number; note?: string }>()
</script>

<template>
  <article class="stat-card">
    <span>{{ label }}</span>
    <strong>{{ value }}</strong>
    <small v-if="note">{{ note }}</small>
  </article>
</template>
