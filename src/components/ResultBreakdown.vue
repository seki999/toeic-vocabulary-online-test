<script setup lang="ts">
import type { TestResult } from '@/models'
import { scoreResult } from '@/services/statisticsService'

const props = defineProps<{ result: TestResult }>()
const score = scoreResult(props.result)
</script>

<template>
  <div class="breakdown">
    <div v-for="item in score.byType.filter(item => item.total)" :key="item.type">
      <span>{{ item.type }}</span><strong>{{ item.correct }} / {{ item.total }}</strong>
      <div class="mini-track"><span :style="{ width: `${item.correct / item.total * 100}%` }"></span></div>
    </div>
  </div>
</template>
