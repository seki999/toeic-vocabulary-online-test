<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import ResultBreakdown from '@/components/ResultBreakdown.vue'
import { storageService } from '@/services/storageService'
import { scoreResult } from '@/services/statisticsService'
import { useTestStore } from '@/stores/testStore'
import type { QuestionType, TestConfig } from '@/models'

const router = useRouter()
const store = useTestStore()
const result = storageService.load().history[0]
const score = result ? scoreResult(result) : undefined
const words = computed(() => {
  if (!result) return []
  const map = new Map<string, Partial<Record<QuestionType, boolean>>>()
  result.responses.forEach((response) => {
    const entry = map.get(response.question.target) ?? {}
    entry[response.question.type] = response.correct
    map.set(response.question.target, entry)
  })
  return [...map.entries()]
})
function retryWrong(): void {
  if (!result) return
  const questions = result.responses.filter((response) => !response.correct).map((response) => response.question)
  if (!questions.length) return
  const config: TestConfig = { setId: result.setId, testType: 'mixed', questionCount: 'all', questionOrder: 'random', optionOrder: 'random', mode: 'practice' }
  store.startWithQuestions(questions, config)
  router.push('/test')
}
</script>

<template>
  <div v-if="result && score" class="page result-page">
    <section class="result-hero">
      <div class="score-ring" :style="{ '--score': `${score.accuracy * 3.6}deg` }"><div><strong>{{ score.accuracy }}%</strong><span>accuracy</span></div></div>
      <div><span class="kicker">Test complete</span><h1>{{ score.correct }} / {{ score.total }} correct</h1><p>{{ score.accuracy >= 80 ? 'Strong work. Keep building depth across every context.' : 'Every missed question is a useful signal. Review the patterns below.' }}</p><div class="result-counts"><span><b>{{ score.correct }}</b> Correct</span><span><b>{{ score.incorrect }}</b> Incorrect</span><span><b>{{ score.skipped }}</b> Skipped</span></div></div>
    </section>
    <div class="result-grid">
      <section class="surface"><div class="section-heading"><div><span class="kicker">Skill profile</span><h2>Performance by test type</h2></div></div><ResultBreakdown :result="result" /></section>
      <section class="surface"><div class="section-heading"><div><span class="kicker">Word mastery</span><h2>What you understood</h2></div></div><div class="mastery-table"><div class="table-head"><span>Word</span><span>Vocabulary</span><span>Listening</span><span>Reading</span></div><div v-for="[word, types] in words" :key="word"><strong>{{ word }}</strong><span v-for="type in (['vocabulary','listening','reading'] as QuestionType[])" :key="type" :class="types[type] === true ? 'good' : types[type] === false ? 'bad' : 'muted'">{{ types[type] === true ? '✓' : types[type] === false ? '×' : '—' }}</span></div></div></section>
    </div>
    <section v-if="score.incorrect || score.skipped" class="review-list surface"><div class="section-heading"><div><span class="kicker">Review</span><h2>Questions to revisit</h2></div><button class="button secondary" type="button" @click="retryWrong">Retry wrong questions</button></div><article v-for="response in result.responses.filter(r => !r.correct)" :key="response.question.id"><div><span class="type-badge">{{ response.question.type }}</span><strong>{{ response.question.target }}</strong></div><p>{{ response.question.explanation }}</p></article></section>
    <div class="center-actions"><RouterLink class="button primary" :to="{ path: '/', hash: '#question-sets' }">Choose another set</RouterLink><RouterLink class="button ghost" to="/wrong-answers">Open Wrong Answers</RouterLink></div>
  </div>
  <div v-else class="page empty-state"><h1>No result yet</h1><p>Complete a test to see your score and word mastery.</p><RouterLink class="button primary" :to="{ path: '/', hash: '#question-sets' }">Choose a question set</RouterLink></div>
</template>
