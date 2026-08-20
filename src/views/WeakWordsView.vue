<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import type { TestConfig } from '@/models'
import { storageService } from '@/services/storageService'
import { calculateWordStatistics } from '@/services/statisticsService'
import { useTestStore } from '@/stores/testStore'

const state = storageService.load()
const router = useRouter()
const store = useTestStore()
const words = calculateWordStatistics(state.history)
const weak = computed(() => words.filter((word) => word.accuracy < 70))
function practice(): void {
  const targets = new Set(weak.value.map((word) => word.target.toLowerCase()))
  const unique = new Map<string, typeof state.history[number]['responses'][number]['question']>()
  state.history.flatMap((result) => result.responses).forEach((response) => { if (targets.has(response.question.target.toLowerCase())) unique.set(response.question.id, response.question) })
  const questions = [...unique.values()]
  if (!questions.length) return
  const config: TestConfig = { setId: questions[0]!.setId, testType: 'mixed', questionCount: 'all', questionOrder: 'random', optionOrder: 'random', mode: 'practice' }
  store.startWithQuestions(questions, config); router.push('/test')
}
</script>

<template>
  <div class="page">
    <div class="page-title split"><div><span class="kicker">Accuracy below 70%</span><h1>Weak words</h1><p>Prioritize words that break down across context, listening, or reading.</p></div><button v-if="weak.length" class="button primary" type="button" @click="practice">Practice weak words</button></div>
    <div v-if="weak.length" class="weak-list surface"><div class="table-head"><span>Word</span><span>Accuracy</span><span>Attempts</span><span>Skill detail</span></div><article v-for="word in weak" :key="word.target"><strong>{{ word.target }}</strong><div class="accuracy-cell"><b>{{ word.accuracy }}%</b><div class="mini-track"><span :style="{ width: `${word.accuracy}%` }"></span></div></div><span>{{ word.total }}</span><div class="skill-pills"><span v-for="(value, type) in word.byType" :key="type">{{ type }} {{ value?.correct }}/{{ value?.total }}</span></div></article></div>
    <div v-else class="empty-state surface"><h2>No weak words yet</h2><p>Words below 70% accuracy appear after you complete tests.</p><RouterLink class="button primary" :to="{ path: '/', hash: '#question-sets' }">Choose a question set</RouterLink></div>
  </div>
</template>
