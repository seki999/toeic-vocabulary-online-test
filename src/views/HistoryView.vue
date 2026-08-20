<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { storageService } from '@/services/storageService'
import { scoreResult } from '@/services/statisticsService'

const history = ref(storageService.load().history)
function clear(): void {
  if (!window.confirm('Delete all locally saved test history?')) return
  storageService.clearHistory(); history.value = []
}
</script>

<template>
  <div class="page">
    <div class="page-title split"><div><span class="kicker">Your progress</span><h1>Test history</h1><p>Results are stored only in this browser.</p></div><button v-if="history.length" class="button ghost danger" type="button" @click="clear">Clear history</button></div>
    <div v-if="history.length" class="history-list">
      <article v-for="result in history" :key="result.id"><span class="type-badge">{{ result.testType }}</span><div><strong>{{ result.setId }}</strong><small>{{ new Date(result.completedAt).toLocaleString() }} · {{ result.mode }} mode</small></div><div class="history-score"><b>{{ scoreResult(result).accuracy }}%</b><span>{{ scoreResult(result).correct }} / {{ scoreResult(result).total }}</span></div></article>
    </div>
    <div v-else class="empty-state surface"><h2>No test history</h2><p>Your completed sessions will appear here.</p><RouterLink class="button primary" :to="{ path: '/', hash: '#question-sets' }">Choose a question set</RouterLink></div>
  </div>
</template>
